const API=location.origin,$=id=>document.getElementById(id),gt=key=>Smaran.t(key),status=message=>$("msg").textContent=message;
async function request(path,options={}){const response=await fetch(API+path,options),data=await response.json().catch(()=>({}));if(response.status===401){logout();throw Error(gt("sessionExpired"))}if(!response.ok)throw Error(data.error||gt("somethingWrong"));return data}
async function post(path,payload,auth=false){const headers={"Content-Type":"application/json"};if(auth)headers.Authorization=`Bearer ${localStorage.getItem("guardian_token")}`;return request(path,{method:"POST",headers,body:JSON.stringify(payload)})}
async function authGet(path){return request(path,{headers:{Authorization:`Bearer ${localStorage.getItem("guardian_token")}`}})}
async function sendCode(buttonId,action){const button=$(buttonId),label=button.textContent;button.disabled=true;button.textContent="Sending…";status("Contacting Gmail…");try{return await action()}finally{button.disabled=false;button.textContent=label}}
document.querySelectorAll(".tab").forEach(tab=>tab.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));document.querySelectorAll(".panel").forEach(x=>x.classList.add("hidden"));tab.classList.add("active");$(tab.dataset.panel).classList.remove("hidden");status("")});
async function startRegistration(){try{const data=await sendCode("registerSendButton",()=>post("/guardian/register/start",{name:$("regName").value.trim(),email:$("regEmail").value.trim()}));$("registerOtp").classList.remove("hidden");status(data.message)}catch(error){status(error.message)}}
async function verifyRegistration(){try{saveGuardian(await post("/guardian/register/verify",{email:$("regEmail").value.trim(),code:$("regCode").value.trim()}));showDashboard()}catch(error){status(error.message)}}
async function startLogin(){try{const data=await sendCode("loginSendButton",()=>post("/guardian/login/start",{email:$("loginEmail").value.trim()}));$("loginOtp").classList.remove("hidden");status(data.message)}catch(error){status(error.message)}}
async function verifyLogin(){try{saveGuardian(await post("/guardian/login/verify",{email:$("loginEmail").value.trim(),code:$("loginCode").value.trim()}));showDashboard()}catch(error){status(error.message)}}
function saveGuardian(data){localStorage.setItem("guardian_id",data.guardian_id);localStorage.setItem("guardian_name",data.name);localStorage.setItem("guardian_token",data.token)}
async function createPlayer(){try{const region=$("playerRegion")?$("playerRegion").value:"Assam",data=await post("/guardian/player",{guardian_id:localStorage.getItem("guardian_id"),name:$("playerName").value.trim(),age:$("playerAge").value,region},true);$("playerMsg").textContent=`${data.message} ${gt("loginName")} ${data.name} (${region})`;$("playerName").value=$("playerAge").value="";loadProgress()}catch(error){$("playerMsg").textContent=error.message}}
async function updatePlayerRegion(userId,region){try{await post(`/users/${userId}/region`,{region});loadProgress()}catch(e){console.warn(e)}}
const esc=value=>{const e=document.createElement("span");e.textContent=value||"";return e.innerHTML},date=offset=>{const d=new Date();d.setDate(d.getDate()+offset);return d.toISOString().slice(0,10)},query=id=>`?start=${encodeURIComponent($(`summaryStart-${id}`).value)}&end=${encodeURIComponent($(`summaryEnd-${id}`).value)}`;
function getActiveGuardianPlayerId(){return Number(localStorage.getItem("smaran_guardian_selected_player")||1);}
async function loadProgress(){let players;try{players=await authGet(`/guardian/${localStorage.getItem("guardian_id")}/progress`)}catch(error){$("progress").textContent=error.message||gt("couldNotLoad");return}if(players.length&&(!localStorage.getItem("smaran_guardian_selected_player")||!players.some(p=>String(p.user_id)===localStorage.getItem("smaran_guardian_selected_player")))){localStorage.setItem("smaran_guardian_selected_player",String(players[0].user_id));loadGeofenceStatus();loadSafePlaces();}const games=players.reduce((sum,p)=>sum+p.total_games,0),weighted=games?players.reduce((sum,p)=>sum+p.average_accuracy*p.total_games,0)/games:0;$("totalPlayers").textContent=players.length;$("totalGames").textContent=games;$("totalAccuracy").textContent=`${Math.round(weighted)}%`;$("progress").innerHTML=players.length?players.map(p=>{const insight=p.insight||{level:"learning",message:gt("activityInsight"),recommended_level:1},activity=p.recent_sessions.length?`${gt("recentActivity")}: ${p.recent_sessions.map(s=>`${esc(s.game_name)} · ${s.score}`).join(" | ")}`:gt("noActivitiesYet");return `<article class="record"><div class="record-top"><h3>${esc(p.name)} ${p.age?`<small>${gt("age")} ${p.age}</small>`:""}</h3><span class="login-name">${gt("loginName")} ${esc(p.name)}</span></div><div class="stats"><span class="stat"><b>${p.total_games}</b> ${gt("games")}</span><span class="stat">${gt("averageScore")} <b>${p.average_score}</b></span><span class="stat">${gt("best")} <b>${p.best_score}</b></span><span class="stat">${gt("accuracy")} <b>${p.average_accuracy}%</b></span></div><div class="ai-insight ${esc(insight.level)}"><b>${gt("aiInsight")} · ${gt("level")} ${Number(insight.recommended_level)||1}</b><span>${esc(insight.message)}</span></div><p class="activity">${activity}</p><button class="care-summary-button" onclick="showCareSummary(${Number(p.user_id)})">${gt("createSummary")}</button><div id="careSummary-${Number(p.user_id)}" class="care-summary hidden" aria-live="polite"></div></article>`}).join(""):`<p class="empty">${gt("noPlayers")}</p>`;installControls(players)}
function installControls(players){document.querySelectorAll("[id^='careSummary-']").forEach(summary=>{const id=summary.id.replace("careSummary-",""),player=players.find(p=>String(p.user_id)===id),button=summary.previousElementSibling,controls=document.createElement("div");controls.className="care-summary-controls";controls.innerHTML=`<div><label for="summaryStart-${id}">${gt("fromDate")}</label><input id="summaryStart-${id}" type="date" value="${date(-6)}" max="${date(0)}"></div><div><label for="summaryEnd-${id}">${gt("toDate")}</label><input id="summaryEnd-${id}" type="date" value="${date(0)}" max="${date(0)}"></div>`;button.before(controls);const download=document.createElement("button");download.className="download-summary-button";download.textContent=gt("downloadSummary");download.onclick=()=>downloadCareSummary(id);const csvBtn=document.createElement("button");csvBtn.className="download-summary-button";csvBtn.style.marginLeft="6px";csvBtn.textContent="CSV";csvBtn.onclick=()=>downloadCareSummaryCsv(id);const printBtn=document.createElement("button");printBtn.className="download-summary-button";printBtn.style.marginLeft="6px";printBtn.textContent="Print / PDF";printBtn.onclick=()=>printCareSummary(id);button.after(printBtn);button.after(csvBtn);button.after(download);const panel=document.createElement("section");panel.id=`observation-${id}`;panel.className="observation-panel";panel.innerHTML=`<h4>${gt("guardianObservation")}</h4><p>${gt("observationIntro")}</p><div class="observation-choices">${["goodMood","seemedTired","neededHelp","forgotRoutine","moreEngaged"].map(key=>`<button type="button" data-category="${key}">${gt(key)}</button>`).join("")}</div><label>${gt("optionalNote")}</label><textarea id="observationNote-${id}" maxlength="300" placeholder="${gt("observationExample")}"></textarea><button type="button" class="save-observation-button">${gt("saveObservation")}</button><p id="observationStatus-${id}" class="observation-status" aria-live="polite"></p>`;panel.querySelectorAll(".observation-choices button").forEach(b=>b.onclick=()=>panel.querySelectorAll(".observation-choices button").forEach(x=>x.classList.toggle("selected",x===b)));panel.querySelector(".save-observation-button").onclick=()=>saveObservation(id);summary.after(panel);if(player.care_alert){const alert=document.createElement("div");alert.className="care-alert";alert.textContent=`${gt("careAlert")} ${player.care_alert.message}`;summary.closest(".record").querySelector(".record-top").after(alert)}})}
async function saveObservation(id){const panel=$(`observation-${id}`),selected=panel.querySelector(".selected"),box=$(`observationStatus-${id}`);if(!selected){box.textContent=gt("chooseObservation");return}try{const data=await post(`/guardian/${localStorage.getItem("guardian_id")}/players/${id}/observations`,{category:selected.dataset.category,note:$(`observationNote-${id}`).value.trim()},true);box.textContent=data.message;setTimeout(loadProgress,500)}catch(error){box.textContent=error.message||gt("couldNotSaveObservation")}}
async function showCareSummary(id){const target=$(`careSummary-${id}`);target.classList.remove("hidden");target.textContent=gt("preparingSummary");try{const s=await authGet(`/guardian/${localStorage.getItem("guardian_id")}/players/${id}/care-summary${query(id)}`),activities=Object.entries(s.activities).map(([n,c])=>`${esc(n)} (${c})`).join(", ")||gt("noActivities"),reminders=s.reminders_total?`${s.reminders_completed} ${gt("of")} ${s.reminders_total}`:gt("noActivities"),chartId=`summarySvgChart-${id}`;target.innerHTML=`<div class="care-summary-title"><h4>${esc(s.player.name)} ${gt("activitySummary")}</h4><button class="text-button" onclick="this.closest('.care-summary').classList.add('hidden')">${gt("close")}</button></div><p>${esc(s.period.start)} – ${esc(s.period.end)}</p><ul><li><b>${s.activities_completed}</b> ${gt("activitiesCompleted")||gt("activities")||"Activities completed"}</li><li>${activities}</li><li>${gt("averageAccuracy")}: <b>${s.average_accuracy===null?gt("notAvailable"):`${s.average_accuracy}%`}</b></li><li>${gt("reminders")}: <b>${reminders}</b></li></ul><h5>${gt("dailyActivityAnalysis")||"Daily activity analysis"}</h5><div id="${chartId}"></div><p class="care-disclaimer">${esc(s.progress_analytics?.summary?.message||s.disclaimer)}</p>`;if(window.SmaranCharts){SmaranCharts.renderLineChart(chartId,{title:gt("dailyActivityAnalysis")||"Daily activity analysis",data:(s.progress_analytics?.daily||[]).map(d=>({label:d.date.slice(5),value:d.sessions>0?Math.round(d.accuracy):null})),minPoints:1,emptyMessage:gt("noActivities")||"No activity recorded yet."})}}catch(error){target.textContent=error.message||gt("couldNotPrepareSummary")}}
async function downloadCareSummary(id){try{const s=await authGet(`/guardian/${localStorage.getItem("guardian_id")}/players/${id}/care-summary${query(id)}`),a=s.progress_analytics||{daily:[],by_game:[]},lines=[gt("careSummaryReportTitle")||"SMARAN Guardian Care Summary",`${gt("playerLabel")||"Player"}: ${s.player.name}`,`${gt("periodLabel")||"Period"}: ${s.period.start} ${gt("to")||"to"} ${s.period.end}`,"",`${gt("activitiesCompleted")||"Activities completed"}: ${s.activities_completed}`,`${gt("averageAccuracy")||"Average accuracy"}: ${s.average_accuracy===null?(gt("notAvailable")||"Not available"):s.average_accuracy+"%"}`,`${gt("remindersCompletedLabel")||"Reminders completed"}: ${s.reminders_completed} ${gt("of")||"of"} ${s.reminders_total}`,"",gt("dateSessionsScoreAccuracyHeader")||"Date, Sessions, Score, Accuracy",...a.daily.map(d=>`${d.date}, ${d.sessions}, ${d.score}, ${d.accuracy}%`),"",gt("activitySessionsAvgBestAccuracyHeader")||"Activity, Sessions, Average score, Best score, Accuracy",...a.by_game.map(g=>`${g.game}, ${g.sessions}, ${g.average_score}, ${g.best_score}, ${g.accuracy}%`),"",s.disclaimer||gt("medicalDisclaimer")||"This summary records activity only. It is not a medical diagnosis."],file=new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"}),link=document.createElement("a");link.href=URL.createObjectURL(file);link.download=`smaran-care-summary-${s.player.name}-${s.period.start}.txt`;link.click();URL.revokeObjectURL(link.href)}catch(error){alert(error.message||gt("couldNotDownloadSummary"))}}
async function downloadCareSummaryCsv(id){try{const s=await authGet(`/guardian/${localStorage.getItem("guardian_id")}/players/${id}/care-summary${query(id)}`),a=s.progress_analytics||{daily:[]};if(window.SmaranCharts){SmaranCharts.exportCsvWithBom(`smaran-care-summary-${s.player.name}-${s.period.start}.csv`,["Date","Sessions","Score","Accuracy (%)"],a.daily.map(d=>[d.date,d.sessions,d.score,d.sessions?d.accuracy:""]));}}catch(error){alert(error.message||gt("couldNotDownloadSummary"))}}
async function printCareSummary(id){try{const s=await authGet(`/guardian/${localStorage.getItem("guardian_id")}/players/${id}/care-summary${query(id)}`),w=window.open("","_blank");if(!w)return;const obs=(s.observations||[]).map(o=>`<li><b>${esc(o.category)}</b>: ${esc(o.note||"")} <small>(${esc((o.created_at||"").slice(0,10))})</small></li>`).join("")||"<li>No observations in this period.</li>";const rows=(s.progress_analytics?.by_game||[]).map(g=>`<tr><td>${esc(g.game)}</td><td>${g.sessions}</td><td>${g.average_score}</td><td>${g.accuracy}%</td></tr>`).join("")||"<tr><td colspan='4'>No sessions yet</td></tr>";w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>SMARAN Care Summary</title><style>body{font-family:Arial,sans-serif;color:#173d36;max-width:780px;margin:24px auto;padding:0 16px;line-height:1.5}h1{color:#176d59;margin-bottom:4px}table{width:100%;border-collapse:collapse;margin:14px 0}th,td{border:1px solid #c9ddd4;padding:8px;text-align:left}th{background:#e8f5ed}.disc{margin-top:24px;padding:12px;background:#f4f8f5;border-left:4px solid #176d59;font-size:13px}@media print{.no-print{display:none}}</style></head><body><button class="no-print" onclick="window.print()" style="padding:8px 14px;background:#176d59;color:#fff;border:0;border-radius:6px;cursor:pointer;">Print / Save as PDF</button><h1>SMARAN Care Summary</h1><p><b>Player:</b> ${esc(s.player.name)} · <b>Period:</b> ${esc(s.period.start)} to ${esc(s.period.end)} · <b>Generated:</b> ${new Date().toLocaleString()}</p><ul><li><b>Activities completed:</b> ${s.activities_completed}</li><li><b>Average accuracy:</b> ${s.average_accuracy===null?"N/A":s.average_accuracy+"%"}</li><li><b>Reminders completed:</b> ${s.reminders_completed} / ${s.reminders_total}</li></ul><h3>Activity Breakdown</h3><table><thead><tr><th>Activity</th><th>Sessions</th><th>Avg Score</th><th>Accuracy</th></tr></thead><tbody>${rows}</tbody></table><h3>Guardian Observations</h3><ul>${obs}</ul><p class="disc">${esc(s.disclaimer||"This summary shows SMARAN activity and reminder records only. It is not a medical diagnosis.")}</p></body></html>`);w.document.close();}catch(error){alert(error.message||gt("couldNotPrepareSummary"))}}
async function addCustomRoutine(){const title=$("routineTitle").value.trim(),time=$("routineTime").value.trim(),msg=$("routineMsg");if(!title){msg.textContent=gt("enterRoutineTitle")||"Please enter a routine title";return}try{await post("/api/guardians/custom-routines",{title,time_slot:time||"10:00 AM"},true);msg.textContent=gt("routineSaved")||"Routine saved!";$("routineTitle").value=$("routineTime").value="";loadCustomRoutines()}catch(e){msg.textContent=e.message||"Failed to save routine"}}
async function loadCustomRoutines(){const container=$("customRoutinesList");if(!container)return;try{const list=await authGet("/api/guardians/custom-routines");if(!Array.isArray(list)||!list.length){container.innerHTML="<p style='color:#668078;font-size:14px;margin-top:10px;'>No custom routines added yet.</p>";return}container.innerHTML="<ul style='list-style:none;padding:0;margin-top:12px;'>"+list.map(r=>`<li style='display:flex;justify-content:space-between;align-items:center;background:#f4f8f5;padding:8px 12px;border-radius:8px;margin-bottom:6px;'><span><b>${esc(r.title)}</b> (${esc(r.time_slot)})</span><button style='background:none;border:none;color:#c5221f;cursor:pointer;font-weight:bold;' onclick='deleteCustomRoutine(${r.id})'>✕</button></li>`).join("")+"</ul>"}catch(e){console.warn(e)}}
async function deleteCustomRoutine(id){try{const token=localStorage.getItem("guardian_token");await fetch(API+`/api/guardians/custom-routines/${id}`,{method:"DELETE",headers:token?{Authorization:`Bearer ${token}`}:{}});loadCustomRoutines()}catch(e){console.warn(e)}}
// ── FEATURE 1: Leaflet Map ──
let smaranMap = null, homeMarker = null, safeCircle = null, patientMarker = null, trailLine = null;
let safePlaceCircles = [];

function initSmaranMap(lat, lng, radius) {
  if (typeof L === "undefined") return;
  const mapEl = $("smaran-map");
  if (!mapEl) return;
  if (smaranMap) {
    try { smaranMap.remove(); } catch(e){}
    smaranMap = null;
  }

  const finalLat = (lat && !isNaN(lat)) ? parseFloat(lat) : 26.1445;
  const finalLng = (lng && !isNaN(lng)) ? parseFloat(lng) : 91.7362;
  const finalRadius = parseInt(radius, 10) || 250;

  smaranMap = L.map("smaran-map").setView([finalLat, finalLng], 15);
  window.smaranMap = smaranMap;

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
    maxZoom: 19
  }).addTo(smaranMap);

  homeMarker = L.marker([finalLat, finalLng], {
    draggable: true,
    icon: L.divIcon({ html: "🏠", className: "map-home-icon", iconSize: [32, 32], iconAnchor: [16, 32] })
  }).bindPopup("<b>Home Base</b><br>Drag marker or click map to change position.").addTo(smaranMap);

  homeMarker.on("dragend", function(e) {
    const pos = e.target.getLatLng();
    syncCoordinatesToInputs(pos.lat, pos.lng);
  });

  safeCircle = L.circle([finalLat, finalLng], {
    radius: finalRadius,
    color: "#176c5b",
    fillColor: "#176c5b",
    fillOpacity: 0.12,
    weight: 2
  }).addTo(smaranMap);

  smaranMap.on("click", function(e) {
    syncCoordinatesToInputs(e.latlng.lat, e.latlng.lng);
  });

  // Ensure tiles render immediately
  setTimeout(() => {
    if (smaranMap) smaranMap.invalidateSize();
  }, 200);
}

function syncCoordinatesToInputs(la, ln) {
  const latNum = parseFloat(la);
  const lngNum = parseFloat(ln);
  if ($("geoLat")) $("geoLat").value = latNum.toFixed(6);
  if ($("geoLng")) $("geoLng").value = lngNum.toFixed(6);
  if ($("safePlaceLat") && (!$("safePlaceLat").value || $("safePlaceLat") === document.activeElement)) $("safePlaceLat").value = latNum.toFixed(6);
  if ($("safePlaceLng") && (!$("safePlaceLng").value || $("safePlaceLng") === document.activeElement)) $("safePlaceLng").value = lngNum.toFixed(6);
  if (homeMarker) homeMarker.setLatLng([latNum, lngNum]);
  if (safeCircle) safeCircle.setLatLng([latNum, lngNum]);
  $("geoMsg").textContent = `📍 Selected: ${latNum.toFixed(4)}, ${lngNum.toFixed(4)} (Click 'Save Safe Zone' to apply)`;
  $("geoMsg").style.color = "#176c5b";
}

function onManualCoordinateChange() {
  const la = parseFloat($("geoLat").value);
  const ln = parseFloat($("geoLng").value);
  if (isNaN(la) || isNaN(ln)) return;
  if (la < -90 || la > 90 || ln < -180 || ln > 180) {
    $("geoMsg").textContent = "⚠️ Latitude must be between -90..90, Longitude between -180..180";
    $("geoMsg").style.color = "#c5221f";
    return;
  }
  if (smaranMap) {
    smaranMap.panTo([la, ln]);
    if (homeMarker) homeMarker.setLatLng([la, ln]);
    if (safeCircle) safeCircle.setLatLng([la, ln]);
    $("geoMsg").textContent = `📍 Map updated to ${la.toFixed(4)}, ${ln.toFixed(4)}. Click 'Save Safe Zone' to persist.`;
    $("geoMsg").style.color = "#176c5b";
  }
}

function updateMapRadius(val) {
  const r = parseInt(val, 10) || 250;
  if ($("radiusLabel")) $("radiusLabel").textContent = r;
  if (safeCircle) safeCircle.setRadius(r);
}

function updatePatientMarker(status) {
  if (!smaranMap) return;
  const lat = status.current_lat, lng = status.current_lng;
  if (!lat || !lng) return;

  const lvl = status.alert_level || 0;
  const isOut = status.is_out_of_bounds;
  const circleColor = lvl === 3 ? "#dc3545" : lvl === 2 ? "#d97706" : lvl === 1 ? "#ffc107" : "#176c5b";
  const emoji = isOut ? (lvl === 3 ? "🔴" : lvl === 2 ? "🟠" : "🟡") : "🔵";

  if (safeCircle) safeCircle.setStyle({ color: circleColor, fillColor: circleColor });

  if (patientMarker) patientMarker.remove();
  patientMarker = L.marker([lat, lng], {
    icon: L.divIcon({ html: `<span style="font-size:22px;line-height:1;">${emoji}</span>`, className: "", iconSize: [24, 24] })
  }).bindPopup(`${isOut ? "⚠️ Outside Safe Zone" : "✅ Inside Safe Zone"} — ${status.distance_meters}m from home`).addTo(smaranMap);

  // Walk trail rendering (last 50 positions)
  const trail = status.location_trail || [];
  if (trail.length > 1) {
    const pts = trail.map(p => [p.lat, p.lng]);
    if (trailLine) trailLine.remove();
    trailLine = L.polyline(pts, { color: "#1a73e8", weight: 3, opacity: 0.6, dashArray: "5 5" }).addTo(smaranMap);
  }
}

// ── Multi-contact Safe Zone Saving with Mandatory Phone Validation ──
async function saveHomeGeofence() {
  const userId = getActiveGuardianPlayerId();
  const lat = parseFloat($("geoLat").value);
  const lng = parseFloat($("geoLng").value);
  const radius = parseFloat($("geoRadius").value) || 250;
  const phone = $("geoPhone") ? $("geoPhone").value.trim() : "";
  const msg = $("geoMsg");

  if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    msg.textContent = "⚠️ Please specify valid coordinates between -90..90 and -180..180.";
    msg.style.color = "#c5221f";
    return;
  }

  const phoneDigits = phone.replace(/[^\d]/g, "");
  if (!phoneDigits || phoneDigits.length < 10) {
    msg.textContent = "⚠️ Please enter a real Primary Emergency WhatsApp Number with at least 10 digits (e.g. +91 9876543210).";
    msg.style.color = "#c5221f";
    if ($("geoPhone")) $("geoPhone").focus();
    return;
  }

  const contacts = ["alertContact1", "alertContact2"]
    .map(id => $(id) ? $(id).value.trim() : "")
    .filter(Boolean);

  try {
    msg.textContent = "Saving safe zone...";
    msg.style.color = "#176c5b";
    const data = await post(`/users/${userId}/home-location`, {
      home_lat: lat,
      home_lng: lng,
      safe_radius_meters: radius,
      guardian_phone: phone,
      alert_contacts: contacts
    }, true);
    msg.textContent = `✅ Safe Zone & WhatsApp (${phone}) saved successfully!`;
    msg.style.color = "#137333";
    if (homeMarker) homeMarker.setLatLng([lat, lng]);
    if (safeCircle) { safeCircle.setLatLng([lat, lng]); safeCircle.setRadius(radius); }
    loadGeofenceStatus();
  } catch (err) {
    msg.textContent = err.message || "Failed to save safe zone.";
    msg.style.color = "#c5221f";
  }
}

function useCurrentLocationForHome() {
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(pos => {
      const la = pos.coords.latitude;
      const ln = pos.coords.longitude;
      $("geoLat").value = la.toFixed(6);
      $("geoLng").value = ln.toFixed(6);
      $("geoMsg").textContent = "📍 Current GPS captured! Click 'Save Safe Zone' to apply.";
      if (smaranMap) {
        smaranMap.setView([la, ln], 15);
        if (homeMarker) homeMarker.setLatLng([la, ln]);
        if (safeCircle) safeCircle.setLatLng([la, ln]);
      }
    }, err => {
      $("geoLat").value = "26.1445";
      $("geoLng").value = "91.7362";
      $("geoMsg").textContent = "Captured Guwahati default GPS coordinates.";
    });
  }
}

async function testWhatsAppNotification() {
  const userId = getActiveGuardianPlayerId(), msg = $("geoMsg");
  try {
    const res = await post(`/users/${userId}/whatsapp-alert`, {}, true);
    if (res.wa_url) {
      const opened = window.open(res.wa_url, "_blank");
      if (!opened && res.sms_url) window.location.href = res.sms_url;
    }
    msg.textContent = "📲 WhatsApp opened with pre-filled emergency message!";
  } catch (err) {
    msg.textContent = "Failed to generate WhatsApp alert link.";
  }
}

async function loadGeofenceStatus() {
  const container = $("liveGeofenceStatus");
  if (!container) return;
  const userId = getActiveGuardianPlayerId();
  try {
    const status = await authGet(`/users/${userId}/geofence`);

    if ($("geoLat") && !$("geoLat").value && status.home_lat) {
      $("geoLat").value = status.home_lat;
      $("geoLng").value = status.home_lng;
      const r = status.safe_radius_meters || 250;
      $("geoRadius").value = r;
      if ($("radiusLabel")) $("radiusLabel").textContent = r;
    }
    if ($("geoPhone") && !$("geoPhone").value && status.guardian_phone) {
      $("geoPhone").value = status.guardian_phone;
    }
    if ($("alertContact1") && !$("alertContact1").value && status.alert_contacts && status.alert_contacts[0]) {
      $("alertContact1").value = status.alert_contacts[0];
    }
    if ($("alertContact2") && !$("alertContact2").value && status.alert_contacts && status.alert_contacts[1]) {
      $("alertContact2").value = status.alert_contacts[1];
    }

    if (!smaranMap && status.home_lat) {
      initSmaranMap(status.home_lat, status.home_lng, status.safe_radius_meters || 250);
    }
    updatePatientMarker(status);

    const isSos = !!status.sos_active;
    if (isSos && status.sos_triggered_at && status.sos_triggered_at !== lastSosAnnouncedAt) {
      lastSosAnnouncedAt = status.sos_triggered_at;
      playGuardianSosAlarm();
    }
    const isOut = status.is_out_of_bounds, lvl = status.alert_level || 0;
    const isCritical = lvl === 3 || isSos;
    const isNight = !!status.night_mode_active;
    container.style.background = (isOut || isSos) ? (isCritical ? '#f8d7da' : '#fff3cd') : '#e8f5e9';
    container.style.color = (isOut || isSos) ? (isCritical ? '#721c24' : '#856404') : '#1b5e20';

    const contactsList = [status.guardian_phone, ...(status.alert_contacts || [])].filter(Boolean);
    container.innerHTML = `
      ${isSos ? `<div style="padding:8px 10px;margin-bottom:8px;background:#dc3545;color:#fff;border-radius:6px;font-weight:700;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;"><span>🆘 SOS HELP BUTTON PRESSED (${esc((status.sos_triggered_at || "").slice(11, 19))})</span><button type="button" onclick="acknowledgeSos(${userId})" style="background:#fff;color:#b0202e;border:0;padding:4px 10px;border-radius:4px;font-weight:700;cursor:pointer;">Acknowledge SOS</button></div>` : ''}
      <div style="font-weight:bold;">${isOut ? '⚠️ OUT OF SAFE PERIMETER' : '✅ Inside Safe Perimeter'} ${isNight ? '🌙 (Night Mode Sensitivity Active)' : ''}</div>
      <div>Home Base: <b>${status.home_lat || 'Not Set'}, ${status.home_lng || ''}</b> (Radius: ${status.safe_radius_meters || 250}m)</div>
      <div>Active Alert Recipient(s): <b>${contactsList.length ? contactsList.map(esc).join(', ') : 'Not Configured'}</b></div>
      <div>Current Distance: <b>${status.distance_meters}m</b> (${status.minutes_out_of_bounds || 0} mins out)</div>
      <div style="margin-top:6px;">
        ${status.maps_url ? `<a href="${status.maps_url}" target="_blank" style="color:#0d6efd;font-weight:bold;text-decoration:underline;">📍 Open Live Google Maps Location</a>` : '<span>📍 Location not reported yet</span>'}
        ${isOut ? `<button onclick="Smaran.triggerWhatsAppAlert(${userId})" style="margin-left:8px;background:#25D366;color:#fff;border:none;padding:4px 10px;border-radius:4px;font-weight:bold;cursor:pointer;">📲 Send Emergency WhatsApp</button>` : ''}
      </div>`;
  } catch (err) {
    container.textContent = "Could not connect to geofence service.";
  }
}

let lastSosAnnouncedAt = null;
function playGuardianSosAlarm() {
  try {
    if (window.Smaran && Smaran.playAudioChime) Smaran.playAudioChime();
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("SMARAN SOS Alert", { body: "Help button pressed! Open Guardian Dashboard immediately." });
    }
  } catch (_) {}
}

