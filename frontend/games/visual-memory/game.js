const API = location.origin;
let userId = localStorage.getItem("user_id");

let level = Number(localStorage.getItem("visual_memory_level")) || 1;
let moves = 0;
let score = 0;
let round = 0;
const totalRounds = 4;
let mistakes = 0;
let time = 0;
let timer = null;
let gameMode = "mcq"; // "mcq" is primary senior-friendly mode, "classic" is optional pair match
let currentTarget = null;
let currentChoices = [];
let roundActive = false;
let presentationTimeout = null;

const $ = id => document.getElementById(id);

const picturePool = [
    { id: "apple", icon: "🍎", label: "Apple" },
    { id: "banana", icon: "🍌", label: "Banana" },
    { id: "grapes", icon: "🍇", label: "Grapes" },
    { id: "orange", icon: "🍊", label: "Orange" },
    { id: "mango", icon: "🥭", label: "Mango" },
    { id: "flower", icon: "🌸", label: "Flower" },
    { id: "tea", icon: "🍵", label: "Tea Cup" },
    { id: "diya", icon: "🪔", label: "Lamp" },
    { id: "book", icon: "📖", label: "Book" },
    { id: "leaf", icon: "🌿", label: "Leaf" },
    { id: "bird", icon: "🐦", label: "Bird" },
    { id: "sun", icon: "☀️", label: "Sun" }
];

async function setupPlayer() {
    if (userId) return userId;
    try {
        const response = await fetch(`${API}/guest`, { method: "POST" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Guest setup failed");
        userId = data.user_id;
        localStorage.setItem("user_id", userId);
        localStorage.setItem("player_name", data.name);
        return userId;
    } catch (err) {
        console.warn("Using offline player fallback", err);
        userId = 1;
        return userId;
    }
}

function listenInstructions() {
    const text = gameMode === "mcq"
        ? (Smaran.t("visualIntro") || "Visual Memory. Look closely at the picture shown, remember it, then choose the matching option.")
        : (Smaran.t("visualIntro") || "Remember the pictures, then find each matching pair.");
    Smaran.speak(text);
}

function toggleMode() {
    gameMode = gameMode === "mcq" ? "classic" : "mcq";
    const btn = $("modeToggle");
    if (btn) {
        btn.querySelector("span").textContent = gameMode === "mcq" ? "Classic Pair Mode" : "MCQ Recall Mode";
    }
    const sub = $("gameSubtitle");
    if (sub) {
        sub.textContent = gameMode === "mcq"
            ? (Smaran.t("visualIntro") || "Remember the picture shown, then choose the matching option.")
            : "Remember pictures and find their pairs.";
    }
    clearInterval(timer);
    clearTimeout(presentationTimeout);
    roundActive = false;
    $("start").disabled = false;
    $("board").innerHTML = "";
    $("board").className = gameMode === "mcq" ? "mcq-stage" : "board";
    $("message").textContent = Smaran.t("pressStart") || "Press Start when you are ready.";
}

function getExposureDuration() {
    // Elder-friendly exposure durations based on level
    if (level === 1) return 4500;
    if (level === 2) return 3500;
    if (level === 3) return 2600;
    return 2000;
}

async function startGame() {
    try {
        await setupPlayer();
    } catch (error) {
        console.error(error);
    }

    clearInterval(timer);
    clearTimeout(presentationTimeout);

    moves = 0;
    score = 0;
    round = 0;
    mistakes = 0;
    time = 0;
    roundActive = false;

    $("level").innerText = level;
    $("score").innerText = score;
    $("time").innerText = "0s";
    $("result").innerText = "";
    $("start").disabled = true;

    startTimer();

    if (gameMode === "mcq") {
        $("board").className = "mcq-stage";
        nextMcqRound();
    } else {
        $("board").className = "board";
        startClassicMode();
    }
}

function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
        time++;
        $("time").innerText = time + "s";
    }, 1000);
}

// ==========================================
// MCQ MODE (PRIMARY SENIOR-FRIENDLY FLOW)
// ==========================================

