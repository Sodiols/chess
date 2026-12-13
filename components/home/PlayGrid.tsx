import Link from "next/link";
import { PIECE_GEOMETRY, PIECE_VIEWBOX } from "@/lib/pieces";
import type { Piece } from "@/types";

interface GameTile {
  href: string;
  tag: string;
  title: string;
  blurb: string;
  action: string;
  piece: Piece;
}

const TILES: GameTile[] = [
  {
    href: "/play/online",
    tag: "Online",
    title: "Quick match",
    blurb: "Find a live opponent at your time control and start in seconds.",
    action: "Find an opponent",
    piece: { color: "w", type: "n" },
  },
  {
    href: "/play/computer",
    tag: "Offline",
    title: "Play the computer",
    blurb: "Three levels, from friendly to sharp. Runs on this device.",
    action: "Choose a level",
    piece: { color: "w", type: "k" },
  },
  {
    href: "/play/rooms",
    tag: "Online",
    title: "Private room",
    blurb: "Open a room, share the code with a friend, and play.",
    action: "Create a room",
    piece: { color: "w", type: "r" },
  },
  {
    href: "/play/local",
    tag: "Offline",
    title: "Pass and play",
    blurb: "Two players, one board, on this device. No account needed.",
    action: "Start a local game",
    piece: { color: "w", type: "p" },
  },
];

/** The four game modes as large, game-menu style tiles. */
export function PlayGrid() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {TILES.map((tile) => (
        <li key={tile.href}>
          <Link
            href={tile.href}
            className="game-tile group relative flex h-full min-h-[14rem] flex-col justify-between overflow-hidden rounded-xl border border-line bg-surface p-5 focus-visible:outline-accent sm:p-6"
          >
            <span aria-hidden className="game-tile-glow" />
            <span className="relative flex items-start justify-between gap-4">
              <span>
                <span className="block text-[0.6875rem] font-bold tracking-[0.16em] text-faint uppercase">
                  {tile.tag}
                </span>
                <span className="mt-1.5 block text-2xl leading-tight font-extrabold">
                  {tile.title}
                </span>
              </span>
              <span
                aria-hidden
                className="block size-14 shrink-0 text-accent transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 sm:size-16"
              >
                <svg viewBox={PIECE_VIEWBOX} className="size-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]">
                  <g fill="currentColor">
                    {PIECE_GEOMETRY[tile.piece.type].body.map((d, index) => (
                      <path key={index} d={d} />
                    ))}
                  </g>
                </svg>
              </span>
            </span>
            <span className="relative mt-4 block text-[0.9375rem] leading-snug text-muted">
              {tile.blurb}
            </span>
            <span className="relative mt-5 inline-flex items-center gap-2 text-sm font-bold text-ink group-hover:text-accent">
              {tile.action}
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
