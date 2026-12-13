import { test } from "node:test";
import assert from "node:assert/strict";
import {
  connected,
  rotate,
  startBoard,
  startRun,
  step,
  map,
  tapeCount,
} from "../app/_lib/cartridge.ts";
import { timeOfDay } from "../app/_lib/light.ts";

test("four sky exposures have stable, local hour boundaries", () => {
  assert.deepEqual([0, 3, 4, 5, 7, 8, 16, 17, 19, 20, 23].map(timeOfDay), [
    "night",
    "night",
    "night",
    "dawn",
    "dawn",
    "day",
    "day",
    "dusk",
    "dusk",
    "night",
    "night",
  ]);
});
test("connect each wire via a quarter turn, no current through a broken joint", () => {
  const pieces = startBoard.slice();
  assert.equal(connected(pieces).solved, false);
  for (const i of [0, 2, 3, 4, 6, 8]) pieces[i] = rotate(pieces[i]);
  assert.deepEqual(connected(pieces), { lit: [0, 1, 2, 5, 4, 3, 6, 7, 8], solved: true });
  for (let i = 0; i < 9; i++) {
    const b = pieces.slice();
    b[i] = rotate(b[i]);
    assert.equal(connected(b).solved, false);
    assert.equal(rotate(rotate(rotate(b[i]))), pieces[i]);
  }
});
test("the maze has independent paths with zero, one or both recordings", () => {
  const queue = [startRun],
    seen = new Set(),
    arrival = new Set();
  while (queue.length) {
    const run = queue.shift();
    const id = JSON.stringify(run);
    if (seen.has(id)) continue;
    seen.add(id);
    if (map[run.y][run.x] === ">") {
      arrival.add(run.tapes);
      continue;
    }
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      queue.push(step(run, dx, dy));
  }
  assert.deepEqual([...arrival].sort(), [0, 1, 2, 3]);
  assert.deepEqual([0, 1, 2, 3].map(tapeCount), [0, 1, 1, 2]);
  assert.equal(step(startRun, -1, 0), startRun);
  assert.equal(step(startRun, 1, 1), startRun);
});
