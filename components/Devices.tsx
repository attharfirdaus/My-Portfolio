import { useFrame, useThree } from "@react-three/fiber";
import { createContext, use, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  BufferAttribute,
  CanvasTexture,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  MathUtils,
  Shape,
  SRGBColorSpace,
  type BufferGeometry,
  type Group,
} from "three";
import { PLINTH, type Device, type Kind, type P3, type Screen } from "@/lib/layout";

/** Colours of the drawing, read from the CSS tokens so the scene and the page share one theme. */
export function readPalette(theme: "light" | "dark") {
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => css.getPropertyValue(`--${name}`).trim();
  const tones = (name: string) => [token(`${name}-top`), token(name), token(`${name}-side`)];
  return {
    theme,
    ground: token("color-mist"),
    shell: tones("shell"),
    case: tones("case"),
    lever: tones("lever"),
    key: token("key"),
    screen: token("screen"),
    off: token("off"),
    ink: token("color-ink"),
    mid: token("mid"),
    soft: token("soft"),
    metal: token("metal"),
    metalEdge: token("metal-edge"),
    hole: token("hole"),
    cloth: token("cloth"),
    clothInk: token("cloth-ink"),
    tag: token("tag"),
    tagInk: token("tag-ink"),
    shadow: token("shadow"),
    shadowOpacity: Number(token("shadow-opacity")),
    thread: {
      edge: token("thread-edge"),
      body: token("color-thread"),
      light: token("thread-light"),
      glow: token("cloth"),
    },
  };
}
export type Palette = ReturnType<typeof readPalette>;

/** Casting: the same drawing at 35 percent over the floor. */
export function dim(p: Palette): Palette {
  const ground = new Color(p.ground);
  const fade = (c: string) => "#" + ground.clone().lerp(new Color(c), 0.35).getHexString();
  const { theme, shadow, shadowOpacity, thread, shell, case: box, lever, ...flat } = p;
  return {
    ...(Object.fromEntries(Object.entries(flat).map(([k, c]) => [k, fade(c)])) as typeof flat),
    theme,
    shadow,
    shadowOpacity,
    thread,
    shell: shell.map(fade),
    case: box.map(fade),
    lever: lever.map(fade),
  };
}

export const PaletteContext = createContext<Palette | null>(null);
const usePalette = () => use(PaletteContext)!;

/** Rounded rectangle from (x, -y), growing right and down. */
function rounded(w: number, h: number, r = 0, x = 0, y = 0) {
  const [left, right, top, bottom] = [x, x + w, -y, -y - h];
  const s = new Shape();
  if (!r) return s.moveTo(left, top).lineTo(right, top).lineTo(right, bottom).lineTo(left, bottom).closePath();
  return s
    .moveTo(left + r, top)
    .lineTo(right - r, top)
    .absarc(right - r, top - r, r, Math.PI / 2, 0, true)
    .lineTo(right, bottom + r)
    .absarc(right - r, bottom + r, r, 0, -Math.PI / 2, true)
    .lineTo(left + r, bottom)
    .absarc(left + r, bottom + r, r, -Math.PI / 2, -Math.PI, true)
    .lineTo(left, top - r)
    .absarc(left + r, top - r, r, Math.PI, Math.PI / 2, true);
}

/** Three fixed tones per solid: top, front and right. The drawing has no other light. */
function paint(geometry: BufferGeometry, tones: string[]) {
  const n = geometry.getAttribute("normal");
  const [top, front, right] = tones.map((t) => new Color(t));
  const color = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) {
    const [x, y, z] = [n.getX(i) ** 2, n.getY(i) ** 2, n.getZ(i) ** 2];
    color[i * 3] = top.r * y + front.r * z + right.r * x;
    color[i * 3 + 1] = top.g * y + front.g * z + right.g * x;
    color[i * 3 + 2] = top.b * y + front.b * z + right.b * x;
  }
  return geometry.setAttribute("color", new BufferAttribute(color, 3));
}

type Solid = { at: [number, number, number]; size: [number, number, number]; r?: number; tones: string[] };

