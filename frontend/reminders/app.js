const API = window.location.origin;
const $ = id => document.getElementById(id);
function escapeHtml(value) { const div = document.createElement("div"); div.textContent = value; return div.innerHTML; }
async function setupPlayer() { let id = localStorage.getItem("user_id"); if (id) return id; const response = await fetch(`${API}/guest`, { method: "POST" }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not set up player"); localStorage.setItem("user_id", data.user_id); localStorage.setItem("player_name", data.name); return data.user_id; }
function showStatus(text) { $("status").textContent = text; }
async function loadReminders() { try { const id = await setupPlayer(); const response = await fetch(`${API}/users/${id}/reminders`); const reminders = await response.json(); if (!response.ok) throw new Error("Could not load reminders"); render(reminders); } catch (error) { $("list").textContent = Smaran.t("offlineReminders"); } }
function speakReminder(title, hint) { const msg = hint ? `${title}. ${hint}` : title; if (window.Smaran && Smaran.speak) Smaran.speak(msg, { force: true }); }
function timeBucket(timeStr) {
  const m = String(timeStr || "").match(/(\d{1,2}):\d{2}/);
  const hour = m ? Number(m[1]) : 9;
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}
function render(reminders) {
  const list = $("list");
  if (!reminders.length) { list.textContent = Smaran.t("noReminders"); return; }
  const groups = { Morning: [], Afternoon: [], Evening: [] };
  reminders.forEach(r => groups[timeBucket(r.reminder_time)].push(r));
  list.innerHTML = Object.entries(groups).filter(([, items]) => items.length).map(([label, items]) => `
    <h3 style="margin:14px 0 6px;color:#176d59;">${escapeHtml(label)}</h3>
    ${items.map(r => `<article class="reminder ${r.completed ? "completed" : ""}"><div><h3>${escapeHtml(r.title)}</h3>${r.context_hint ? `<p style="margin:4px 0;color:#176d59;font-size:15px;">${escapeHtml(r.context_hint)}</p>` : ""}<p>${escapeHtml(Smaran.t(r.reminder_type) || r.reminder_type)} · ${escapeHtml(r.reminder_time)}${r.completed_at ? ` · ✓ ${escapeHtml(r.completed_at.slice(11, 16))}` : ""}</p></div><div class="actions"><button type="button" onclick='speakReminder(${JSON.stringify(r.title)}, ${JSON.stringify(r.context_hint || "")})' data-i18n="listen">${Smaran.t("listen")}</button>${r.completed ? "" : `<button onclick="completeReminder(${r.reminder_id})" data-i18n="complete">${Smaran.t("complete")}</button><button type="button" onclick="snoozeReminder(${r.reminder_id})" data-i18n="snooze15m">${Smaran.t("snooze15m") === "snooze15m" ? "Snooze 15m" : Smaran.t("snooze15m")}</button>`}<button class="delete" onclick="deleteReminder(${r.reminder_id})" data-i18n="delete">${Smaran.t("delete")}</button></div></article>`).join("")}
  `).join("");
}
async function completeReminder(id) { const result = await Smaran.postOrQueue(`/reminders/${id}`, "PATCH", {}); showStatus(result.queued ? Smaran.t("offlineSaved") : Smaran.t("reminderComplete")); await loadReminders(); }
async function snoozeReminder(id) { const result = await Smaran.postOrQueue(`/reminders/${id}`, "PATCH", { snooze_minutes: 15 }); showStatus(result.queued ? Smaran.t("offlineSaved") : (Smaran.t("reminderSnoozed") === "reminderSnoozed" ? "Snoozed for 15 minutes" : Smaran.t("reminderSnoozed"))); await loadReminders(); }
async function deleteReminder(id) { if (!confirm(Smaran.t("deleteReminderConfirm"))) return; const result = await Smaran.postOrQueue(`/reminders/${id}`, "DELETE"); showStatus(result.queued ? Smaran.t("offlineSaved") : Smaran.t("reminderDeleted")); await loadReminders(); }
$("reminderForm").addEventListener("submit", async event => { event.preventDefault(); try { const user_id = Number(await setupPlayer()); const hintEl = $("contextHint"); const result = await Smaran.postOrQueue("/reminders", "POST", { user_id, title: $("title").value.trim(), context_hint: hintEl ? hintEl.value.trim() : "", reminder_type: $("type").value, reminder_time: $("time").value }); $("reminderForm").reset(); showStatus(result.queued ? Smaran.t("offlineSaved") : Smaran.t("reminderSaved")); if (!result.queued) loadReminders(); } catch (error) { showStatus(Smaran.t("unableToStart")); } });
document.addEventListener("DOMContentLoaded", () => { Smaran.mountLanguageSelect($("language")); loadReminders(); });
window.addEventListener("smaran-language", loadReminders);
