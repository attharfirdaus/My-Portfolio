"use client";

import Link from "next/link";
import { useState } from "react";
import { LANGUAGES, LEVELS, PLACES, skills, usedIn, type Skill } from "@/content/cv";
import { smooth } from "@/lib/site";
import { down, type Pt } from "@/lib/thread";
import { Rope } from "../Rope";

const SIDE = down(25, 0, 900, 14, 3);
const THREAD: Pt[] = [[314, 0], [314, 20], [317, 70], [311, 130], [315, 200], [314, 400], [312, 600], [317, 670], [314, 720], [314, 740]];
/** From the port of a device to the thread, in a box 314 wide that starts at the top of its row. */
const cable = (port: number): Pt[] => [[151, port], [159, port + 3], [191, port + 24], [238, port + 30], [290, port + 26], [314, port + 22]];

const ROW = "grid lg:grid-cols-[calc(220*var(--u))_1fr]";
const LEVEL = "font-narrow text-24 font-bold lg:text-28 xl:text-32";
const WORDS = "grid-cols-2 gap-x-6 content-start sm:max-lg:grid lg:grid lg:grid-cols-3";

/** Decoration. Loaded lazily so the browser skips the picture of the other theme. */
const Device = ({ place, lit }: { place: number; lit: boolean }) =>
  ["light", "dark"].map((theme) => (
    // eslint-disable-next-line @next/next/no-img-element -- a static export has no image server
    <img key={theme} className={`in-${theme} absolute inset-0 size-full`} src={`/art/places-${theme}.svg#p${place}-${lit ? "on" : "off"}`} width={150} height={150} alt="" loading="lazy" />
  ));

/** Four eyelets with a knot in as many as the level. Decoration: the word is always written next to it. */
const Knots = ({ level }: Pick<Skill, "level">) => (
  <span aria-hidden className="flex gap-2.25 [print-color-adjust:exact]">
    {LEVELS.map((l, i) => (
      <span key={l} className="eyelet relative size-5.5">
        {i < LEVELS.length - LEVELS.indexOf(level) && <span data-near="" className="knot inset-0.5" />}
      </span>
    ))}
  </span>
);

/** The five places on the left of the thread. The ones where the picked skill was used are lit and plugged in. */
const Places = ({ used }: { used: number[] }) => (
  <ul className="mt-4 max-lg:hidden">
    {PLACES.map((p, i) => {
      const lit = used.includes(i);
      return (
        <li key={p.name} data-near="" data-scroll="" className="relative h-[max(calc(122*var(--u)),106px)] [--from:0_0] [--to:0_0]">
          <span className="absolute top-[calc(-6*var(--u))] -left-[calc(14*var(--u))] size-[calc(150*var(--u))]">
            <Device place={i} lit={lit} />
          </span>
          <div className="relative ml-[calc(118*var(--u))] w-[calc(122*var(--u))] leading-6 xl:pt-[calc(24*var(--u))] xl:text-18/6">
            {lit ? (
              <Link href={p.href} className="dotted inline-block py-2.5 font-bold underline-offset-4">
                {p.name}
              </Link>
            ) : (
              <p className="py-2.5 text-muted">{p.name}</p>
            )}
            {lit && <p className="-mt-2 text-base/5.5 text-muted">{i === 4 ? "Taught here" : "Used here"}</p>}
          </div>
          {lit && (
            <div className="pointer-events-none absolute top-0 -left-[calc(56*var(--u))] h-[calc(160*var(--u))] w-[calc(314*var(--u))]">
              <Rope className="[--rope:5px]" frame={[314, 160]} paths={[cable(i === 3 ? 109 : 116)]} />
              <span className="knot -right-2.25 size-4.5" style={{ top: `calc(${i === 3 ? 131 : 138} * var(--u) - 9px)` }} />
            </div>
          )}
        </li>
      );
    })}
  </ul>
);

export function Skills() {
  const [picked, pick] = useState("Fullstack development");
  const used = skills.find((s) => s.name === picked)!.used!;
  return (
    <div className="relative pr-5 pb-10 pl-(--cx) lg:grid lg:grid-cols-[calc(328*var(--u))_1fr] lg:px-[calc(56*var(--u))] lg:pt-14 lg:pb-11">
      <div className="absolute inset-y-0 left-0 w-[calc(2*var(--tx))] lg:hidden">
        <Rope frame={[50, 900]} paths={[SIDE]} dye={SIDE} />
      </div>
      <div className="absolute inset-y-0 left-0 w-[calc(628*var(--u))] max-lg:hidden">
        <Rope frame={[628, 740]} paths={[THREAD]} dye={THREAD} />
      </div>
      <div className="relative">
        <h2 data-scroll="" id="skills" className="scroll-mt-6 pt-10 font-narrow text-40 font-bold lg:pt-0 lg:text-56 xl:text-72">
          Skills
        </h2>
        <Places used={used} />
      </div>
      <div className="relative">
        <p data-scroll="" className="mb-5 text-muted lg:hidden">
          Where I used a skill is written under it.
        </p>
        <p data-scroll="" className="mt-7 mb-6 text-18 text-muted max-lg:hidden">
          Pick an underlined skill. The places where I used it light up.
        </p>
        {LEVELS.map((level) => (
          <div key={level} data-scroll="" className={`unroll stitched pt-3.5 pb-4 lg:min-h-27 lg:py-3 ${ROW}`}>
            <div className="mb-2 flex items-center justify-between lg:mb-0 lg:block lg:pt-1">
              <h3 className={`lg:mb-2.5 ${LEVEL}`}>{level}</h3>
              <Knots level={level} />
            </div>
            <ul className={WORDS}>
              {skills
                .filter((s) => s.level === level)
                .map((s) => (
                  <li
                    key={s.name}
                    className={`text-18 lg:text-base xl:text-20 ${s.used ? "mb-3 lg:mb-0" : "max-sm:inline max-sm:not-last:after:content-[',_'] lg:flex lg:min-h-11 lg:items-center"}`}
                  >
                    {s.used ? (
                      <>
                        <button
                          type="button"
                          aria-pressed={s.name === picked}
                          onClick={() => smooth(() => pick(s.name))}
                          className="dotted relative min-h-11 text-left font-bold aria-pressed:decoration-transparent max-lg:hidden"
                        >
                          {s.name}
                          {s.name === picked && (
                            <span className="absolute inset-x-0 bottom-0 h-2">
                              <Rope near className="[--rope:8px]" frame={[100, 8]} paths={[[[0, 3], [35, 4.5], [70, 2.5], [100, 3.5]]]} />
                            </span>
                          )}
                        </button>
                        <p className="font-bold lg:hidden">{s.name}</p>
                        <p className="text-base text-muted lg:[.js_&]:hidden">{usedIn(s.used).replace("Used in ", "")}</p>
                      </>
                    ) : (
                      s.name
                    )}
                  </li>
                ))}
            </ul>
          </div>
        ))}
        <div data-scroll="" className={`unroll stitched pt-3.5 lg:py-3 ${ROW}`}>
          <h3 className={`mb-2 lg:mb-0 lg:pt-1 ${LEVEL}`}>Languages</h3>
          <ul className={WORDS}>
            {LANGUAGES.map((l) => (
              <li key={l} className="text-18 lg:flex lg:min-h-11 lg:items-center lg:text-base xl:text-20">
                {l}
              </li>
            ))}
          </ul>
        </div>
        <div className="stitched h-0.5 max-lg:hidden" />
        <p aria-live="polite" className="sr-only max-lg:hidden">
          {usedIn(used)}
        </p>
      </div>
    </div>
  );
}
