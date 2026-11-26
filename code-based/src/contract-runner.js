/* Runs the shared contract test set (contract.json, T1–T8) against an engine.
   Used by both the Node test suite and the in-page "Run contract tests" panel. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else (root.SmartCampus = root.SmartCampus || {}).runner = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /**
   * @param {object} contract parsed contract.json
   * @param {(input, bookings, now) => object} check engine function
   * @param {Array} bookings live booking list used by the app
   * @returns {Array<{id, expected, observed, pass}>}
   */
  function runContract(contract, check, bookings) {
    const now = new Date("2026-11-26T10:00"); // fixed "now" from the contract
    const before = JSON.stringify(bookings);
    const rows = [];

    for (const t of contract.tests) {
      const e = t.expected;
      if (e.bookingsUnchanged) {
        const same = JSON.stringify(bookings) === before && bookings.length === e.count;
        rows.push({ id: t.id, expected: `bookings unchanged (${e.count})`,
          observed: same ? `unchanged (${bookings.length})` : "CHANGED", pass: same });
        continue;
      }
      const r = check(t.input, bookings, now);
      const pass = r.available === e.available && r.reason === e.reasonCode &&
        (!e.conflictId || r.conflictId === e.conflictId);
      rows.push({
        id: t.id,
        expected: `${e.available ? "Available" : "Unavailable"} / ${e.reasonCode}${e.conflictId ? " " + e.conflictId : ""}`,
        observed: `${r.available ? "Available" : "Unavailable"} / ${r.reason}${r.conflictId ? " " + r.conflictId : ""}`,
        message: r.message,
        pass,
      });
    }
    return rows;
  }

  return { runContract };
});
