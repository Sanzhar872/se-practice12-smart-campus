// Acceptance tests T1–T8 (Practice #12, Task #05) + extra unit checks.
// Run: npm test   (node --test)
const test = require("node:test");
const assert = require("node:assert/strict");
const SC = require("../src/rules.js");

// Fixed "now" so results are reproducible (baseline date).
const NOW = new Date("2026-11-26T10:00");
const snapshot = JSON.stringify(SC.BOOKINGS);
const check = (input) => SC.checkAvailability(input, SC.BOOKINGS, NOW);

test("T1: valid free interval -> Available", () => {
  const r = check({ start: "2026-12-01T15:00", durationMinutes: 60, blocked: false });
  assert.equal(r.available, true);
  assert.equal(r.reason, "AVAILABLE");
});

test("T2: overlap with an existing booking -> Unavailable", () => {
  const r = check({ start: "2026-12-01T10:00", durationMinutes: 60, blocked: false });
  assert.equal(r.available, false);
  assert.equal(r.reason, "OVERLAP");
  assert.equal(r.conflictId, "BK-1");
});

test("T3: blocked room -> Unavailable", () => {
  const r = check({ start: "2026-12-01T15:00", durationMinutes: 60, blocked: true });
  assert.equal(r.available, false);
  assert.equal(r.reason, "ROOM_BLOCKED");
});

test("T4: duration = 0 -> validation error", () => {
  const r = check({ start: "2026-12-01T15:00", durationMinutes: 0, blocked: false });
  assert.equal(r.available, false);
  assert.equal(r.reason, "DURATION_OUT_OF_RANGE");
});

test("T5: duration = 121 -> validation error", () => {
  const r = check({ start: "2026-12-01T15:00", durationMinutes: 121, blocked: false });
  assert.equal(r.available, false);
  assert.equal(r.reason, "DURATION_OUT_OF_RANGE");
});

test("T6: past start time -> validation error", () => {
  const r = check({ start: "2026-11-25T10:00", durationMinutes: 60, blocked: false });
  assert.equal(r.available, false);
  assert.equal(r.reason, "START_NOT_FUTURE");
});

test("T7: adjacent non-overlapping interval -> Available", () => {
  const r = check({ start: "2026-12-01T10:30", durationMinutes: 60, blocked: false });
  assert.equal(r.available, true);
  assert.equal(r.reason, "AVAILABLE");
});

test("T8: booking data unchanged after checks", () => {
  assert.equal(JSON.stringify(SC.BOOKINGS), snapshot);
  assert.equal(SC.BOOKINGS.length, 3);
  assert.ok(Object.isFrozen(SC.BOOKINGS) && Object.isFrozen(SC.BOOKINGS[0]));
});

// --- Extra boundary / AC6 checks ---
test("X1: duration 120 (upper boundary) -> Available", () => {
  assert.equal(check({ start: "2026-12-03T09:00", durationMinutes: 120 }).reason, "AVAILABLE");
});
test("X2: empty start -> INVALID_START", () => {
  assert.equal(check({ start: "", durationMinutes: 60 }).reason, "INVALID_START");
});
test("X3: non-numeric duration -> INVALID_DURATION", () => {
  assert.equal(check({ start: "2026-12-01T15:00", durationMinutes: "abc" }).reason, "INVALID_DURATION");
});
test("X4: start exactly now -> START_NOT_FUTURE", () => {
  assert.equal(check({ start: "2026-11-26T10:00", durationMinutes: 30 }).reason, "START_NOT_FUTURE");
});
test("X5: adjacent before a booking (ends at 13:00) -> Available", () => {
  assert.equal(check({ start: "2026-12-01T12:00", durationMinutes: 60 }).reason, "AVAILABLE");
});
