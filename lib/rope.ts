import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  MathUtils,
  Vector3,
} from "three";
import type { P3 } from "./layout.ts";

const SIDES = 16;
const STEP = 0.022; // distance between rings
const TWIST = 0.3; // length of one full turn of the two strands
const UP = new Vector3(0, 1, 0);
const CAMERA = new Vector3(1, 1, 1).normalize(); // the locked isometric view

export type RopeColors = { edge: string; body: string; light: string; glow: string };

const toCurve = (points: P3[]) =>
  new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, "centripetal");

const lobe = (ring: number, side: number) =>
  Math.abs(Math.cos((2 * Math.PI * side) / SIDES - (2 * Math.PI * ring * STEP) / TWIST));

/**
 * Two twisted strands as one tube with a turning, two-lobed cross section.
 * `light` shares its shape and shows a request passing through.
 */
export function createRope(points: P3[], radius: number, colors: RopeColors) {
  const rings = Math.ceil(toCurve(points).getLength() / STEP);
  const attribute = () => new BufferAttribute(new Float32Array(rings * SIDES * 3), 3);
  const [position, color, glow] = [attribute(), attribute(), attribute()];
  const index: number[] = [];
  for (let i = 0; i < rings - 1; i++)
    for (let j = 0; j < SIDES; j++) {
      const a = i * SIDES + j;
      const b = i * SIDES + ((j + 1) % SIDES);
      index.push(a, a + SIDES, b, b, a + SIDES, b + SIDES);
    }
  const geometry = new BufferGeometry()
    .setAttribute("position", position)
    .setAttribute("color", color)
    .setIndex(index);
  const light = new BufferGeometry()
    .setAttribute("position", position)
    .setAttribute("color", glow)
    .setIndex(geometry.getIndex());

  const [edge, body, bright, white] = [colors.edge, colors.body, colors.light, colors.glow].map((c) => new Color(c));
  const c = new Color();
  const tangent = new Vector3();
  const across = new Vector3();
  const over = new Vector3();
  const out = new Vector3();

  function lay(next: P3[]) {
    const ps = toCurve(next).getSpacedPoints(rings - 1);
    for (let i = 0; i < rings; i++) {
      tangent.subVectors(ps[Math.min(i + 1, rings - 1)], ps[Math.max(i - 1, 0)]).normalize();
      across.crossVectors(tangent, UP).normalize();
      over.crossVectors(across, tangent);
      const widest = Math.hypot(across.dot(CAMERA), over.dot(CAMERA));
      for (let j = 0; j < SIDES; j++) {
        const k = i * SIDES + j;
        const angle = (2 * Math.PI * j) / SIDES;
        const l = lobe(i, j);
        out.copy(across).multiplyScalar(Math.cos(angle)).addScaledVector(over, Math.sin(angle));
        const facing = out.dot(CAMERA) / widest; // 1 in the middle of the thread, 0 at its outline
        c.copy(edge).lerp(body, Math.min(1, l * 2.2) * MathUtils.smoothstep(facing, 0.1, 0.5));
        if (l > 0.8) c.lerp(bright, 0.5 * MathUtils.smoothstep(facing, 0.6, 1));
        color.setXYZ(k, c.r, c.g, c.b);
        c.copy(edge).lerp(white, MathUtils.smoothstep(facing, 0.35, 0.6));
        glow.setXYZ(k, c.r, c.g, c.b);
        out.multiplyScalar(radius * (0.84 + 0.2 * l)).add(ps[i]);
        position.setXYZ(k, out.x, out.y, out.z);
      }
    }
    position.needsUpdate = color.needsUpdate = glow.needsUpdate = true;
  }

  /** Draw only part of the rope. 0 is its start, 1 its end. */
  const show = (target: BufferGeometry, from: number, to: number) => {
    const first = Math.round(from * (rings - 1));
    target.setDrawRange(first * SIDES * 6, Math.max(0, Math.round(to * (rings - 1)) - first) * SIDES * 6);
  };

  lay(points);
  return { geometry, light, lay, show, length: rings * STEP };
}
/** Flat dashes on the floor: the route before the thread is laid. */
export function createStitches(points: P3[]) {
  const curve = toCurve(points);
  const length = curve.getLength();
  const corners: number[] = [];
  const side = new Vector3();
  for (let s = 0.1; s < length - 0.2; s += 0.26) {
    const a = curve.getPointAt(s / length).setY(0.01);
    const b = curve.getPointAt((s + 0.15) / length).setY(0.01);
    side.subVectors(b, a).cross(UP).setLength(0.016);
    const [p, q, r, t] = [a.clone().add(side), b.clone().add(side), a.clone().sub(side), b.clone().sub(side)];
    for (const v of [p, q, r, q, t, r]) corners.push(v.x, v.y, v.z);
  }
  return new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(corners), 3));
}
