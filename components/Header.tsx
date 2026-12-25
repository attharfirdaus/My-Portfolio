"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NAME } from "@/content/cv";
import { flipTheme } from "@/lib/site";

const PAGES = [
  { name: "Projects", href: "/" },
  { name: "Experience", href: "/experience/" },
  { name: "Skills", href: "/skills/" },
  { name: "About", href: "/about/" },
  { name: "One-page view", href: "/overview/" },
];

export const DownloadCV = ({ className = "button solid" }: { className?: string }) => (
  <a className={className} href="/cv.pdf" download="CV Muhammad Attharsyah Firdaus Sultan.pdf">
    Download CV
  </a>
);

/** Named after what a press does. CSS shows the name and the side that fit the theme, even before React starts. */
const Theme = () => (
  <button type="button" className="switch" onClick={flipTheme}>
    <span className="sr-only">
      <span className="in-light">Dark theme</span>
      <span className="in-dark">Light theme</span>
    </span>
    <svg viewBox="0 0 72 36" width="72" height="36" aria-hidden>
      <rect className="track" x="1" y="1" width="70" height="34" rx="17" />
      <circle className="thumb" cx="18" cy="18" r="13" />
      <g className="sun">
        <circle cx="18" cy="18" r="3.8" />
        <path d="M24.3 18.0L26.8 18.0 M22.5 22.5L24.2 24.2 M18.0 24.3L18.0 26.8 M13.5 22.5L11.8 24.2 M11.7 18.0L9.2 18.0 M13.5 13.5L11.8 11.8 M18.0 11.7L18.0 9.2 M22.5 13.5L24.2 11.8" />
      </g>
      <path className="moon" d="M54 10.8A7.2 7.2 0 1 0 61.2 18A5.6 5.6 0 0 1 54 10.8Z" />
    </svg>
  </button>
);

export function Header() {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const home = path === "/";
  // True once the page title has gone under the header. Home and the one-page view open with the name
  // as their title, so there the header shows the name only from then on.
  const [past, setPast] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(
      ([title]) => setPast(!title.isIntersecting && title.boundingClientRect.bottom <= 72),
      { rootMargin: "-72px 0px 0px" },
    );
    const title = document.querySelector("h1");
    if (title) watch.observe(title);
    return () => watch.disconnect();
  }, [path]);
  // How the next page comes in: pulled in by the thread from the side its name is on in the menu. It fades in where
  // React leaves that out: between projects, with the browser's own Back button, and in browsers that can't.
  const from = useRef(path);
  const back = useRef(false);
  useEffect(() => {
    const pop = () => void (back.current = true);
    addEventListener("popstate", pop);
    return () => removeEventListener("popstate", pop);
  }, []);
  useLayoutEffect(() => {
    if (from.current === path) return;
    const [old, now] = [from.current, path].map((p) => Math.max(0, PAGES.findIndex((page) => page.href === p)));
    const pulled = old !== now && !back.current && "startViewTransition" in document;
    document.documentElement.dataset.moved = !pulled ? "fade" : now > old ? "on" : "back";
    from.current = path;
    back.current = false;
  }, [path]);
  const inProject = path.startsWith("/projects/");
  const current = (href: string) => (href === path || (href === "/" && inProject) ? "page" : undefined);
  const close = () => menu.current?.close();

  return (
    <header
      className={`fixed inset-x-0 top-0 z-20 flex h-14 items-center justify-between gap-4 bg-mist px-5 font-bold sm:h-18 sm:px-10 lg:px-14 xl:font-normal stitched-below print:hidden ${past ? "" : "[background-size:100%_0]"}`}
    >
      <Link
        href="/"
        className={`pick py-2 font-narrow text-24 font-bold max-sm:hidden xl:text-28 ${(home || path === "/overview/") && !past ? "sm:invisible sm:opacity-0" : ""}`}
      >
        {NAME}
      </Link>
      {home ? (
        <DownloadCV className="pick py-3 sm:hidden" />
      ) : (
        <Link href="/" className="pick py-3 sm:hidden">
          {inProject ? "All projects" : "Home"}
        </Link>
      )}

      <nav aria-label="Pages" className="flex items-center gap-8 max-xl:hidden">
        {PAGES.map((p) => (
          <Link key={p.name} href={p.href} aria-current={current(p.href)} className="pick py-3">
            {p.name}
          </Link>
        ))}
        <Theme />
        <DownloadCV />
      </nav>

      <div className="flex items-center gap-6 xl:hidden">
        <button type="button" className="pick py-3" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          Menu
        </button>
        <DownloadCV className="button solid max-sm:hidden" />
      </div>

      <dialog
        ref={menu}
        aria-label="Menu"
        className="m-0 h-dvh max-h-none w-full max-w-none bg-paper px-5 pb-8 text-ink sm:px-10"
      >
        <div className="flex h-14 items-center justify-between gap-4 sm:h-18">
          <p>{NAME}</p>
          <button type="button" className="pick py-3" onClick={close}>
            Close
          </button>
        </div>
        <nav aria-label="Pages" className="mt-5 grid justify-items-start gap-6">
          {PAGES.map((p) => (
            <Link
              key={p.name}
              href={p.href}
              aria-current={current(p.href)}
              onClick={close}
              className="pick py-0.5 font-narrow text-40"
            >
              {p.name}
            </Link>
          ))}
        </nav>
        <div className="stitched mt-7 grid justify-items-start gap-4 pt-5">
          <div className="flex w-full items-center justify-between">
            <p>Theme</p>
            <Theme />
          </div>
          <DownloadCV />
        </div>
      </dialog>
    </header>
  );
}
