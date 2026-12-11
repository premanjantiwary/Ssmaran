const API = location.origin;
let userId = localStorage.getItem("user_id");

let level = Number(localStorage.getItem("pattern_focus_level")) || 1;
let score = 0;
let round = 0;
const totalRounds = 4;
let mistakes = 0;
let startedAt = 0;
let currentChoices = [];
let correctIdx = -1;
let roundActive = false;

const $ = id => document.getElementById(id);

const shapePool = [
    { icon: "●", name: "Circle" },
    { icon: "■", name: "Square" },
    { icon: "▲", name: "Triangle" },
    { icon: "◆", name: "Diamond" },
    { icon: "★", name: "Star" },
    { icon: "🌿", name: "Leaf" },
    { icon: "🌸", name: "Flower" },
    { icon: "🍵", name: "Cup" },
    { icon: "🔔", name: "Bell" }
];

async function setupPlayer() {
    if (userId) return userId;
    try {
        const r = await fetch(`${API}/guest`, { method: "POST" });
        const d = await r.json();
        if (!r.ok) throw new Error();
        userId = d.user_id;
        localStorage.setItem("user_id", userId);
        return userId;
    } catch {
        userId = 1;
        return userId;
    }
}

function listenGuide() {
    const text = Smaran.t("patternIntro") || "Pattern Focus. Look at all four options. Choose the one that is different. Take your time.";
    Smaran.speak(text);
}

async function startGame() {
    try {
        await setupPlayer();
    } catch {
        $("result").textContent = Smaran.t("unableToStart") || "Unable to start right now.";
        return;
    }

    score = 0;
    round = 0;
    mistakes = 0;
    startedAt = Date.now();
    roundActive = false;

    $("start").disabled = true;
    $("score").textContent = "0";
    $("level").textContent = level;
    $("round").textContent = `1 / ${totalRounds}`;
    $("result").textContent = "";

    nextRound();
}

function nextRound() {
    if (round >= totalRounds) {
        return finishGame();
    }

    round++;
    roundActive = true;
    $("round").textContent = `${round} / ${totalRounds}`;
    $("score").textContent = score;
    $("level").textContent = level;
    $("result").textContent = "";

    const promptText = Smaran.t("chooseDifferent") || "Choose the shape that is different.";
    $("message").textContent = `🔍 ${promptText}`;
    Smaran.speak(promptText);

    // Pick 2 distinct shapes
    const shuffledShapes = [...shapePool].sort(() => Math.random() - 0.5);
    const majorityShape = shuffledShapes[0];
    const oddShape = shuffledShapes[1];

    // Build 4 choices (3 majority, 1 odd)
    const items = [
        { ...majorityShape, isDifferent: false },
        { ...majorityShape, isDifferent: false },
        { ...majorityShape, isDifferent: false },
        { ...oddShape, isDifferent: true }
    ];

    // Shuffle the 4 choices
    items.sort(() => Math.random() - 0.5);
    currentChoices = items;
    correctIdx = items.findIndex(item => item.isDifferent);

    const labels = ["A", "B", "C", "D"];
    const html = items.map((item, idx) => `
        <button type="button" class="pattern-mcq-card" data-idx="${idx}"
                aria-label="${Smaran.t("option" + (idx + 1)) || "Option " + (idx + 1)}: ${item.name}"
                onclick="handleChoice(${idx})">
            <span class="patt-badge">${labels[idx]}</span>
            <span class="patt-icon" aria-hidden="true">${item.icon}</span>
            <span class="patt-label">${item.name}</span>
        </button>
    `).join("");

    $("choices").innerHTML = html;
}

function handleChoice(chosenIdx) {
    if (!roundActive) return;
    roundActive = false;

    const buttons = document.querySelectorAll(".pattern-mcq-card");
    buttons.forEach(b => b.disabled = true);

    const isCorrect = chosenIdx === correctIdx;
    const clickedBtn = buttons[chosenIdx];

    if (isCorrect) {
        score += 25;
        $("score").textContent = score;
        if (clickedBtn) clickedBtn.classList.add("correct");
        Smaran.playTone("success");
        $("message").textContent = `🌟 ${Smaran.t("wellDone") || "Well done!"}`;
        Smaran.speak(Smaran.t("wellDone") || "Well done!");
    } else {
        mistakes++;
        if (clickedBtn) clickedBtn.classList.add("wrong");
        if (buttons[correctIdx]) buttons[correctIdx].classList.add("correct");
        Smaran.playTone("tap");
        $("message").textContent = `💡 ${Smaran.t("tryNextPattern") || "Keep going!"}`;
        Smaran.speak(Smaran.t("tryNextPattern") || "Let's try the next pattern.");
    }

    setTimeout(() => {
        nextRound();
    }, 1400);
}

