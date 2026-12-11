(() => {
  const screens = [
    { id: "configurator", label: "Configurator" },
    { id: "wizard", label: "Setup wizard" },
    { id: "today", label: "Today" },
    { id: "inventory", label: "Inventory" },
    { id: "vehicle", label: "Vehicle" },
    { id: "inspection", label: "Inspection" },
    { id: "manager", label: "Manager ops" },
  ];

  const nav = document.getElementById("screen-nav");
  const toast = document.getElementById("toast");
  const overlay = document.getElementById("reserve-overlay");
  const previewNav = document.getElementById("preview-nav-list");
  const serviceToggle = document.getElementById("toggle-service");
  const dispatchToggle = document.getElementById("toggle-dispatch");
  const stateBadge = document.getElementById("vehicle-state-badge");

  const baseNav = ["Vehicles", "CRM", "Sales", "Inspections", "Reports"];

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function go(id) {
    const target = screens.find((s) => s.id === id) ? id : "today";
    document.querySelectorAll(".screen").forEach((el) => {
      el.classList.toggle("active", el.id === `screen-${target}`);
    });
    nav.querySelectorAll("button").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.screen === target);
    });
    history.replaceState(null, "", `#${target}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
    closeReserve();
  }

  function openReserve() {
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
  }

  function closeReserve() {
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
  }

  function updatePreviewNav() {
    const extras = [];
    if (serviceToggle?.checked) extras.push("Workshop");
    const list = [...baseNav, ...extras];
    if (previewNav) previewNav.textContent = list.join(" · ");
  }

  function syncDispatchDependency() {
    if (!serviceToggle || !dispatchToggle) return;
    if (!serviceToggle.checked) {
      dispatchToggle.checked = false;
      dispatchToggle.disabled = true;
    } else {
      dispatchToggle.disabled = false;
    }
    updatePreviewNav();
  }

  // Build gallery nav
  screens.forEach((s, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = s.label;
    btn.dataset.screen = s.id;
    if (i === 0) btn.classList.add("active");
    btn.addEventListener("click", () => go(s.id));
    nav.appendChild(btn);
  });

  document.body.addEventListener("click", (e) => {
    const goEl = e.target.closest("[data-go]");
    if (goEl) {
      e.preventDefault();
      go(goEl.dataset.go);
    }
  });

  document.getElementById("btn-open-reserve")?.addEventListener("click", openReserve);
  document.getElementById("tile-reserve")?.addEventListener("click", () => {
    go("vehicle");
    window.setTimeout(openReserve, 280);
  });
  document.getElementById("btn-reserve-cancel")?.addEventListener("click", closeReserve);
  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) closeReserve();
  });

  document.getElementById("btn-reserve-confirm")?.addEventListener("click", () => {
    if (stateBadge) {
      stateBadge.textContent = "Reserved";
      stateBadge.className = "badge badge-warn";
    }
    closeReserve();
    showToast("Vehicle reserved · sample only");
  });

  document.getElementById("btn-apply")?.addEventListener("click", () => {
    updatePreviewNav();
    showToast("Package changes applied · sample only");
  });

  serviceToggle?.addEventListener("change", syncDispatchDependency);
  dispatchToggle?.addEventListener("change", () => {
    if (dispatchToggle.checked && !serviceToggle.checked) {
      dispatchToggle.checked = false;
      showToast("Turn on Service first");
    }
  });

  document.getElementById("mix-choices")?.addEventListener("click", (e) => {
    const choice = e.target.closest(".choice");
    if (!choice) return;
    document.querySelectorAll("#mix-choices .choice").forEach((c) => c.classList.remove("selected"));
    choice.classList.add("selected");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeReserve();
  });

  syncDispatchDependency();

  const hash = location.hash.replace("#", "");
  if (hash) go(hash);
})();
