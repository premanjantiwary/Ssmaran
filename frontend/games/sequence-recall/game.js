const API = location.origin;
let userId = localStorage.getItem("user_id"), level = 1, score = 0, sequence = [], mistakes = 0;
const $ = id => document.getElementById(id);

async function setupPlayer() {
  if (userId) return userId;
  const response = await fetch(`${API}/guest`, { method: "POST" });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  userId = data.user_id;
  localStorage.setItem("user_id", userId);
  return userId;
}

function listenGuide() {
  Smaran.speak("Sequence Recall. Watch the numbers. Then type the same number sequence using your keyboard. Press Check answer when you are ready.");
}

function startGame() {
  setupPlayer().then(startRound).catch(() => { $("result").textContent = Smaran.t("unableToStart"); });
}

function startRound() {
  sequence = Array.from({ length: level + 2 }, () => Math.floor(Math.random() * 4) + 1);
  mistakes = 0;
  $("level").textContent = level;
  $("length").textContent = sequence.length;
  $("score").textContent = score;
  $("result").textContent = "";
  $("start").disabled = true;
  $("answer").value = "";
  $("answer").disabled = true;
  $("clearButton").disabled = true;
  $("checkButton").disabled = true;
  $("answerHelp").textContent = Smaran.t("watchSequence");
  $("message").textContent = Smaran.t("watchSequence");
  $("sequence").textContent = sequence.join("  •  ");
  setTimeout(showAnswerArea, 2200);
}

function showAnswerArea() {
  $("sequence").textContent = Array(sequence.length).fill("?").join("  •  ");
  $("message").textContent = Smaran.t("enterSequence");
  $("answer").value = "";
  $("answer").disabled = false;
  $("clearButton").disabled = false;
  $("checkButton").disabled = false;
  $("answerHelp").textContent = Smaran.t("enterSequence");
  $("answer").focus();
}

function clearAnswer() { $("answer").value = ""; $("answer").focus(); }

function checkAnswer() {
  const entered = window.Smaran.spokenDigits ? Smaran.spokenDigits($("answer").value) : $("answer").value.replace(/[^1-4]/g, "");
  $("answer").value = entered;
  if (!entered) { $("message").textContent = Smaran.t("enterNumbersFirst"); return; }
  const correctCount = sequence.filter((number, index) => String(number) === entered[index]).length;
  const success = entered === sequence.join("");
  if (!success) mistakes = Math.max(1, sequence.length - correctCount);
  finishRound(success, correctCount);
}

async function finishRound(success, correctCount) {
  $("answer").disabled = true;
  $("clearButton").disabled = true;
  $("checkButton").disabled = true;
  const accuracy = success ? 100 : Math.round((correctCount / sequence.length) * 100);
  const roundScore = success ? level * 10 : Math.max(0, correctCount * 5);
  score += roundScore;
  $("score").textContent = score;
  $("message").textContent = success ? Smaran.t("correctSequence") : `${Smaran.t("sequenceWas")}: ${sequence.join(" - ")}.`;
  const saved = await Smaran.postOrQueue("/game-sessions", "POST", { user_id: Number(userId), game_name: "Sequence Recall", score: roundScore, accuracy, time_taken: 0, mistakes, difficulty_level: level });
  if (!saved.queued) {
    try {
      const response = await fetch(`${API}/adaptive/recommend`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accuracy, mistakes, time_taken: 0, score: roundScore, current_level: level }) });
      if (response.ok) { const data = await response.json(); level = Number(data.recommended_level) || level; $("level").textContent = level; }
    } catch { /* A saved round remains available for later progress viewing. */ }
  }
  $("result").textContent = `${Smaran.t("activityComplete")} Score: ${roundScore}. Accuracy: ${accuracy}%. ${saved.queued ? Smaran.t("offlineSaved") : ""}`;
  $("start").disabled = false;
}

$("answer").addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); checkAnswer(); } });
window.addEventListener("smaran-language", () => { if ($("start").disabled) $("message").textContent = Smaran.t("enterSequence"); });
