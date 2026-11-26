// Unit tests per layer: validation, availability, data.
const test = require("node:test");
const assert = require("node:assert/strict");
const V = require("../src/validation.js");
const A = require("../src/availability.js");
const D = require("../src/bookings.js");

const NOW = new Date("2026-11-26T10:00");

test("validation: valid request is typed and has end time", () => {
  const r = V.validateRequest({ start: "2026-12-01T15:00", durationMinutes: "45" }, NOW);
  assert.equal(r.ok, true);
  assert.equal(r.value.durationMinutes, 45);
  assert.equal(r.value.end.getTime() - r.value.start.getTime(), 45 * 60000);
  assert.equal(r.value.blocked, false);
});

test("validation: boundaries 1 and 120 accepted, 0 / 121 rejected", () => {
  assert.equal(V.validateRequest({ start: "2026-12-03T09:00", durationMinutes: 1 }, NOW).ok, true);
  assert.equal(V.validateRequest({ start: "2026-12-03T09:00", durationMinutes: 120 }, NOW).ok, true);
  assert.equal(V.validateRequest({ start: "2026-12-03T09:00", durationMinutes: 0 }, NOW).reason, "DURATION_OUT_OF_RANGE");
  assert.equal(V.validateRequest({ start: "2026-12-03T09:00", durationMinutes: 121 }, NOW).reason, "DURATION_OUT_OF_RANGE");
  assert.equal(V.validateRequest({ start: "2026-12-03T09:00", durationMinutes: -5 }, NOW).reason, "DURATION_OUT_OF_RANGE");
});

test("validation: AC6 errors name the field", () => {
  assert.deepEqual(
    [V.validateRequest({ start: "", durationMinutes: 60 }, NOW).field,
     V.validateRequest({ start: "2026-12-01T15:00", durationMinutes: "abc" }, NOW).field,
     V.validateRequest({ start: "2026-12-01T15:00", durationMinutes: 1.5 }, NOW).field],
    ["start", "duration", "duration"]);
  assert.equal(V.validateRequest({ start: "2026-13-45T99:99", durationMinutes: 60 }, NOW).reason, "INVALID_START");
  assert.equal(V.validateRequest({ start: "<script>alert(1)</script>", durationMinutes: 60 }, NOW).reason, "INVALID_START");
});

test("validation: start equal to now is not in the future", () => {
  assert.equal(V.validateRequest({ start: "2026-11-26T10:00", durationMinutes: 30 }, NOW).reason, "START_NOT_FUTURE");
});

test("availability: overlap uses half-open intervals", () => {
  const t = (s) => new Date(s).getTime();
  assert.equal(A.overlaps(t("2026-12-01T10:30"), t("2026-12-01T11:30"), t("2026-12-01T09:00"), t("2026-12-01T10:30")), false);
  assert.equal(A.overlaps(t("2026-12-01T10:29"), t("2026-12-01T11:30"), t("2026-12-01T09:00"), t("2026-12-01T10:30")), true);
  assert.equal(A.overlaps(t("2026-12-01T08:00"), t("2026-12-01T12:00"), t("2026-12-01T09:00"), t("2026-12-01T10:30")), true);
});

test("availability: validation runs before blocked check", () => {
  const r = A.checkAvailability({ start: "2026-12-01T15:00", durationMinutes: 0, blocked: true }, D.BOOKINGS, NOW);
  assert.equal(r.reason, "DURATION_OUT_OF_RANGE");
});

test("availability: blocked has priority over overlap", () => {
  const r = A.checkAvailability({ start: "2026-12-01T10:00", durationMinutes: 60, blocked: true }, D.BOOKINGS, NOW);
  assert.equal(r.reason, "ROOM_BLOCKED");
});

test("availability: adjacent before BK-2 and inside a gap are available", () => {
  assert.equal(A.checkAvailability({ start: "2026-12-01T12:00", durationMinutes: 60 }, D.BOOKINGS, NOW).reason, "AVAILABLE");
  assert.equal(A.checkAvailability({ start: "2026-12-01T14:00", durationMinutes: 120 }, D.BOOKINGS, NOW).reason, "AVAILABLE");
});

test("availability: overlap message names the conflicting booking", () => {
  const r = A.checkAvailability({ start: "2026-12-02T11:30", durationMinutes: 60 }, D.BOOKINGS, NOW);
  assert.equal(r.conflictId, "BK-3");
  assert.match(r.message, /Robotics club/);
});

test("data: bookings are deeply frozen and cannot be changed", () => {
  assert.ok(Object.isFrozen(D.BOOKINGS) && D.BOOKINGS.every(Object.isFrozen));
  assert.throws(() => { "use strict"; D.BOOKINGS.push({}); }, TypeError);
});
