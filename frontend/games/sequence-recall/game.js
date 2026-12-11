const API = location.origin;
let userId = localStorage.getItem("user_id");

let level = Number(localStorage.getItem("sequence_recall_level")) || 1;
let score = 0;
let round = 0;
const totalRounds = 4;
let mistakes = 0;
let startedAt = 0;
let currentSequence = [];
let currentChoices = [];
let roundActive = false;
let displayTimeout = null;

const $ = id => document.getElementById(id);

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

function listenGuide() {
    const text = Smaran.t("sequenceGuide") || "Sequence Recall. Watch the numbers carefully, remember them, then choose the matching option.";
    Smaran.speak(text);
}

function getSequenceLength() {
    if (level === 1) return 3;
    if (level === 2) return 3;
    if (level === 3) return 4;
    return 5;
}

function getDisplayDuration() {
    if (level === 1) return 4500;
    if (level === 2) return 3600;
    if (level === 3) return 3000;
    return 2400;
}

async function startGame() {
    try {
        await setupPlayer();
    } catch (e) {
        console.error(e);
    }

    clearTimeout(displayTimeout);
    score = 0;
    round = 0;
    mistakes = 0;
    startedAt = Date.now();
    roundActive = false;

    $("level").textContent = level;
    $("round").textContent = `1 / ${totalRounds}`;
    $("score").textContent = "0";
    $("result").textContent = "";
    $("start").disabled = true;

    nextRound();
}

function generateSequence(len) {
    const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    // Shuffle digits and take `len` unique numbers for clarity
    return digits.sort(() => Math.random() - 0.5).slice(0, len);
}

function generateDistractors(seq) {
    const distractors = new Set();
    const strOriginal = seq.join("");

    // Try permutations
    let attempts = 0;
    while (distractors.size < 3 && attempts < 40) {
        attempts++;
        const perm = [...seq].sort(() => Math.random() - 0.5);
        const strPerm = perm.join("");
        if (strPerm !== strOriginal) {
            distractors.add(perm);
        }
    }

    // If needed, swap 1 digit with another digit not in sequence
    while (distractors.size < 3) {
        const altered = [...seq];
        const swapIdx = Math.floor(Math.random() * altered.length);
        const newDigit = Math.floor(Math.random() * 9) + 1;
        altered[swapIdx] = newDigit;
        if (altered.join("") !== strOriginal) {
            distractors.add(altered);
        }
    }

    return Array.from(distractors).slice(0, 3);
}

function nextRound() {
    if (round >= totalRounds) {
        return finishGame();
    }

    round++;
    roundActive = false;
    $("round").textContent = `${round} / ${totalRounds}`;
    $("score").textContent = score;
    $("level").textContent = level;
    $("result").textContent = "";
    $("mcqChoices").innerHTML = "";

    const len = getSequenceLength();
    currentSequence = generateSequence(len);

    const promptText = Smaran.t("watchSequence") || "Watch the numbers carefully!";
    $("message").textContent = `👀 ${promptText}`;

    // Render sequence visibly
    $("sequence").innerHTML = `
        <div style="display:flex;gap:12px;justify-content:center;align-items:center;padding:10px 0;">
            ${currentSequence.map(d => `<span class="seq-digit-box">${d}</span>`).join("")}
        </div>
    `;

    // Speak the digits with gentle pauses
    const spokenDigits = currentSequence.join(", ");
    Smaran.speak(`${Smaran.t("watchSequence") || "Remember"}: ${spokenDigits}`);

    const duration = getDisplayDuration();

    // Conceal & Show MCQ options
    displayTimeout = setTimeout(() => {
        showMcqChoices();
    }, duration);
}

function showMcqChoices() {
    roundActive = true;
    const len = currentSequence.length;

    // Mask the sequence
    $("sequence").innerHTML = `
        <div style="display:flex;gap:12px;justify-content:center;align-items:center;padding:10px 0;">
            ${Array(len).fill(0).map(() => `<span class="seq-digit-box" style="color:#12654f;background:#e8f5ed;">?</span>`).join("")}
        </div>
    `;

    const questionText = Smaran.t("whichWasShown") || "Which sequence was shown?";
    $("message").textContent = `🧠 ${questionText}`;
    Smaran.speak(questionText);

    // Build 4 choices (1 correct + 3 distractors)
    const distractors = generateDistractors(currentSequence);
    const options = [currentSequence, ...distractors].sort(() => Math.random() - 0.5);
    currentChoices = options;

    const labels = ["A", "B", "C", "D"];
    const html = options.map((seq, idx) => `
        <button type="button" class="sequence-mcq-card" data-idx="${idx}"
                aria-label="${Smaran.t("option" + (idx + 1)) || "Option " + (idx + 1)}: ${seq.join(" ")}"
                onclick="handleChoice(${idx})">
            <span class="seq-badge">${labels[idx]}</span>
            <span class="seq-values">
                ${seq.map(d => `<span class="seq-digit-box">${d}</span>`).join("")}
            </span>
        </button>
    `).join("");

    $("mcqChoices").innerHTML = html;
}

function handleChoice(chosenIdx) {
    if (!roundActive) return;
    roundActive = false;

    const buttons = document.querySelectorAll(".sequence-mcq-card");
    buttons.forEach(b => b.disabled = true);

    const chosenSeq = currentChoices[chosenIdx];
    const isCorrect = chosenSeq && chosenSeq.join("") === currentSequence.join("");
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
        // Highlight correct button
        buttons.forEach((b, idx) => {
            if (currentChoices[idx].join("") === currentSequence.join("")) {
                b.classList.add("correct");
            }
        });
        Smaran.playTone("tap");
        $("message").textContent = `💡 ${Smaran.t("correctSequence") || "Correct was"}: ${currentSequence.join(" - ")}`;
        Smaran.speak(`${Smaran.t("correct") || "Correct was"}: ${currentSequence.join(", ")}`);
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

            // Check if user spoke digits e.g. "3 8 2"
            for (let i = 0; i < currentChoices.length; i++) {
                const seqStr = currentChoices[i].join("");
                const seqSpaced = currentChoices[i].join(" ");
                if (text.replace(/[^0-9]/g, "").includes(seqStr) || text.includes(seqSpaced)) {
                    handleChoice(i);
                    return true;
                }
            }
        }

        return false;
    });
}

// Keyboard shortcuts (1-4 or A-D)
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

    $("sequence").innerHTML = "";
    $("mcqChoices").innerHTML = "";
    $("message").textContent = `🎉 ${Smaran.t("activityComplete") || "Activity complete!"}`;
    Smaran.speak(`${Smaran.t("activityComplete") || "Great job!"} Score: ${finalScore}`);

    $("result").innerHTML = `
        <div style="background:#e8f1eb;padding:20px;border-radius:18px;margin-top:15px;color:#173d36;">
            <p style="font-size:22px;margin:0 0 8px;">🌟 <b>${Smaran.t("wellDone") || "Well done!"}</b></p>
            <p style="font-size:17px;margin:4px 0;">${Smaran.t("score") || "Score"}: <b>${finalScore}</b> · ${Smaran.t("accuracy") || "Accuracy"}: <b>${accuracy}%</b> · ${Smaran.t("time") || "Time"}: <b>${time_taken}s</b></p>
            <p id="adaptiveReason" style="font-size:15px;color:#206354;margin-top:10px;">${Smaran.t("evaluating") || "Updating your recommended comfort level..."}</p>
        </div>
    `;

    try {
        const body = {
            user_id: Number(userId),
            game_name: "Sequence Recall",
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
            localStorage.setItem("sequence_recall_level", level);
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
