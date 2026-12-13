import assert from "node:assert/strict";
import test from "node:test";
import { calendarIndex, historyDays } from "../app/_lib/history.ts";
import {
  found,
  finale,
  photoRoll,
  roomBits,
  projectFrames,
  seeFrame,
  validBits,
} from "../app/_lib/memories.ts";

const fresh = { affection: 0, screened: false, studies: 0, endings: 0 };
test("every combination of room discoveries has unique stable photo IDs and the right finale", () => {
  for (let i = 0; i < 512; i++) {
    const roll = photoRoll(i);
    assert.deepEqual(roll.slice(0, 3), [0, 1, 2]);
    assert.equal(new Set(roll).size, roll.length);
    assert.equal(finale(i), i >= 448);
    for (let n = 0; n < 9; n++) assert.equal(roll.includes(n + 3), found(i, n));
  }
});
test("visiting any subset of project scenes never completes another project", () => {
  for (let n = 0; n < 512; n++) {
    let seen = 0,
      expected = 0;
    for (let i = 8; i >= 0; i--)
      if (n & (1 << i)) {
        seen = seeFrame(seen, Math.floor(i / 3), i % 3);
        assert.equal(seeFrame(seen, Math.floor(i / 3), i % 3), seen);
      }
    assert.equal(seen, n);
    for (let i = 0; i < 3; i++) if (projectFrames(n, i) === 7) expected += 1 << (i + 3);
    assert.equal(roomBits({ ...fresh, studies: seen }, 0), expected);
  }
});
test("room upgrades honour existing cat, moon and ending saves, only the last frame gives a cinema print", () => {
  assert.equal(roomBits({ ...fresh, affection: 2 }, 5), 0);
  assert.equal(roomBits({ ...fresh, affection: 3, endings: 3 }, 7), 195);
  assert.equal(
    roomBits({ ...fresh, affection: 7, endings: 7, screened: true, studies: 511 }, 7),
    511,
  );
  for (const n of [undefined, null, {}, true, -1, 512, NaN, Infinity, 3.1, "7"])
    assert.equal(validBits(n, 511), 0);
});
test("only curated dates can open a signed calendar entry", () => {
  historyDays.forEach(({ date }, i) => assert.equal(calendarIndex("calendar-" + date), i));
  for (const key of [null, "calendar", "calendar-2026-07-28", "calendar-2026-12-13x"])
    assert.equal(calendarIndex(key), -1);
});
