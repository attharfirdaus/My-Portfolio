/** Where things stand on the floor of each scene. World axes: x right-down, z left-down, y up. */
export type P3 = [x: number, y: number, z: number];
export type Kind = "browser" | "server" | "database" | "terminal" | "parcel" | "mail" | "folder" | "switch";
export type Screen = "shop" | "calendar" | "students" | "lesson";
export type Device = {
  kind: Kind;
  label: string;
  at: P3;
  w: number;
  d: number;
  screen?: Screen;
  /** The switch on its own page is built larger. */
  scale: number;
  slug?: string;
  sides: ("front" | "back")[];
};
export type SceneLayout = {
  /** World units to pixels of the design frame. */
  unit: number;
  pixel: (p: P3) => [number, number];
  floor: (px: number, py: number, up?: number) => P3;
  /** Part of the design frame that must stay visible: x, y, width, height. */
  crop: [number, number, number, number];
  devices: Device[];
  links: P3[][];
  /** The first thread, from where it starts to `end`. `lag` trails behind while it moves. */
  lead: (end: P3, lag?: P3) => P3[];
  /** Length of the first thread that is off screen. */
  hidden: number;
  loose: P3;
  laptop?: P3;
};
type Pixel = [number, number];

const COS30 = Math.cos(Math.PI / 6);
export const PLINTH = 0.44;
const SIZE: Record<Kind, [w: number, d: number]> = {
  browser: [2.7, 1],
  server: [1.75, 1.5],
  database: [1.75, 1.5],
  terminal: [1.75, 1.3],
  parcel: [1.75, 1.3],
  mail: [1.95, 1],
  folder: [1.95, 1],
  switch: [2.1, 1.5],
};

/** Reads floor positions off the drawing in design/thread.figcraft. */
function sheet(unit: number, ox: number, oy: number) {
  const floor = (px: number, py: number, up = 0.05): P3 => {
    const a = (px - ox) / COS30 / unit;
    const b = (2 * (py - oy)) / unit;
    return [(a + b) / 2, up, (b - a) / 2];
  };
  const pixel = ([x, y, z]: P3): Pixel => [ox + (x - z) * COS30 * unit, oy + ((x + z) / 2 - y) * unit];
  const place = (kind: Kind, px: number, py: number, label: string, more: Partial<Device> = {}): Device => {
    const scale = more.scale ?? 1;
    return {
      kind,
      label,
      at: floor(px, py, 0),
      w: SIZE[kind][0] * scale,
      d: SIZE[kind][1] * scale,
      sides: [kind === "browser" || kind === "switch" ? "front" : "back"],
      ...more,
      scale,
    };
  };
  return { floor, pixel, place };
}

export const portIn = ({ at: [x, , z], d }: Device): P3 => [x + 0.36, PLINTH / 2, z + d];
export const portOut = ({ at: [x, , z], w, d }: Device): P3 => [x + w, PLINTH / 2, z + d / 2];

/** The last stretch of a thread, straight into the eyelet at `end`. */
const plug = (end: P3, lag: P3): P3[] => [
  [lag[0] - 0.15, 0.05, lag[2] + 0.8],
  [end[0], end[1] - 0.03, end[2] + 0.22],
  [end[0], end[1], end[2] - 0.04],
];

/** Thread from one device to the next. Hangs in a loose U unless it is given a detour. */
export function link(a: P3, b: P3, detour?: P3[]): P3[] {
  if (detour)
    return [
      a,
      [a[0] + 0.22, a[1] - 0.03, a[2]],
      [a[0] + 0.5, 0.05, a[2] + 0.05],
      ...detour,
      [b[0] - 0.02, 0.05, b[2] + 0.5],
      [b[0], b[1] - 0.04, b[2] + 0.2],
      b,
    ];
  const reach = Math.min(1.25, 0.55 + 0.3 * Math.hypot(a[0] - b[0], a[2] - b[2]));
  const c1: P3 = [a[0] + reach, -0.25, a[2]];
  const c2: P3 = [b[0], -0.25, b[2] + reach];
  return Array.from({ length: 11 }, (_, i) => {
    const t = i / 10;
    const s = 1 - t;
    const p = a.map((_, k) => s ** 3 * a[k] + 3 * s * s * t * c1[k] + 3 * s * t * t * c2[k] + t ** 3 * b[k]) as P3;
    return [p[0], Math.max(0.05, p[1]), p[2]];
  });
}

type Plan = {
  unit: number;
  origin: Pixel;
  devices: [Kind, number, number, string, Partial<Device>?][];
  /** From device, to device, pixels the thread passes on the way. */
  links: [number, number, Pixel[]?][];
  /** Where the thread comes in from the left edge. */
  enters: Pixel[];
};

