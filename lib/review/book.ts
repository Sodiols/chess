/**
 * A small opening book, written as SAN lines. Every prefix of every line counts
 * as a book move, so a game that follows one of these openings gets the book
 * badge instead of an engine rating for those plies. This is intentionally
 * short: it only needs to recognise the openings people actually play.
 */
const OPENING_LINES: string[][] = [
  ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6"],
  ["e4", "e5", "Nf3", "Nc6", "Bb5", "Nf6"],
  ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"],
  ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6"],
  ["e4", "e5", "Nf3", "Nc6", "d4"],
  ["e4", "e5", "Nf3", "Nf6"],
  ["e4", "e5", "Nf3", "d6"],
  ["e4", "e5", "Nc3"],
  ["e4", "e5", "f4"],
  ["e4", "e5", "Bc4"],
  ["e4", "c5", "Nf3", "d6", "d4"],
  ["e4", "c5", "Nf3", "Nc6"],
  ["e4", "c5", "Nf3", "e6"],
  ["e4", "c5", "Nc3"],
  ["e4", "c5", "c3"],
  ["e4", "e6", "d4", "d5"],
  ["e4", "c6", "d4", "d5"],
  ["e4", "d5"],
  ["e4", "d6", "d4", "Nf6"],
  ["e4", "Nf6"],
  ["d4", "d5", "c4", "e6"],
  ["d4", "d5", "c4", "c6"],
  ["d4", "d5", "c4", "dxc4"],
  ["d4", "d5", "c4", "Nf6"],
  ["d4", "Nf6", "c4", "g6"],
  ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4"],
  ["d4", "Nf6", "c4", "e6", "Nf3", "b6"],
  ["d4", "d5", "Nf3", "Nf6", "Bf4"],
  ["d4", "d5", "Bf4"],
  ["d4", "f5"],
  ["d4", "Nf6", "Bf4"],
  ["c4", "e5"],
  ["c4", "c5"],
  ["c4", "Nf6"],
  ["c4", "g6"],
  ["Nf3", "d5", "d4"],
  ["Nf3", "Nf6", "d4"],
];

const BOOK = new Set<string>();
for (const line of OPENING_LINES) {
  for (let length = 1; length <= line.length; length++) {
    BOOK.add(line.slice(0, length).join(" "));
  }
}

/** True when the moves played so far, in SAN, are an opening from the book. */
export function isBookMove(sanHistory: string[]): boolean {
  if (sanHistory.length === 0 || sanHistory.length > 14) return false;
  return BOOK.has(sanHistory.join(" "));
}
