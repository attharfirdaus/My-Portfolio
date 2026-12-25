"use client";

import { useEffect, useId, useRef, useState } from "react";
import { toPath, twist, type Pt } from "@/lib/thread";

/**
 * Thread drawn as SVG and stretched over its box. `frame` is the size the points were drawn at.
 * The server sends a plain line; the twist is added once the real size is known.
 */
export function Rope({
  paths,
  frame,
  dye,
  near,
  className = "",
}: {
  paths: readonly (readonly Pt[])[];
  frame: readonly [number, number];
  /** Part of the main thread of the one-page view: undyed, and dyed along this way as the page scrolls. */
  dye?: readonly Pt[];
  /** Hangs from the main thread, and is dyed when the thread beside it is. */
  near?: boolean;
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const id = useId();
  const [size, setSize] = useState<{ w: number; h: number; rope: number }>();

  useEffect(() => {
    const el = svg.current!;
    const watch = new ResizeObserver(([{ contentRect }]) => {
      const { width: w, height: h } = contentRect;
      if (w && h) setSize({ w, h, rope: parseFloat(getComputedStyle(el).getPropertyValue("--rope")) });
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const [w, h] = size ? [size.w, size.h] : frame;
  const fit = (p: readonly Pt[]) => p.map(([x, y]): Pt => [(x * w) / frame[0], (y * h) / frame[1]]);
  const lines = paths.map(fit);
  const d = lines.map(toPath).join("");
  const twists = size && lines.map((l) => twist(l, size.rope));
  const strand = (
    <>
      <path className="edge" d={d} />
      <path className="body" d={d} />
      {twists && (
        <>
          <path className="twist" d={twists.map((t) => t.groove).join("")} />
          <path className="light" d={twists.map((t) => t.light).join("")} />
        </>
      )}
    </>
  );
  return (
    <svg
      ref={svg}
      className={`rope ${className}`}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      aria-hidden
      data-dye={dye && ""}
      data-near={near ? "" : undefined}
    >
      {dye && (
        <>
          <g className="undyed">{strand}</g>
          <mask id={id} maskUnits="userSpaceOnUse" x={-60} y={-60} width={w + 120} height={h + 120}>
            <path className="route" pathLength={1} d={toPath(fit(dye))} />
          </mask>
        </>
      )}
      <g mask={dye && `url(#${id})`}>{strand}</g>
    </svg>
  );
}
