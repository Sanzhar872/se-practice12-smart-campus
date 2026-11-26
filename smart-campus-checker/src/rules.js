/*
 * Smart Campus Room Availability Checker — rule engine.
 * Pure functions only: no DOM access, no mutation of booking data.
 * Works both in the browser (window.SmartCampus) and in Node (module.exports).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SmartCampus = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const VERSION = "1.0.0";
  const MIN_DURATION = 1;
  const MAX_DURATION = 120;

  /** Fictional room and bookings. No real personal data. */
  const ROOM = Object.freeze({ id: "B-204", name: "Room B-204 (fictional)" });

  const BOOKINGS = deepFreeze([
    { id: "BK-1", title: "Algorithms seminar", start: "2026-12-01T09:00", end: "2026-12-01T10:30" },
    { id: "BK-2", title: "Study group A",      start: "2026-12-01T13:00", end: "2026-12-01T14:00" },
    { id: "BK-3", title: "Robotics club",      start: "2026-12-02T10:00", end: "2026-12-02T12:00" },
  ]);

  const REASONS = Object.freeze({
    AVAILABLE: "AVAILABLE",
    INVALID_START: "INVALID_START",
    START_NOT_FUTURE: "START_NOT_FUTURE",
    INVALID_DURATION: "INVALID_DURATION",
    DURATION_OUT_OF_RANGE: "DURATION_OUT_OF_RANGE",
    ROOM_BLOCKED: "ROOM_BLOCKED",
    OVERLAP: "OVERLAP",
  });

  function deepFreeze(value) {
    if (value && typeof value === "object") {
      Object.values(value).forEach(deepFreeze);
      Object.freeze(value);
    }
    return value;
  }

  function parseLocal(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function fmt(date) {
    const p = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())} ${p(date.getHours())}:${p(date.getMinutes())}`;
  }

  function result(available, reason, message, extra) {
    return Object.assign({ available, reason, message }, extra || {});
  }

  /** Step 1 — input validation (AC1, AC2, AC6). Returns null when valid. */
  function validate(input, now) {
    const start = parseLocal(input.start);
    if (!start) {
      return result(false, REASONS.INVALID_START, "Please enter a valid start date and time.");
    }
    if (start.getTime() <= now.getTime()) {
      return result(false, REASONS.START_NOT_FUTURE, "Start time must be in the future.");
    }
    const raw = input.durationMinutes;
    const duration = typeof raw === "number" ? raw : (String(raw ?? "").trim() === "" ? NaN : Number(raw));
    if (!Number.isFinite(duration) || !Number.isInteger(duration)) {
      return result(false, REASONS.INVALID_DURATION, "Duration must be a whole number of minutes.");
    }
    if (duration < MIN_DURATION || duration > MAX_DURATION) {
      return result(false, REASONS.DURATION_OUT_OF_RANGE,
        `Duration must be greater than 0 and at most ${MAX_DURATION} minutes.`);
    }
    return null;
  }

  /** Half-open intervals [start, end): touching edges do not overlap (T7). */
  function overlaps(aStart, aEnd, bStart, bEnd) {
    return aStart < bEnd && aEnd > bStart;
  }

  /** Step 2 — availability calculation (AC3, AC4, AC5). */
  function checkAvailability(input, bookings, now) {
    bookings = bookings || BOOKINGS;
    now = now || new Date();

    const invalid = validate(input, now);
    if (invalid) return invalid;

    if (input.blocked === true) {
      return result(false, REASONS.ROOM_BLOCKED, "Unavailable: the room is blocked by administration.");
    }

    const start = parseLocal(input.start);
    const end = new Date(start.getTime() + Number(input.durationMinutes) * 60000);

    const conflict = bookings.find((b) =>
      overlaps(start.getTime(), end.getTime(), parseLocal(b.start).getTime(), parseLocal(b.end).getTime()));

    if (conflict) {
      return result(false, REASONS.OVERLAP,
        `Unavailable: overlaps with "${conflict.title}" (${fmt(parseLocal(conflict.start))}–${fmt(parseLocal(conflict.end)).slice(11)}).`,
        { conflictId: conflict.id });
    }
    return result(true, REASONS.AVAILABLE,
      `Available: ${ROOM.name} is free from ${fmt(start)} to ${fmt(end).slice(11)}.`);
  }

  return { VERSION, ROOM, BOOKINGS, REASONS, MIN_DURATION, MAX_DURATION, validate, overlaps, checkAvailability, parseLocal, fmt };
});
