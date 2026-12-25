"use client";

import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { use, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { MathUtils, OrthographicCamera, Vector3, type Group, type Mesh, type MeshBasicMaterial } from "three";
import { project } from "@/content/projects";
import { anchor, portIn, SCENES, SNAP, type P3, type SceneLayout } from "@/lib/layout";
import { createRope, createStitches } from "@/lib/rope";
import { connected, inFocus, useSite } from "@/lib/site";
import { DeviceModel, dim, Laptop, PaletteContext, readPalette } from "./Devices";

// Durations from DESIGN.md section 8, in seconds.
const PLUG = 0.4;
const DEVICE = 0.12;
const TRACE = 3.6;
const CAMERA = 0.8;

const RADIUS = 0.055;
const VIEW = new Vector3(20, 20, 20);
const RIGHT = new Vector3(1, 0, -1).normalize();
const UP = new Vector3(-1, 2, -1).normalize();
/** Pixels per world unit along an axis of the drawing, corrected for the isometric angle. */
const ISO = Math.sqrt(1.5);

type Events = {
  onLit: (devices: number) => void;
  onStep: (device: number) => void;
  onDone: () => void;
};
type Mode = "loose" | "drag" | "back" | "plug" | "power" | "idle" | "trace";
type Motion = { mode: Mode; t: number; end: Vector3; lag: Vector3; from: Vector3; lit: number; step: number };

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t: number) => 1 - (1 - t) ** 3;
const tuple = (v: Vector3): P3 => [v.x, v.y, v.z];

/** Only the home page starts with a loose end, and only until it has been connected once. */
function begin(view: string): Motion {
  const { devices, loose } = SCENES[view];
  const plugged = view !== "home" || useSite.getState().connected;
  const end = new Vector3(...(plugged ? portIn(devices[0]) : loose));
  return {
    mode: plugged ? "idle" : "loose",
    t: 0,
    end,
    lag: end.clone(),
    from: new Vector3(),
    lit: plugged ? devices.length : 0,
    step: -1,
  };
}

/** Where the camera has to go so the drawing fills the page's `#view` element. */
function frame(view: string, selected: number, canvas: DOMRect) {
  const { devices, unit, crop, floor } = SCENES[view];
  const box = document.getElementById("view")?.getBoundingClientRect() ?? canvas;
  const one = canvas.width < 640;
  let cx = box.left - canvas.left + box.width / 2;
  const cy = box.top - canvas.top + box.height / 2;
  let look: Vector3;
  let zoom: number;
  if (one) {
    // Phones show one device at a time.
    const { at, w, d, scale } = devices[selected] ?? devices[0];
    look = new Vector3(at[0] + w / 2, 0.95 * scale, at[2] + d / 2);
    zoom = (ISO * 90 * Math.min(box.width / 440, box.height / 400)) / (scale > 1 ? 1.4 : 1);
  } else {
    // Below the desktop size nothing sits on top of the scene, so only the devices are framed.
    const [x, y, w, h] = canvas.width < 1024 ? [view === "home" ? 480 : 20, 80, 960, 710] : crop;
    const fit = Math.min(box.width / w, box.height / h);
    look = new Vector3(...floor(x + w / 2, y + h / 2, 0));
    zoom = ISO * unit * fit;
    if (view === "home") cx = box.right - canvas.left - (w * fit) / 2;
  }
  look.addScaledVector(RIGHT, (canvas.width / 2 - cx) / zoom).addScaledVector(UP, (cy - canvas.height / 2) / zoom);
  return { look, zoom };
}

function Rig({ view, selected }: { view: string; selected: number }) {
  const last = useRef<{ view: string; look: Vector3; zoom: number } | null>(null);
  useFrame(({ camera, gl, invalidate }, delta) => {
    const { look, zoom } = frame(view, selected, gl.domElement.getBoundingClientRect());
    const first = !last.current;
    const now = (last.current ??= { view, look: look.clone(), zoom });
    if (now.view !== view) {
      // Start on the same device at the same size, so the change of scene reads as moving closer.
      const slug = now.view === "home" ? view : now.view;
      const [from, to] = [anchor(now.view, slug), anchor(view, slug)].map((d) => new Vector3(...d.at));
      now.look.add(to).sub(from);
      now.view = view;
    }
    const k = first || reduced() ? 1 : 1 - Math.exp((-5 / CAMERA) * Math.min(delta, 0.05));
    now.look.lerp(look, k);
    now.zoom = MathUtils.lerp(now.zoom, zoom, k);
    camera.position.copy(now.look).add(VIEW);
    camera.lookAt(now.look);
    (camera as OrthographicCamera).zoom = now.zoom;
    camera.updateProjectionMatrix();
    if (now.look.distanceTo(look) > 0.002 || Math.abs(now.zoom - zoom) > 0.05) invalidate();
  }, -1);
  return null;
}

