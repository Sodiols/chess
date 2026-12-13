"use client";

import { useEffect, useRef, useState } from "react";
import type { Color, PlayedMove, Square } from "@/types";
import { ChessEngine } from "@/lib/chess/engine";
import { StockfishClient, type EngineUpdate } from "@/lib/secret/stockfish";
import { playUci, whitePawns } from "@/lib/secret/insights";
import { isBookMove } from "@/lib/review/book";
import { classifyMove, materialFor, moveAccuracyFor, type MoveRating } from "@/lib/review/classify";

/**
 * Short searches keep a full game quick. Long games get an even shorter search,
 * because nobody wants to wait a minute for a 90-move review.
 */
const MOVETIME_MS = { short: 220, medium: 160, long: 110 } as const;
const SEARCH_GRACE_MS = 3_000;
const CACHE_LIMIT = 12;

export interface ReviewedMove {
  /** 1-based half-move number. */
  ply: number;
  san: string;
  color: Color;
  from: Square;
  to: Square;
  rating: MoveRating;
  lossCp: number;
  /** Engine's best move in the position before this move, in SAN. */
  bestSan: string | null;
  sacrifice: boolean;
  fenBefore: string;
  fenAfter: string;
  /** Evaluation after the move, in pawns, from White's point of view. Null when not searched. */
  evalWhitePawns: number | null;
}

export interface GameReviewResult {
  moves: ReviewedMove[];
  accuracy: Record<Color, number>;
  counts: Record<Color, Partial<Record<MoveRating, number>>>;
}

export type ReviewStatus = "idle" | "running" | "done" | "error";

interface ReviewState {
  signature: string;
  status: ReviewStatus;
  progress: number;
  review: GameReviewResult | null;
  error: string | null;
}

const EMPTY: ReviewState = { signature: "", status: "idle", progress: 0, review: null, error: null };

/** Finished reviews, so reopening the dialog does not analyse the game again. */
const cache = new Map<string, GameReviewResult>();

interface AnalyzedPosition {
  fen: string;
  turn: Color;
  /** Null for a position that was skipped because it sits inside the opening book. */
  evalWhite: number | null;
  bestUci: string | null;
  /** Engine's second choice, also in White's pawns. */
  secondWhite: number | null;
}

function movetimeFor(searches: number): number {
  if (searches <= 30) return MOVETIME_MS.short;
  if (searches <= 80) return MOVETIME_MS.medium;
  return MOVETIME_MS.long;
}

function analyzePosition(client: StockfishClient, fen: string, movetimeMs: number): Promise<EngineUpdate> {
  return new Promise((resolve, reject) => {
    let settled = false;
    let cancel: (() => void) | null = null;
    const timer = setTimeout(
      () => settle(() => reject(new Error("The engine did not answer in time."))),
      movetimeMs + SEARCH_GRACE_MS,
    );
    const settle = (action: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cancel?.();
      action();
    };
    cancel = client.analyze(
      fen,
      "quick",
      (update) => {
        if (update.done) settle(() => resolve(update));
      },
      movetimeMs,
    );
  });
}

/** One snapshot per position, built in a single pass so long games stay cheap. */
function snapshotsFor(history: PlayedMove[]) {
  const engine = new ChessEngine();
  const positions = [engine.snapshot()];
  for (const move of history) {
    engine.move(move.from, move.to, move.promotion);
    positions.push(engine.snapshot());
  }
  return positions;
}

function summarize(
  history: PlayedMove[],
  positions: AnalyzedPosition[],
  bookFlags: boolean[],
): GameReviewResult {
  const moves: ReviewedMove[] = history.map((move, index) => {
    const before = positions[index]!;
    const after = positions[index + 1]!;
    const book = bookFlags[index] === true;

    if (book) {
      return {
        ply: index + 1,
        san: move.san,
        color: move.color,
        from: move.from,
        to: move.to,
        rating: "book",
        lossCp: 0,
        bestSan: null,
        sacrifice: false,
        fenBefore: before.fen,
        fenAfter: after.fen,
        evalWhitePawns: after.evalWhite,
      };
    }

    const sign = move.color === "w" ? 1 : -1;
    // A non-book move always has both neighbouring positions searched.
    const beforeEval = before.evalWhite ?? 0;
    const afterEval = after.evalWhite ?? 0;

    const beforeMoverCp = beforeEval * sign * 100;
    const afterMoverCp = afterEval * sign * 100;
    const lossCp = Math.max(0, beforeMoverCp - afterMoverCp);

    const playedUci = `${move.from}${move.to}${move.promotion ?? ""}`;
    const secondMoverCp = before.secondWhite === null ? null : before.secondWhite * sign * 100;
    const onlyMove = secondMoverCp !== null && beforeMoverCp - secondMoverCp >= 150;
    const sacrifice = materialFor(before.fen, move.color) - materialFor(after.fen, move.color) >= 1;

    const rating = classifyMove({
      book: false,
      lossCp,
      playedUci,
      bestUci: before.bestUci,
      onlyMove,
      sacrifice,
      moverEvalBeforePawns: beforeMoverCp / 100,
      moverEvalAfterPawns: afterMoverCp / 100,
    });
    const bestSan = before.bestUci ? (playUci(before.fen, [before.bestUci])[0]?.san ?? null) : null;

    return {
      ply: index + 1,
      san: move.san,
      color: move.color,
      from: move.from,
      to: move.to,
      rating,
      lossCp,
      bestSan,
      sacrifice,
      fenBefore: before.fen,
      fenAfter: after.fen,
      evalWhitePawns: afterEval,
    };
  });

  const accuracy = { w: 100, b: 100 } as Record<Color, number>;
  const counts: Record<Color, Partial<Record<MoveRating, number>>> = { w: {}, b: {} };

  for (const move of moves) {
    counts[move.color][move.rating] = (counts[move.color][move.rating] ?? 0) + 1;
  }

  for (const color of ["w", "b"] as const) {
    const sign = color === "w" ? 1 : -1;
    const rated = moves.filter((move) => {
      if (move.color !== color || move.rating === "book") return false;
      return positions[move.ply - 1]!.evalWhite !== null && positions[move.ply]!.evalWhite !== null;
    });
    if (rated.length === 0) continue;
    const total = rated.reduce((sum, move) => {
      const before = positions[move.ply - 1]!.evalWhite ?? 0;
      const after = positions[move.ply]!.evalWhite ?? 0;
      return sum + moveAccuracyFor(before * sign, after * sign);
    }, 0);
    accuracy[color] = Math.round((total / rated.length) * 10) / 10;
  }

  return { moves, accuracy, counts };
}

