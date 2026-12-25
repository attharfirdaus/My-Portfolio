import type { Metadata, Viewport } from "next";
import { PT_Sans, PT_Sans_Narrow } from "next/font/google";
import { Header } from "@/components/Header";
import { INTRO, NAME } from "@/content/cv";
import "./globals.css";

const sans = PT_Sans({ weight: ["400", "700"], subsets: ["latin"], variable: "--pt-sans" });
const narrow = PT_Sans_Narrow({ weight: "700", subsets: ["latin"], variable: "--pt-sans-narrow" });

export const metadata: Metadata = {
  // Set SITE_URL when building for the real domain. Shared links need full addresses.
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:4173"),
  title: { default: NAME, template: `%s, ${NAME}` },
  description: INTRO,
};
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#D3DBD5" },
    { media: "(prefers-color-scheme: dark)", color: "#101815" },
  ],
};

// Runs before the first paint: the saved theme or the system's, and whether things may move.
const START = `(function(d){var t;try{t=localStorage.getItem("theme")}catch(e){}
d.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
d.classList.add("js");matchMedia("(prefers-reduced-motion: reduce)").matches||d.classList.add("motion")})(document.documentElement)`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${sans.variable} ${narrow.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: START }} />
      </head>
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
