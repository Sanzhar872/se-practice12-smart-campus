/* Validation layer (AC1, AC2, AC6). Pure: turns raw form values into a typed request or an error. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else (root.SmartCampus = root.SmartCampus || {}).validation = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const MIN_DURATION = 1;
  const MAX_DURATION = 120;

  const REASONS = Object.freeze({
    AVAILABLE: "AVAILABLE",
    INVALID_START: "INVALID_START",
    START_NOT_FUTURE: "START_NOT_FUTURE",
    INVALID_DURATION: "INVALID_DURATION",
    DURATION_OUT_OF_RANGE: "DURATION_OUT_OF_RANGE",
    ROOM_BLOCKED: "ROOM_BLOCKED",
    OVERLAP: "OVERLAP",
  });

  const MESSAGES = Object.freeze({
    INVALID_START: "Please enter a valid start date and time.",
    START_NOT_FUTURE: "Start time must be in the future.",
    INVALID_DURATION: "Duration must be a whole number of minutes.",
    DURATION_OUT_OF_RANGE: `Duration must be greater than 0 and at most ${MAX_DURATION} minutes.`,
  });

  /** Parses "YYYY-MM-DDTHH:mm" as local time; returns Date or null. */
  function parseLocal(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function parseDuration(raw) {
    if (typeof raw === "number") return raw;
    const text = String(raw ?? "").trim();
    return text === "" ? NaN : Number(text);
  }

  const fail = (reason, field) => ({ ok: false, reason, field, message: MESSAGES[reason] });

  /**
   * @param {{start:string, durationMinutes:number|string, blocked?:boolean}} input
   * @param {Date} now
   * @returns {{ok:true, value:{start:Date,end:Date,durationMinutes:number,blocked:boolean}} | {ok:false, reason:string, field:string, message:string}}
   */
  function validateRequest(input, now) {
    const start = parseLocal(input.start);
    if (!start) return fail(REASONS.INVALID_START, "start");
    if (start.getTime() <= now.getTime()) return fail(REASONS.START_NOT_FUTURE, "start");

    const duration = parseDuration(input.durationMinutes);
    if (!Number.isFinite(duration) || !Number.isInteger(duration)) return fail(REASONS.INVALID_DURATION, "duration");
    if (duration < MIN_DURATION || duration > MAX_DURATION) return fail(REASONS.DURATION_OUT_OF_RANGE, "duration");

    const end = new Date(start.getTime() + duration * 60000);
    return { ok: true, value: { start, end, durationMinutes: duration, blocked: input.blocked === true } };
  }

  return { MIN_DURATION, MAX_DURATION, REASONS, MESSAGES, parseLocal, validateRequest };
});
