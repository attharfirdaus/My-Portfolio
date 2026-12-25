"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { projects } from "@/content/projects";
import { flipTheme, readTheme, useSite, wasConnected } from "@/lib/site";

const Scene = dynamic(() => import("./Scene").catch(() => () => null), { ssr: false });

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

let ended = -Infinity;
/** True for the click that belongs to a press which has just ended an animation. */
export const justEnded = (e: React.MouseEvent) => e.timeStamp - ended < 600;

/** The one canvas behind the home page and the project pages. It stays while the page in front changes. */
export function Stage() {
  const router = useRouter();
  const view = usePathname().split("/")[2] || "home";
  const last = useRef(view);
  const failed = useSite((s) => s.scene === "failed");
  const moving = useSite((s) => s.moving);

  useBrowserLayoutEffect(() => {
    useSite.setState({ theme: readTheme(), connected: wasConnected() });
    if (!document.createElement("canvas").getContext("webgl2")) useSite.setState({ scene: "failed" });
    import("./Scene").catch(() => useSite.setState({ scene: "failed" }));
    return () => useSite.setState({ scene: "loading" });
  }, []);

  // Coming back to the home page, a phone shows the project that was just open.
  useBrowserLayoutEffect(() => {
    const from = projects.findIndex((p) => p.slug === last.current);
    last.current = view;
    useSite.setState({ selected: view === "home" && from >= 0 ? from : null, status: "" });
  }, [view]);

  // Any press while something moves jumps to the end of it.
  useEffect(() => {
    if (!moving) return;
    const skip = (e: Event) => {
      if (useSite.getState().api?.finish()) ended = e.timeStamp;
    };
    addEventListener("pointerdown", skip);
    addEventListener("keydown", skip);
    return () => {
      removeEventListener("pointerdown", skip);
      removeEventListener("keydown", skip);
    };
  }, [moving]);

  // Escape goes back one level: first the picked part, then the project.
  useEffect(() => {
    if (view === "home") return;
    const back = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      if (useSite.getState().selected !== null) useSite.setState({ selected: null });
      else router.push("/");
    };
    addEventListener("keydown", back);
    return () => removeEventListener("keydown", back);
  }, [view, router]);

  function pick(i: number) {
    if (view === "home") return router.push(`/projects/${projects[i].slug}/`);
    if (view === "dark-mode" && i === 0) flipTheme();
    useSite.setState({ selected: i });
  }

  if (failed) return null;
  return (
    <div className="absolute inset-x-0 top-0 h-(--stage) overflow-hidden print:hidden">
      <Scene view={view} onPick={pick} />
    </div>
  );
}
