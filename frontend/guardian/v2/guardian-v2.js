/**
 * Guardian V2 Tab Controller & Player Selector
 */
window.GuardianV2 = {
  init: function() {
    if (!window.SMARAN_CONFIG?.FEATURES?.guardianV2) return;
    this.injectViewToggle();
    this.setupTabs();
  },

  injectViewToggle: function() {
    const header = document.querySelector(".topbar .header-actions");
    if (!header || document.getElementById("gv2-toggle")) return;
    const a = document.createElement("a");
    a.id = "gv2-toggle";
    a.className = "gv2-view-toggle";
    a.textContent = localStorage.getItem("smaran_guardian_view") === "classic" ? "Switch to Modern V2" : "Switch to Classic View";
    a.onclick = function() {
      const curr = localStorage.getItem("smaran_guardian_view");
      localStorage.setItem("smaran_guardian_view", curr === "classic" ? "v2" : "classic");
      location.reload();
    };
    header.prepend(a);
  },

  setupTabs: function() {
    const container = document.getElementById("dashboard");
    if (!container || document.getElementById("gv2-nav")) return;

    const nav = document.createElement("nav");
    nav.id = "gv2-nav";
    nav.className = "gv2-tab-nav";
    nav.innerHTML = `
      <button class="gv2-tab-btn active" data-tab="tab-overview" data-i18n="overviewTab">Overview</button>
      <button class="gv2-tab-btn" data-tab="tab-progress" data-i18n="progressTab">Progress & Analytics</button>
      <button class="gv2-tab-btn" data-tab="tab-safezone" data-i18n="safeZoneMapTab">Safe Zone Map</button>
      <button class="gv2-tab-btn" data-tab="tab-routines" data-i18n="routinesTab">Routines & Reminders</button>
      <button class="gv2-tab-btn" data-tab="tab-players" data-i18n="playersTab">Players & Family</button>
    `;

    const summaryGrid = container.querySelector(".summary-grid");
    if (summaryGrid) summaryGrid.before(nav);

    nav.querySelectorAll(".gv2-tab-btn").forEach(btn => {
      btn.onclick = function() {
        nav.querySelectorAll(".gv2-tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const tab = btn.dataset.tab;
        GuardianV2.switchSection(tab);
      };
    });

    if (window.Smaran && Smaran.translateNode) {
      Smaran.translateNode(nav);
      window.addEventListener("smaran-language", () => Smaran.translateNode(nav));
    }
    this.switchSection("tab-overview");
  },

  switchSection: function(tabName) {
    const contentGrid = document.querySelector(".content-grid");
    if (!contentGrid) return;
    const cards = contentGrid.querySelectorAll("section");
    cards.forEach(card => {
      if (tabName === "tab-overview") {
        card.style.display = card.classList.contains("records-card") ? "block" : "none";
      } else if (tabName === "tab-safezone") {
        card.style.display = card.classList.contains("geofence-card") ? "block" : "none";
      } else if (tabName === "tab-routines") {
        card.style.display = card.classList.contains("routine-builder-card") ? "block" : "none";
      } else if (tabName === "tab-players") {
        card.style.display = card.classList.contains("add-card") && !card.classList.contains("geofence-card") && !card.classList.contains("routine-builder-card") ? "block" : "none";
      } else if (tabName === "tab-progress") {
        card.style.display = card.classList.contains("records-card") ? "block" : "none";
      }
    });

    if (tabName === "tab-safezone") {
      if (window.smaranMap) {
        setTimeout(() => {
          try { window.smaranMap.invalidateSize(); } catch(e){}
        }, 150);
      }
    }
  }
};

window.addEventListener("DOMContentLoaded", () => {
  GuardianV2.init();
});