function nextMcqRound() {
    if (round >= totalRounds) {
        return finishGame();
    }

    round++;
    roundActive = false;
    $("round").innerText = `${round} / ${totalRounds}`;
    $("result").innerText = "";
    $("message").innerText = `👀 ${Smaran.t("rememberPictures") || "Remember this picture!"}`;

    // Pick target and 3 distractors
    const shuffled = [...picturePool].sort(() => Math.random() - 0.5);
    currentTarget = shuffled[0];
    const distractors = shuffled.slice(1, 4);

    currentChoices = [currentTarget, ...distractors].sort(() => Math.random() - 0.5);

    // Presentation Phase
    const duration = getExposureDuration();
    $("board").innerHTML = `
        <div class="mcq-display-box" role="region" aria-label="Picture to remember">
            <span class="mcq-display-icon" aria-hidden="true">${currentTarget.icon}</span>
            <span class="mcq-display-label">${currentTarget.label}</span>
            <div class="mcq-timer-bar">
                <div id="timerFill" class="mcq-timer-fill" style="width:100%; transition: width ${duration}ms linear;"></div>
            </div>
        </div>
    `;

    // Speak cue
    Smaran.speak(`${Smaran.t("rememberPictures") || "Remember"}: ${currentTarget.label}`);

    // Trigger timer fill animation
    requestAnimationFrame(() => {
        const fill = $("timerFill");
        if (fill) fill.style.width = "0%";
    });

    // Conceal & Show MCQ choices after duration
    presentationTimeout = setTimeout(() => {
        showMcqChoices();
    }, duration);
}

function showMcqChoices() {
    roundActive = true;
    const promptText = Smaran.t("whichWasShown") || "Which picture was shown?";
    $("message").innerText = `🧠 ${promptText}`;
    Smaran.speak(promptText);

    const labels = ["A", "B", "C", "D"];
    const choicesHtml = `
        <div class="mcq-choices-grid" role="group" aria-label="${promptText}">
            ${currentChoices.map((item, idx) => `
                <button type="button" class="mcq-choice-card" data-idx="${idx}" data-id="${item.id}"
                        aria-label="${Smaran.t("option" + (idx + 1)) || "Option " + (idx + 1)}: ${item.label}"
                        onclick="handleMcqChoice(${idx})">
                    <span class="mcq-choice-badge">${labels[idx]}</span>
                    <span class="mcq-choice-icon" aria-hidden="true">${item.icon}</span>
                    <span class="mcq-choice-text">${item.label}</span>
                </button>
            `).join("")}
        </div>
    `;

    $("board").innerHTML = choicesHtml;
}

function handleMcqChoice(chosenIdx) {
    if (!roundActive) return;
    roundActive = false;
    moves++;

    const buttons = document.querySelectorAll(".mcq-choice-card");
    buttons.forEach(b => b.disabled = true);

    const chosenItem = currentChoices[chosenIdx];
    const isCorrect = chosenItem && chosenItem.id === currentTarget.id;

    const clickedBtn = buttons[chosenIdx];

    if (isCorrect) {
        score += 25;
        $("score").innerText = score;
        if (clickedBtn) clickedBtn.classList.add("correct");
        Smaran.playTone("success");
        $("message").innerText = `🌟 ${Smaran.t("wellDone") || "Well done!"}`;
        Smaran.speak(Smaran.t("wellDone") || "Well done!");
    } else {
        mistakes++;
        if (clickedBtn) clickedBtn.classList.add("wrong");
        // Highlight the correct one
        buttons.forEach((b, idx) => {
            if (currentChoices[idx].id === currentTarget.id) {
                b.classList.add("correct");
            }
        });
        Smaran.playTone("tap");
        $("message").innerText = `💡 ${Smaran.t("tryAgain") || "Keep going!"} (${currentTarget.label})`;
        Smaran.speak(`${Smaran.t("correct") || "Correct was"}: ${currentTarget.label}`);
    }

    setTimeout(() => {
        nextMcqRound();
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
            listenInstructions();
            return true;
        }

        if (roundActive && gameMode === "mcq") {
            // Check for option 1/2/3/4 or A/B/C/D
            if (text.includes("option 1") || text.includes("option a") || text.includes("first") || text.includes("one") || text.includes("ek")) {
                handleMcqChoice(0);
                return true;
            }
            if (text.includes("option 2") || text.includes("option b") || text.includes("second") || text.includes("two") || text.includes("do")) {
                handleMcqChoice(1);
                return true;
            }
            if (text.includes("option 3") || text.includes("option c") || text.includes("third") || text.includes("three") || text.includes("teen")) {
                handleMcqChoice(2);
                return true;
            }
            if (text.includes("option 4") || text.includes("option d") || text.includes("fourth") || text.includes("four") || text.includes("char")) {
                handleMcqChoice(3);
                return true;
            }

            // Check if user said the item name directly (e.g. "Apple", "Mango")
            for (let i = 0; i < currentChoices.length; i++) {
                if (text.includes(currentChoices[i].label.toLowerCase()) || text.includes(currentChoices[i].id)) {
                    handleMcqChoice(i);
                    return true;
                }
            }
        }

        return false;
    });
}

