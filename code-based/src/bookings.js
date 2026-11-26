/* Data layer: fictional room and read-only bookings (same data as baseline v1.0.0 and contract.json). */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else (root.SmartCampus = root.SmartCampus || {}).data = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function deepFreeze(value) {
    if (value && typeof value === "object") {
      Object.values(value).forEach(deepFreeze);
      Object.freeze(value);
    }
    return value;
  }

  const ROOM = deepFreeze({ id: "B-204", name: "Room B-204 (fictional)" });

  const BOOKINGS = deepFreeze([
    { id: "BK-1", title: "Algorithms seminar", start: "2026-12-01T09:00", end: "2026-12-01T10:30" },
    { id: "BK-2", title: "Study group A",      start: "2026-12-01T13:00", end: "2026-12-01T14:00" },
    { id: "BK-3", title: "Robotics club",      start: "2026-12-02T10:00", end: "2026-12-02T12:00" },
  ]);

  return { ROOM, BOOKINGS, deepFreeze };
});
