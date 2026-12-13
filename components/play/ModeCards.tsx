import Link from "next/link";
import clsx from "clsx";
import { PIECE_GEOMETRY, PIECE_VIEWBOX } from "@/lib/pieces";
import type { PieceSymbol } from "@/types";

interface ModeCard {
  id: string;
  title: string;
  description: string;
  where: "Online" | "Offline";
  glyph: PieceSymbol;
  actions: { label: string; href: string; primary?: boolean }[];
}

const CARDS: ModeCard[] = [
  {
    id: "online",
    title: "Play Online",
    description: "Get matched with a live opponent at the time control you choose.",
    where: "Online",
    glyph: "n",
    actions: [{ label: "Find Opponent", href: "/play/online", primary: true }],
  },
  {
    id: "rooms",
    title: "Private Match",
    description: "Open a room with a code and password, or join a friend's.",
    where: "Online",
    glyph: "r",
    actions: [
      { label: "Create Room", href: "/play/rooms#create-heading", primary: true },
      { label: "Join Room", href: "/play/rooms#join-heading" },
    ],
  },
  {
    id: "computer",
    title: "Play Computer",
    description: "Three strengths, from friendly to sharp. Runs on this device.",
    where: "Offline",
    glyph: "k",
    actions: [{ label: "Play Computer", href: "/play/computer", primary: true }],
  },
  {
    id: "local",
    title: "Local 1v1",
    description: "Two players, one board, passed across the table.",
    where: "Offline",
    glyph: "p",
    actions: [{ label: "Start Local Game", href: "/play/local", primary: true }],
  },
];

/** The four ways to play, as game-menu tiles. Pure links, so it renders on the server. */
export function ModeCards({ heading: Heading = "h2" }: { heading?: "h2" | "h3" }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {CARDS.map((card) => (
        <li key={card.id} className="reveal">
          <article className="game-tile group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface p-5 sm:p-6">
            <span aria-hidden className="game-tile-glow" />
            <div className="relative flex items-start justify-between gap-4">
              <div className="min-w-0">
                <span className="block text-[0.6875rem] font-bold tracking-[0.16em] text-faint uppercase">
                  {card.where}
                </span>
                <Heading className="mt-1.5 text-2xl leading-tight font-extrabold">
                  {card.title}
                </Heading>
              </div>
              <span
                aria-hidden
                className="block size-14 shrink-0 text-accent transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
              >
                <svg viewBox={PIECE_VIEWBOX} className="size-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]">
                  <g fill="currentColor">
                    {PIECE_GEOMETRY[card.glyph].body.map((d, index) => (
                      <path key={index} d={d} />
                    ))}
                  </g>
                </svg>
              </span>
            </div>

            <p className="relative mt-4 text-[0.9375rem] leading-snug text-muted">
              {card.description}
            </p>

            <div className="relative mt-auto flex flex-wrap gap-2 pt-6">
              {card.actions.map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className={clsx(
                    "press inline-flex h-11 items-center rounded-md px-5 text-sm whitespace-nowrap",
                    action.primary
                      ? "bg-accent font-bold text-[#1f170a] hover:bg-[#e2b970]"
                      : "border border-line-strong font-semibold text-ink hover:border-accent hover:text-accent",
                  )}
                >
                  {action.label}
                </Link>
              ))}
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