// Keyboard navigation (1-4 or A-D)
window.addEventListener("keydown", (e) => {
    if (!roundActive || gameMode !== "mcq") return;
    const key = e.key.toUpperCase();
    if (key === "1" || key === "A") handleMcqChoice(0);
    else if (key === "2" || key === "B") handleMcqChoice(1);
    else if (key === "3" || key === "C") handleMcqChoice(2);
    else if (key === "4" || key === "D") handleMcqChoice(3);
});

// ==========================================
// CLASSIC PAIR MATCH MODE (FALLBACK/ALTERNATIVE)
// ==========================================
let first = null;
let second = null;
let classicLocked = false;
let classicMatched = 0;

function startClassicMode() {
    classicMatched = 0;
    first = null;
    second = null;
    classicLocked = true;

    $("message").innerText = `👀 ${Smaran.t("rememberPictures") || "Remember the pictures!"}`;

    const pairCount = Math.min(level + 2, 6);
    const selected = picturePool.slice(0, pairCount);
    const cards = [...selected, ...selected].sort(() => Math.random() - 0.5);

    $("board").innerHTML = "";

    cards.forEach(item => {
        const card = document.createElement("button");
        card.className = "card";
        card.innerText = item.icon;
        card.dataset.id = item.id;
        card.dataset.icon = item.icon;
        card.onclick = () => openClassicCard(card);
        $("board").appendChild(card);
    });

    setTimeout(() => {
        document.querySelectorAll(".card").forEach(c => c.innerText = "?");
        classicLocked = false;
        $("message").innerText = "🧠 Find the matching pictures!";
    }, 2200);
}

function openClassicCard(card) {
    if (classicLocked || card === first || card.classList.contains("done")) return;

    card.classList.add("open");
    card.innerText = card.dataset.icon;

    if (!first) {
        first = card;
        return;
    }

    second = card;
    moves++;
    classicLocked = true;

    if (first.dataset.id === second.dataset.id) {
        first.classList.add("done");
        second.classList.add("done");
        classicMatched++;
        score += 20;
        $("score").innerText = score;
        first = null;
        second = null;
        classicLocked = false;
        Smaran.playTone("success");

        if (classicMatched === Math.min(level + 2, 6)) {
            finishGame();
        }
    } else {
        mistakes++;
        Smaran.playTone("tap");
        setTimeout(() => {
            first.innerText = "?";
            second.innerText = "?";
            first.classList.remove("open");
            second.classList.remove("open");
            first = null;
            second = null;
            classicLocked = false;
        }, 750);
    }
}

// ==========================================
// FINISH & ADAPTIVE ML INTEGRATION
// ==========================================
async function finishGame() {
    clearInterval(timer);
    roundActive = false;

    const totalTrials = gameMode === "mcq" ? totalRounds : Math.min(level + 2, 6);
    const accuracy = moves > 0 ? Math.max(0, Math.round(((totalTrials - mistakes) / totalTrials) * 100)) : 100;
    const finalScore = Math.max(10, score - mistakes * 5);

    $("message").innerText = `🎉 ${Smaran.t("activityComplete") || "Activity Complete!"}`;
    Smaran.speak(`${Smaran.t("activityComplete") || "Great job!"} Score: ${finalScore}`);

    $("result").innerHTML = `
        <div style="background:#e8f5ed;padding:20px;border-radius:18px;margin-top:15px;color:#173d36;">
            <p style="font-size:22px;margin:0 0 8px;">🌟 <b>${Smaran.t("wellDone") || "Well done!"}</b></p>
            <p style="font-size:17px;margin:4px 0;">${Smaran.t("score") || "Score"}: <b>${finalScore}</b> · ${Smaran.t("accuracy") || "Accuracy"}: <b>${accuracy}%</b> · ${Smaran.t("time") || "Time"}: <b>${time}s</b></p>
            <p id="adaptiveReason" style="font-size:15px;color:#206354;margin-top:10px;">${Smaran.t("evaluating") || "Updating your recommended comfort level..."}</p>
        </div>
    `;

    try {
        const body = {
            user_id: Number(userId),
            game_name: "Visual Memory",
            score: finalScore,
            accuracy: accuracy,
            time_taken: time,
            mistakes: mistakes,
            difficulty_level: level
        };

        // 1. Post to backend or queue offline
        await Smaran.postOrQueue("/game-sessions", "POST", body);

        // 2. Request adaptive recommendation with game_name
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
            localStorage.setItem("visual_memory_level", level);
            $("level").innerText = level;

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

// Preserve state on dynamic language change
window.addEventListener("smaran-language", () => {
    if (!$("start").disabled) {
        $("message").innerText = Smaran.t("pressStart") || "Press Start when you are ready.";
    }
});
