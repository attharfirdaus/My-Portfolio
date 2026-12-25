import assert from "node:assert/strict";
import { test } from "node:test";
import { projects } from "../content/projects.ts";
import { anchor, portIn, SCENES } from "./layout.ts";

const near = (a: readonly number[], b: readonly number[], tolerance = 1e-9) =>
  a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) <= tolerance, `${a} is not near ${b}`));

for (const [name, scene] of Object.entries(SCENES)) {
  test(`${name}: a design pixel survives the trip to the floor and back`, () => {
    near(scene.pixel(scene.floor(740, 752, 0)), [740, 752]);
  });

  test(`${name}: every device is fed by a thread, and no thread goes under the floor`, () => {
    const lead = scene.lead(portIn(scene.devices[0]));
    const fed = scene.links.map((l) => l.at(-1)!);
    scene.devices.slice(1).forEach((d, i) => near(fed[i], portIn(d)));
    for (const p of [...scene.links.flat(), ...lead]) assert.ok(p[1] >= 0.049, `${p}`);
  });
}

test("every project has a home device, a scene, and one device for each part", () => {
  for (const p of projects) {
    assert.equal(anchor("home", p.slug).label, p.name);
    assert.equal(SCENES[p.slug].devices.length, p.parts.length);
    SCENES[p.slug].devices.forEach((d, i) => assert.deepEqual(d.sides, [p.parts[i].side]));
  }
});