function Threads({
  layout,
  motion: m,
  grip,
  events,
}: {
  layout: SceneLayout;
  motion: Motion;
  grip: RefObject<HTMLDivElement | null>;
  events: Events;
}) {
  const color = use(PaletteContext)!;
  const { lead, links, devices, hidden, loose: rest } = layout;
  const socket = portIn(devices[0]);
  const ropes = useMemo(
    () => [lead(tuple(m.end), tuple(m.lag)), ...links].map((p) => createRope(p, RADIUS, color.thread)),
    [lead, links, m, color],
  );
  const routes = useMemo(() => links.map(createStitches), [links]);
  const leadMesh = useRef<Mesh>(null);
  const tip = useRef<Group>(null);
  const stitches = useRef<Group>(null);
  const laid = useMemo(() => ({ ropes, end: m.end.clone(), lag: m.lag.clone() }), [ropes, m]);

  useEffect(() => () => ropes.forEach((r) => [r.geometry, r.light].forEach((g) => g.dispose())), [ropes]);
  useEffect(() => () => routes.forEach((g) => g.dispose()), [routes]);

  useFrame(({ camera, size, invalidate }, delta) => {
    const dt = Math.min(delta, 0.05);
    const go = (mode: Mode) => Object.assign(m, { mode, t: 0 });
    const power = (n: number) => {
      if (n !== m.lit) events.onLit((m.lit = n));
    };

    if (m.mode === "plug") {
      m.t = Math.min(1, m.t + dt / PLUG);
      m.end.lerpVectors(m.from, new Vector3(...socket), ease(m.t));
      m.end.z += Math.sin(Math.PI * m.t) * 0.22;
      if (m.t === 1) {
        power(1);
        go("power");
      }
    } else if (m.mode === "back") {
      m.t = Math.min(1, m.t + dt / PLUG);
      m.end.lerpVectors(m.from, new Vector3(...rest), ease(m.t));
      if (m.t === 1) go("loose");
    } else if (m.mode === "power") {
      m.t = Math.min(links.length, m.t + dt / DEVICE);
      power(1 + Math.floor(m.t));
      if (m.t === links.length) {
        go("idle");
        events.onDone();
      }
    }

    // The bend behind the end follows late; that is the whole swing.
    m.lag.lerp(m.end, reduced() ? 1 : 1 - Math.exp(-9 * dt));
    if (m.lag.distanceTo(m.end) < 0.002) m.lag.copy(m.end);
    if (!laid.end.equals(m.end) || !laid.lag.equals(m.lag)) {
      ropes[0].lay(lead(tuple(m.end), tuple(m.lag)));
      laid.end.copy(m.end);
      laid.lag.copy(m.lag);
    }

    const connected = m.mode === "power" || m.mode === "idle" || m.mode === "trace";
    const loose = !connected;
    ropes.slice(1).forEach((rope, i) => {
      const part = m.mode === "power" ? MathUtils.clamp(m.t - i, 0, 1) : connected ? 1 : 0;
      rope.show(rope.geometry, 0, part);
      stitches.current!.children[i].visible = part < 1;
    });

    // A loose end is held above the scene, so it can never hide inside a device.
    const material = leadMesh.current!.material as MeshBasicMaterial;
    material.depthTest = !loose;
    leadMesh.current!.renderOrder = loose ? 10 : 0;
    tip.current!.visible = loose;
    tip.current!.position.set(m.end.x, m.end.y, m.end.z);

    if (grip.current) {
      const p = m.end.clone().setZ(m.end.z - 0.12).project(camera);
      grip.current.style.transform = `translate(${((p.x + 1) / 2) * size.width}px, ${((1 - p.y) / 2) * size.height}px) translate(-50%, -50%)`;
      grip.current.style.visibility = loose ? "visible" : "hidden";
    }

    // One request, running the whole thread at a steady speed.
    ropes.forEach(({ light }) => light.setDrawRange(0, 0));
    if (m.mode === "trace") {
      m.t = Math.min(1, m.t + dt / TRACE);
      const lengths = ropes.map((r, i) => r.length - (i ? 0 : hidden));
      let head = m.t * lengths.reduce((a, b) => a + b);
      let i = 0;
      while (i < lengths.length - 1 && head > lengths[i]) head -= lengths[i++];
      const start = i ? 0 : hidden;
      const to = (start + head) / ropes[i].length;
      ropes[i].show(ropes[i].light, Math.max(0, to - 1.1 / ropes[i].length), to);
      const step = m.t === 1 ? devices.length - 1 : i - 1;
      if (step !== m.step && step >= 0) events.onStep((m.step = step));
      if (m.t === 1) {
        ropes[i].light.setDrawRange(0, 0);
        go("idle");
        events.onDone();
      }
    }

    if (!["loose", "drag", "idle"].includes(m.mode) || !m.lag.equals(m.end)) invalidate();
  });

  return (
    <>
      <group ref={stitches}>
        {routes.map((g, i) => (
          <mesh key={i} geometry={g}>
            <meshBasicMaterial color={color.mid} />
          </mesh>
        ))}
      </group>
      {ropes.map((rope, i) => (
        <mesh key={i} ref={i ? undefined : leadMesh} geometry={rope.geometry} castShadow frustumCulled={false}>
          <meshBasicMaterial vertexColors />
        </mesh>
      ))}
      {ropes.map((rope, i) => (
        <mesh key={i} geometry={rope.light} frustumCulled={false}>
          <meshBasicMaterial vertexColors polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} />
        </mesh>
      ))}
      <group ref={tip}>
        <mesh rotation-x={-Math.PI / 2} position-z={-0.12} renderOrder={11}>
          <cylinderGeometry args={[0.05, 0.07, 0.26, 16]} />
          <meshBasicMaterial color={color.metal} depthTest={false} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position-z={0.02} renderOrder={12}>
          <cylinderGeometry args={[0.074, 0.074, 0.05, 16]} />
          <meshBasicMaterial color={color.metalEdge} depthTest={false} />
        </mesh>
      </group>
    </>
  );
}

