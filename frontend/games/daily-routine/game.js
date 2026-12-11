const API = location.origin;
const $ = id => document.getElementById(id);

let level = Number(localStorage.getItem("daily_routine_level")) || 1;
let score = 0;
let round = 0;
const totalRounds = 4;
let mistakes = 0;
let startedAt = 0;
let currentChoices = [];
let correctIdx = -1;
let roundActive = false;

const routineScenarios = [
    {
        id: "morning",
        prompt: "In the morning after waking up, what is a gentle and healthy first routine?",
        correct: "Enjoy morning tea, freshen up, and take morning medicines ☕",
        distractors: [
            "Go to bed for a full night's sleep 🌙",
            "Eat heavy late-night dinner 🍲",
            "Switch off all lights for bedtime 🪔"
        ]
    },
    {
        id: "afternoon",
        prompt: "In the afternoon after having lunch, what helps you feel rested and comfortable?",
        correct: "Afternoon quiet rest, hydrating with water, and relaxing indoors 💧",
        distractors: [
            "Wake up for sunrise morning prayer 🌅",
            "Morning tea with breakfast 🍳",
            "Wake up alarm for the day ⏰"
        ]
    },
    {
        id: "evening",
        prompt: "In the evening around sunset, what is a peaceful daily routine?",
        correct: "Evening gentle walk, conversation with family, or light tea 🌿",
        distractors: [
            "Early morning alarm ringing ⏰",
            "Midday heavy lunch meal 🍛",
            "Deep late-night sleep 🛏️"
        ]
    },
    {
        id: "night",
        prompt: "Before going to sleep at night, what is important to remember?",
        correct: "Take nighttime prescribed medicines and prepare for restful sleep 💊",
        distractors: [
            "Morning walk outside in the hot sun ☀️",
            "Morning tea and fresh breakfast ☕",
            "Midday lunch meal 🍲"
        ]
    },
    {
        id: "sequence_order",
        prompt: "Which choice shows a peaceful, natural daily order of activities?",
        correct: "Morning Tea ➔ Midday Lunch ➔ Evening Rest",
        distractors: [
            "Evening Rest ➔ Morning Tea ➔ Midday Lunch",
            "Midday Lunch ➔ Morning Tea ➔ Night Sleep",
            "Night Sleep ➔ Midday Lunch ➔ Morning Tea"
        ]
    },
    {
        id: "hydration",
        prompt: "Throughout the day between meals, what should we regularly remember to do?",
        correct: "Drink clean water and stay well hydrated 🥛",
        distractors: [
            "Skip all water until bedtime 🚫",
            "Walk in extreme midday heat without rest ☀️",
            "Stay awake all night without sleep 🌙"
        ]
    }
];

function speakPrompt(text) {
    if (window.Smaran && Smaran.speak) {
        Smaran.speak(text || $("prompt").textContent);
    }
}

function start() {
    score = 0;
    round = 0;
    mistakes = 0;
    startedAt = Date.now();
    roundActive = false;

    $("score").textContent = "0";
    $("level").textContent = level;
    $("round").textContent = `1 / ${totalRounds}`;
    $("result").textContent = "";
    $("start").disabled = true;

    nextRound();
}

function nextRound() {
    if (round >= totalRounds) {
        return finish();
    }

    round++;
    roundActive = true;

    $("round").textContent = `${round} / ${totalRounds}`;
    $("score").textContent = score;
    $("level").textContent = level;
    $("result").textContent = "";

    // Pick a scenario
    const shuffledScenarios = [...routineScenarios].sort(() => Math.random() - 0.5);
    const scenario = shuffledScenarios[0];

    $("prompt").textContent = scenario.prompt;
    speakPrompt(scenario.prompt);

    // Build 4 choices
    const choices = [
        { text: scenario.correct, isCorrect: true },
        ...scenario.distractors.slice(0, 3).map(d => ({ text: d, isCorrect: false }))
    ].sort(() => Math.random() - 0.5);

    currentChoices = choices;
    correctIdx = choices.findIndex(c => c.isCorrect);

    const labels = ["A", "B", "C", "D"];
    const html = choices.map((choice, idx) => `
        <button type="button" class="routine-mcq-card" data-idx="${idx}"
                aria-label="${Smaran.t("option" + (idx + 1)) || "Option " + (idx + 1)}: ${choice.text}"
                onclick="handleChoice(${idx})">
            <span class="rt-badge">${labels[idx]}</span>
            <span class="rt-text">${choice.text}</span>
        </button>
    `).join("");

    $("choices").innerHTML = html;
}

function handleChoice(chosenIdx) {
    if (!roundActive) return;
    roundActive = false;

    const buttons = document.querySelectorAll(".routine-mcq-card");
    buttons.forEach(b => b.disabled = true);

    const isCorrect = chosenIdx === correctIdx;
    const clickedBtn = buttons[chosenIdx];

    if (isCorrect) {
        score += 25;
        $("score").textContent = score;
        if (clickedBtn) clickedBtn.classList.add("correct");
        Smaran.playTone("success");
        $("result").innerHTML = `<span style="color:#0d5925;">🌟 ${Smaran.t("wellDone") || "Well done!"}</span>`;
        Smaran.speak(Smaran.t("wellDone") || "Well done!");
    } else {
        mistakes++;
        if (clickedBtn) clickedBtn.classList.add("wrong");
        if (buttons[correctIdx]) buttons[correctIdx].classList.add("correct");
        Smaran.playTone("tap");
        $("result").innerHTML = `<span style="color:#c5221f;">💡 ${Smaran.t("correct") || "Correct was"}: ${currentChoices[correctIdx].text}</span>`;
        Smaran.speak(`${Smaran.t("correct") || "Correct was"}: ${currentChoices[correctIdx].text}`);
    }

    setTimeout(() => {
        nextRound();
    }, 1500);
}

