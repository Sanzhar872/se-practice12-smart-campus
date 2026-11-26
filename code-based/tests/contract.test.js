// Shared contract tests T1–T8, loaded from ../../contract/contract.json (same inputs as the low-code track).
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const contract = require(path.join(__dirname, "..", "..", "contract", "contract.json"));
const { checkAvailability } = require("../src/availability.js");
const { BOOKINGS } = require("../src/bookings.js");
const { runContract } = require("../src/contract-runner.js");

const rows = runContract(contract, checkAvailability, BOOKINGS);

for (const row of rows) {
  test(`${row.id}: expected ${row.expected}`, () => {
    assert.ok(row.pass, `observed ${row.observed}`);
  });
}

test("contract bookings equal app bookings", () => {
  assert.deepEqual(JSON.parse(JSON.stringify(BOOKINGS)), contract.bookings);
});
