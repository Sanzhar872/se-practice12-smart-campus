// Appsmith JSObject "Checker" (Page1) — the only script in the low-code app.
// Copied 1:1 from the Appsmith JS editor (Appsmith CE v2.7.3-SNAPSHOT) for review/versioning.
// Widgets: dpStart (DatePicker), inpDuration (Input, Number, min 1, max 120),
//          swBlocked (Switch), btnCheck (Button, onClick {{Checker.run()}}),
//          txtResult (Text, bound to Checker.result), tblBookings (Table, data {{Checker.bookings}}).
export default {
  // Fictional, read-only bookings (same as contract.json)
  bookings: [
    { id: "BK-1", title: "Algorithms seminar", start: "2026-12-01T09:00", end: "2026-12-01T10:30" },
    { id: "BK-2", title: "Study group A", start: "2026-12-01T13:00", end: "2026-12-01T14:00" },
    { id: "BK-3", title: "Robotics club", start: "2026-12-02T10:00", end: "2026-12-02T12:00" }
  ],
  result: null,
  // Contract: returns { available, reason, message, title }
  check (startValue, durationText, blocked, now) {
    const fail = (reason, message) => ({ available: false, reason, message, title: "Invalid input" });
    const start = startValue ? moment(startValue) : null;
    if (!start || !start.isValid()) return fail("INVALID_START", "Please enter a valid start date and time.");
    if (!start.isAfter(now || moment())) return fail("START_NOT_FUTURE", "Start time must be in the future.");
    const text = String(durationText ?? "").trim();
    const duration = text === "" ? NaN : Number(text);
    if (!Number.isInteger(duration)) return fail("INVALID_DURATION", "Duration must be a whole number of minutes.");
    if (duration < 1 || duration > 120) return fail("DURATION_OUT_OF_RANGE", "Duration must be greater than 0 and at most 120 minutes.");
    if (blocked === true) return { available: false, reason: "ROOM_BLOCKED", title: "Unavailable", message: "Unavailable: the room is blocked by administration." };
    const end = start.clone().add(duration, "minutes");
    const conflict = this.bookings.find(b => start.isBefore(moment(b.end)) && end.isAfter(moment(b.start)));
    if (conflict) return { available: false, reason: "OVERLAP", conflictId: conflict.id, title: "Unavailable", message: `Unavailable: overlaps with "${conflict.title}" (${moment(conflict.start).format("YYYY-MM-DD HH:mm")}–${moment(conflict.end).format("HH:mm")}).` };
    return { available: true, reason: "AVAILABLE", title: "Available", message: `Available: Room B-204 (fictional) is free from ${start.format("YYYY-MM-DD HH:mm")} to ${end.format("HH:mm")}.` };
  },
  // Button onClick: read widgets, store the decision for the result Text widget
  run () {
    this.result = this.check(dpStart.selectedDate, inpDuration.text, swBlocked.isSwitchedOn);
    return this.result;
  }
}
