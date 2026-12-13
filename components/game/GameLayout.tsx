"use client";

import type { PlayedMove } from "@/types";
import { MoveHistory } from "./MoveHistory";

interface GameLayoutProps {
  title: string;
  subtitle: string;
  /** Player panel above the board on phones, at the top of the side panel on desktop. */
  top?: React.ReactNode;
  bottom?: React.ReactNode;
  board: React.ReactNode;
  /** Lines under the board: turn status, connection banners. */
  status: React.ReactNode;
  /** Rendered twice: `withDetails` is the phone row that opens the drawer. */
  controls?: (withDetails: boolean) => React.ReactNode;
  history?: PlayedMove[];
  showMoveHistory?: boolean;
  /** Owner-only engine panel: under the controls on phones, above the history on desktop. */
  coach?: React.ReactNode;
  /** Replaces the whole side panel; the game review uses this. */
  panel?: React.ReactNode;
  /** Phone-only content under the board, e.g. the review panel. */
  mobilePanel?: React.ReactNode;
}

/** Board column plus the desktop side panel, shared by every game mode. */
export function GameLayout({
  title,
  subtitle,
  top,
  bottom,
  board,
  status,
  controls,
  history,
  showMoveHistory = false,
  coach,
  panel,
  mobilePanel,
}: GameLayoutProps) {
  return (
    <div className="mx-auto w-full max-w-[92rem] px-3 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-8 lg:pt-4">
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-10">
        {/* Board column */}
        <div className="flex min-w-0 flex-col gap-2 sm:gap-2.5">
          {top && <div className="lg:hidden">{top}</div>}

          {/* Width is bounded by the remaining viewport height (players, status,
              controls and the 3D rim's extra depth), so the board and controls fit. */}
          <div className="relative mx-auto w-full max-w-[min(100%,max(20rem,calc(100svh-17rem)))] lg:max-w-[min(48rem,calc(100dvh-11rem))]">
            {/* A warm light behind the board lifts it off the page. */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,rgba(214,171,98,0.18),transparent)] blur-2xl"
            />
            {board}
          </div>

          {bottom && <div className="lg:hidden">{bottom}</div>}

          {status}

          {controls && <div className="lg:hidden">{controls(true)}</div>}

          {coach && <div className="lg:hidden">{coach}</div>}

          {mobilePanel && <div className="lg:hidden">{mobilePanel}</div>}
        </div>

        {/* Side panel — desktop only; phones use the drawer instead. */}
        <aside className="hidden max-h-[calc(100dvh-7rem)] animate-rise flex-col overflow-hidden rounded-lg bg-surface lg:flex">
          {panel ?? (
            <>
              <header className="flex items-baseline justify-between gap-2 px-4 pt-4 pb-2">
                <span className="truncate text-base font-bold">{title}</span>
                <span className="numeric shrink-0 text-xs text-muted">{subtitle}</span>
              </header>

              {top && <div className="p-2">{top}</div>}

              {coach && <div className="max-h-[45%] shrink-0 overflow-y-auto px-2 pb-2">{coach}</div>}

              {showMoveHistory && history ? (
                <MoveHistory history={history} className="mx-2 min-h-32 flex-1 rounded-md bg-canvas/50 py-1.5" />
              ) : (
                <div className="flex-1" />
              )}

              {bottom && <div className="p-2">{bottom}</div>}

              {controls && <div className="p-2 pt-1">{controls(false)}</div>}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
