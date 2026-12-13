import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ModeCards } from "@/components/play/ModeCards";
import { ShowcaseBoard } from "@/components/chess/ShowcaseBoard";
import { OPENINGS } from "@/constants/openings";

export const metadata: Metadata = pageMetadata(
  "Play Chess",
  "Choose how to play chess: live online matchmaking, a private match with a friend, the computer at three difficulty levels, or two players on one device.",
  "/play",
);

export default async function PlayPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Older links chose an assistance level here; they now belong to local play.
  const { mode } = await searchParams;
  if (typeof mode === "string") redirect(`/play/local?mode=${encodeURIComponent(mode)}`);

  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        {/* The lobby: the same arena light as the homepage. */}
        <section className="arena relative overflow-hidden border-b border-line">
          <div aria-hidden className="arena-grid pointer-events-none absolute inset-0 opacity-70" />
          <div className="relative mx-auto grid max-w-[92rem] items-center gap-10 px-4 pt-10 pb-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-14 lg:px-8 lg:pt-14 lg:pb-16">
            <div>
              <p className="inline-flex items-center gap-2.5 rounded-full border border-accent/30 bg-accent-soft/50 px-3.5 py-1.5 text-[0.75rem] font-bold tracking-[0.14em] text-accent uppercase">
                <span aria-hidden className="live-dot" />
                Pick a mode
              </p>
              <h1 className="mt-6 text-[clamp(2.5rem,5.2vw,4.25rem)] leading-[0.98] font-extrabold tracking-[-0.04em]">
                How do you want to play?
              </h1>
              <p className="mt-5 max-w-[30rem] text-lg leading-relaxed text-muted">
                Online modes connect you with real players. Offline modes run entirely on
                this device, with no account.
              </p>
              <p className="mt-6 text-[0.9375rem] text-muted">
                New to chess?{" "}
                <Link href="/how-to-play" className="font-semibold text-accent hover:underline">
                  Learn the rules in five minutes
                </Link>
                .
              </p>
            </div>

            <div className="hidden lg:block">
              <div className="screen-frame relative rounded-2xl border border-line bg-[#111110]/80 p-3">
                <div className="mb-2 flex items-center justify-between px-1 text-[0.6875rem] font-bold tracking-[0.16em] uppercase">
                  <span className="inline-flex items-center gap-2 text-accent">
                    <span aria-hidden className="live-dot" />
                    Live board
                  </span>
                  <span className="text-faint">Demo</span>
                </div>
                <ShowcaseBoard opening={OPENINGS.queensGambit} caption={false} className="mx-auto max-w-[30rem]" />
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="modes-heading" className="mx-auto max-w-[92rem] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <h2 id="modes-heading" className="sr-only">
            Game modes
          </h2>
          <div className="mx-auto max-w-[64rem]">
            <ModeCards />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
