import type { MetadataRoute } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";

/** Lets phones add Gambit to the home screen and open it like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Play chess online`,
    short_name: SITE_NAME,
    description:
      "Free chess in the browser: online matchmaking, private rooms, a computer opponent and two-player games on one device.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#0e0e0d",
    theme_color: "#0e0e0d",
    categories: ["games", "entertainment"],
    id: SITE_URL,
    icons: [
      { src: "/icon", sizes: "96x96", type: "image/png", purpose: "any" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
}