/** Box with rounded vertical edges. `at` is the back left corner on the floor. */
function Block({ at, size: [w, h, d], r = 0.14, tones }: Solid) {
  const geometry = useMemo(
    () =>
      paint(
        new ExtrudeGeometry(rounded(w, d, r), { depth: h, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2),
        tones,
      ),
    [w, h, d, r, tones],
  );
  return (
    <mesh geometry={geometry} position={at} castShadow>
      <meshBasicMaterial vertexColors />
    </mesh>
  );
}

/** Standing plate with a rounded face. `at` is the bottom left corner of its back. */
function Slab({ at: [x, y, z], size: [w, h, d], r = 0.12, tones }: Solid) {
  const geometry = useMemo(
    () => paint(new ExtrudeGeometry(rounded(w, h, r), { depth: d, bevelEnabled: false, curveSegments: 6 }), tones),
    [w, h, d, r, tones],
  );
  return (
    <mesh geometry={geometry} position={[x, y + h, z]} castShadow>
      <meshBasicMaterial vertexColors />
    </mesh>
  );
}

// Faces: children are placed with u to the right and v down, like the drawing.
const Front = ({ at, children }: { at: [number, number, number]; children: ReactNode }) => (
  <group position={at}>{children}</group>
);
const Side = ({ at, children }: { at: [number, number, number]; children: ReactNode }) => (
  <group position={at} rotation-y={Math.PI / 2}>
    {children}
  </group>
);
const Top = ({ at, children }: { at: [number, number, number]; children: ReactNode }) => (
  <group position={at} rotation-x={-Math.PI / 2}>
    {children}
  </group>
);

type Flat = { u: number; v: number; fill: string; layer?: number; opacity?: number };
const lift = (layer = 1) => layer * 0.004;

function Rect({ u, v, w, h, r = 0, fill, layer, opacity = 1 }: Flat & { w: number; h: number; r?: number }) {
  const shape = useMemo(() => rounded(w, h, r), [w, h, r]);
  return (
    <mesh position={[u, -v, lift(layer)]}>
      <shapeGeometry args={[shape, 5]} />
      <meshBasicMaterial color={fill} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
}

function Disc({ u, v, r, inner = 0, fill, layer, arc = Math.PI * 2 }: Flat & { r: number; inner?: number; arc?: number }) {
  return (
    <mesh position={[u, -v, lift(layer)]}>
      <ringGeometry args={[inner, r, 40, 1, 0, arc]} />
      <meshBasicMaterial color={fill} />
    </mesh>
  );
}

function Line({ from, to, width, fill }: { from: [number, number]; to: [number, number]; width: number; fill: string }) {
  const [dx, dy] = [to[0] - from[0], from[1] - to[1]];
  return (
    <mesh position={[(from[0] + to[0]) / 2, -(from[1] + to[1]) / 2, lift()]} rotation-z={Math.atan2(dy, dx)}>
      <planeGeometry args={[Math.hypot(dx, dy), width]} />
      <meshBasicMaterial color={fill} />
    </mesh>
  );
}

function Eyelet({ u, v, r = 0.125 }: { u: number; v: number; r?: number }) {
  const color = usePalette();
  return (
    <>
      <Disc u={u} v={v} r={r * 1.12} fill={color.metalEdge} />
      <Disc u={u} v={v - 0.01} r={r} fill={color.metal} layer={2} />
      <Disc u={u} v={v} r={r * 0.6} fill={color.hole} layer={3} />
    </>
  );
}

/** Lines of narrow type drawn once on a canvas. With a `ground` it is a woven label. */
function Type({
  lines,
  u,
  v,
  height,
  room,
  ink,
  ground,
}: {
  lines: string[];
  u: number;
  v: number;
  height: number;
  room: number;
  ink: string;
  ground?: string;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const [cloth, setCloth] = useState<{ map: CanvasTexture; w: number; h: number }>();
  const text = lines.join("\n");
  useEffect(() => {
    let live = true;
    let map: CanvasTexture | undefined;
    const rows = text.split("\n");
    const font = `700 100px ${getComputedStyle(document.documentElement).getPropertyValue("--pt-sans-narrow")}`;
    document.fonts.load(font, text).then(() => {
      if (!live) return;
      const canvas = document.createElement("canvas");
      const pen = canvas.getContext("2d")!;
      pen.font = font;
      const ems = Math.max(...rows.map((r) => pen.measureText(r).width)) / 100;
      const h = Math.min(height, (room - 0.2) / ems / 0.72);
      const type = h * 0.72;
      const w = ems * type + 0.2;
      const px = 100 / type;
      canvas.width = Math.ceil(w * px);
      canvas.height = Math.ceil(h * px * rows.length);
      if (ground) {
        pen.fillStyle = ground;
        pen.fillRect(0, 0, canvas.width, canvas.height);
        // Stitched at both ends, like a woven label.
        pen.strokeStyle = ink;
        pen.lineWidth = 0.014 * px;
        pen.setLineDash([0.035 * px, 0.03 * px]);
        for (const x of [0.045, w - 0.045]) {
          pen.beginPath();
          pen.moveTo(x * px, h * 0.12 * px);
          pen.lineTo(x * px, h * 0.88 * px);
          pen.stroke();
        }
      }
      pen.fillStyle = ink;
      pen.font = font;
      rows.forEach((r, i) => pen.fillText(r, 0.1 * px, h * (i + 0.76) * px));
      map = new CanvasTexture(canvas);
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = 8;
      setCloth({ map, w, h: h * rows.length });
      invalidate();
    });
    return () => {
      live = false;
      map?.dispose();
    };
  }, [text, room, height, ink, ground, invalidate]);
  if (!cloth) return null;
  return (
    <mesh position={[u + cloth.w / 2, -v, lift(2)]}>
      <planeGeometry args={[cloth.w, cloth.h]} />
      <meshBasicMaterial map={cloth.map} transparent={!ground} />
    </mesh>
  );
}

function Plinth({ device: { w, d, label, kind } }: { device: Device }) {
  const color = usePalette();
  const shell = kind === "browser";
  return (
    <>
      <Block at={[0, 0, 0]} size={[w, PLINTH, d]} tones={shell ? color.shell : color.case} />
      <Front at={[0, PLINTH, d]}>
        <Eyelet u={0.36} v={PLINTH / 2} />
        <Type
          lines={[label]}
          u={0.6}
          v={PLINTH / 2}
          height={0.32}
          room={w - 0.7}
          ground={shell ? color.tag : color.cloth}
          ink={shell ? color.tagInk : color.clothInk}
        />
      </Front>
      <Side at={[w, PLINTH, d]}>
        <Eyelet u={d / 2} v={PLINTH / 2} />
      </Side>
    </>
  );
}

// What the browsers show. Content area: 2.3 wide, 1.45 high.
const [W, H] = [2.3, 1.45];

function Shop() {
  const color = usePalette();
  const col = (W - 0.48) / 3;
  const y = H * 0.42 + 0.24;
  const row = H - y - 0.12;
  const x = (i: number) => 0.12 + i * (col + 0.12);
  const cx = (i: number) => x(i) + col / 2;
  const cy = y + row / 2;
  return (
    <>
      <Rect u={0.12} v={0.12} w={W * 0.52} h={H * 0.42} fill={color.soft} />
      <Rect u={W * 0.62} v={0.18} w={W * 0.28} h={0.1} r={0.02} fill={color.ink} />
      <Rect u={W * 0.62} v={0.36} w={W * 0.2} h={0.06} r={0.02} fill={color.mid} />
      <Rect u={W * 0.62} v={0.5} w={W * 0.18} h={0.13} r={0.03} fill={color.ink} />
      {[0, 1, 2].map((i) => (
        <Rect key={i} u={x(i)} v={y} w={col} h={row} fill={color.soft} opacity={0.55} />
      ))}
      <Disc u={cx(0)} v={cy} r={0.17} inner={0.115} fill={color.ink} layer={2} />
      <Rect u={cx(1) - 0.17} v={cy - 0.05} w={0.34} h={0.24} r={0.03} fill={color.ink} layer={2} />
      <Disc u={cx(1)} v={cy - 0.05} r={0.13} inner={0.095} arc={Math.PI} fill={color.ink} layer={2} />
      {[-0.1, 0.1].map((q) => (
        <group key={q}>
          <Disc u={cx(2) + q} v={cy - 0.12} r={0.035} fill={color.ink} layer={2} />
          <Disc u={cx(2) + q} v={cy + 0.06} r={0.075} fill={color.ink} layer={2} />
        </group>
      ))}
    </>
  );
}

function Calendar() {
  const color = usePalette();
  const [c, r] = [(W - 0.24) / 6, (H - 0.46) / 4];
  return (
    <>
      <Rect u={0.12} v={0.12} w={W * 0.4} h={0.1} r={0.02} fill={color.ink} />
      {Array.from({ length: 24 }, (_, i) => {
        const interview = i === 9;
        return (
          <Rect
            key={i}
            u={0.12 + (i % 6) * c}
            v={0.34 + Math.floor(i / 6) * r}
            w={c - 0.05}
            h={r - 0.05}
            r={0.03}
            fill={interview ? color.ink : color.soft}
            opacity={interview ? 1 : 0.6}
          />
        );
      })}
    </>
  );
}

function Students() {
  const color = usePalette();
  const r = (H - 0.42) / 4;
  return (
    <>
      <Rect u={0.12} v={0.12} w={W * 0.34} h={0.1} r={0.02} fill={color.ink} />
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position-y={-(0.32 + i * r)}>
          <Disc u={0.24} v={r * 0.42} r={0.085} fill={color.mid} />
          <Rect u={0.42} v={r * 0.3} w={W * (0.4 - 0.05 * (i % 2))} h={0.07} r={0.02} fill={color.ink} />
          <Rect u={W * 0.74} v={r * 0.3} w={W * 0.16} h={0.07} r={0.02} fill={color.mid} />
        </group>
      ))}
    </>
  );
}