/**
 * Reviews every move of a finished game with Stockfish, free for everyone.
 * Opening book moves are not searched: they already have their rating, and the
 * engine adds nothing there. Every other position is searched once, with a
 * shorter search when the game is long.
 */
export function useGameReview(history: PlayedMove[], active: boolean) {
  const [state, setState] = useState<ReviewState>(EMPTY);
  const started = useRef<string | null>(null);
  const signature = history.map((move) => move.san).join(" ");
  const cached = cache.get(signature);
  /** Cached or not-yet-started reviews are read during render; the effect only does work. */
  const initial: ReviewState = history.length === 0
    ? { ...EMPTY, signature }
    : cached
      ? { signature, status: "done", progress: 1, review: cached, error: null }
      : { ...EMPTY, signature };

  useEffect(() => {
    if (!active || history.length === 0 || cached) return;
    if (started.current === signature) return;
    started.current = signature;

    let cancelled = false;
    let client: StockfishClient | null = null;

    const fail = (message: string) => {
      if (cancelled) return;
      started.current = null;
      setState({ signature, status: "error", progress: 0, review: null, error: message });
    };

    void (async () => {
      try {
        client = new StockfishClient(fail);
        const engine = client;
        const snapshots = snapshotsFor(history);

        const bookFlags = history.map((_, index) =>
          isBookMove(history.slice(0, index + 1).map((move) => move.san)),
        );
        // A position is needed only next to a move that must be rated.
        const needed = snapshots.map(
          (_, index) =>
            (index < history.length && !bookFlags[index]) || (index > 0 && !bookFlags[index - 1]),
        );
        const searches = needed.filter(Boolean).length;
        const movetimeMs = movetimeFor(searches);

        const positions: AnalyzedPosition[] = [];
        let finished = 0;

        for (let index = 0; index < snapshots.length; index++) {
          if (cancelled) return;
          const position = snapshots[index]!;
          const turn = position.turn;
          const base = { fen: position.fen, turn };

          if (!needed[index]) {
            positions.push({ ...base, evalWhite: null, bestUci: null, secondWhite: null });
            continue;
          }

          if (position.result?.kind === "win" && position.result.reason === "checkmate") {
            // The side to move is mated. Mate is pinned far past any material score.
            positions.push({ ...base, evalWhite: turn === "w" ? -100 : 100, bestUci: null, secondWhite: null });
          } else if (position.result) {
            positions.push({ ...base, evalWhite: 0, bestUci: null, secondWhite: null });
          } else {
            const update = await analyzePosition(engine, position.fen, movetimeMs);
            const main = update.lines[0];
            const second = update.lines[1];
            positions.push({
              ...base,
              evalWhite: main ? whitePawns(main.score, turn) : 0,
              bestUci: main?.pv[0] ?? null,
              secondWhite: second ? whitePawns(second.score, turn) : null,
            });
          }

          if (cancelled) return;
          finished++;
          // Report after each real search so React can paint between them.
          setState({
            signature,
            status: "running",
            progress: searches === 0 ? 1 : finished / searches,
            review: null,
            error: null,
          });
        }

        if (cancelled) return;
        const review = summarize(history, positions, bookFlags);
        cache.set(signature, review);
        if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value!);
        setState({ signature, status: "done", progress: 1, review, error: null });
      } catch (error) {
        fail(error instanceof Error ? error.message : "The engine could not review this game.");
      } finally {
        if (!cancelled) client?.dispose();
      }
    })();

    return () => {
      cancelled = true;
      started.current = null;
      client?.dispose();
    };
  }, [active, cached, history, signature]);

  // A review for an older position must not show while a new game is analysed.
  const current = state.signature === signature ? state : initial;
  return { ...current, signature };
}
