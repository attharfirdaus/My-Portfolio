"use client";

import { useEffect } from "react";

type Piece = { route: SVGPathElement; from: number; length: number; shown: number };
type Item = { el: HTMLElement; top: number; bottom: number };

/** Where an element is on the page when nothing is moving it. */
function pageTop(el: HTMLElement | null) {
  let y = 0;
  for (; el; el = el.offsetParent as HTMLElement | null) y += el.offsetTop;
  return y;
}

/**
 * Ties the page to the scroll position, both ways.
 * - The thread is one line made of the pieces marked data-dye, from the laptop to the email. It is dyed along
 *   its length, so a section never turns red before the one above it is done.
 * - Everything marked data-scroll is "below", "in" or "above" the part of the window people read in.
 *   The movement between those is in globals.css.
 */
export function Motion() {
  useEffect(() => {
    if (!document.documentElement.classList.contains("motion")) return;
    const main = document.querySelector("main")!;
    const measured = new WeakMap<Element, { d: string; length: number; at: DOMPoint[] }>();
    let pieces: Piece[] = [];
    let line: { x: number; y: number; s: number }[] = [];
    let hung: { el: Element; s: number }[] = [];
    let items: Item[] = [];
    let [tip, goal, last] = [0, 0, 0];
    let [frame, layout] = [0, 0];

    function measure() {
      layout = 0;
      const found = [...main.querySelectorAll<SVGSVGElement>("[data-dye]")].flatMap((svg) => {
        const box = svg.getBoundingClientRect();
        if (!box.width || !box.height) return [];
        const route = svg.querySelector<SVGPathElement>(".route")!;
        const d = route.getAttribute("d")!;
        let m = measured.get(route);
        if (m?.d !== d) {
          const length = route.getTotalLength();
          const n = Math.ceil(length / Math.max(12, length / 200));
          m = { d, length, at: Array.from({ length: n + 1 }, (_, i) => route.getPointAtLength((length * i) / n)) };
          measured.set(route, m);
        }
        const { width, height } = svg.viewBox.baseVal;
        const at = m!.at.map((p) => ({ x: box.x + (p.x * box.width) / width, y: box.y + scrollY + (p.y * box.height) / height }));
        // The drawings of the closed projects lie under the open one and are dyed along with it.
        return [{ route, length: m!.length, at, spare: !!svg.closest(".opacity-0") }];
      });
      found.sort((a, b) => a.at[0].y - b.at[0].y);
      line = [];
      let from = 0;
      pieces = found.map(({ route, length, at, spare }) => {
        const piece = { route, from, length, shown: -1 };
        if (!spare) {
          at.forEach((p, i) => line.push({ ...p, s: from + (length * i) / (at.length - 1) }));
          from += length;
        }
        return piece;
      });
      hung = [...main.querySelectorAll("[data-near]")].flatMap((el) => {
        const box = (el.querySelector(".knot") ?? el).getBoundingClientRect(); // a knot is where it is tied to the thread
        if (!box.width || !line.length) return [];
        const [x, y] = [box.x + box.width / 2, box.y + scrollY + box.height / 2];
        const far = (p: { x: number; y: number }) => (p.x - x) ** 2 + (p.y - y) ** 2;
        const nearest = line.reduce((a, b) => (far(b) < far(a) ? b : a));
        // What stands away from the thread waits until the thread is as far down as it is.
        return [{ el, s: (far(nearest) < 100 ** 2 ? nearest : (line.find((p) => p.y >= y) ?? nearest)).s }];
      });
      items = [...main.querySelectorAll<HTMLElement>("[data-scroll]")].map((el) => {
        const top = pageTop(el);
        return { el, top, bottom: top + el.offsetHeight };
      });
      scrolled();
      paint();
    }

    function scrolled() {
      const left = document.documentElement.scrollHeight - innerHeight - scrollY;
      // A line across the window. Near the end of the page it moves down to the last pixel, so nothing is left out.
      const at = (part: number) => scrollY + innerHeight * Math.max(part, 1 - left / innerHeight);
      const [reading, dyeing] = [at(0.8), at(0.7)];
      for (const { el, top, bottom } of items) {
        const now = top > reading ? "below" : bottom < scrollY + 130 ? "above" : "in";
        if (el.dataset.scroll !== now) el.dataset.scroll = now;
      }
      goal = line.findLast((p) => p.y <= dyeing)?.s ?? 0;
      if (!frame && goal !== tip) {
        last = performance.now();
        frame = requestAnimationFrame(follow);
      }
    }

    /** The colour runs after the scroll position and slows down as it gets there. */
    function follow(now: number) {
      tip += (goal - tip) * (1 - Math.exp(-Math.min(now - last, 50) / 160));
      last = now;
      if (Math.abs(goal - tip) < 0.5) tip = goal;
      paint();
      frame = tip === goal ? 0 : requestAnimationFrame(follow);
    }

    function paint() {
      for (const p of pieces) {
        const part = Math.min(1, Math.max(0, (tip - p.from) / p.length));
        if (part === p.shown) continue;
        p.shown = part;
        p.route.style.strokeDashoffset = String(part ? 1 - part : 1.1); // at 1 its round end would still show
      }
      for (const { el, s } of hung) el.toggleAttribute("data-undyed", tip < s);
    }

    /** Any press ends what is moving. Hovers and presses are shorter than 400 ms and are left alone. */
    function skip(e: Event) {
      if (e instanceof KeyboardEvent && /Arrow|Page|Home|End|^ $/.test(e.key)) return; // these scroll
      for (const a of document.getAnimations())
        if (a.timeline === document.timeline && Number(a.effect?.getComputedTiming().duration) >= 400) a.finish();
      tip = goal;
      paint();
    }

    const again = () => (layout ||= requestAnimationFrame(measure));
    const resized = new ResizeObserver(again);
    resized.observe(main);
    const redrawn = new MutationObserver(again);
    redrawn.observe(main, { subtree: true, attributeFilter: ["viewBox", "class"] });
    addEventListener("scroll", scrolled, { passive: true });
    addEventListener("pointerdown", skip);
    addEventListener("keydown", skip);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(layout);
      resized.disconnect();
      redrawn.disconnect();
      removeEventListener("scroll", scrolled);
      removeEventListener("pointerdown", skip);
      removeEventListener("keydown", skip);
    };
  }, []);
  return null;
}
