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
      {meta.icon === "book" ? (
        <BookIcon className={size === "sm" ? "size-2.5" : "size-3 sm:size-3.5"} />
      ) : (
        meta.glyph
      )}
    </span>
  );
}

/** A closed book, so a book move reads at a glance without a letter. */
function BookIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}
