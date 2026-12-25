"use client";

import { useRef, useState } from "react";
import { photos } from "@/content/photos";

type Props = {
  /** Project slug or experience id. */
  id: string;
  name: string;
  /** One print that opens the rest, where a whole pile would be too much. */
  single?: boolean;
  className?: string;
};

/** A pile of prints. Next puts the top one at the back; a press on it opens the large view. */
export function Photos({ id, name, single, className = "" }: Props) {
  const shots = photos[id] ?? [];
  const n = shots.length;
  // run: presses in a row, above 0 for Next and below 0 for Previous. Prints from earlier presses keep their
  // animation, so a quick second press does not cut it short.
  const [{ at, run }, set] = useState({ at: 0, run: 0 });
  const viewer = useRef<HTMLDialogElement>(null);
  if (!n) return null;

  const go = (d: 1 | -1) => set({ at: (at + d + n) % n, run: run * d > 0 ? run + d : d });
  const count = n > 1 && `${at + 1} of ${n}`;
  const caption = shots[at].caption;
  const picture = (i: number, fit: string, sizes: string) => {
    const shot = shots[i];
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a static export has no image server
      <img
        src={`/photos/${shot.file}.webp`}
        srcSet={shot.width > 800 ? `/photos/${shot.file}-800.webp 800w, /photos/${shot.file}.webp ${shot.width}w` : undefined}
        sizes={sizes}
        width={shot.width}
        height={shot.height}
        alt={shot.caption}
        loading="lazy"
        className={fit}
        style={{ objectPosition: `50% ${shot.top ?? 50}%` }}
      />
    );
  };
  const turn = (style: string) =>
    n > 1 &&
    ([["Previous", -1], ["Next", 1]] as const).map(([label, d]) => (
      <button key={label} type="button" className={style} onClick={() => go(d)}>
        {label}
      </button>
    ));

  return (
    <div className={className}>
      <div className="grid *:col-start-1 *:row-start-1">
        {shots.map((_, i) => {
          const depth = (i - at + n) % n;
          if (single && depth) return null;
          const moved = depth >= n - Math.min(run, n - 1) ? "tuck" : depth < Math.min(-run, n - 1) ? "draw" : "";
          return (
            <button
              key={i}
              type="button"
              inert={depth > 0}
              aria-label={`Open photo ${i + 1} of ${name}`}
              className={`print ${single ? "single" : moved}`}
              data-depth={Math.min(depth, 3)}
              style={{ zIndex: n - depth }}
              onClick={() => viewer.current?.showModal()}
            >
              {picture(i, "block aspect-16/10 w-full object-cover", "376px")}
            </button>
          );
        })}
      </div>
      {!single && (
        <div className="mt-3 flex items-center justify-between gap-4">
          <p aria-live="polite" className="-my-1 text-muted">
            {count && `${count}. `}
            {caption}
          </p>
          <div className="flex gap-6">{turn("dotted min-h-11")}</div>
        </div>
      )}
      <dialog
        ref={viewer}
        data-theme="dark"
        aria-label={`Photos of ${name}`}
        className="m-0 h-dvh max-h-none w-full max-w-none grid-rows-[auto_1fr_auto] gap-4 px-5 pt-2 pb-6 text-left font-sans open:grid sm:px-10 lg:px-14"
        onKeyDown={(e) => {
          const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
          if (d && n > 1) go(d as 1 | -1);
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <p className="flex flex-wrap items-baseline gap-x-4">
            <span className="font-narrow text-28 font-bold">{name}</span>
            <span className="text-muted">{count}</span>
          </p>
          <button type="button" className="pick py-3 font-bold" onClick={() => viewer.current?.close()}>
            Close
          </button>
        </div>
        {/* All of them are here, so turning fades from one to the other and never shows an empty screen. */}
        <div className="grid min-h-0 *:col-start-1 *:row-start-1">
          {shots.map((_, i) => (
            <div key={i} className={`relative transition-[opacity,visibility] duration-300 ${i === at ? "" : "invisible opacity-0"}`}>
              {picture(i, "absolute inset-0 size-full object-scale-down", "100vw")}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p aria-live="polite" className="text-18 max-sm:w-full">
            {caption}
          </p>
          <div className="flex gap-3">{turn("button outline-line")}</div>
        </div>
      </dialog>
    </div>
  );
}
