import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME, SITE_URL, pageMetadata } from "@/lib/site";
import { Navbar } from "@/components/Navbar";
import { ModeChooser } from "@/components/ModeChooser";
import { HeroBoard } from "@/components/chess/HeroBoard";
import { PlayGrid } from "@/components/home/PlayGrid";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  ...pageMetadata(
    "Play Chess Online Free",
    "Play free chess in your browser: quick online matches, private rooms with friends, three computer levels and offline two-player games on one device. No download.",
    "/",
  ),
  // The root template does not reach the homepage, so the brand is added here.
  title: { absolute: "Play Chess Online Free — vs Computer or a Friend | Gambit" },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    // Google reads the site name in search results from WebSite on the homepage.
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, alternateName: `${SITE_NAME} Chess`, url: SITE_URL, inLanguage: "en" },
    { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/icon` },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: `${SITE_NAME} Chess`,
      url: SITE_URL,
      applicationCategory: "GameApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript",
      description:
        "Free chess in the browser: online matchmaking, private rooms, a computer opponent and two-player games on one device.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: "Play Chess Online Free — vs Computer or a Friend",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#app` },
      inLanguage: "en",
    },
  ],
};

const FACTS = [
  { value: "4", label: "ways to play" },
  { value: "3", label: "computer levels" },
  { value: "0", label: "downloads" },
];

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      <Navbar />

      <main id="main-content" tabIndex={-1}>
        {/* The entrance: arena light, a game title, and the live board in a lit screen. */}
        <section className="arena relative overflow-hidden border-b border-line">
          <div aria-hidden className="arena-grid pointer-events-none absolute inset-0 opacity-70" />
          {/* Two slow lights give the arena depth without moving anything the player reads. */}
          <div
            aria-hidden
            className="arena-orb top-[-14rem] right-[-6rem] size-[38rem] bg-[radial-gradient(closest-side,rgba(214,171,98,0.42),transparent)]"
          />
          <div
            aria-hidden
            className="arena-orb bottom-[-18rem] left-[-10rem] size-[34rem] bg-[radial-gradient(closest-side,rgba(143,184,122,0.26),transparent)]"
            style={{ animationDelay: "-7s" }}
          />
          <div className="relative mx-auto grid max-w-[92rem] items-center gap-14 px-4 pt-10 pb-16 sm:px-6 lg:min-h-[calc(100dvh-3.75rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-10 lg:px-8 lg:pt-8 lg:pb-14">
            <div className="lg:pr-2">
              <p
                className="animate-enter inline-flex items-center gap-2.5 rounded-full border border-accent/30 bg-accent-soft/50 px-3.5 py-1.5 text-[0.75rem] font-bold tracking-[0.14em] text-accent uppercase"
                style={{ animationDelay: "0ms" }}
              >
                <span aria-hidden className="live-dot" />
                Free to play · No download
              </p>

              <h1
                className="mt-7 animate-enter text-[clamp(3rem,7.2vw,6.5rem)] leading-[0.92] font-extrabold tracking-[-0.05em]"
                style={{ animationDelay: "60ms" }}
              >
                Play chess.
                <br />
                <span className="text-glow-accent">Your move.</span>
              </h1>

              <p
                className="mt-7 max-w-[33rem] animate-enter text-lg leading-relaxed text-muted sm:text-xl"
                style={{ animationDelay: "120ms" }}
              >
                Jump straight into a game: online opponents, a private room with a friend,
                three computer levels, or two players on this device.
              </p>

              <div
                className="mt-9 flex animate-enter flex-wrap items-center gap-3"
                style={{ animationDelay: "180ms" }}
              >
                <Link
                  href="/play"
                  className="play-button press inline-flex h-14 items-center gap-3 rounded-lg bg-accent px-7 text-lg font-extrabold text-[#1f170a] shadow-[0_18px_40px_-14px_rgba(214,171,98,0.7)] hover:bg-[#e2b970]"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
                    <path d="M8 5.5v13l11-6.5-11-6.5Z" />
                  </svg>
                  Play now
                </Link>
                <Link
                  href="/play/computer"
                  className="press inline-flex h-14 items-center rounded-lg border border-line-strong bg-surface/60 px-6 text-base font-semibold text-ink hover:border-accent hover:text-accent"
                >
                  Play the computer
                </Link>
              </div>

              <dl
                className="mt-10 flex max-w-md animate-enter divide-x divide-line rounded-xl border border-line bg-canvas/60"
                style={{ animationDelay: "240ms" }}
              >
                {FACTS.map((fact) => (
                  <div key={fact.label} className="flex flex-1 flex-col-reverse px-4 py-3">
                    <dt className="mt-1 text-[0.75rem] leading-tight text-faint">{fact.label}</dt>
                    <dd className="numeric text-2xl leading-none font-extrabold text-accent">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div
              className="mx-auto w-full animate-enter lg:max-w-[44rem]"
              style={{ animationDelay: "100ms" }}
            >
              <div className="screen-frame relative rounded-2xl border border-line bg-[#111110]/80 p-3 sm:p-4">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] bg-[radial-gradient(closest-side,rgba(214,171,98,0.28),transparent)] blur-2xl"
                />
                <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 text-[0.6875rem] font-bold tracking-[0.16em] uppercase">
                  <span className="inline-flex items-center gap-2 text-accent">
                    <span aria-hidden className="live-dot" />
                    Live board
                  </span>
                  <span className="inline-flex items-center gap-2 text-faint">
                    <span aria-hidden className="animate-glow text-accent">
                      ◆
                    </span>
                    Famous mates · auto play
                  </span>
                </div>
                <HeroBoard />
              </div>
              <p className="mt-4 text-center text-sm text-faint">
                The real game board. Watch it play a famous checkmate.
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="choose-heading"
          className="mx-auto max-w-[92rem] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
            <div>
              <p className="eyebrow">Pick a mode</p>
              <h2
                id="choose-heading"
                className="mt-2 text-[clamp(2rem,4vw,3.25rem)] leading-[1] font-extrabold"
              >
                Choose your game
              </h2>
            </div>
            <p className="max-w-[27rem] text-base leading-relaxed text-muted">
              Offline games need no account.{" "}
              <Link href="/signup" className="font-semibold text-accent hover:underline">
                Make a free account
              </Link>{" "}
              to play live opponents and keep your results.
            </p>
          </div>
          <div className="mt-8">
            <PlayGrid />
          </div>
        </section>

        <section aria-labelledby="modes-heading" className="relative overflow-hidden bg-surface">
          <div className="mx-auto max-w-[92rem] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
              <div>
                <p className="eyebrow">Your difficulty</p>
                <h2
                  id="modes-heading"
                  className="mt-2 text-[clamp(2rem,4vw,3.25rem)] leading-[1] font-extrabold"
                >
                  Three levels of help
                </h2>
              </div>
              <p className="max-w-[30rem] text-lg leading-relaxed text-muted">
                The rules never change, only how much the board tells you. Here is the same
                knight on f3 in each mode.
              </p>
            </div>

            <div className="mt-12">
              <ModeChooser />
            </div>
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto flex max-w-[92rem] flex-col items-center gap-6 px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-24">
            <p className="eyebrow">Ready?</p>
            <h2 className="max-w-[24ch] text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] font-extrabold">
              Your next game is one click away.
            </h2>
            <Link
              href="/play"
              className="play-button press inline-flex h-14 items-center gap-3 rounded-lg bg-accent px-8 text-lg font-extrabold text-[#1f170a] shadow-[0_18px_40px_-14px_rgba(214,171,98,0.7)] hover:bg-[#e2b970]"
            >
              Start a game
              <span aria-hidden>→</span>
            </Link>
            <p className="text-sm text-faint">
              New to chess?{" "}
              <Link href="/how-to-play" className="font-semibold text-accent hover:underline">
                Learn the rules in five minutes
              </Link>
              .
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
