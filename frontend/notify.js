/**
 * SMARAN Calm Notification Manager (Rule of One)
 * Priority: critical > important > info > tip
 */
(function() {
  const PRIORITY_RANKS = { critical: 4, important: 3, info: 2, tip: 1 };
  let currentNotification = null;
  const queue = [];

  function getContainer() {
    let el = document.getElementById("smaran-notify-root");
    if (!el) {
      el = document.createElement("div");
      el.id = "smaran-notify-root";
      el.setAttribute("aria-live", "polite");
      el.style.cssText = "position:fixed;bottom:24px;right:24px;z-index:999999;max-width:380px;font-family:inherit;";
      document.body.appendChild(el);
    }
    return el;
  }

  function render(item) {
    const container = getContainer();
    const isCritical = item.priority === "critical";
    const bg = isCritical ? "#dc3545" : item.priority === "important" ? "#176d59" : "#2b3d37";

    container.innerHTML = `
      <div role="${isCritical ? 'alert' : 'status'}" style="background:${bg};color:#fff;padding:16px 20px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,0.3);min-width:280px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
          <div style="font-weight:600;font-size:15px;line-height:1.4;">${item.text}</div>
          <button id="smaran-notify-close" aria-label="Close" style="background:transparent;border:none;color:#fff;font-size:18px;cursor:pointer;padding:0;line-height:1;">✕</button>
        </div>
        ${item.actionHtml ? `<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">${item.actionHtml}</div>` : ''}
      </div>
    `;

    document.getElementById("smaran-notify-close")?.addEventListener("click", () => {
      dismiss();
    });

    if (item.voice && window.Smaran && window.Smaran.speak) {
      window.Smaran.speak(item.voice);
    }

    if (!isCritical) {
      setTimeout(() => { if (currentNotification === item) dismiss(); }, item.timeout || 7000);
    }
  }

  function dismiss() {
    const container = getContainer();
    container.innerHTML = "";
    currentNotification = null;
    if (queue.length > 0) {
      queue.sort((a,b) => PRIORITY_RANKS[b.priority] - PRIORITY_RANKS[a.priority]);
      currentNotification = queue.shift();
      render(currentNotification);
    }
  }

  window.SmaranNotify = {
    show: function(opts) {
      if (!window.SMARAN_CONFIG?.FEATURES?.calmNotifications) return;
      const item = {
        priority: opts.priority || "info",
        text: opts.text || "",
        voice: opts.voice || null,
        actionHtml: opts.actionHtml || null,
        timeout: opts.timeout || 7000,
        key: opts.key || null
      };

      if (currentNotification) {
        if (PRIORITY_RANKS[item.priority] > PRIORITY_RANKS[currentNotification.priority]) {
          queue.unshift(currentNotification);
          currentNotification = item;
          render(item);
        } else {
          queue.push(item);
        }
      } else {
        currentNotification = item;
        render(item);
      }
    },
    dismiss: dismiss
  };
})();