function Lesson() {
  const color = usePalette();
  const play = useMemo(() => new Shape().moveTo(0, 0).lineTo(0, -0.26).lineTo(0.22, -0.13).closePath(), []);
  return (
    <>
      <Rect u={0.12} v={0.12} w={W * 0.6 - 0.12} h={H * 0.55} fill={color.soft} />
      <mesh position={[W * 0.32, -H * 0.27, lift(2)]}>
        <shapeGeometry args={[play]} />
        <meshBasicMaterial color={color.ink} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <Rect key={i} u={W * 0.68} v={0.14 + i * 0.19} w={W * 0.24} h={0.09} r={0.02} fill={i ? color.mid : color.ink} />
      ))}
      <Rect u={0.12} v={H * 0.55 + 0.24} w={W * 0.45} h={0.09} r={0.02} fill={color.ink} />
      <Rect u={0.12} v={H * 0.55 + 0.42} w={W * 0.3} h={0.06} r={0.02} fill={color.mid} />
    </>
  );
}

const SCREEN: Record<Screen, () => ReactNode> = { shop: Shop, calendar: Calendar, students: Students, lesson: Lesson };
type Body = { lit: boolean; device: Device };

function Browser({ lit, device }: Body) {
  const color = usePalette();
  const Content = SCREEN[device.screen!];
  return (
    <>
      <Slab at={[0.1, PLINTH, 0.36]} size={[2.5, 1.85, 0.3]} tones={color.shell} />
      <Front at={[0.1, PLINTH + 1.85, 0.66]}>
        <Rect u={0.1} v={0.1} w={2.3} h={1.65} r={0.06} fill={lit ? color.screen : color.off} />
        {lit && (
          <group position={[0.1, -0.3, 0.004]}>
            <Rect u={0} v={-0.2} w={W} h={0.2} r={0.06} fill={color.soft} />
            <Rect u={0.12} v={-0.14} w={W * 0.45} h={0.08} r={0.03} fill={color.screen} layer={2} />
            <Content />
          </group>
        )}
      </Front>
    </>
  );
}

