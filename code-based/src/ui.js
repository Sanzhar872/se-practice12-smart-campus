/* UI layer: reads the form, calls the engine, displays the result.
   All output goes through textContent (no innerHTML) to avoid XSS. */
(function () {
  "use strict";
  const SC = window.SmartCampus;
  const $ = (id) => document.getElementById(id);

  const els = {
    form: $("check-form"), start: $("start"), duration: $("duration"), blocked: $("blocked"),
    result: $("result"), title: $("result-title"), msg: $("result-msg"), code: $("result-code"),
    startErr: $("start-error"), durationErr: $("duration-error"),
  };

  function el(tag, text, cls) {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }

  function localInputValue(date) {
    return SC.availability.fmt(date).replace(" ", "T");
  }

  function renderHeader() {
    $("version").textContent = "v" + SC.availability.VERSION;
    $("room-name").textContent = SC.data.ROOM.name;
    els.start.min = localInputValue(new Date()); // hint for the picker; rule is still enforced in validation.js
  }

  function renderBookings() {
    const tbody = $("bookings-body");
    tbody.replaceChildren(...SC.data.BOOKINGS.map((b) => {
      const tr = el("tr");
      const s = SC.validation.parseLocal(b.start), e = SC.validation.parseLocal(b.end);
      [b.id, b.title, SC.availability.fmt(s), SC.availability.fmt(e).slice(11)].forEach((t) => tr.appendChild(el("td", t)));
      return tr;
    }));
  }

  function clearFieldErrors() {
    [els.start, els.duration].forEach((i) => i.removeAttribute("aria-invalid"));
    els.startErr.textContent = "";
    els.durationErr.textContent = "";
  }

  function showResult(r) {
    clearFieldErrors();
    const kind = r.available ? "ok" : (r.field ? "warn" : "no");
    els.result.hidden = false;
    els.result.className = "result " + kind;
    els.title.textContent = r.available ? "Available" : (r.field ? "Invalid input" : "Unavailable");
    els.msg.textContent = r.message;
    els.code.textContent = "Reason code: " + r.reason;
    if (r.field) {
      const input = r.field === "start" ? els.start : els.duration;
      input.setAttribute("aria-invalid", "true");
      (r.field === "start" ? els.startErr : els.durationErr).textContent = r.message;
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    showResult(SC.availability.checkAvailability({
      start: els.start.value,
      durationMinutes: els.duration.value,
      blocked: els.blocked.checked,
    }));
  }

  /* Optional prefill from URL (?start=...&duration=...&blocked=1&check=1) — used for reproducible screenshots. */
  function prefillFromUrl() {
    const q = new URLSearchParams(location.search);
    if (q.has("start")) els.start.value = q.get("start");
    if (q.has("duration")) els.duration.value = q.get("duration");
    if (q.get("blocked") === "1") els.blocked.checked = true;
    if (q.get("check") === "1") els.form.requestSubmit();
  }

  async function runContractTests() {
    const box = $("contract-results");
    const status = $("contract-status");
    try {
      const res = await fetch("../contract/contract.json", { cache: "no-store" });
      const contract = await res.json();
      const rows = SC.runner.runContract(contract, SC.availability.checkAvailability, SC.data.BOOKINGS);
      const tbody = el("tbody");
      rows.forEach((r) => {
        const tr = el("tr");
        tr.append(el("td", r.id), el("td", r.expected), el("td", r.observed), el("td", r.pass ? "PASS" : "FAIL", r.pass ? "pass" : "fail"));
        tbody.appendChild(tr);
      });
      box.querySelector("tbody").replaceWith(tbody);
      const passed = rows.filter((r) => r.pass).length;
      status.textContent = `${passed} / ${rows.length} passed (now fixed to 2026-11-26 10:00)`;
      box.hidden = false;
    } catch (err) {
      status.textContent = "Could not load contract.json: " + err.message;
    }
  }

  renderHeader();
  renderBookings();
  els.form.addEventListener("submit", onSubmit);
  $("run-contract").addEventListener("click", runContractTests);
  prefillFromUrl();
  if (new URLSearchParams(location.search).get("contract") === "1") runContractTests();
})();
