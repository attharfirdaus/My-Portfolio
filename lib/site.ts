import { flushSync } from "react-dom";
import { create } from "zustand";

export const FOCUS = ["Fullstack", "Frontend", "Backend"] as const;
export type Focus = (typeof FOCUS)[number];
export type SceneApi = { connect: () => void; trace: () => void; finish: () => boolean };

type Site = {
  theme: "light" | "dark";
  focus: Focus;
  /** The visitor's thread on the home page. Kept for the browser session. */
  connected: boolean;
  scene: "loading" | "failed" | "ready";
  moving: boolean;
  /** Device picked in the scene or in the panel. */
  selected: number | null;
  status: string;
  api: SceneApi | null;
};

export const useSite = create<Site>(() => ({
  theme: "light",
  focus: "Fullstack",
  connected: false,
  scene: "loading",
  moving: false,
  selected: null,
  status: "",
  api: null,
}));

/** The inline script in app/layout.tsx sets the first value, before anything is drawn. */
export const readTheme = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/** Fades the page from before the change to after it. Where the browser can't, or motion is off, it just changes. */
export function smooth(change: () => void) {
  if (!("startViewTransition" in document) || matchMedia("(prefers-reduced-motion: reduce)").matches) return change();
  document.startViewTransition(() => flushSync(change));
}

export const flipTheme = () =>
  smooth(() => {
    const theme = readTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {} // storage can be blocked; the choice then lasts for this visit
    useSite.setState({ theme });
  });

export function connected() {
  try {
    sessionStorage.setItem("connected", "1");
  } catch {}
  useSite.setState({ connected: true });
}

export const wasConnected = () => {
  try {
    return sessionStorage.getItem("connected") === "1";
  } catch {
    return false;
  }
};

/** Casting: does this side stay lit? */
export const inFocus = (focus: Focus, side: "front" | "back") =>
  focus === "Fullstack" || (focus === "Frontend") === (side === "front");
