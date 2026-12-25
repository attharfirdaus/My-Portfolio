/** Flat thread for the pages without WebGL. Points are pixels, y down. */
export type Pt = readonly [x: number, y: number];

const n = (v: number) => String(Math.round(v * 10) / 10);

const gap = (a: Pt, b: Pt) => Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1;

/**
 * The Bézier handles between point i and the next one: a centripetal Catmull-Rom curve. Unlike the plain one it
 * does not swing past points that stand close together, such as those at the edge of a section.
 */
function handles(p: readonly Pt[], i: number): [Pt, Pt] {
  const [a, b, c, e] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
  const t = gap(b, c);
  const slope = (k: 0 | 1, from: Pt | undefined, at: Pt, to: Pt | undefined) => {
    if (!from || !to) return (c[k] - b[k]) / t;
    const [before, after] = [gap(from, at), gap(at, to)];
    return (at[k] - from[k]) / before - (to[k] - from[k]) / (before + after) + (to[k] - at[k]) / after;
  };
  return [
    [b[0] + (slope(0, a, b, c) * t) / 3, b[1] + (slope(1, a, b, c) * t) / 3],
    [c[0] - (slope(0, b, c, e) * t) / 3, c[1] - (slope(1, b, c, e) * t) / 3],
  ];
}

/** Smooth path through the points. */
export function toPath(p: readonly Pt[]) {
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) d += `C${[...handles(p, i), p[i + 1]].map(([x, y]) => `${n(x)} ${n(y)}`).join(" ")}`;
  return d;
}

function sample(p: readonly Pt[], steps = 26): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [h, g] = handles(p, i);
    for (let j = 0; j < steps; j++) {
      const t = j / steps;
      const u = 1 - t;
      const at = (k: 0 | 1) => u ** 3 * p[i][k] + 3 * u * u * t * h[k] + 3 * u * t * t * g[k] + t ** 3 * p[i + 1][k];
      out.push([at(0), at(1)]);
    }
  }
  return [...out, p[p.length - 1]];
}

/**
 * The strokes that make a line look twisted: dark grooves and the light between them. A whole number of them
 * fits the line, half a gap from both ends, so two pieces that meet look like one thread.
 */
export function twist(points: readonly Pt[], width: number) {
  const q = sample(points);
  const total = q.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - q[i][0], p[1] - q[i][1]), 0);
  const step = total / Math.max(1, Math.round(total / (width * 0.72)));
  let [groove, light] = ["", ""];
  let left = step / 2; // distance to the next groove
  for (let i = 0; i < q.length - 1; i++) {
    const [dx, dy] = [q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]];
    const length = Math.hypot(dx, dy);
    if (!length) continue;
    const [tx, ty] = [dx / length, dy / length];
    /** A short stroke across the thread, leaning forward. */
    const across = (x: number, y: number, h: number) =>
      `M${n(x - tx * h * 0.8 - ty * h)} ${n(y - ty * h * 0.8 + tx * h)}L${n(x + tx * h * 0.8 + ty * h)} ${n(y + ty * h * 0.8 - tx * h)}`;
    let s = left;
    for (; s <= length; s += step) {
      const [x, y] = [q[i][0] + tx * s, q[i][1] + ty * s];
      groove += across(x, y, width * 0.42);
      light += across(x - tx * step * 0.5, y - ty * step * 0.5, width * 0.2);
    }
    left = s - length;
  }
  return { groove, light };
}

/** A line that hangs almost straight down, and quite straight at its ends, where another piece may follow. */
export const down = (x: number, y0: number, y1: number, steps = 12, amp = 4): Pt[] =>
  Array.from({ length: steps + 1 }, (_, i) => [
    x + (i > 1 && i < steps - 1 ? amp * Math.sin(i * 1.7) : 0),
    y0 + ((y1 - y0) * i) / steps,
  ]);

/** A line that lies almost flat. */
export const along = (width: number, y: number, amp = 4): Pt[] => {
  const steps = Math.max(2, Math.round(width / 33));
  return Array.from({ length: steps + 1 }, (_, i) => [(width * i) / steps, y + (i && i < steps ? amp * Math.sin(i * 1.5) : 0)]);
};
