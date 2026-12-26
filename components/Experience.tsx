"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { achievements, education, organizations, work, type Entry } from "@/content/cv";
import { project } from "@/content/projects";
import { smooth } from "@/lib/site";
import { along, down } from "@/lib/thread";
import { Photos } from "./Photos";
import { Rope } from "./Rope";

const all = [...education, ...work, ...organizations];

// The timeline is drawn on a frame 1440 wide: 209 for a year, 2022 at 336.5.
const FRAME = 1440;
const YEARS = [2022, 2023, 2024, 2025, 2026];
const at = (year: number) => 232 + (year - 2021.5) * 209;
const percent = (x: number) => `${(x / FRAME) * 100}%`;
/** Height of each strand, and of its name, from the top of the timeline. */
const LANE: Record<string, [label: number, strand: number]> = {
  brawijaya: [116, 178],
  itb: [116, 178],
  filkom: [216, 278],
  dibimbing: [216, 278],
  sayang: [216, 278],
  cakrawala: [296, 318],
  "feel-it": [354, 416],
  raion: [354, 416],
};
const ROWS = [
  { name: "Education", top: 140 },
  { name: "Work experience", top: 226 },
  { name: "Organizations", top: 374 },
  { name: "Achievements and courses", top: 456 },
];

function Strand({ entry, on, pick }: { entry: Entry; on: boolean; pick: () => void }) {
  const [label, y] = LANE[entry.id];
  const start = at(entry.from[0] + (entry.from[1] - 1) / 12) + 6;
  const end = entry.to ? at(entry.to[0] + entry.to[1] / 12) - 6 : FRAME;
  const beside = entry.id === "cakrawala"; // its name has no room above the strand
  const right = start > 1100;
  const width = end - start;
  const size = on ? 26 : 20;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={pick}
      className={`group absolute whitespace-nowrap ${right ? "text-right" : "text-left"}`}
      style={{ left: percent(start), width: percent(width), top: label, height: y - label + 22 }}
    >
      <span
        className={`absolute flex ${beside ? "bottom-2 left-full gap-8 pl-6" : `top-0 flex-col ${right ? "items-end" : "items-start"}`}`}
        style={right ? { right: entry.to ? 0 : 56 } : beside ? undefined : { left: 0 }}
      >
        <span className="pick font-bold decoration-2 underline-offset-4">{entry.name}</span>
        <span className="text-muted">{entry.short}</span>
      </span>
      <span className="absolute inset-x-0 h-7.5" style={{ top: y - label - 15 }}>
        <Rope
          className={on ? "[--rope:14px]" : "undyed [--rope:11px]"}
          frame={[width, 30]}
          paths={[along(width, 15, width < 150 ? 2.5 : 4)]}
        />
        {[0, 100].slice(0, entry.to ? 2 : 1).map((x) => (
          <span
            key={x}
            className={`knot top-1/2 -translate-1/2 ${on ? "" : "undyed"}`}
            style={{ left: `${x}%`, width: size, height: size }}
          />
        ))}
      </span>
    </button>
  );
}

const Points = ({ entry }: { entry: Entry }) => (
  <ul className="points">
    {entry.gpa && <li>GPA {entry.gpa} out of 4.00.</li>}
    {entry.points.map((p) => (
      <li key={p}>{p}</li>
    ))}
  </ul>
);

const Opens = ({ entry }: { entry: Entry }) =>
  entry.projects && (
    <div className="mt-5 flex flex-wrap gap-3">
      {entry.projects.map((slug) => (
        <Link key={slug} href={`/projects/${slug}/`} className="button outline-line">
          Open {project(slug).name}
        </Link>
      ))}
    </div>
  );

