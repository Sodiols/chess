"use client";

import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import type { Color, PlayedMove } from "@/types";
import { useGameSettings } from "@/hooks/useGameSettings";
import { useGameReview } from "@/hooks/useGameReview";
import { ChessEngine } from "@/lib/chess/engine";
import { ASSISTANCE } from "@/constants/assistance";
import { RATINGS, RATING_ORDER } from "@/lib/review/classify";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { MoveRatingBadge } from "./MoveRatingBadge";

interface GameReviewProps {
  open: boolean;
  onClose: () => void;
  history: PlayedMove[];
  players: Record<Color, string>;
}

const REVIEW_ASSISTANCE = ASSISTANCE.pro;
const NO_PINS = {};

/**
 * The free after-game review: a badge for every move, accuracy for both players,
 * and the engine's best move in the position on screen.
 */
export function GameReview({ open, onClose, history, players }: GameReviewProps) {
  const { settings } = useGameSettings();
  const { status, progress, review, error } = useGameReview(history, open);
  const [selected, setSelected] = useState<number | null>(null);

  const ply = selected ?? review?.moves.length ?? 0;
  const current = review && ply > 0 ? review.moves[ply - 1] : null;

  const shown = useMemo(() => {
    if (!review || ply === 0) return null;
    const engine = new ChessEngine();
    for (const move of history.slice(0, ply)) engine.move(move.from, move.to, move.promotion);
    return engine.snapshot();
  }, [history, ply, review]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Game review"
      description="Free engine review of every move. Opening book moves need no search, and the engine searches the rest."
      size="md"
    >
      {status === "running" || status === "idle" ? (
        <div className="py-8 text-center">
          <span aria-hidden className="mx-auto mb-4 block size-8 animate-spin rounded-full border-2 border-line border-t-accent" />
          <p className="font-semibold">Reviewing the game…</p>
          <p className="mt-1 text-sm text-muted">
            {history.length === 0
              ? "No moves to review."
              : `Engine search in progress · ${Math.round(progress * 100)}%`}
          </p>
          <p className="mt-1 text-xs text-faint">Book moves are skipped, so long games finish sooner.</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
            <div className="h-full bg-accent transition-[width] duration-200" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        </div>
      ) : status === "error" ? (
        <div className="space-y-3 py-4">
          <p role="alert" className="text-sm text-[#f2a79e]">
            {error ?? "The review could not finish."}
          </p>
          <Button onClick={onClose}>Close</Button>
        </div>
      ) : review ? (
        <div className="space-y-4">
          <section aria-label="Accuracy" className="rounded-md bg-canvas/60 p-3">
            <div className="grid grid-cols-2 gap-3">
              {(["w", "b"] as const).map((color) => (
                <div key={color} className={color === "b" ? "text-right" : undefined}>
                  <p className="truncate text-xs text-muted" title={players[color]}>
                    {players[color]}
                  </p>
                  <p className="numeric text-3xl font-extrabold tabular-nums">
                    <AnimatedNumber value={review.accuracy[color]} decimals={1} />
                    <span className="text-lg">%</span>
                  </p>
                  <p className="text-xs text-faint">accuracy</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-[#26231f]" aria-hidden>
              <div className="bg-[#f2eee6]" style={{ width: `${review.accuracy.w}%` }} />
              <div className="flex-1 bg-[#8a6a45]" />
            </div>
          </section>

          <section aria-label="Move counts" className="grid grid-cols-2 gap-2">
            {(["w", "b"] as const).map((color) => (
              <div key={color} className="rounded-md bg-surface px-2.5 py-2">
                <p className="truncate text-xs text-muted" title={players[color]}>
                  {players[color]}
                </p>
                <ul className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-1">
                  {RATING_ORDER.filter((rating) => (review.counts[color][rating] ?? 0) > 0).map((rating, index) => (
                    <li
                      key={rating}
                      className="flex animate-count-pop items-center gap-1"
                      style={{ animationDelay: `${index * 70}ms` }}
                    >
                      <MoveRatingBadge rating={rating} />
                      <span className={clsx("numeric text-sm font-bold", RATINGS[rating].text)}>
                        <AnimatedNumber value={review.counts[color][rating] ?? 0} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          {shown && current && (
            <section aria-label="Move detail" className="space-y-2">
              {current.rating === "brilliant" && (
                <p className="animate-brilliant-pop rounded-md bg-[#26c2a3]/15 px-3 py-2 text-center text-sm font-bold text-[#4fd8bc]">
                  ‼ Brilliant move by {players[current.color]}!
                </p>
              )}
              <div className="relative mx-auto w-full max-w-[19rem]">
                <ChessBoard
                  position={shown}
                  selected={null}
                  selectedMoves={[]}
                  pins={NO_PINS}
                  rejection={null}
                  orientation="w"
                  settings={settings}
                  assistance={REVIEW_ASSISTANCE}
                  interactive={false}
                  computerColor={undefined}
                  onSelect={() => {}}
                  onMove={() => {}}
                  onClearSelection={() => {}}
                  moveBadge={{ square: current.to, rating: current.rating, animate: current.rating === "brilliant" }}
                />
              </div>
              <div className="rounded-md bg-surface px-3 py-2 text-sm">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-muted">
                    Move {Math.ceil(current.ply / 2)} · {current.san}
                  </span>
                  <span className={clsx("font-bold", RATINGS[current.rating].text)}>{RATINGS[current.rating].label}</span>
                </p>
                {current.rating === "book" ? (
                  <p className="mt-1 text-muted">This move follows a known opening line, so the engine skips it.</p>
                ) : (
                  <>
                    <p className="mt-1 text-muted">
                      Engine best:{" "}
                      <span className="font-semibold text-ink">{current.bestSan ?? "—"}</span>
                      {current.bestSan && current.bestSan === current.san ? " (this move)" : ""}
                    </p>
                    <p className="mt-0.5 text-muted">
                      Evaluation after the move:{" "}
                      <span className="numeric text-ink">{formatEval(current.evalWhitePawns)}</span>
                    </p>
                  </>
                )}
              </div>
            </section>
          )}

          <section aria-label="Move list" className="max-h-56 overflow-y-auto overscroll-contain rounded-md bg-canvas/60 p-1">
            <ol className="numeric text-sm">
              {review.moves.map((move) => (
                <li key={move.ply}>
                  <button
                    type="button"
                    onClick={() => setSelected(move.ply)}
                    className={clsx(
                      "flex w-full items-center gap-2 rounded px-2 py-1 text-left",
                      selected === move.ply ? "bg-accent-soft text-ink" : "text-muted hover:bg-raised hover:text-ink",
                    )}
                  >
                    <span className="w-6 shrink-0 text-right text-xs text-faint">
                      {move.color === "w" ? `${Math.ceil(move.ply / 2)}.` : ""}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-semibold text-ink">{move.san}</span>
                    <span className={clsx("truncate text-xs", RATINGS[move.rating].text)}>{RATINGS[move.rating].label}</span>
                    {/* The label above already names the rating for screen readers. */}
                    <span aria-hidden>
                      <MoveRatingBadge rating={move.rating} shine={move.rating === "brilliant"} />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </section>

          <p className="text-xs text-faint">
            The review runs in your browser. It is an estimate from a short engine search, not a full tournament analysis.
          </p>
        </div>
      ) : null}
    </Dialog>
  );
}

/** Counts up from zero so the summary animates in. */
function AnimatedNumber({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (value <= 0) return;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      setShown(value * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{shown.toFixed(decimals)}</>;
}

function formatEval(pawns: number | null): string {
  if (pawns === null) return "not searched";
  if (Math.abs(pawns) >= 90) return pawns > 0 ? "White mates" : "Black mates";
  return `${pawns > 0 ? "+" : ""}${pawns.toFixed(2)}`;
}
