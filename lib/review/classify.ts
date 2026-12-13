import type { Color } from "@/types";

/** The badge a reviewed move can earn, in the style of chess.com. */
export type MoveRating =
  | "brilliant"
  | "great"
  | "best"
  | "excellent"
  | "good"
  | "book"
  | "inaccuracy"
  | "mistake"
  | "blunder";

export interface RatingStyle {
  label: string;
  /** The short mark drawn inside the round badge. */
  glyph: string;
  /** Drawn instead of the glyph, e.g. a book for book moves. */
  icon?: "book";
  /** Badge colours; also used in the summary. */
  badge: string;
  /** Text colour for the label next to the badge. */
  text: string;
}

export const RATINGS: Record<MoveRating, RatingStyle> = {
  brilliant: { label: "Brilliant", glyph: "!!", badge: "bg-[#26c2a3] text-[#04231f] border-white/50", text: "text-[#4fd8bc]" },
  great: { label: "Great", glyph: "!", badge: "bg-[#3f7fd0] text-white border-white/40", text: "text-[#7fb3ec]" },
  best: { label: "Best", glyph: "★", badge: "bg-[#5fbf5a] text-[#11240f] border-white/40", text: "text-[#8fd88a]" },
  excellent: { label: "Excellent", glyph: "✓", badge: "bg-[#3e9a59] text-white border-white/30", text: "text-[#8fc9a3]" },
  good: { label: "Good", glyph: "✓", badge: "bg-[#5a6b52] text-white border-white/25", text: "text-[#b3c4a8]" },
  book: { label: "Book move", glyph: "B", icon: "book", badge: "bg-[#8a6a45] text-white border-white/30", text: "text-[#c9a877]" },
  inaccuracy: { label: "Inaccuracy", glyph: "?!", badge: "bg-[#d8b23c] text-[#2a2103] border-white/40", text: "text-[#e8c86a]" },
  mistake: { label: "Mistake", glyph: "?", badge: "bg-[#d98a34] text-[#2a1603] border-white/40", text: "text-[#f0a75c]" },
  blunder: { label: "Blunder", glyph: "??", badge: "bg-[#d45b4f] text-white border-white/40", text: "text-[#f08a80]" },
};

/** Display order for the summary rows. */
export const RATING_ORDER: MoveRating[] = [
  "brilliant",
  "great",
  "best",
  "excellent",
  "good",
  "book",
  "inaccuracy",
  "mistake",
  "blunder",
];

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** Total piece value for one colour in a FEN, ignoring the king. */
export function materialFor(fen: string, color: Color): number {
  const placement = fen.split(" ")[0] ?? "";
  let total = 0;
  for (const char of placement) {
    const type = char.toLowerCase();
    if (!(type in VALUE)) continue;
    const isWhite = char === char.toUpperCase();
    if ((color === "w") === isWhite) total += VALUE[type]!;
  }
  return total;
}

/** Win chance in percent for a centipawn score from the side to move's point of view. */
export function winPercent(cp: number): number {
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}

/**
 * Per-move accuracy from the win chance lost, using the same curve Lichess and
 * chess.com publish. A move that keeps the position scores 100.
 */
export function moveAccuracyFor(beforePawns: number, afterPawns: number): number {
  const drop = Math.max(0, winPercent(beforePawns * 100) - winPercent(afterPawns * 100));
  const accuracy = 103.1668 * Math.exp(-0.04354 * drop) - 3.1669;
  return Math.min(100, Math.max(0, accuracy));
}

export interface ClassifyInput {
  book: boolean;
  /** Centipawns lost by the move, from the mover's point of view. */
  lossCp: number;
  playedUci: string;
  bestUci: string | null;
  /** The engine's second choice is much worse: this position had one good move. */
  onlyMove: boolean;
  /** The mover gave up at least a pawn of material to make this move. */
  sacrifice: boolean;
  moverEvalBeforePawns: number;
  moverEvalAfterPawns: number;
}

/** Turns the engine's numbers into the badge a move earns. */
export function classifyMove(input: ClassifyInput): MoveRating {
  const {
    book,
    lossCp,
    playedUci,
    bestUci,
    onlyMove,
    sacrifice,
    moverEvalBeforePawns,
    moverEvalAfterPawns,
  } = input;

  if (book) return "book";
  if (lossCp >= 300) return "blunder";
  if (lossCp >= 150) return "mistake";

  const best = bestUci !== null && playedUci === bestUci;
  if (sacrifice && lossCp <= 40 && moverEvalAfterPawns >= -0.8) return "brilliant";
  if (best && lossCp <= 15 && (onlyMove || (moverEvalBeforePawns <= 0.5 && moverEvalAfterPawns >= 1))) {
    return "great";
  }
  if (best) return "best";
  if (lossCp <= 25) return "excellent";
  if (lossCp <= 70) return "good";
  return "inaccuracy";
}
