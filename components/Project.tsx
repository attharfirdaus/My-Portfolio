"use client";

import Link from "next/link";
import { projects, type Project } from "@/content/projects";
import { flipTheme, inFocus, useSite } from "@/lib/site";
import { Out } from "./Out";
import { justEnded } from "./Stage";
import { Photos } from "./Photos";
import { HiringFor, View } from "./View";

export function ProjectPage({ project }: { project: Project }) {
  const { scene, api, moving, focus, selected, status } = useSite();
  const next = projects[(projects.indexOf(projects.find((p) => p.slug === project.slug)!) + 1) % projects.length];
  const demo = project.slug === "dark-mode";

  function run(e: React.MouseEvent) {
    if (justEnded(e) || moving) return;
    if (demo) return flipTheme();
    useSite.setState({ selected: null });
    api?.trace();
  }

  return (
    <main className="pointer-events-none relative lg:grid lg:h-dvh lg:min-h-160 lg:grid-cols-[1fr_440px]">
      <div className="relative flex h-101 flex-col sm:h-145 lg:h-auto">
        <HiringFor className="pointer-events-auto z-1 mt-22 ml-14 self-start max-lg:hidden" />
        <View view={project.slug} className="mt-14 mb-6 grow sm:mt-18 sm:mb-0 lg:absolute! lg:inset-0 lg:mt-0" />
        <nav
          aria-label="Projects"
          className="stitched pointer-events-auto z-1 mt-auto mr-8 ml-14 flex justify-between gap-4 pb-8 max-lg:hidden"
        >
          {projects.map((p) => {
            const here = p.slug === project.slug;
            return (
              <Link
                key={p.slug}
                href={`/projects/${p.slug}/`}
                aria-current={here ? "page" : undefined}
                className={`pick border-t-4 pt-3 font-narrow text-24 font-bold ${here ? "border-ink no-underline" : "border-transparent text-muted"}`}
              >
                {p.name}
              </Link>
            );
          })}
        </nav>
        <p role="status" className="sr-only">
          {status}
        </p>
      </div>

      <div className="pointer-events-auto relative bg-paper px-5 pt-5 pb-10 max-lg:-mt-4 max-lg:rounded-t-2xl sm:max-lg:columns-2 sm:max-lg:gap-12 sm:max-lg:rounded-none sm:max-lg:px-10 sm:max-lg:pt-8 lg:mt-18 lg:overflow-y-auto lg:px-8 lg:pt-6">
        <div className="break-inside-avoid">
          <h1 className="font-narrow text-40 font-bold lg:text-56">{project.title ?? project.name}</h1>
          <p className="mt-1 text-muted">
            {project.role}, {project.dates}
          </p>
          <p className="mt-2 sm:text-18">{project.summary}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            {(demo || scene !== "failed") && (
              <button type="button" className="button red" disabled={!demo && scene === "loading"} onClick={run}>
                {project.action}
              </button>
            )}
            {project.link && (
              <Out className="button outline-line" href={project.link.href}>
                {project.link.label}
              </Out>
            )}
          </div>
        </div>

        <Photos id={project.slug} name={project.name} className="mt-6 break-inside-avoid" />

        <HiringFor className="mt-6 lg:hidden" />

        <div className="mt-6 break-inside-avoid">
          {project.note && <p className="mb-1 text-18">{project.note}</p>}
          <ol>
            {project.parts.map((part, i) => {
              const lit = inFocus(focus, part.side);
              return (
                <li key={part.name}>
                  <button
                    type="button"
                    aria-pressed={selected === i}
                    onClick={() => useSite.setState({ selected: i })}
                    className="part"
                  >
                    <span className="number">{i + 1}</span>
                    <span className={`fade ${lit ? "" : "text-muted"}`}>
                      <span className="name">{part.name}</span>
                      {!lit && ` (not ${focus.toLowerCase()})`}
                      {part.detail && <span className="block text-muted">{part.detail}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="stitched mt-4 break-inside-avoid pt-5 sm:max-lg:bg-none sm:max-lg:pt-0">
          <h2 className="text-muted">Built with</h2>
          <p>{project.stack}</p>
          <Link href={`/projects/${next.slug}/`} className="button outline-line mt-5">
            Next: {next.name}
          </Link>
        </div>
      </div>
    </main>
  );
}
