(function () {
  function el(id) {
    return document.getElementById(id);
  }

  function renderResult(target, status, title, summary, points) {
    if (!target) return;
    const badgeClass = status === "ok" ? "ok" : "warn";
    const badgeLabel = status === "ok" ? "Likely compatible" : "Check constraints first";
    const items = points.map((pt) => `<li>${pt}</li>`).join("");
    target.innerHTML = `
      <div class="result-box">
        <span class="badge ${badgeClass}">${badgeLabel}</span>
        <h2>${title}</h2>
        <p class="lead">${summary}</p>
        <ul class="checklist">${items}</ul>
      </div>
    `;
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

  // Backup / power-cut checker
  const backupForm = el("backup-form");
  if (backupForm) {
    backupForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const tenure = el("tenure").value;
      const load = Number(el("load-watts").value || 400);
      const hours = Number(el("outage-hours").value || 4);
      const solar = el("solar-type").value;
      const neededWh = Math.round(load * hours * 1.15);

      const points = [
        `Estimated usable storage target (with ~10–15% inverter overhead): ~${neededWh} Wh.`,
        "Fridges, boilers and pumps have higher startup surges than their running watts — check the inverter’s continuous and peak ratings.",
        tenure === "rented"
          ? "As a renter, prioritise portable LiFePO4 power stations over hardwired transfer switches."
          : "Confirm earthing arrangement (TN-C-S / PME vs TT) before any whole-home changeover."
      ];

      if (solar === "plugin") {
        points.push("UK plug-in balcony/patio solar kits sit in a stricter area involving BS 7671 and possible DNO/G98 notification. Check your tenancy and seek competent electrical advice.");
      }

      const ok = tenure !== "unknown" && load <= 2500;
      renderResult(
        el("backup-result"),
        ok ? "ok" : "warn",
        `Target battery capacity: ~${neededWh} Wh`,
        "Baseline estimate for essential UK loads (router, fridge-freezer, lighting, phone charging).",
        points
      );
    });
  }

  // Climate checker (dehumidifiers & portable AC)
  const climateForm = el("climate-form");
  if (climateForm) {
    climateForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const issue = el("climate-issue").value;
      const room = el("room-size").value;
      const vent = el("window-vent").value;

      const points = [
        room === "large"
          ? "Larger spaces often benefit from zonal sizing or continuous drainage rather than undersized units."
          : "Standard UK bedrooms/studies usually sit within single-unit capacity if doors stay closed."
      ];

      let ok = true;
      if (issue === "damp") {
        points.push("Desiccant dehumidifiers perform better in unheated UK spaces below ~12–15°C; compressor units suit warmer rooms.");
      } else {
        points.push("Single-hose portable AC creates negative pressure and pulls warm outdoor air in; dual-hose or window seals reduce waste.");
        if (vent === "none") {
          ok = false;
          points.push("Without a vent/seal route, exhaust heat stays indoors—reconsider placement before buying.");
        }
      }

      renderResult(
        el("climate-result"),
        ok ? "ok" : "warn",
        issue === "damp" ? "Dehumidifier suitability notes" : "Portable AC suitability notes",
        "Practical UK checks before spending on hardware or running costs.",
        points
      );
    });
  }
})();
