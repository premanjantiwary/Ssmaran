const API = location.origin; 
const $ = id => document.getElementById(id);

const routines = [
  ["Wake up and freshen up", "Enjoy morning tea", "Take morning medicine", "Have breakfast", "Call or speak with family", "Evening walk and rest"],
  ["Drink a glass of water", "Water the garden plants", "Have lunch meal", "Rest for the afternoon", "Enjoy afternoon tea", "Prepare for bedtime"],
  ["Morning prayer or song", "Breakfast with family", "Visit local market", "Drink water & hydrate", "Share an evening meal", "Rest for the night"],
  ["Wake up & stretch", "Take prescribed medication", "Healthy lunch", "Afternoon phone call", "Evening tea with snacks", "Night sleep"]
];

let level = Number(localStorage.getItem("daily_routine_level")) || 1, selected = [], current = [], startedAt = 0; 
const stepCount = () => Math.min(6, level + 2); 
const shuffled = values => [...values].sort(() => Math.random() - .5);

function speakPrompt() { 
  const text = current.length 
    ? `Put these ${current.length} familiar daily activities in order: ${current.join(", ")}` 
    : "Daily Routine Recall. Put familiar moments of the day in order. Take your time."; 
  if (window.Smaran && Smaran.speak) Smaran.speak(text); 
}

function render() { 
  $("answer").innerHTML = selected.map((item, index) => `<div class="routine-step"><span class="step-number">${index + 1}</span><span class="step-label">${item}</span></div>`).join(""); 
  $("choices").innerHTML = shuffled(current.filter(item => !selected.includes(item))).map(item => `<button class="choice" type="button">${item}</button>`).join(""); 
  document.querySelectorAll(".choice").forEach(button => button.onclick = () => { 
    selected.push(button.textContent); 
    render(); 
    if (selected.length === current.length) $("check").classList.remove("hidden"); 
  }); 
}

function start() { 
  const source = routines[Math.floor(Math.random() * routines.length)]; 
  current = source.slice(0, stepCount()); 
  selected = []; 
  startedAt = Date.now(); 
  $("score").textContent = "0"; 
  $("steps").textContent = current.length; 
  $("prompt").textContent = Smaran.t("chooseFirst"); 
  $("result").textContent = ""; 
  $("start").disabled = true; 
  $("check").classList.add("hidden"); 
  render(); 
  speakPrompt(); 
}

async function finish() { 
  const correct = selected.filter((item, index) => item === current[index]).length; 
  const accuracy = Math.round(correct / current.length * 100); 
  const mistakes = current.length - correct; 
  const score = correct * 10; 
  const time_taken = Math.max(1, Math.round((Date.now() - startedAt) / 1000)); 
  const body = { user_id: Number(localStorage.getItem("user_id")), game_name: "Daily Routine Recall", score, accuracy, time_taken, mistakes, difficulty_level: level }; 
  const saved = await Smaran.postOrQueue("/game-sessions", "POST", body); 
  if (!saved.queued) { 
    try { 
      const response = await fetch(`${API}/adaptive/recommend`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, current_level: level }) }); 
      if (response.ok) level = Number((await response.json()).recommended_level) || level; 
    } catch {} 
  } 
  localStorage.setItem("daily_routine_level", level); 
  $("level").textContent = level; 
  $("score").textContent = score; 
  $("result").textContent = `${Smaran.t("routinePlaced")} ${correct} ${Smaran.t("of")} ${current.length} ${Smaran.t("stepsInOrder")} ${saved.queued ? Smaran.t("offlineSaved") : `${Smaran.t("nextLevelIs")} ${level}.`}`; 
  $("start").disabled = false; 
  $("check").classList.add("hidden"); 
  $("choices").innerHTML = ""; 
}

$("start").onclick = start; 
$("check").onclick = finish; 
$("listen").onclick = speakPrompt; 
$("level").textContent = level; 
$("steps").textContent = stepCount();
window.addEventListener("smaran-language", () => { if (current.length) render(); });