// ==========================================
// VOICE COMMAND HANDLER REGISTRATION
// ==========================================
if (window.Smaran && Smaran.registerGameCommandHandler) {
    Smaran.registerGameCommandHandler((transcript, meta) => {
        const text = String(transcript || "").toLowerCase().trim();

        if (text.includes("start") || text.includes("play") || text.includes("begin")) {
            if (!$("start").disabled) {
                startGame();
                return true;
            }
        }

        if (text.includes("repeat") || text.includes("listen") || text.includes("instructions")) {
            listenGuide();
            return true;
        }

        if (roundActive) {
            if (text.includes("option 1") || text.includes("option a") || text.includes("first") || text.includes("one") || text.includes("ek")) {
                handleChoice(0);
                return true;
            }
            if (text.includes("option 2") || text.includes("option b") || text.includes("second") || text.includes("two") || text.includes("do")) {
                handleChoice(1);
                return true;
            }
            if (text.includes("option 3") || text.includes("option c") || text.includes("third") || text.includes("three") || text.includes("teen")) {
                handleChoice(2);
                return true;
            }
            if (text.includes("option 4") || text.includes("option d") || text.includes("fourth") || text.includes("four") || text.includes("char")) {
                handleChoice(3);
                return true;
            }

            // Check if user spoke the shape name (e.g. "Triangle", "Star")
            for (let i = 0; i < currentChoices.length; i++) {
                if (text.includes(currentChoices[i].name.toLowerCase())) {
                    handleChoice(i);
                    return true;
                }
            }
        }

        return false;
    });
}

// Keyboard navigation (1-4, A-D)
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
async function finishGame() {
    roundActive = false;
    const time_taken = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    const accuracy = Math.max(0, Math.round(((totalRounds - mistakes) / totalRounds) * 100));
    const finalScore = Math.max(10, score - mistakes * 5);

    $("choices").innerHTML = "";
    $("message").textContent = `🎉 ${Smaran.t("activityComplete") || "Activity complete!"}`;
    Smaran.speak(`${Smaran.t("activityComplete") || "Great job!"} Score: ${finalScore}`);

    $("result").innerHTML = `
        <div style="background:#eaf3ed;padding:20px;border-radius:18px;margin-top:15px;color:#18342e;">
            <p style="font-size:22px;margin:0 0 8px;">🌟 <b>${Smaran.t("wellDone") || "Well done!"}</b></p>
            <p style="font-size:17px;margin:4px 0;">${Smaran.t("score") || "Score"}: <b>${finalScore}</b> · ${Smaran.t("accuracy") || "Accuracy"}: <b>${accuracy}%</b> · ${Smaran.t("time") || "Time"}: <b>${time_taken}s</b></p>
            <p id="adaptiveReason" style="font-size:15px;color:#075d4c;margin-top:10px;">${Smaran.t("evaluating") || "Updating your recommended comfort level..."}</p>
        </div>
    `;

    try {
        const body = {
            user_id: Number(userId),
            game_name: "Pattern Focus",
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
            localStorage.setItem("pattern_focus_level", level);
            $("level").textContent = level;

            const reasonEl = $("adaptiveReason");
            if (reasonEl) {
                reasonEl.innerText = data.reason
                    ? `🤖 ${data.reason} (${Smaran.t("nextLevel") || "Next level"}: ${level})`
                    : `🤖 ${Smaran.t("nextLevel") || "Next level"}: ${level}`;
            }
        }
    } catch (err) {
        console.error("Save result failed:", err);
        const reasonEl = $("adaptiveReason");
        if (reasonEl) reasonEl.innerText = Smaran.t("offlineSaved") || "Result saved locally.";
    }

    $("start").disabled = false;
}

window.addEventListener("smaran-language", () => {
    if (!$("start").disabled) {
        $("message").textContent = Smaran.t("pressStart") || "Press Start when you are ready.";
    }
});
