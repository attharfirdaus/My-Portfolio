import type { Metadata } from "next";
import { INTRO, NAME } from "@/content/cv";

/** Title, description and preview picture of one page. Pictures are made by scripts/previews.mjs. */
export const share = (picture: string, title?: string, description = INTRO): Metadata => ({
  ...(title && { title }), // without one the layout's default is used
  description,
  openGraph: {
    title: title ? `${title}, ${NAME}` : NAME,
    description,
    images: [{ url: `/previews/${picture}.png`, width: 1200, height: 630, alt: "" }],
  },
  twitter: { card: "summary_large_image" },
});
