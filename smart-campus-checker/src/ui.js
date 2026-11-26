/* Smart Campus checker — UI layer. Only reads form values and displays results (textContent only, no innerHTML). */
(function () {
  "use strict";
  const SC = window.SmartCampus;

  const $ = (id) => document.getElementById(id);
  const form = $("check-form");
  const out = $("result");

  $("version").textContent = "v" + SC.VERSION;
  $("room-name").textContent = SC.ROOM.name;

  // Render the fixed fictional bookings (read-only).
  const tbody = $("bookings-body");
  SC.BOOKINGS.forEach((b) => {
    const tr = document.createElement("tr");
    [b.id, b.title, SC.fmt(SC.parseLocal(b.start)), SC.fmt(SC.parseLocal(b.end)).slice(11)].forEach((text) => {
      const td = document.createElement("td");
      td.textContent = text;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const r = SC.checkAvailability({
      start: $("start").value,
      durationMinutes: $("duration").value,
      blocked: $("blocked").checked,
    });
    out.hidden = false;
    out.className = "result " + (r.available ? "ok" : (r.reason === "ROOM_BLOCKED" || r.reason === "OVERLAP" ? "no" : "warn"));
    $("result-title").textContent = r.available ? "Available" : (out.classList.contains("warn") ? "Invalid input" : "Unavailable");
    $("result-msg").textContent = r.message;
    $("result-code").textContent = "Reason code: " + r.reason;
  });
})();
