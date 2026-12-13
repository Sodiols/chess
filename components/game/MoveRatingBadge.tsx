"use client";

import clsx from "clsx";
import { RATINGS, type MoveRating } from "@/lib/review/classify";

interface MoveRatingBadgeProps {
  rating: MoveRating;
  /** `sm` in lists, `md` on the board. */
  size?: "sm" | "md";
  /** Plays the golden shine used for brilliant moves. */
  shine?: boolean;
  className?: string;
}

/**
 * The small round mark that sits on the corner of a piece, in the style of
 * chess.com: book, brilliant, great, best, and the mistake classes.
 */
export function MoveRatingBadge({ rating, size = "sm", shine = false, className }: MoveRatingBadgeProps) {
  const meta = RATINGS[rating];
  return (
    <span
      role="img"
      aria-label={meta.label}
      title={meta.label}
      className={clsx(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full border font-mono font-extrabold leading-none shadow-[0_2px_6px_rgba(0,0,0,0.45)]",
        size === "sm" ? "size-4 text-[0.5rem]" : "size-5 text-[0.5625rem] sm:size-6 sm:text-[0.625rem]",
        meta.badge,
        shine && rating === "brilliant" && "animate-badge-shine",
        className,
      )}
    >
      {meta.glyph}
    </span>
  );
}