// ==========================================
// VOICE COMMAND HANDLER REGISTRATION
// ==========================================
if (window.Smaran && Smaran.registerGameCommandHandler) {
    Smaran.registerGameCommandHandler((transcript, meta) => {
        const text = String(transcript || "").toLowerCase().trim();

        if (text.includes("start") || text.includes("play") || text.includes("begin")) {
            if (!$("start").disabled) {
                start();
                return true;
            }
        }

        if (text.includes("repeat") || text.includes("listen") || text.includes("instructions")) {
            speakPrompt();
            return true;
        }

        if (roundActive) {
            if (text.includes("option 1") || text.includes("option a") || text.includes("first") || text.includes("one")) {
                handleChoice(0);
                return true;
            }
            if (text.includes("option 2") || text.includes("option b") || text.includes("second") || text.includes("two")) {
                handleChoice(1);
                return true;
            }
            if (text.includes("option 3") || text.includes("option c") || text.includes("third") || text.includes("three")) {
                handleChoice(2);
                return true;
            }
            if (text.includes("option 4") || text.includes("option d") || text.includes("fourth") || text.includes("four")) {
                handleChoice(3);
                return true;
            }

            // Keyword matching from choices
            for (let i = 0; i < currentChoices.length; i++) {
                const words = currentChoices[i].text.toLowerCase().split(/\s+/);
                for (const word of words) {
                    if (word.length > 4 && text.includes(word)) {
                        handleChoice(i);
                        return true;
                    }
                }
            }
        }

        return false;
    });
}

// Keyboard shortcuts (1-4, A-D)
window.addEventListener("keydown", (e) => {
    if (!roundActive) return;
    const key = e.key.toUpperCase();
    if (key === "1" || key === "A") handleChoice(0);
    else if (key === "2" || key === "B") handleChoice(1);
    else if (key === "3" || key === "C") handleChoice(2);
    else if (key === "4" || key === "D") handleChoice(3);
});

// ==========================================
// FINISH & ADAPTIVE ML INTEGRATION
// ==========================================
async function finish() {
    roundActive = false;
    const time_taken = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    const accuracy = Math.max(0, Math.round(((totalRounds - mistakes) / totalRounds) * 100));
    const finalScore = Math.max(10, score - mistakes * 5);

    $("choices").innerHTML = "";
    $("prompt").textContent = `🎉 ${Smaran.t("activityComplete") || "Activity complete!"}`;
    Smaran.speak(`${Smaran.t("activityComplete") || "Great job!"} Score: ${finalScore}`);

    $("result").innerHTML = `
        <div style="background:#e7f3eb;padding:22px;border-radius:18px;margin-top:15px;color:var(--ink);text-align:center;">
            <p style="font-size:22px;margin:0 0 8px;">🌟 <b>${Smaran.t("wellDone") || "Well done!"}</b></p>
            <p style="font-size:17px;margin:4px 0;">${Smaran.t("score") || "Score"}: <b>${finalScore}</b> · ${Smaran.t("accuracy") || "Accuracy"}: <b>${accuracy}%</b> · ${Smaran.t("time") || "Time"}: <b>${time_taken}s</b></p>
            <p id="routineAdaptiveReason" style="font-size:15px;color:var(--green);margin-top:10px;">${Smaran.t("evaluating") || "Updating your recommended comfort level..."}</p>
        </div>
    `;

    try {
        const body = {
            user_id: Number(localStorage.getItem("user_id") || 1),
            game_name: "Daily Routine Recall",
            score: finalScore,
            accuracy: accuracy,
            time_taken: time_taken,
            mistakes: mistakes,
            difficulty_level: level
        };

        const saved = await Smaran.postOrQueue("/game-sessions", "POST", body);

        const response = await fetch(`${API}/adaptive/recommend`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                ...body,
                current_level: level
            })
        });

        if (response.ok) {
            const data = await response.json();
            level = Number(data.recommended_level) || level;
            localStorage.setItem("daily_routine_level", level);
            $("level").textContent = level;

            const reasonEl = $("routineAdaptiveReason");
            if (reasonEl) {
                reasonEl.innerText = data.reason
                    ? `🤖 ${data.reason} (${Smaran.t("nextLevel") || "Next level"}: ${level})`
                    : `🤖 ${Smaran.t("nextLevel") || "Next level"}: ${level}`;
            }
        }
    } catch (err) {
        console.error("Save result failed:", err);
        const reasonEl = $("routineAdaptiveReason");
        if (reasonEl) reasonEl.innerText = Smaran.t("offlineSaved") || "Result saved locally.";
    }

    $("start").disabled = false;
}

$("start").onclick = start;
$("listen").onclick = () => speakPrompt();
$("level").textContent = level;

window.addEventListener("smaran-language", () => {
    if (!$("start").disabled) {
        $("prompt").textContent = Smaran.t("pressStart") || "Press Start when you feel ready.";
    }
});
