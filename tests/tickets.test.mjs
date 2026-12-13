import test from "node:test";
import assert from "node:assert/strict";
import {
  tickets,
  allTickets,
  has,
  advance,
  aligned,
  initialOffsets,
  punch,
  decode,
} from "../app/_lib/tickets.ts";
test("invalid progress never unlocks a ticket", () => {
  for (const val of [
    null,
    undefined,
    "7.0",
    "-1",
    "8",
    "",
    true,
    7,
    "00",
    "[7]",
    "{bad}",
    "07",
    " 7",
  ]) {
    assert.equal(decode(val), 0);
  }
});
test("a ticket cannot be counted twice and order is irrelevant", () => {
  for (const order of [tickets, [...tickets].reverse(), ["moon", "splice", "pixel"]]) {
    let value = 0;
    for (const id of order) {
      assert.equal(allTickets(value), false);
      assert.equal(has(value, id), false);
      value = punch(value, id);
      assert.ok(has(value, id));
      assert.equal(punch(value, id), value);
    }
    assert.ok(allTickets(decode(String(value))));
  }
});
test("every strip combination can be repaired in at most six cuts", () => {
  for (let c = 0; c < 27; c++) {
    let state = [c % 3, Math.floor(c / 3) % 3, Math.floor(c / 9)];
    let count = 0;
    for (let i = 0; i < 3; i++)
      while (state[i] && count < 7) {
        state = advance(state, i);
        count++;
      }
    assert.ok(count <= 6);
    assert.ok(aligned(state));
  }
});
test("step and reset do not mutate the initial negative", () => {
  let state = initialOffsets;
  for (const i of [0, 1, 1, 2]) state = advance(state, i);
  assert.ok(aligned(state));
  assert.deepEqual(initialOffsets, [2, 1, 2]);
});
