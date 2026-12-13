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
import { GameLayout } from "./GameLayout";
import { MoveRatingBadge } from "./MoveRatingBadge";

interface GameReviewProps {
  history: PlayedMove[];
  players: Record<Color, string>;
  /** Same view as the game the players just finished. */
  orientation: Color;
  onClose: () => void;
}

const REVIEW_ASSISTANCE = ASSISTANCE.pro;
const NO_PINS = {};

/**
 * The free after-game review on the game's own board: step through every move
 * with `<` and `>`, read the accuracy and the move list in the side panel, and
 * see the engine's best move for the position on screen.
 */
export function GameReview({ history, players, orientation, onClose }: GameReviewProps) {
  const { settings } = useGameSettings();
  const { status, progress, review, error } = useGameReview(history, true);
  const [selected, setSelected] = useState<number | null>(null);

  const total = review?.moves.length ?? 0;
  // Until the players pick a move, the board shows the final position.
  const ply = Math.min(selected ?? total, total);
  const current = review && ply > 0 ? (review.moves[ply - 1] ?? null) : null;

  const shown = useMemo(() => {
    const engine = new ChessEngine();
    for (const move of history.slice(0, review ? ply : history.length)) {
      engine.move(move.from, move.to, move.promotion);
    }
    return engine.snapshot();
  }, [history, ply, review]);

  // The dialog is gone, so the page must scroll back to the board when it opens.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const step = (delta: number) => setSelected(Math.max(0, Math.min(total, ply + delta)));
  const percent = Math.round(progress * 100);

  const board = (
    <ChessBoard
      position={shown}
      selected={null}
      selectedMoves={[]}
      pins={NO_PINS}
      rejection={null}
      orientation={orientation}
      settings={settings}
      assistance={REVIEW_ASSISTANCE}
      interactive={false}
      computerColor={undefined}
      onSelect={() => {}}
      onMove={() => {}}
      onClearSelection={() => {}}
      endEffects={false}
      moveBadge={
        current ? { square: current.to, rating: current.rating, animate: current.rating === "brilliant" } : undefined
      }
    />
  );

  const panel = (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-start justify-between gap-2 px-4 pt-3 pb-2">
        <div className="min-w-0">
          <h2 className="text-base font-bold">Game review</h2>
          <p className="text-xs text-muted">
            {review ? `${total} moves reviewed · free` : "Free engine review of every move"}
          </p>
        </div>
        <Button size="sm" variant="ghost" onClick={onClose}>
          Back to board
        </Button>
      </header>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-2 pb-3">
        {status === "running" || status === "idle" ? (
          <div className="py-6 text-center">
            <span
              aria-hidden
              className="mx-auto mb-3 block size-7 animate-spin rounded-full border-2 border-line border-t-accent"
            />
            <p className="font-semibold">Reviewing the game…</p>
            <p className="mt-1 text-sm text-muted">
              {history.length === 0 ? "No moves to review." : `Engine search in progress · ${percent}%`}
            </p>
            <p className="mt-1 text-xs text-faint">Book moves are skipped, so long games finish sooner.</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
              <div className="h-full bg-accent transition-[width] duration-200" style={{ width: `${percent}%` }} />
            </div>
          </div>
        ) : status === "error" ? (
          <p role="alert" className="rounded-md bg-surface p-3 text-sm text-[#f2a79e]">
            {error ?? "The review could not finish."}
          </p>
        ) : review ? (
          <>
            <section
              aria-label="Accuracy"
              className="rounded-md bg-gradient-to-br from-accent/15 via-surface to-surface p-3 ring-1 ring-accent/25"
            >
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
                    {RATING_ORDER.filter((rating) => (review.counts[color][rating] ?? 0) > 0).map(
                      (rating, index) => (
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
                      ),
                    )}
                  </ul>
                </div>
              ))}
            </section>

            <section aria-label="Move detail" className="space-y-2">
              {current?.rating === "brilliant" && (
                <p className="animate-brilliant-pop rounded-md bg-[#26c2a3]/15 px-3 py-2 text-center text-sm font-bold text-[#4fd8bc]">
                  ‼ Brilliant move by {players[current.color]}!
                </p>
              )}
              <div className="rounded-md bg-surface px-3 py-2 text-sm">
                {current ? (
                  <>
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-muted">
                        Move {Math.ceil(current.ply / 2)} · {current.san}
                      </span>
                      <span className={clsx("font-bold", RATINGS[current.rating].text)}>
                        {RATINGS[current.rating].label}
                      </span>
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
                  </>
                ) : (
                  <p className="text-muted">Start position. Use the arrows to see the game move by move.</p>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  className="size-9 shrink-0 px-0 text-lg leading-none"
                  onClick={() => step(-1)}
                  disabled={ply === 0}
                  aria-label="Previous move"
                >
                  ‹
                </Button>
                <p className="min-w-0 flex-1 truncate text-center text-xs text-muted">
                  {current ? `Move ${Math.ceil(current.ply / 2)} · ${current.san}` : "Start position"}
                  <span className="numeric text-faint"> · {ply} of {total}</span>
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  className="size-9 shrink-0 px-0 text-lg leading-none"
                  onClick={() => step(1)}
                  disabled={ply === total}
                  aria-label="Next move"
                >
                  ›
                </Button>
              </div>
            </section>

            <section aria-label="Move list" className="max-h-64 overflow-y-auto overscroll-contain rounded-md bg-canvas/60 p-1">
              <ol className="numeric text-sm">
                {review.moves.map((move) => (
                  <li key={move.ply}>
                    <button
                      type="button"
                      onClick={() => setSelected(move.ply)}
                      className={clsx(
                        "flex w-full items-center gap-2 rounded px-2 py-1 text-left",
                        ply === move.ply ? "bg-accent-soft text-ink" : "text-muted hover:bg-raised hover:text-ink",
                      )}
                    >
                      <span className="w-6 shrink-0 text-right text-xs text-faint">
                        {move.color === "w" ? `${Math.ceil(move.ply / 2)}.` : ""}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-semibold text-ink">{move.san}</span>
                      <span className={clsx("truncate text-xs", RATINGS[move.rating].text)}>
                        {RATINGS[move.rating].label}
                      </span>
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
              The review runs in your browser. It is an estimate from a short engine search, not a full tournament
              analysis.
            </p>
          </>
        ) : null}
      </div>
    </div>
  );

  return (
    <GameLayout
      title="Game review"
      subtitle={review ? `${total} moves` : "Free"}
      board={board}
      status={
        <p className="min-h-9 text-[0.8125rem] leading-snug text-muted" aria-live="polite">
          {current ? (
            <>
              <span className="text-ink">
                {players[current.color]} played {current.san}
              </span>
              {" — "}
              {RATINGS[current.rating].label}
            </>
          ) : status === "done" ? (
            "Use the arrows to step through every move."
          ) : (
            `Reviewing the game… ${percent}%`
          )}
        </p>
      }
      panel={panel}
      mobilePanel={panel}
    />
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