function Server({ lit }: Body) {
  const color = usePalette();
  return [0, 1, 2].map((i) => (
    <group key={i} position={[0.14, PLINTH + 0.05 + i * 0.52, 0.14]}>
      <Block at={[0, 0, 0]} size={[1.47, 0.46, 1.22]} r={0.1} tones={color.case} />
      <Front at={[0, 0.46, 1.22]}>
        {[0, 1, 2, 3, 4].map((j) => (
          <Rect key={j} u={0.2 + j * 0.13} v={0.13} w={0.06} h={0.2} r={0.02} fill={color.hole} />
        ))}
        <Disc u={1.22} v={0.23} r={0.05} fill={lit ? color.cloth : color.hole} />
      </Front>
    </group>
  ));
}

function Database() {
  const color = usePalette();
  const disk = useMemo(() => paint(new CylinderGeometry(0.68, 0.68, 0.38, 48), color.case), [color]);
  return (
    <group position={[0.875, PLINTH + 0.05, 0.75]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} geometry={disk} position-y={0.19 + i * 0.46} castShadow>
          <meshBasicMaterial vertexColors />
        </mesh>
      ))}
      <Top at={[0, 1.3, 0]}>
        <Disc u={0} v={0} r={0.5} inner={0.46} fill={color.case[1]} />
      </Top>
    </group>
  );
}

