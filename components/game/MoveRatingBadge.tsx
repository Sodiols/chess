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
        <BookIcon className={size === "sm" ? "size-3" : "size-3.5 sm:size-4"} />
      ) : (
        meta.glyph
      )}
    </span>
  );
}

/** An open book, so a book move reads at a glance without a letter. */
function BookIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={className}>
      {/* Left page, then the right page: two solid leaves with a thin spine gap. */}
      <path d="M10.9 6.1C8.75 4.75 6.05 4.5 3.4 5.1a.75.75 0 0 0-.6.73v12.2a.75.75 0 0 0 .95.72c2.4-.55 4.8-.25 6.75 1.12l.4.27V6.1Z" />
      <path d="M13.1 6.1c2.15-1.35 4.85-1.6 7.5-1a.75.75 0 0 1 .6.73v12.2a.75.75 0 0 1-.95.72c-2.4-.55-4.8-.25-6.75 1.12l-.4.27V6.1Z" />
    </svg>
  );
}