function system({ unit, origin, devices, links, enters }: Plan): SceneLayout {
  const { floor, pixel, place } = sheet(unit, ...origin);
  const placed = devices.map((d) => place(...d));
  return {
    unit,
    pixel,
    floor,
    crop: [0, 0, 1000, 900],
    devices: placed,
    links: links.map(([a, b, via]) =>
      link(portOut(placed[a]), portIn(placed[b]), via?.map(([x, y]) => floor(x, y))),
    ),
    lead: (end, lag = end) => [...enters.map(([x, y]) => floor(x, y)), ...plug(end, lag)],
    hidden: 5,
    loose: portIn(placed[0]),
  };
}

function home(): SceneLayout {
  const { floor, pixel, place } = sheet(70, 900, 400);
  const devices = [
    place("browser", 748, 322, "Sayang", { slug: "sayang", screen: "shop", sides: ["front", "back"] }),
    place("browser", 1000, 236, "LMS HPHC", { slug: "lms-hphc", screen: "calendar", sides: ["front", "back"] }),
    place("browser", 1236, 330, "PAUD Connect", { slug: "paud-connect", screen: "students", sides: ["front", "back"] }),
    place("switch", 1052, 572, "Dark Mode", { slug: "dark-mode" }),
  ];
  const laptop = floor(586, 596, 0);
  const start: P3 = [laptop[0] + 2.3, 0.08, laptop[2] + 0.8];
  const via = (...ps: Pixel[]) => ps.map(([x, y]) => floor(x, y));
  return {
    unit: 70,
    pixel,
    floor,
    crop: [0, 0, 1440, 900],
    devices,
    links: [
      link(portOut(devices[0]), portIn(devices[1])),
      link(portOut(devices[1]), portIn(devices[2])),
      link(portOut(devices[2]), portIn(devices[3]), via([1410, 540], [1376, 660], [1260, 736], [1100, 752], [980, 726])),
    ],
    lead: (end, lag = end) => [
      start,
      [start[0] + 0.3, 0.05, start[2]],
      ...via([774, 650], [790, 575]),
      ...plug(end, lag),
    ],
    hidden: 0,
    loose: floor(690, 424, PLINTH / 2),
    laptop,
  };
}

export const SCENES: Record<string, SceneLayout> = {
  home: home(),
  sayang: system({
    unit: 90,
    origin: [215, 320],
    devices: [
      ["browser", 215, 320, "1 Storefront", { screen: "shop" }],
      ["terminal", 590, 262, "2 Midtrans"],
      ["parcel", 836, 350, "3 Shipping"],
      ["mail", 570, 580, "4 Email, DNS"],
    ],
    links: [[0, 1], [1, 2], [2, 3, [[958, 540], [900, 680], [740, 752], [556, 738]]]],
    enters: [[-500, 700], [-240, 690], [-20, 750], [60, 772]],
  }),
  "lms-hphc": system({
    unit: 92,
    origin: [205, 340],
    devices: [
      ["browser", 205, 390, "1 Next.js", { screen: "calendar" }],
      ["server", 556, 390, "2 GraphQL API"],
      ["database", 828, 460, "3 PostgreSQL"],
    ],
    links: [[0, 1], [1, 2]],
    enters: [[-500, 720], [-240, 710], [-20, 770], [60, 792]],
  }),
  "paud-connect": system({
    unit: 86,
    origin: [195, 320],
    devices: [
      ["browser", 195, 350, "1 Next.js", { screen: "students" }],
      ["server", 520, 310, "2 Node.js"],
      ["database", 818, 320, "3 MongoDB"],
      ["folder", 776, 600, "4 Google Drive"],
    ],
    // The server feeds both the database and Google Drive.
    links: [[0, 1], [1, 2], [1, 3, [[668, 520], [650, 620], [672, 700]]]],
    enters: [[-500, 700], [-240, 690], [-20, 750], [60, 772]],
  }),
  "dark-mode": system({
    unit: 56,
    origin: [300, 500],
    devices: [
      ["switch", 206, 452, "Theme", { scale: 1.9 }],
      ["browser", 448, 236, "Dashboard", { screen: "lesson" }],
      ["browser", 650, 226, "Course", { screen: "lesson" }],
      ["browser", 844, 246, "Remote internship", { screen: "lesson" }],
      ["browser", 596, 574, "Class", { screen: "lesson" }],
      ["browser", 806, 584, "Edit profile", { screen: "lesson" }],
    ],
    links: [
      [0, 1, [[452, 600], [452, 470], [410, 372]]],
      [1, 2],
      [2, 3],
      [3, 4, [[972, 396], [880, 414], [700, 404], [556, 424], [500, 540], [520, 660]]],
      [4, 5],
    ],
    enters: [[-500, 660], [-240, 650], [-20, 690], [40, 706]],
  }),
};

/** The device that stands for `slug`: on the home page, or first in its own scene. */
export const anchor = (scene: string, slug: string) =>
  SCENES[scene].devices.find((d) => d.slug === slug) ?? SCENES[scene].devices[0];

/** How far from the eyelet, in screen pixels, a released end still snaps in. */
export const SNAP = 64;
