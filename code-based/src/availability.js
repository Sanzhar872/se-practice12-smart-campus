/* Availability layer (AC3, AC4, AC5). Pure: never mutates bookings, no DOM access. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./validation.js"), require("./bookings.js"));
  } else {
    const SC = (root.SmartCampus = root.SmartCampus || {});
    SC.availability = factory(SC.validation, SC.data);
  }
})(typeof self !== "undefined" ? self : this, function (validation, data) {
  "use strict";
  const { REASONS, parseLocal, validateRequest } = validation;

  const VERSION = "1.1.0";

  function fmt(date) {
    const p = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())} ${p(date.getHours())}:${p(date.getMinutes())}`;
  }
  const hhmm = (date) => fmt(date).slice(11);

  /** Half-open intervals [start, end): touching edges do not overlap. */
  function overlaps(aStart, aEnd, bStart, bEnd) {
    return aStart < bEnd && aEnd > bStart;
  }

  function findConflict(start, end, bookings) {
    return bookings.find((b) => overlaps(start.getTime(), end.getTime(),
      parseLocal(b.start).getTime(), parseLocal(b.end).getTime())) || null;
  }

  /**
   * Contract output: { available:boolean, reason:string, message:string, conflictId?, field? }
   */
  function checkAvailability(input, bookings = data.BOOKINGS, now = new Date()) {
    const v = validateRequest(input, now);
    if (!v.ok) return { available: false, reason: v.reason, message: v.message, field: v.field };

    const { start, end, blocked } = v.value;
    if (blocked) {
      return { available: false, reason: REASONS.ROOM_BLOCKED, message: "Unavailable: the room is blocked by administration." };
    }

    const conflict = findConflict(start, end, bookings);
    if (conflict) {
      const cs = parseLocal(conflict.start), ce = parseLocal(conflict.end);
      return {
        available: false, reason: REASONS.OVERLAP, conflictId: conflict.id,
        message: `Unavailable: overlaps with "${conflict.title}" (${fmt(cs)}–${hhmm(ce)}).`,
      };
    }
    return { available: true, reason: REASONS.AVAILABLE,
      message: `Available: ${data.ROOM.name} is free from ${fmt(start)} to ${hhmm(end)}.` };
  }

  return { VERSION, overlaps, findConflict, checkAvailability, fmt };
});
