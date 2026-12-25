import assert from "node:assert/strict";
import { test } from "node:test";
import { toPath, twist } from "./thread.ts";

test("grooves are evenly spaced along the whole thread, across its joints", () => {
  const { groove } = twist([[0, 0], [50, 0], [100, 0]], 10);
  const middles = groove
    .split("M")
    .slice(1)
    .map((s) => s.split(/[ L]/).map(Number))
    .map(([x0, , x1]) => (x0 + x1) / 2);
  assert.equal(middles.length, 14); // 100 / 7.2, rounded
  assert.ok(Math.abs(middles[0] - 50 / 14) < 0.2 && Math.abs(100 - middles[13] - 50 / 14) < 0.2);
  for (let i = 1; i < middles.length; i++) assert.ok(Math.abs(middles[i] - middles[i - 1] - 100 / 14) < 0.2);
});

test("a path starts and ends on its points", () => {
  assert.match(toPath([[1, 2], [30, 40], [5, 6]]), /^M1 2C.* 5 6$/);
});

test("a curve does not swing past points that stand close together", () => {
  const xs = toPath([[1180, 0], [1180, 14], [1196, 60], [1290, 100]]).split(/[MC ]/).slice(1).map(Number).filter((_, i) => i % 2 === 0);
  assert.ok(Math.min(...xs) > 1178, String(Math.min(...xs)));
});
