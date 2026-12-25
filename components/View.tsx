"use client";

import Link from "next/link";
import { useId } from "react";
import { FOCUS, useSite } from "@/lib/site";

/** The part of the page the 3D drawing has to fit in. The camera reads its position. */
export function View({ view, className }: { view: string; className: string }) {
  const scene = useSite((s) => s.scene);
  return (
    <div id="view" className={`relative ${className}`}>
      {scene === "loading" && (
        <p className="absolute inset-0 m-auto h-fit max-w-80 px-5 text-center text-muted lg:translate-x-1/4">
          Loading the 3D scene. {view === "home" ? "You can already open the projects below." : ""}
        </p>
      )}
      {scene === "failed" && (
        <>
          {["light", "dark"].map((theme) => (
            // eslint-disable-next-line @next/next/no-img-element -- a static export has no image server
            <img
              key={theme}
              className={`in-${theme} absolute inset-0 size-full object-contain opacity-35 ${view === "home" ? "lg:object-right" : ""}`}
              src={`/art/${view}-${theme}.svg`}
              width={960}
              height={700}
              alt=""
            />
          ))}
          <div
            className={`pointer-events-auto absolute inset-x-5 top-1/2 mx-auto max-w-95 -translate-y-1/2 border border-line bg-paper p-6 ${view === "home" ? "lg:right-[12%] lg:mr-0" : ""}`}
          >
            <p className="font-bold">This browser can&apos;t draw the 3D scene</p>
            <p className="mt-1">This is a still picture of it. The one-page view has every project.</p>
            <Link href="/overview/" className="button solid mt-4">
              Read without 3D
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

/** Casting: dims the parts that do not belong to the role. It never hides them. */
export function HiringFor({ className = "" }: { className?: string }) {
  const focus = useSite((s) => s.focus);
  const name = useId(); // a project page has one for wide and one for narrow windows
  return (
    <fieldset className={`flex flex-wrap items-center gap-x-6 gap-y-1 ${className}`}>
      <legend className="float-left text-muted">Hiring for</legend>
      <div className="flex rounded-md border-2 border-line bg-mist">
        {FOCUS.map((f) => (
          <label
            key={f}
            className="pick cursor-pointer px-3.5 py-3 leading-5 has-checked:bg-ink has-checked:font-bold has-checked:text-mist has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={focus === f}
              onChange={() => useSite.setState({ focus: f })}
            />
            {f}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
