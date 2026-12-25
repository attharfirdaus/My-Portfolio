"use client";

import Link from "next/link";
import { useState } from "react";
import { LANGUAGES, LEVELS, PLACES, skills, usedIn } from "@/content/cv";
import type { Pt } from "@/lib/thread";
import { Holes } from "./Holes";
import { Rope } from "./Rope";

const used = skills.filter((s) => s.used);
const other = LEVELS.map((level) => ({
  level,
  names: skills.filter((s) => !s.used && s.level === level).map((s) => s.name),
}));

const [W, H] = [378, 704];
/** Rows of 48 with a gap of 4, and 14 more where the level changes. */
const left = (i: number) => 26 + 52 * i + 14 * LEVELS.indexOf(used[i].level);
const right = (i: number) => 112 + 120 * i;

/** A wire hangs a little between its two ports. */
function wire(from: number, to: number): Pt[] {
  const [a, b] = [left(from), right(to)];
  return Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    const s = 1 - t;
    return [
      3 * s * s * t * 150 + 3 * s * t * t * 230 + t ** 3 * W,
      s ** 3 * a + 3 * s * s * t * (a + 34) + 3 * s * t * t * (b + 34) + t ** 3 * b,
    ];
  });
}

function PatchPanel() {
  const [picked, pick] = useState(used.findIndex((s) => s.name === "Fullstack development"));
  const wires = used.map((s, i) => s.used!.map((to) => wire(i, to)));
  return (
    <div className="grid h-176 grid-cols-[minmax(270px,324px)_minmax(200px,1fr)_196px] gap-x-2">
      <ul className="relative">
        {used.map((s, i) => (
          <li key={s.name} className="absolute inset-x-0" style={{ top: left(i) - 24 }}>
            <button
              type="button"
              aria-pressed={i === picked}
              onClick={() => pick(i)}
              className="pick flex h-12 w-full items-center justify-between rounded-md px-3.5 text-left aria-pressed:bg-ink aria-pressed:text-mist aria-pressed:no-underline"
            >
              <span className="leading-5.5">
                <span className="block text-18/6 font-bold">{s.name}</span>
                <span className={`fade ${i === picked ? "" : "text-muted"}`}>{s.level}</span>
              </span>
              <Holes level={s.level} />
            </button>
          </li>
        ))}
      </ul>
      <div className="relative" aria-hidden>
        {[used.map((_, i) => left(i)), PLACES.map((_, i) => right(i))].map((ports, side) => (
          <div
            key={side}
            className={`absolute w-12 rounded-md border-t-7 border-(--case-top) bg-(--case) ${side ? "right-0" : "left-0"}`}
            style={{ top: ports[0] - 34, height: ports.at(-1)! - ports[0] + 68 }}
          >
            {ports.map((y) => (
              <span key={y} className="eyelet absolute left-2.5 size-7" style={{ top: y - ports[0] + 13 }} />
            ))}
          </div>
        ))}
        <div className="absolute inset-y-0 right-6 left-6">
          <Rope className="undyed [--rope:4px]" frame={[W, H]} paths={wires.flat()} />
          {wires.map((paths, i) => (
            <Rope key={i} className={`fade [--rope:10px] ${i === picked ? "" : "opacity-0"}`} frame={[W, H]} paths={paths} />
          ))}
        </div>
      </div>
      <ul className="relative">
        {PLACES.map((p, i) => {
          const on = used[picked].used!.includes(i);
          return (
            <li key={p.name} className="absolute left-2 whitespace-nowrap" style={{ top: right(i) - 22 }}>
              <Link
                href={p.href}
                className={`pick block py-2 text-20 ${on ? "font-bold decoration-current decoration-solid" : "text-muted"}`}
              >
                {p.name}
              </Link>
              {i === 4 && <p className="-mt-2 text-muted">Taught as lecturer assistant</p>}
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="sr-only">
        {used[picked].name}. {usedIn(used[picked].used!)}
      </p>
    </div>
  );
}

export function Skills() {
  return (
    <main className="px-5 pt-14 pb-14 sm:px-10 sm:pt-18 lg:px-14">
      <div className="flex flex-wrap items-baseline gap-x-12 pt-2 lg:pt-4">
        <h1 className="font-narrow text-56 font-bold">Skills</h1>
        <p className="text-18 max-lg:hidden">Pick a skill to see where I used it.</p>
      </div>
      <div className="mt-4 xl:mt-8 xl:grid xl:grid-cols-[1fr_minmax(240px,294px)] xl:gap-10">
        <div className="max-lg:hidden">
          <PatchPanel />
        </div>
        <ul className="sm:columns-2 sm:gap-12 lg:hidden">
          {used.map((s) => (
            <li key={s.name} className="stitched break-inside-avoid pt-3.5 pb-3">
              <p className="flex items-center justify-between gap-4 text-18/6 font-bold">
                {s.name}
                <Holes level={s.level} />
              </p>
              <p>{s.level}</p>
              <p className="text-muted">{usedIn(s.used!)}</p>
            </li>
          ))}
        </ul>
        <div className="stitched pt-6 max-lg:mt-2 max-xl:grid max-xl:gap-x-12 max-xl:gap-y-6 max-xl:sm:grid-cols-[1fr_auto] lg:max-xl:mt-6 xl:bg-none xl:pt-0">
          <section>
            <h2 className="font-narrow text-32 font-bold">Other skills</h2>
            <dl className="mt-3 grid gap-4 lg:max-xl:grid-cols-2">
              {other.map(({ level, names }) => (
                <div key={level}>
                  <dt className="flex items-center">
                    <span className="w-26 text-muted">{level}</span>
                    <Holes level={level} />
                  </dt>
                  <dd className="text-18">{names.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="xl:mt-6 xl:border-t-2 xl:border-dashed xl:border-line xl:pt-5">
            <h2 className="font-narrow text-32 font-bold">Languages</h2>
            {LANGUAGES.map((l) => (
              <p key={l} className="mt-1 text-18">
                {l}
              </p>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