function Floor({ layout: { crop, floor } }: { layout: SceneLayout }) {
  const color = use(PaletteContext)!;
  const [x, , z] = floor(crop[0] + crop[2] / 2, crop[1] + crop[3] / 2);
  return (
    <>
      <directionalLight
        position={[x - 7, 12, z + 6]}
        target-position={[x, 0, z]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      <mesh rotation-x={-Math.PI / 2} position={[x, 0, z]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <shadowMaterial color={color.shadow} opacity={color.shadowOpacity} />
      </mesh>
    </>
  );
}

/** One scene: its devices, its threads, and the moves the page can ask for. */
function World({
  view,
  motion: m,
  grip,
  onPick,
}: {
  view: string;
  motion: Motion;
  grip: RefObject<HTMLDivElement | null>;
  onPick: (device: number) => void;
}) {
  const layout = SCENES[view];
  const invalidate = useThree((s) => s.invalidate);
  const full = use(PaletteContext)!;
  const faded = useMemo(() => dim(full), [full]);
  const focus = useSite((s) => s.focus);
  const selected = useSite((s) => s.selected);
  const [lit, setLit] = useState(m.lit);
  const still = useMemo(() => reduced(), []);

  const events: Events = useMemo(
    () => ({
      onLit: (n) => {
        setLit(n);
        useSite.setState({ moving: true });
      },
      onStep: (i) => useSite.setState({ selected: i, status: project(view).parts[i].step }),
      onDone: () => {
        if (view === "home") {
          connected();
          useSite.setState({ status: "Connected. All four projects are lit." });
        }
        useSite.setState({ moving: false });
      },
    }),
    [view],
  );

  useEffect(() => {
    /** Jump to the end state of whatever is moving. False when nothing was. */
    const finish = () => {
      if (m.mode === "plug" || m.mode === "power") {
        m.end.set(...portIn(layout.devices[0]));
        m.lag.copy(m.end);
        Object.assign(m, { mode: "idle", lit: layout.devices.length });
        events.onLit(layout.devices.length);
      } else if (m.mode === "trace") {
        m.mode = "idle";
        events.onStep(layout.devices.length - 1);
      } else return false;
      events.onDone();
      invalidate();
      return true;
    };
    const start = (mode: Mode) => {
      m.from.copy(m.end);
      Object.assign(m, { mode, t: 0, step: -1 });
      useSite.setState({ moving: true });
      if (reduced()) finish();
      invalidate();
    };
    useSite.setState({ scene: "ready", api: { connect: () => start("plug"), trace: () => start("trace"), finish } });
    return () => useSite.setState({ api: null, moving: false });
  }, [m, layout, events, invalidate]);

  return (
    <>
      <Floor layout={layout} />
      {layout.laptop && <Laptop at={layout.laptop} />}
      {layout.devices.map((device, i) => (
        <PaletteContext key={device.label} value={device.sides.some((s) => inFocus(focus, s)) ? full : faded}>
          <DeviceModel
            device={device}
            lit={i < lit}
            selected={view !== "home" && selected === i}
            still={still}
            onSelect={() => onPick(i)}
          />
        </PaletteContext>
      ))}
      <Threads layout={layout} motion={m} grip={grip} events={events} />
    </>
  );
}

export default function Scene({ view, onPick }: { view: string; onPick: (device: number) => void }) {
  const root = useRef<RootState | null>(null);
  const grip = useRef<HTMLDivElement>(null);
  const theme = useSite((s) => s.theme);
  const selected = useSite((s) => s.selected);
  const palette = useMemo(() => readPalette(theme), [theme]);
  const m = useMemo(() => begin(view), [view]);

  /** Screen distance between the pointer and the eyelet; also moves the end there. */
  function drag(e: React.PointerEvent) {
    const { camera, size, gl, invalidate } = root.current!;
    const socket = portIn(SCENES[view].devices[0]);
    const box = gl.domElement.getBoundingClientRect();
    const [x, y] = [e.clientX - box.left, e.clientY - box.top];
    const ray = new Vector3((x / size.width) * 2 - 1, 1 - (y / size.height) * 2, -1).unproject(camera);
    const down = camera.getWorldDirection(new Vector3());
    m.end.copy(ray).addScaledVector(down, (socket[1] - ray.y) / down.y);
    m.end.z += 0.12; // the pointer holds the metal tip, not the thread behind it
    const eye = new Vector3(...socket).project(camera);
    const distance = Math.hypot(((eye.x + 1) / 2) * size.width - x, ((1 - eye.y) / 2) * size.height - y);
    // Close to the eyelet the end is pulled in, so letting go feels certain.
    if (distance < SNAP) m.end.lerp(new Vector3(socket[0], socket[1], socket[2] + 0.2), 1 - distance / SNAP);
    invalidate();
    return distance;
  }

  function release(e: React.PointerEvent) {
    if (m.mode !== "drag") return;
    if (e.type === "pointerup" && drag(e) < SNAP) return useSite.getState().api?.connect();
    m.from.copy(m.end);
    if (reduced()) m.end.set(...SCENES[view].loose);
    Object.assign(m, { mode: reduced() ? "loose" : "back", t: 0 });
    root.current!.invalidate();
  }

  return (
    <>
      <Canvas
        orthographic
        flat
        shadows="percentage"
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ near: 0.1, far: 120, position: [20, 20, 20] }}
        style={{ touchAction: "pan-y" }}
        aria-hidden
        onCreated={(state) => {
          root.current = state;
        }}
      >
        {/* No background: the page shows through. Safari shows the same colour differently in a canvas. */}
        <PaletteContext value={palette}>
          <Rig view={view} selected={selected ?? 0} />
          <World key={view} view={view} motion={m} grip={grip} onPick={onPick} />
        </PaletteContext>
      </Canvas>
      {/* Pointer only. The Connect button does the same job for keyboards and screen readers. */}
      <div
        ref={grip}
        aria-hidden
        data-testid="grip"
        className="invisible absolute top-0 left-0 size-14 cursor-grab touch-none rounded-full active:cursor-grabbing"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          m.mode = "drag";
          drag(e);
        }}
        onPointerMove={(e) => {
          if (m.mode === "drag") drag(e);
        }}
        onPointerUp={release}
        onPointerCancel={release}
      />
    </>
  );
}
