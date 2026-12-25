"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { projects, type Project } from "@/content/projects";
import { portIn, portOut, SCENES } from "@/lib/layout";
import { down, type Pt } from "@/lib/thread";
import { Photos } from "../Photos";
import { Rope } from "../Rope";

/** Where the thread leaves the last device, on the 1000 x 900 drawing. */
const TAIL: Record<Project["slug"], Pt[]> = {
  sayang: [[742, 712], [706, 800], [560, 846], [400, 838]],
  "lms-hphc": [[944, 620], [880, 736], [660, 800], [440, 806]],
  "paud-connect": [[922, 742], [850, 820], [620, 850], [420, 836]],
  "dark-mode": [[950, 706], [890, 796], [660, 842], [430, 830]],
};

/** The thread through one system. `at` puts a point of the drawing on the frame, `enter` gets the height of the first port. */
function threads(slug: Project["slug"], at: (p: Pt) => Pt, enter: (port: number) => Pt[], end: Pt[]) {
  const { devices, links, pixel } = SCENES[slug];
  const on = (p: readonly [number, number, number]) => at(pixel([...p]));
  const [x, y, z] = portIn(devices[0]);
  const [ox, oy, oz] = portOut(devices.at(-1)!);
  const paths = [
    [...enter(on([x, y, z])[1]), on([x - 0.15, 0.05, z + 0.62]), on([x, y - 0.03, z + 0.2]), on([x, y, z])],
    ...links.map((l) => l.map(on)),
    [on([ox, oy, oz]), on([ox + 0.2, oy - 0.04, oz]), ...TAIL[slug].map(at), ...end],
  ];
  return { paths, dye: paths.flat() };
}

/** Wide screens: the drawing at 86%, 70 from the left and 250 from the top of a section of 1440 x 1040. */
const wide = (slug: Project["slug"]) =>
  threads(
    slug,
    ([x, y]) => [70 + 0.86 * x, 250 + 0.86 * y],
    (y) => [[62, 0], [62, 60], [54, 200], [62, y - 160], [54, y - 50], [68, y + 42]],
    [[356, 980], [318, 1012], [314, 1040]],
  );
/** Narrow ones: the drawing fills the width, and the thread comes and goes at the left edge. */
const narrow = (slug: Project["slug"]) =>
  threads(
    slug,
    (p) => p,
    (y) =>
      slug === "dark-mode"
        ? [[62, 0], [62, 20], [54, 80], [62, 240], [44, 390], [40, y - 20]]
        : [[62, 0], [62, 20], [56, 70], [58, 190], [48, y - 60], [56, y + 60]],
    [[190, 838], [92, 850], [62, 880], [62, 900]],
  );

const straight = (height: number, amp = 0) => {
  const path = down(25, 0, height, 8, amp);
  return { paths: [path], dye: path };
};
const EDGE = "absolute inset-y-0 left-0 w-[calc(2*var(--tx))] lg:hidden";

export function Projects() {
  const [open, setOpen] = useState(0);
  return (
    <div className="relative lg:min-h-[calc(1040*var(--u))]">
      <div className="relative pt-10 pr-5 pl-(--cx) lg:pt-[calc(48*var(--u))] lg:pr-[calc(56*var(--u))] lg:pl-[calc(128*var(--u))]">
        <div className={EDGE}>
          <Rope frame={[50, 260]} {...straight(260, 3)} />
        </div>
        <h2 data-scroll="" id="projects" className="scroll-mt-6 font-narrow text-40 font-bold lg:text-56 xl:text-72">
          Projects
        </h2>
        <p data-scroll="" className="mt-1 still:hidden text-muted [--delay:80ms] lg:text-18">Pick one to see how its parts connect.</p>
        <ul className="mt-6 grid grid-cols-2 still:hidden gap-x-4 gap-y-2 md:grid-cols-4 lg:gap-x-[calc(24*var(--u))]">
          {projects.map((p, i) => (
            <li key={p.slug} data-scroll="" style={{ "--delay": `${i * 60}ms` } as CSSProperties}>
              <h3 className="h-full">
                <button
                  type="button"
                  aria-pressed={i === open}
                  onClick={() => setOpen(i)}
                  className="group stitched relative flex size-full flex-col pt-4 pb-3 text-left"
                >
                  <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-ink transition-transform duration-400 ease-(--ease) group-aria-pressed:scale-x-100" />
                  <span className="fade block font-narrow text-28 font-bold text-muted group-hover:text-ink group-aria-pressed:text-ink lg:text-32 xl:text-40">
                    {p.name}
                  </span>
                  <span className="mt-0.5 block text-base/5.5 font-normal text-muted">{p.kind}</span>
                </button>
              </h3>
            </li>
          ))}
        </ul>
      </div>

      {/* All four share one place. The one that leaves shrinks, so what is below moves up once and never bounces. */}
      <div className="grid [interpolate-size:allow-keywords] still:block">
        {projects.map((p, i) => (
          <article
            key={p.slug}
            aria-label={p.name}
            className={`col-start-1 row-start-1 min-w-0 duration-400 ease-(--ease) max-lg:overflow-y-clip still:visible still:relative still:h-auto still:opacity-100 lg:still:min-h-[calc(1040*var(--u))] ${
              i === open ? "transition-[opacity,visibility]" : "invisible h-0 opacity-0 transition-[opacity,visibility,height]"
            }`}
          >
            <div className="pointer-events-none relative aspect-1000/900 w-full lg:absolute lg:top-[calc(250*var(--u))] lg:left-[calc(70*var(--u))] lg:w-[calc(860*var(--u))]">
              {/* eslint-disable-next-line @next/next/no-img-element -- a static export has no image server */}
              <img src={`/art/${p.slug}-dark.svg`} width={1000} height={900} alt="" loading="lazy" data-scroll="" className="size-full [--from:0_0] [--to:0_0]" />
              <Rope className="lg:hidden" frame={[1000, 900]} {...narrow(p.slug)} />
            </div>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[calc(1040*var(--u))] max-lg:hidden">
              <Rope frame={[1440, 1040]} {...wide(p.slug)} />
            </div>
            <div className="relative pr-5 pb-12 pl-(--cx) md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:grid-rows-[auto_1fr] md:max-lg:gap-x-8 lg:pt-[calc(64*var(--u))] lg:pr-[calc(56*var(--u))] lg:pb-10 lg:pl-[calc(968*var(--u))]">
              <div className={EDGE}>
                <Rope className="flat" frame={[50, 600]} {...straight(600, 3)} />
              </div>
              <div className="pt-3 lg:pt-0">
                <p className="mb-2 hidden font-narrow text-32 font-bold still:block">{p.name}</p>
                <p className="text-18 xl:text-20">{p.summary}</p>
                <p className="mt-2 text-muted">
                  {p.stack}
                  <br />
                  {p.dates}
                </p>
              </div>
              <Photos id={p.slug} name={p.name} className="mt-5 max-w-104 px-1 md:max-lg:row-span-2 md:max-lg:mt-3" />
              <Link href={`/projects/${p.slug}/`} className="button outline-line mt-5 self-start justify-self-start">
                Open {p.name}
              </Link>
            </div>
          </article>
        ))}
      </div>
      {/* When the text is longer than the drawing, the thread goes on down. */}
      <div className="absolute top-[calc(1040*var(--u))] bottom-0 left-0 w-[calc(628*var(--u))] max-lg:hidden">
        <Rope className="flat" frame={[50, 100]} {...straight(100)} />
      </div>
    </div>
  );
}
