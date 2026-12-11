/* SMARAN's movable, voice-enabled animal companion. */
(() => {
  const positionKey = "smaran_npc_position";
  const muteKey = "smaran_npc_muted";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Tune the guide's safe perimeter without changing its movement behaviour.
  // The guide may use only the left or right rail, never the bottom or centre.
  const movementBoundary = Object.freeze({
    marginLeft: 16,
    marginRight: 16,
    marginBottom: 112,
    topOffset: 88,
    sideRailWidth: 116,
    centerExclusionZone: { left: 0.33, right: 0.67, top: 0.25, bottom: 0.72 }
  });
  const tips = {
    home: "Welcome to SMARAN. Tap Start now to begin a gentle daily activity.",
    player: "Enter your name, then tap Continue to activities. You can also try as a guest.",
    guardian: "Guardian space helps you follow activity, reminders, and gentle progress insights.",
    games: "Choose a game to play. Take your time; every completed round is saved to your progress.",
    visual: "Visual Memory: remember the pictures, then find each matching pair.",
    sequence: "Sequence Recall: watch the numbers, then repeat them in the same order.",
    family: "Family Memory: use familiar family photos to make memory practice feel personal.",
    pattern: "Pattern Focus: look carefully and choose the shape that is different.",
    routine: "Daily Routine Recall: place familiar moments, such as tea, medicine, and meals, in order.",
    sur: "Sur-Smaran: listen to the melody and play the matching notes.",
    festivals: "Regional Festivals: answer questions about our cherished cultural festivals.",
    reminders: "Reminders can help with medicines, water, activities, and appointments.",
    progress: "Your progress shows completed activities and gentle performance trends."
  };

  function pageTip() {
    const path = location.pathname.toLowerCase();
    if (path.includes("sur-smaran")) return tips.sur;
    if (path.includes("regional-festivals")) return tips.festivals;
    if (path.includes("daily-routine")) return tips.routine;
    if (path.includes("visual-memory")) return tips.visual;
    if (path.includes("sequence-recall")) return tips.sequence;
    if (path.includes("family-memory")) return tips.family;
    if (path.includes("attention-pattern")) return tips.pattern;
    if (path.includes("reminders")) return tips.reminders;
    if (path.includes("progress")) return tips.progress;
    if (path.includes("guardian")) return tips.guardian;
    if (path.includes("games")) return tips.games;
    if (path.includes("player")) return tips.player;
    return tips.home;
  }

  function mountGuide() {
    if (document.getElementById("smaran-guide")) return;
    const style = document.createElement("style");
    style.textContent = `.smaran-guide{--guide-x:calc(100vw - 98px);--guide-y:calc(100vh - 110px);position:fixed;z-index:1000;left:0;top:0;width:76px;height:76px;transform:translate3d(var(--guide-x),var(--guide-y),0);will-change:transform;touch-action:none}.smaran-guide.is-moving{transition:transform 2.7s cubic-bezier(.25,.75,.35,1)}.smaran-guide-bubble{display:block;visibility:hidden;opacity:0;position:absolute;right:68px;bottom:0;width:360px;max-width:var(--bubble-space,360px);padding:13px 16px;border:1px solid #c9ddd4;border-radius:16px 16px 4px 16px;background:#fffdfa;color:#173d36;box-shadow:0 7px 22px #173d3622;font:16px/1.4 Arial,sans-serif;transition:opacity .45s ease,visibility 0s linear .45s}.smaran-guide.bubble-right .smaran-guide-bubble{right:auto;left:68px;border-radius:16px 16px 16px 4px;transform-origin:bottom left}.smaran-guide-bubble.is-visible{visibility:visible;opacity:1;transition:opacity .25s ease}.smaran-guide-avatar{width:76px;height:76px;padding:0;border:0;background:transparent;cursor:grab;touch-action:none}.smaran-guide-avatar:focus-visible,.smaran-guide-mute:focus-visible{outline:4px solid #e3a745;outline-offset:3px}.smaran-guide.is-dragging .smaran-guide-avatar{cursor:grabbing}.smaran-guide-mute{position:absolute;right:-1px;top:-7px;width:31px;height:31px;border:2px solid #fffdfa;border-radius:50%;background:#f5e7ca;color:#173d36;font-size:16px;cursor:pointer;z-index:2}.smaran-guide-svg{width:76px;height:76px;overflow:visible;filter:drop-shadow(0 7px 9px #173d3633)}.guide-body{animation:smaran-breathe 3s ease-in-out infinite;transform-origin:center}.guide-eye{animation:smaran-blink 5s infinite;transform-origin:center}.guide-leg{transform-origin:center top}.guide-tail{transform-origin:55px 50px}.smaran-guide.is-walking .guide-leg{animation:smaran-step .38s ease-in-out infinite alternate}.smaran-guide.is-walking .guide-leg.back{animation-delay:.19s}.smaran-guide.is-talking .guide-mouth{animation:smaran-talk .25s ease-in-out infinite alternate}.smaran-guide.is-talking .guide-body{animation:smaran-greet .55s ease-in-out infinite alternate}.smaran-guide.is-reacting .guide-tail{animation:smaran-wag .18s ease-in-out 5 alternate}.smaran-guide.is-reacting .guide-ear{animation:smaran-ear .2s ease-in-out 3 alternate}.smaran-guide-bubble{overflow-wrap:break-word;box-sizing:border-box;transform-origin:bottom right}@keyframes smaran-breathe{50%{transform:translateY(-2px) scale(1.02)}}@keyframes smaran-blink{0%,45%,47%,100%{transform:scaleY(1)}46%{transform:scaleY(.08)}}@keyframes smaran-step{to{transform:translateY(5px) rotate(9deg)}}@keyframes smaran-tail{to{transform:rotate(13deg)}}@keyframes smaran-talk{to{transform:scaleY(1.9)}}@keyframes smaran-greet{to{transform:translateY(-4px) rotate(-2deg)}}@keyframes smaran-wag{to{transform:rotate(25deg)}}@media(prefers-reduced-motion:reduce){.smaran-guide *{animation:none!important}.smaran-guide{transition:none!important}}@media(max-width:520px){.smaran-guide,.smaran-guide-svg,.smaran-guide-avatar{width:66px;height:66px}.smaran-guide-bubble{font-size:15px;right:59px}.smaran-guide.bubble-right .smaran-guide-bubble{left:59px}}`;
    document.head.append(style);

    const guide = document.createElement("aside");
    guide.id = "smaran-guide";
    guide.className = "smaran-guide";
    guide.innerHTML = `<div class="smaran-guide-bubble" role="status" aria-live="polite"></div><button class="smaran-guide-mute" type="button"></button><button class="smaran-guide-avatar" type="button" role="button"><svg class="smaran-guide-svg" viewBox="0 0 76 76" aria-hidden="true"><g class="guide-body"><path class="guide-tail" d="M57 46c13-8 16 7 7 10" fill="none" stroke="#b96b44" stroke-width="6" stroke-linecap="round"/><ellipse cx="39" cy="48" rx="22" ry="18" fill="#eeb47d"/><path class="guide-ear" d="M23 38 21 18l15 12" fill="#c97851"/><path class="guide-ear" d="M48 30 59 17l1 22" fill="#c97851"/><circle cx="31" cy="39" r="3" class="guide-eye" fill="#173d36"/><circle cx="47" cy="39" r="3" class="guide-eye" fill="#173d36"/><path d="M37 45h4l-2 3z" fill="#8e4c3d"/><path class="guide-mouth" d="M39 48v4" stroke="#8e4c3d" stroke-width="1.8" stroke-linecap="round"/><path class="guide-leg" d="M28 60v8" stroke="#b96b44" stroke-width="6" stroke-linecap="round"/><path class="guide-leg back" d="M48 60v8" stroke="#b96b44" stroke-width="6" stroke-linecap="round"/></g></svg></button>`;
    document.body.append(guide);

    const avatar = guide.querySelector(".smaran-guide-avatar");
    const bubble = guide.querySelector(".smaran-guide-bubble");
    const mute = guide.querySelector(".smaran-guide-mute");
    const tip = pageTip();
    const size = () => avatar.getBoundingClientRect().width || 76;
    let point = { x: window.innerWidth - 98, y: window.innerHeight - 110 };
    let muted = localStorage.getItem(muteKey) === "true";
    let dragging = false, moved = false, focused = false, walking = false;
    let offsetX = 0, offsetY = 0, pressX = 0, pressY = 0, nextWalkTimer, walkEndTimer, talkingTimer, bubbleTimer, cooldownUntil = 0, lastReaction = 0;

    function text(value) { return window.Smaran.speechText ? window.Smaran.speechText(value) : value; }
    function bounds() {
      const guideSize = size();
      const minX = movementBoundary.marginLeft;
      const maxX = Math.max(minX, window.innerWidth - guideSize - movementBoundary.marginRight);
      const minY = Math.min(movementBoundary.topOffset, Math.max(0, window.innerHeight - guideSize - movementBoundary.marginBottom));
      const maxY = Math.max(minY, window.innerHeight - guideSize - movementBoundary.marginBottom);
      return { minX, maxX, minY, maxY };
    }
    function centerExclusion(b) {
      const zone = movementBoundary.centerExclusionZone;
      return {
        left: b.minX + (b.maxX - b.minX) * zone.left,
        right: b.minX + (b.maxX - b.minX) * zone.right,
        top: b.minY + (b.maxY - b.minY) * zone.top,
        bottom: b.minY + (b.maxY - b.minY) * zone.bottom
      };
    }
    function movementZones() {
      const b = bounds();
      return [
        { side: "left", minX: b.minX, maxX: Math.min(b.maxX, b.minX + movementBoundary.sideRailWidth), minY: b.minY, maxY: b.maxY },
        { side: "right", minX: Math.max(b.minX, b.maxX - movementBoundary.sideRailWidth), maxX: b.maxX, minY: b.minY, maxY: b.maxY }
      ];
    }
    function projectToZone(x, y, zone) { return { x: Math.max(zone.minX, Math.min(x, zone.maxX)), y: Math.max(zone.minY, Math.min(y, zone.maxY)) }; }
    function isInCenter(point, center) { return point.x > center.left && point.x < center.right && point.y > center.top && point.y < center.bottom; }
    function clamp(x, y) {
      const b = bounds();
      const center = centerExclusion(b);
      const candidates = [];
      movementZones().forEach(zone => {
        const projected = projectToZone(x, y, zone);
        if (!isInCenter(projected, center)) candidates.push(projected);
        // If a projected point falls in the centre, project it to the closest
        // centre edge that still belongs to this rail.
        [
          { x: center.left, y: projected.y }, { x: center.right, y: projected.y },
          { x: projected.x, y: center.top }, { x: projected.x, y: center.bottom }
        ].forEach(edge => {
          const candidate = projectToZone(edge.x, edge.y, zone);
          if (!isInCenter(candidate, center)) candidates.push(candidate);
        });
      });
      if (!candidates.length) return { x: b.minX, y: b.maxY };
      return candidates.reduce((nearest, candidate) => {
        return Math.hypot(candidate.x - x, candidate.y - y) < Math.hypot(nearest.x - x, nearest.y - y) ? candidate : nearest;
      });
    }
    function currentRail() {
      return movementZones().reduce((nearest, zone) => {
        const zoneCenter = (zone.minX + zone.maxX) / 2;
        const nearestCenter = (nearest.minX + nearest.maxX) / 2;
        return Math.abs(point.x - zoneCenter) < Math.abs(point.x - nearestCenter) ? zone : nearest;
      });
    }
    function randomPerimeterPoint() {
      // Keep each animated walk on the same edge; switching rails would make
      // the transition pass through the centre of the screen.
      const zone = currentRail();
      return clamp(
        zone.minX + Math.random() * (zone.maxX - zone.minX),
        zone.minY + Math.random() * (zone.maxY - zone.minY)
      );
    }
    function render(animate = false) {
      guide.classList.toggle("is-moving", animate);
      const opensRight = point.x < window.innerWidth / 2;
      // The bubble begins 68px away from the guide on either side; reserve a
      // small viewport gutter so its complete sentence always stays onscreen.
      const availableWidth = opensRight ? window.innerWidth - point.x - 84 : point.x - 84;
      guide.classList.toggle("bubble-right", opensRight);
      guide.style.setProperty("--bubble-space", `${Math.max(80, availableWidth)}px`);
      guide.style.setProperty("--guide-x", `${point.x}px`);
      guide.style.setProperty("--guide-y", `${point.y}px`);
    }
    function labels() { avatar.setAttribute("aria-label", text("SMARAN companion. Tap to talk.")); mute.setAttribute("aria-label", text(muted ? "Unmute guide voice" : "Mute guide voice")); mute.title = text(muted ? "Unmute guide voice" : "Mute guide voice"); mute.textContent = muted ? "🔇" : "🔊"; }
    function savePosition() { localStorage.setItem(positionKey, JSON.stringify(point)); }
    function stopWalking() { clearTimeout(nextWalkTimer); clearTimeout(walkEndTimer); walking = false; guide.classList.remove("is-walking", "is-moving"); }
    function scheduleWalk(delay) { clearTimeout(nextWalkTimer); if (reducedMotion.matches) return; nextWalkTimer = setTimeout(wander, delay || 8000 + Math.random() * 7000); }
    function wander() {
      if (reducedMotion.matches || dragging || focused || Date.now() < cooldownUntil || guide.classList.contains("is-talking")) return scheduleWalk(2500);
      let target; let tries = 0;
      do { target = randomPerimeterPoint(); tries++; } while (Math.hypot(target.x - point.x, target.y - point.y) < 95 && tries < 5);
      // On a short screen the rail may yield the current location repeatedly,
      // which makes the guide appear stuck. Send it to the other end instead.
      if (Math.hypot(target.x - point.x, target.y - point.y) < 12) {
        const rail = currentRail();
        target = clamp(point.x, point.y < (rail.minY + rail.maxY) / 2 ? rail.maxY : rail.minY);
      }
      const distance = Math.hypot(target.x - point.x, target.y - point.y);
      const direction = target.x < point.x ? -1 : 1;
      avatar.style.transform = `scaleX(${direction})`;
      walking = true; guide.classList.add("is-walking"); point = clamp(target.x, target.y); render(true);
      // Clearing this timer in stopWalking prevents an old walk from cancelling
      // a newer one after the user taps or drags the guide.
      clearTimeout(walkEndTimer);
      walkEndTimer = setTimeout(() => { walking = false; guide.classList.remove("is-walking", "is-moving"); savePosition(); scheduleWalk(); }, Math.max(2800, distance * 8));
    }
    function showBubble(message, duration = 6000) { bubble.textContent = message; bubble.classList.add("is-visible"); clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => bubble.classList.remove("is-visible"), duration); }
    function showTip(shouldSpeak = true, automatic = false) { stopWalking(); guide.classList.add("is-talking"); showBubble(text(tip)); labels(); if (shouldSpeak && !muted) window.Smaran.speak(tip, { autoNarration: automatic }); clearTimeout(talkingTimer); talkingTimer = setTimeout(() => { guide.classList.remove("is-talking"); scheduleWalk(); }, 5000); }
    function react() { if (dragging || walking || guide.classList.contains("is-talking") || Date.now() - lastReaction < 4500) return; lastReaction = Date.now(); guide.classList.add("is-reacting"); setTimeout(() => guide.classList.remove("is-reacting"), 1100); }

    try { const saved = JSON.parse(localStorage.getItem(positionKey)); if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) point = saved; else if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) point = { x: saved.left, y: saved.top }; } catch {}
    point = clamp(point.x, point.y); render(false); labels(); showTip(true, true); scheduleWalk(11000);

    function startVoiceCommand() {
      cooldownUntil = Date.now() + 5000;
      stopWalking();
      const greeting = "Hello! I am your SMARAN companion. What would you like to do today?";
      showBubble(text(greeting), 7000);
      if (!muted && window.Smaran && Smaran.speak) Smaran.speak(greeting);
      const voiceToggle = (window.Smaran && (window.Smaran.toggleVoiceControl || window.Smaran.toggleVoiceCommands));
      if (voiceToggle) {
        voiceToggle((listening, message) => {
          showBubble(text(message || (listening ? "Listening for voice commands..." : "Voice control stopped.")), listening ? 5000 : 3000);
          guide.classList.toggle("is-talking", listening);
        }, { wakeWord: false });
      }
    }
    avatar.addEventListener("click", () => { if (!moved) startVoiceCommand(); moved = false; });
    avatar.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); startVoiceCommand(); } });
    avatar.addEventListener("focus", () => { focused = true; stopWalking(); });
    avatar.addEventListener("blur", () => { focused = false; scheduleWalk(5000); });
    mute.addEventListener("click", event => { event.stopPropagation(); muted = !muted; localStorage.setItem(muteKey, String(muted)); labels(); showTip(false); });
    avatar.addEventListener("pointerdown", event => { stopWalking(); dragging = true; moved = false; pressX = event.clientX; pressY = event.clientY; avatar.setPointerCapture(event.pointerId); const rect = avatar.getBoundingClientRect(); offsetX = event.clientX - rect.left; offsetY = event.clientY - rect.top; guide.classList.add("is-dragging"); });
    avatar.addEventListener("pointermove", event => {
      if (!dragging) return;
      // A normal tap can move by a pixel or two, especially on touch screens.
      // Only treat it as a drag once it has clearly moved.
      if (!moved && Math.hypot(event.clientX - pressX, event.clientY - pressY) < 8) return;
      moved = true; point = clamp(event.clientX - offsetX, event.clientY - offsetY); render(false);
    });
    avatar.addEventListener("pointerup", () => { if (!dragging) return; dragging = false; guide.classList.remove("is-dragging"); if (moved) { cooldownUntil = Date.now() + 25000; savePosition(); scheduleWalk(25500); } });
    avatar.addEventListener("pointercancel", () => { dragging = false; guide.classList.remove("is-dragging"); });
    document.addEventListener("pointermove", event => { const rect = avatar.getBoundingClientRect(); const distance = Math.hypot(event.clientX - (rect.left + rect.width / 2), event.clientY - (rect.top + rect.height / 2)); if (distance < 115) react(); }, { passive: true });
    window.addEventListener("resize", () => { point = clamp(point.x, point.y); render(false); });
    window.addEventListener("smaran-language", () => showTip(true));
    reducedMotion.addEventListener("change", () => { stopWalking(); if (!reducedMotion.matches) scheduleWalk(10000); });

    window.SmaranNpc = {
      isAvailable: () => true,
      showNotification: (msg, duration = 9000) => {
        stopWalking();
        guide.classList.add("is-talking");
        showBubble(text(msg), duration);
        labels();
        if (!muted && window.Smaran && Smaran.speak) window.Smaran.speak(msg);
        clearTimeout(talkingTimer);
        talkingTimer = setTimeout(() => {
          guide.classList.remove("is-talking");
          scheduleWalk();
        }, duration);
      },
      speak: (msg, duration = 6000) => {
        stopWalking();
        guide.classList.add("is-talking");
        showBubble(text(msg), duration);
        if (!muted && window.Smaran && Smaran.speak) window.Smaran.speak(msg);
        clearTimeout(talkingTimer);
        talkingTimer = setTimeout(() => {
          guide.classList.remove("is-talking");
          scheduleWalk();
        }, duration);
      },
      showTip: (speakOut = true) => {
        showTip(speakOut, false);
      }
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountGuide); else mountGuide();
})();
