(function () {
  function el(id) {
    return document.getElementById(id);
  }

  function renderResult(target, status, title, summary, points) {
    if (!target) return;
    const badgeClass = status === "ok" ? "ok" : "warn";
    const badgeLabel = status === "ok" ? "Likely compatible" : "Check constraints first";
    const items = points.map(function (pt) { return "<li>" + pt + "</li>"; }).join("");
    target.innerHTML =
      '<div class="result-box">' +
        '<span class="badge ' + badgeClass + '">' + badgeLabel + '</span>' +
        '<h2>' + title + '</h2>' +
        '<p class="lead">' + summary + '</p>' +
        '<ul class="checklist">' + items + '</ul>' +
      '</div>';
  }

  // Wattage presets for backup form
  const loadInput = el("load-watts");
  if (loadInput) {
    document.querySelectorAll(".preset").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const add = Number(btn.getAttribute("data-watts") || 0);
        const current = Number(loadInput.value || 0);
        loadInput.value = Math.min(6000, current + add);
      });
    });
  }

  // Backup / power-cut checker — deterministic, offline
  const backupForm = el("backup-form");
  if (backupForm) {
    backupForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const tenure = el("tenure").value;
      const load = Math.max(50, Number(el("load-watts").value || 400));
      const hours = Math.max(1, Number(el("outage-hours").value || 4));
      const solar = el("solar-type").value;
      const neededWh = Math.round(load * hours * 1.15);

      const points = [
        "Standalone battery storage (portable power station): usable target with ~15% inverter overhead is ~" + neededWh + " Wh. This is off-grid/outage backup, not grid-feeding microgeneration.",
        "Battery storage that imports power for later supply sits outside SI 2026/848. Do not treat a power station as plug-in solar.",
        "Check continuous and surge AC watts against fridge, boiler and pump start-up loads."
      ];

      if (tenure === "rented") {
        points.push("Renter path: prioritise a fully portable, removable plug-in unit. Hardwired changeover usually needs landlord or freeholder consent.");
      } else if (tenure === "owned") {
        points.push("Owner path: confirm earthing (PME / TN-C-S vs TT) before any whole-home changeover under BS 7671.");
      } else {
        points.push("Tenure not confirmed — treat any fixed wiring or generation as needing competent advice before purchase.");
      }

      if (solar === "plugin") {
        points.push("SI 2026/848 plug-in solar (separate from battery backup): GB only (England, Scotland, Wales; NI separate), in force 27 Aug 2026, max 800W AC, Interim Product Specification v2.");
        points.push("Verify the exact model code and Compliant status on the ENA Connect Direct Live Device Register before buying.");
        points.push("Direct BS 1363 socket only — no extension leads, travel adaptors or daisy-chaining. 28-day G98 DNO notification. Not for timber balconies, combustible cladding or fire-remediation buildings.");
      } else if (solar === "fixed") {
        points.push("Fixed roof PV is not the SI 2026/848 plug-in route. Expect G98 or G99 notification and a competent-person design under BS 7671.");
      } else {
        points.push("No solar selected. A portable power station alone does not require DNO notification if it does not export to the grid.");
      }

      const ok = tenure !== "unknown" && load <= 2500 && solar !== "fixed";
      renderResult(
        el("backup-result"),
        ok ? "ok" : "warn",
        "Target battery capacity: ~" + neededWh + " Wh",
        "Offline estimate for essential UK loads. Battery backup is separate from SI 2026/848 plug-in solar.",
        points
      );
    });
  }

  // Climate checker — deterministic, offline
  const climateForm = el("climate-form");
  if (climateForm) {
    climateForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const issue = el("climate-issue").value;
      const room = el("room-size").value;
      const vent = el("window-vent").value;

      const points = [];
      let ok = true;

      if (room === "large") {
        points.push("Large or open-plan spaces often need zonal sizing or continuous drainage rather than one undersized unit.");
      } else if (room === "medium") {
        points.push("A lounge or home office is usually within a single mid-size unit if doors stay closed.");
      } else {
        points.push("A single bedroom or box room is usually within a compact unit if the door stays closed.");
      }

      if (issue === "damp") {
        points.push("Compressor dehumidifier: best in heated rooms above roughly 15°C. Lower running cost, but coils can frost in cold UK garages, lofts and unheated spare rooms.");
        points.push("Desiccant dehumidifier: keeps extracting moisture near freezing and in cold spaces. Higher running cost, and it adds a little warmth while running.");
        points.push("Confirm tank emptying or a continuous drain route before buying, especially in a rented flat.");
      } else {
        points.push("Portable AC only cools effectively when the flexible exhaust hose is sealed to a window so warm air leaves the building.");
        points.push("Single-hose designs pull outdoor air back in if the seal is poor. Use a proper window seal kit for sliding or casement windows.");
        if (vent === "none") {
          ok = false;
          points.push("No venting option selected. Without a sealed exhaust path the unit will struggle to cool the room — reconsider before buying.");
        } else if (vent === "seal") {
          points.push("A sliding or casement seal kit is a suitable exhaust path if fitted correctly.");
        } else {
          points.push("A continuous drain helps a dehumidifier, but portable AC still needs a sealed exhaust hose to a window.");
        }
      }

      renderResult(
        el("climate-result"),
        ok ? "ok" : "warn",
        issue === "damp" ? "Dehumidifier suitability notes" : "Portable AC suitability notes",
        "Offline UK check. Match the technology to the room temperature and confirm venting or drainage.",
        points
      );
    });
  }

  // Permission letter copy and plain-text download (no backend)
  function templateText(id) {
    const node = el(id);
    return node ? (node.value || node.textContent || "") : "";
  }

  function downloadText(filename, text) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const text = templateText(btn.getAttribute("data-copy"));
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = "Copied";
          setTimeout(function () { btn.textContent = "Copy"; }, 1500);
        }).catch(function () {
          btn.textContent = "Select and copy";
        });
      } else {
        btn.textContent = "Select and copy";
      }
    });
  });

  document.querySelectorAll("[data-download]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const text = templateText(btn.getAttribute("data-download"));
      const name = btn.getAttribute("data-filename") || "template.txt";
      downloadText(name, text);
    });
  });
})();