function Terminal({ lit }: Body) {
  const color = usePalette();
  return (
    <>
      <Block at={[0.42, PLINTH, 0.12]} size={[0.92, 0.34, 1.06]} r={0.12} tones={color.case} />
      <Top at={[0.42, PLINTH + 0.34, 0.12]}>
        <Rect u={0.12} v={0.1} w={0.68} h={0.34} r={0.04} fill={lit ? color.screen : color.off} />
        {lit && <Rect u={0.2} v={0.22} w={0.4} h={0.07} r={0.02} fill={color.ink} layer={2} />}
        {Array.from({ length: 9 }, (_, i) => (
          <Rect key={i} u={0.14 + (i % 3) * 0.23} v={0.53 + Math.floor(i / 3) * 0.16} w={0.17} h={0.1} r={0.03} fill={color.metal} />
        ))}
      </Top>
      <Block at={[0.6, PLINTH + 0.13, 0.98]} size={[0.56, 0.04, 0.5]} r={0.04} tones={color.shell} />
    </>
  );
}

function Parcel() {
  const color = usePalette();
  return (
    <>
      <Block at={[0.32, PLINTH, 0.14]} size={[1.1, 0.86, 1.02]} r={0.05} tones={color.shell} />
      <Top at={[0.32, PLINTH + 0.86, 0.14]}>
        <Rect u={0.44} v={0} w={0.22} h={1.02} fill={color.mid} opacity={0.55} />
      </Top>
      <Front at={[0.32, PLINTH + 0.86, 1.16]}>
        <Rect u={0.44} v={0} w={0.22} h={0.3} fill={color.mid} opacity={0.7} />
      </Front>
      <Side at={[1.42, PLINTH + 0.86, 1.16]}>
        <Rect u={0.18} v={0.3} w={0.62} h={0.36} fill={color.cloth} />
        {[0, 1, 2].map((i) => (
          <Rect key={i} u={0.25} v={0.37 + i * 0.09} w={0.46 - 0.12 * i} h={0.035} fill={color.metalEdge} layer={2} />
        ))}
      </Side>
    </>
  );
}

function Mail() {
  const color = usePalette();
  return (
    <>
      <Slab at={[0.22, PLINTH, 0.38]} size={[1.5, 1, 0.22]} r={0.06} tones={color.shell} />
      <Front at={[0.22, PLINTH + 1, 0.6]}>
        <Line from={[0.05, 0.06]} to={[0.75, 0.58]} width={0.03} fill={color.mid} />
        <Line from={[0.75, 0.58]} to={[1.45, 0.06]} width={0.03} fill={color.mid} />
        <Disc u={0.75} v={0.56} r={0.1} fill={color.clothInk} layer={2} />
      </Front>
    </>
  );
}

function Folder() {
  const color = usePalette();
  return (
    <>
      <Slab at={[0.2, PLINTH, 0.3]} size={[0.62, 1.06, 0.12]} r={0.05} tones={color.case} />
      <Slab at={[0.2, PLINTH, 0.3]} size={[1.5, 0.93, 0.12]} r={0.05} tones={color.case} />
      <Slab at={[0.3, PLINTH, 0.44]} size={[1.3, 0.98, 0.03]} r={0.03} tones={color.shell} />
      <Slab at={[0.2, PLINTH, 0.5]} size={[1.5, 0.76, 0.14]} r={0.06} tones={color.case} />
    </>
  );
}

