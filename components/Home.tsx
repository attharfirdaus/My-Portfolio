"use client";

import Link from "next/link";
import { INTRO, NAME } from "@/content/cv";
import { projects } from "@/content/projects";
import { inFocus, useSite } from "@/lib/site";
import { justEnded } from "./Stage";
import { HiringFor, View } from "./View";

export function Home() {
  const { scene, connected, moving, focus, status, api, selected } = useSite();
  const lit = projects.map((p) => p.parts.some((part) => inFocus(focus, part.side)));
  const dimmed = projects.filter((_, i) => !lit[i]).map((p) => p.name);
  const at = selected ?? 0;
  const show = (i: number) => useSite.setState({ selected: (i + projects.length) % projects.length });

  return (
    <main className="pointer-events-none relative isolate flex min-h-(--stage) flex-col px-5 pt-14 sm:px-10 sm:pt-20 lg:px-14 lg:pt-[max(76px,10.5vh)] *:pointer-events-auto">
      <h1 className="max-sm:relative max-w-160 font-narrow text-56/[50px] font-bold sm:text-72/[66px] lg:max-w-1/2 lg:text-(length:--name) lg:leading-[0.885]">
        {NAME}
      </h1>
      <p className="relative mt-3 max-w-108 max-sm:leading-6.25 max-sm:before:absolute max-sm:before:-inset-x-5 max-sm:before:-top-60 max-sm:before:-bottom-6 max-sm:before:-z-1 max-sm:before:bg-linear-to-t max-sm:before:from-transparent max-sm:before:to-mist max-sm:before:to-10% sm:mt-5 sm:text-20 lg:max-w-74 lg:text-18 xl:max-w-96 xl:text-20">{INTRO}</p>

      <div className="mt-5 flex flex-col items-start gap-3 max-sm:order-2 max-sm:my-4 max-sm:items-center">
        {scene === "loading" && (
          <button type="button" disabled className="button">
            Connect the thread
          </button>
        )}
        {scene === "ready" &&
          (connected ? (
            <Link href="/projects/sayang/" className="button outline-line max-sm:hidden">
              Open Sayang
            </Link>
          ) : (
            <button
              type="button"
              className="button red"
              onClick={(e) => {
                if (!justEnded(e) && !moving) api?.connect();
              }}
            >
              Connect the thread
            </button>
          ))}
        {scene === "ready" && (
          <p className="text-muted max-sm:hidden lg:max-w-64 xl:max-w-none">
            {connected ? "Pick a device, or a name below." : "Drag the loose end into Sayang, or pick a project below."}
          </p>
        )}
      </div>

      <View
        view="home"
        className="pointer-events-none! -mx-5 min-h-55 grow max-sm:order-1 sm:-mx-10 sm:min-h-110 lg:absolute! lg:inset-0 lg:mx-0"
      />

      <HiringFor className="z-1 mb-8 self-start max-sm:hidden lg:mt-auto" />
      <p role="status" className="sr-only">
        {status} {dimmed.length > 0 && `Showing ${focus.toLowerCase()} work. ${dimmed.join(" and ")} is dimmed.`}
      </p>

      <ul className="stitched z-1 grid grid-cols-2 gap-x-6 pt-3 pb-4 max-sm:hidden lg:grid-cols-4 lg:pb-9">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Link href={`/projects/${p.slug}/`} className={`group fade block py-1 ${lit[i] ? "" : "text-muted"}`}>
              <span className="pick font-narrow text-24 font-bold">
                {p.name}
              </span>
              <span className="block text-muted">{p.kind}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section
        aria-label="Projects"
        className="z-1 -mx-5 grid grid-cols-[1fr_auto] items-center gap-x-3 rounded-t-2xl bg-paper px-5 pt-4 pb-5 max-sm:order-3 sm:hidden"
      >
        <div aria-live="polite">
          <div key={at} className="appear">
            <p className="text-muted">
              Project {at + 1} of {projects.length}
            </p>
            <p className="font-narrow text-32 font-bold">{projects[at].name}</p>
            <p className="text-muted">{projects[at].kind}</p>
          </div>
        </div>
        <Link href={`/projects/${projects[at].slug}/`} className="button solid">
          Open {projects[at].name}
        </Link>
        <div className="col-span-2 mt-4 flex gap-4">
          <button type="button" className="button outline-line" onClick={() => show(at - 1)}>
            Previous
          </button>
          <button type="button" className="button outline-line" onClick={() => show(at + 1)}>
            Next
          </button>
        </div>
      </section>
    </main>
  );
}
