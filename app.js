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

  const backupForm = el("backup-form");
  if (backupForm) {
    backupForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const tenure = el("tenure").value;
      const load = Math.max(50, Number(el("load-watts").value || 400));
      const hours = Math.max(1, Number(el("outage-hours").value || 4));
      const solar = el("solar-type").value;
      const baseWh = Math.round(load * hours);
      const reserveWh = Math.round(baseWh * 1.25);
      const runtimeNote = load >= 1500
        ? "Loads of 1,500 W and above (kettles, fan heaters, microwaves) drain a portable battery in minutes. Size for fridge, lights, router and chargers instead."
        : "Realistic runtime is for continuous watts. A fridge cycles; a router and lamps run steadily. Check surge rating before relying on a pump or boiler.";

      const points = [
        "Estimated energy: " + load + " W × " + hours + " h = " + baseWh + " Wh.",
        "Reserve (Wh × 1.25) for inverter efficiency and headroom: ~" + reserveWh + " Wh usable.",
        runtimeNote,
        "Standalone battery storage (portable power station) is off-grid/outage backup. It is not SI 2026/848 plug-in solar.",
        "Battery storage that imports power for later supply sits outside the plug-in solar route."
      ];

      if (tenure === "rented") {
        points.push("Renter path: prioritise a fully portable, removable plug-in unit. Hardwired changeover usually needs landlord or freeholder consent.");
      } else if (tenure === "owned") {
        points.push("Owner path: confirm earthing (PME / TN-C-S vs TT) before any whole-home changeover under BS 7671.");
      } else {
        points.push("Tenure not confirmed — treat any fixed wiring or generation as needing competent advice before purchase.");
      }

      if (solar === "plugin") {
        points.push("SI 2026/848 plug-in solar (separate from battery backup): GB only (England, Scotland, Wales; Northern Ireland separate), in force 27 Aug 2026, max 800W/800VA AC.");
        points.push("5A-fused BS 1363 direct socket only — no extension leads or adaptors. Check exact model and Compliant status on ENA Connect Direct. 28-day G98 DNO notification. Not for timber balconies, combustible cladding or fire-remediation buildings.");
      } else if (solar === "fixed") {
        points.push("Fixed roof PV is not the SI 2026/848 plug-in route. Expect G98 or G99 notification and a competent-person design under BS 7671.");
      } else {
        points.push("No solar selected. A portable power station alone does not require DNO notification if it does not export to the grid.");
      }

      const ok = tenure !== "unknown" && load <= 2500 && solar !== "fixed";
      renderResult(
        el("backup-result"),
        ok ? "ok" : "warn",
        "Target battery capacity: ~" + reserveWh + " Wh",
        "Offline estimate. Battery backup is separate from SI 2026/848 plug-in solar.",
        points
      );
    });
  }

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
        points.push("Open-plan / large area: treat as roughly 40–60 m³ or more. One undersized unit will struggle; zone the space or choose a higher-capacity model.");
      } else if (room === "medium") {
        points.push("Lounge / home office: typically about 25–40 m³. A mid-size unit is usually enough if doors stay closed.");
      } else {
        points.push("Single bedroom / box room: typically about 12–25 m³. A compact unit is usually enough if the door stays closed.");
      }

      points.push("Compressor dehumidifier: best above roughly 15°C in heated rooms. Lower running cost, but coils can frost in cold UK garages, lofts and unheated spare rooms.");
      points.push("Desiccant dehumidifier: keeps extracting moisture below 15°C and near freezing. Higher running cost, and it adds a little warmth while running.");

      if (issue === "damp") {
        points.push("Confirm tank emptying or a continuous drain route before buying, especially in a rented flat.");
      } else {
        points.push("Portable AC only cools effectively when the flexible exhaust hose is sealed to a window so warm air leaves the building.");
        if (vent === "none") {
          ok = false;
          points.push("No venting option selected. Without a sealed exhaust path the unit will struggle to cool the room — do not buy until you can vent.");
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