function Timeline() {
  const [picked, pick] = useState("sayang");
  useEffect(() => {
    const id = location.hash.slice(1);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    if (id in LANE) pick(id);
  }, []);
  const entry = all.find((e) => e.id === picked)!;
  return (
    <div className="max-xl:hidden">
      <div className="relative h-135 overflow-hidden">
        <p className="absolute top-9.5 left-82 text-18">Pick a strand to read about it.</p>
        {YEARS.map((y) => (
          <span
            key={y}
            className="absolute top-18.5 h-8 -translate-x-1/2 text-muted after:absolute after:bottom-0 after:left-1/2 after:h-2 after:w-0.5 after:bg-line"
            style={{ left: percent(at(y)) }}
          >
            {y}
          </span>
        ))}
        {[106, 202, 344, 440].map((y) => (
          <div key={y} className="stitched absolute inset-x-14 h-0.5" style={{ top: y }} />
        ))}
        {ROWS.map((r) => (
          <h2 key={r.name} className="absolute left-14 w-33 text-18/6 font-bold" style={{ top: r.top }}>
            {r.name}
          </h2>
        ))}
        {all.map((e) => (
          <Strand key={e.id} entry={e} on={e.id === picked} pick={() => smooth(() => pick(e.id))} />
        ))}
        {achievements.map((a, i) => (
          <p
            key={a.name}
            className="woven absolute bg-ink px-9 leading-8 font-bold text-mist"
            style={{ left: percent(at(2023)), top: 452 + i * 40 }}
          >
            {a.name}. {a.detail}
          </p>
        ))}
      </div>
      <section aria-live="polite" className="grid min-h-72 grid-cols-[1fr_1fr_376px] gap-x-10 bg-paper px-14 pt-6 pb-14">
        <div>
          <h2 className="font-narrow text-40 font-bold">{entry.name}</h2>
          <p className="mt-2 text-18 font-bold">{entry.role}</p>
          <p className="mt-1 text-muted">
            {entry.dates}, {entry.city}
          </p>
          <Opens entry={entry} />
        </div>
        <div className="pt-1 text-18">
          <Points entry={entry} />
        </div>
        <Photos key={entry.id} id={entry.id} name={entry.name} className="pt-1" />
      </section>
    </div>
  );
}

const GROUPS = [
  ["Work experience", work],
  ["Education", education],
  ["Organizations", organizations],
] as const;

function List() {
  const [reading, read] = useState("sayang");
  useEffect(() => {
    const list = GROUPS.flatMap(([, entries]) => entries.map((e) => document.getElementById(e.id)!));
    // The strand being read is the last one that starts above a line 40% down the screen.
    // Near the end of the page the line sinks to the bottom, so the last strands get their turn on tall screens too.
    const update = () => {
      const left = document.documentElement.scrollHeight - innerHeight - scrollY;
      const line = Math.max(innerHeight * 0.4, innerHeight - left);
      read((list.findLast((el) => el.getBoundingClientRect().top < line) ?? list[0]).id);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);
  const row = "stitched grid gap-x-8 gap-y-5 py-8 first:bg-none first:pt-4 md:grid-cols-[180px_1fr]";
  return (
    <div className="px-5 pb-10 sm:px-10 lg:px-14 xl:hidden">
      {GROUPS.map(([name, entries]) => (
        <section key={name} className={row}>
          <h2 className="font-narrow text-32 font-bold">{name}</h2>
          <div className="grid max-w-160 gap-8">
            {entries.map((e) => (
              <article key={e.id} id={e.id} className="relative scroll-mt-6 pl-11">
                <div className="absolute inset-y-0 left-0 w-8">
                  <Rope
                    className={`[--rope:11px] ${e.id === reading ? "" : "undyed"}`}
                    frame={[32, 300]}
                    paths={[down(16, 12, 296, 8, 3)]}
                  />
                  <span className={`knot top-0 left-1 size-6 ${e.id === reading ? "" : "undyed"}`} />
                </div>
                <p className="text-muted">
                  {e.dates}, {e.city}
                </p>
                <h3 className="font-narrow text-28 font-bold">{e.name}</h3>
                <p className="mb-2 font-bold">{e.role}</p>
                <Points entry={e} />
                <Opens entry={e} />
                <Photos id={e.id} name={e.name} single className="mt-5 max-w-76.5" />
              </article>
            ))}
          </div>
        </section>
      ))}
      <section className={row}>
        <h2 className="font-narrow text-32 font-bold">Achievements and courses</h2>
        <ul className="grid gap-4">
          {achievements.map((a) => (
            <li key={a.name}>
              <p className="text-18 font-bold">{a.name}</p>
              <p className="text-muted">{a.detail}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function Experience() {
  return (
    <main className="pt-14 sm:pt-18">
      <h1 className="px-5 font-narrow text-56 font-bold max-xl:pt-2 sm:px-10 lg:px-14 xl:absolute xl:top-21.5 xl:z-1">
        Experience
      </h1>
      <Timeline />
      <List />
    </main>
  );
}