async function acknowledgeSos(userId) {
  try {
    await post(`/users/${userId}/sos/ack`, {}, true);
    lastSosAnnouncedAt = null;
    loadGeofenceStatus();
  } catch (err) {
    alert(err.message || "Could not acknowledge SOS.");
  }
}

setInterval(() => {
  if (localStorage.getItem("guardian_token") && $("dashboard") && !$("dashboard").classList.contains("hidden")) {
    loadGeofenceStatus();
  }
}, 10000);

// ── FEATURE 5: Safe Places Management ──
async function addSafePlace() {
  const name = $("safePlaceName").value.trim();
  const lat = parseFloat($("safePlaceLat").value);
  const lng = parseFloat($("safePlaceLng").value);
  const userId = getActiveGuardianPlayerId();
  if (!name || isNaN(lat) || isNaN(lng)) {
    alert("Please enter a name and valid latitude/longitude for the safe place.");
    return;
  }
  try {
    await post(`/users/${userId}/safe-places`, { name, lat, lng, radius: 100 }, true);
    $("safePlaceName").value = $("safePlaceLat").value = $("safePlaceLng").value = "";
    loadSafePlaces();
  } catch (err) {
    alert(err.message || "Failed to add safe place.");
  }
}

async function loadSafePlaces() {
  const list = $("safePlacesList");
  if (!list) return;
  const userId = getActiveGuardianPlayerId();
  try {
    const places = await authGet(`/users/${userId}/safe-places`);

    safePlaceCircles.forEach(c => { try { c.remove(); } catch(e){} });
    safePlaceCircles = [];

    if (!Array.isArray(places) || !places.length) {
      list.innerHTML = "<p style='color:#668078;font-size:13px;margin-top:8px;'>No safe places added yet.</p>";
      return;
    }

    list.innerHTML = "<ul style='list-style:none;padding:0;margin:0;'>" +
      places.map(p => `
        <li style="display:flex;justify-content:space-between;align-items:center;background:#f4f9f5;padding:7px 10px;border-radius:7px;margin-bottom:5px;">
          <span>🟢 <b>${esc(p.name)}</b> <span style="color:#888;font-size:12px;">(${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}) ±${p.radius}m</span></span>
          <button style="background:none;border:none;color:#c5221f;cursor:pointer;font-weight:bold;" onclick="deleteSafePlace(${p.id})">✕</button>
        </li>
      `).join("") + "</ul>";

    if (smaranMap) {
      places.forEach(p => {
        const circle = L.circle([p.lat, p.lng], {
          radius: p.radius || 100,
          color: "#28a745",
          fillColor: "#28a745",
          fillOpacity: 0.15,
          weight: 1.5
        }).bindPopup(`🟢 <b>${esc(p.name)}</b><br>Safe Haven Area (±${p.radius || 100}m)`).addTo(smaranMap);
        safePlaceCircles.push(circle);
      });
    }
  } catch (e) {
    console.warn("Could not load safe places:", e);
  }
}

async function deleteSafePlace(id) {
  const userId = getActiveGuardianPlayerId();
  try {
    const token = localStorage.getItem("guardian_token");
    await fetch(API + `/users/${userId}/safe-places/${id}`, {
      method: "DELETE",
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    loadSafePlaces();
  } catch (e) {
    console.warn(e);
  }
}

function showDashboard() {
  $("auth").classList.add("hidden");
  $("dashboard").classList.remove("hidden");
  $("logoutButton").classList.remove("hidden");
  $("guardianName").textContent = localStorage.getItem("guardian_name") || "Guardian";
  loadProgress();
  loadCustomRoutines();
  loadGeofenceStatus();
  loadSafePlaces();
}

function logout() {
  ["guardian_id", "guardian_name", "guardian_token"].forEach(key => localStorage.removeItem(key));
  location.reload();
}

if (localStorage.getItem("guardian_id") && localStorage.getItem("guardian_token")) showDashboard();

window.addEventListener("smaran-language", () => {
  if (!$("dashboard").classList.contains("hidden")) {
    loadProgress();
    loadCustomRoutines();
    loadGeofenceStatus();
    loadSafePlaces();
  }
});