/** On its own page the lever shows the theme of the site. On the home page it shows the lit state. */
function Switch({ lit, device: { scale: k, slug } }: Body) {
  const color = usePalette();
  const on = slug ? lit : color.theme === "dark";
  return (
    <>
      <Block at={[0.25 * k, PLINTH, 0.2 * k]} size={[1.6 * k, 0.2, 1.1 * k]} r={0.16} tones={color.shell} />
      <Top at={[0.25 * k, PLINTH + 0.2, 0.2 * k]}>
        <Rect u={0.2 * k} v={0.25 * k} w={1.2 * k} h={0.6 * k} r={0.12} fill={color.hole} />
      </Top>
      <Block
        at={[(0.25 + (on ? 0.95 : 0.28)) * k, PLINTH + 0.2, 0.51 * k]}
        size={[0.4 * k, 0.75 * k, 0.48 * k]}
        r={0.1}
        tones={color.lever}
      />
    </>
  );
}

const BODY: Record<Kind, (props: Body) => ReactNode> = {
  browser: Browser,
  server: Server,
  database: Database,
  terminal: Terminal,
  parcel: Parcel,
  mail: Mail,
  folder: Folder,
  switch: Switch,
};

/** The owner's laptop: where the thread starts. */
export function Laptop({ at }: { at: P3 }) {
  const color = usePalette();
  return (
    <group position={at}>
      <Block at={[0, 0, 0]} size={[2.3, 0.16, 1.6]} tones={color.shell} />
      <Top at={[0, 0.16, 0]}>
        {Array.from({ length: 36 }, (_, i) => (
          <Rect key={i} u={0.24 + (i % 9) * 0.205} v={0.5 + Math.floor(i / 9) * 0.15} w={0.16} h={0.1} r={0.02} fill={color.key} />
        ))}
        <Rect u={0.8} v={1.2} w={0.7} h={0.26} r={0.04} fill={color.shell[1]} />
      </Top>
      <Slab at={[0, 0.16, 0.02]} size={[2.3, 1.5, 0.12]} tones={color.shell} />
      <Front at={[0, 1.66, 0.14]}>
        <Rect u={0.1} v={0.1} w={2.1} h={1.26} r={0.05} fill={color.off} />
        <Type lines={["Muhammad Attharsyah", "Firdaus Sultan"]} u={0.14} v={0.74} height={0.3} room={1.95} ink={color.cloth} />
      </Front>
      <Side at={[2.3, 0.16, 1.6]}>
        <Eyelet u={0.8} v={0.08} r={0.075} />
      </Side>
    </group>
  );
}

/** Ink outline on the floor around the selected device. */
function Outline({ w, d }: { w: number; d: number }) {
  const color = usePalette();
  const shape = useMemo(() => {
    const [gap, line] = [0.2, 0.034];
    const [w2, d2] = [w + 2 * gap, d + 2 * gap];
    const s = rounded(w2, d2, 0.3);
    s.holes.push(rounded(w2 - 2 * line, d2 - 2 * line, 0.3 - line, line, line));
    return s;
  }, [w, d]);
  return (
    <mesh position={[-0.2, 0.012, -0.2]} rotation-x={-Math.PI / 2}>
      <shapeGeometry args={[shape, 8]} />
      <meshBasicMaterial color={color.ink} />
    </mesh>
  );
}

const RISE = 0.07;

export function DeviceModel({
  device,
  lit,
  selected,
  still,
  onSelect,
}: {
  device: Device;
  lit: boolean;
  selected: boolean;
  still: boolean;
  onSelect: () => void;
}) {
  const Body = BODY[device.kind];
  const body = useRef<Group>(null);
  const [over, setOver] = useState(false);
  useEffect(() => {
    document.body.style.cursor = over ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [over]);
  // Up or down in about 250 ms, slower towards the end, then the scene goes back to sleep.
  useFrame(({ invalidate }, delta) => {
    const goal = over ? RISE : 0;
    const { position } = body.current!;
    if (position.y === goal) return;
    const y = MathUtils.damp(position.y, goal, 14, Math.min(delta, 0.05));
    position.y = still || Math.abs(goal - y) < 0.0005 ? goal : y;
    invalidate();
  });
  return (
    <group position={device.at}>
      <group
        ref={body}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setOver(true);
        }}
        onPointerOut={() => setOver(false)}
      >
        <Plinth device={device} />
        <Body lit={lit} device={device} />
      </group>
      {selected && <Outline w={device.w} d={device.d} />}
    </group>
  );
}
