const API = window.location.origin;
let uploadedFamily = [];
let activeFamilyPool = [];
let userId = localStorage.getItem("user_id");
let gameState = null;
let familyLevel = Number(localStorage.getItem("family_memory_level")) || 1;
let familyManagementVisible = false;

const $ = id => document.getElementById(id);

const defaultNames = ["Ramesh", "Shanti", "Rajesh", "Priya", "Aarav", "Ananya", "Vikram", "Sunita", "Amit", "Meera"];
const defaultRelations = ["Grandfather", "Grandmother", "Son", "Daughter", "Grandson", "Granddaughter", "Brother", "Sister", "Friend", "Caregiver"];

const fallbackFamily = [
    { family_id: "fb_1", name: "Ramesh", relationship: "Grandfather", avatar: "👴", bg: "#e8f5ed", isFallback: true },
    { family_id: "fb_2", name: "Shanti", relationship: "Grandmother", avatar: "👵", bg: "#fce8e6", isFallback: true },
    { family_id: "fb_3", name: "Rajesh", relationship: "Son", avatar: "👨", bg: "#e8f0fe", isFallback: true },
    { family_id: "fb_4", name: "Priya", relationship: "Daughter", avatar: "👩", bg: "#fef7e0", isFallback: true },
    { family_id: "fb_5", name: "Aarav", relationship: "Grandson", avatar: "👦", bg: "#e6f4ea", isFallback: true },
    { family_id: "fb_6", name: "Ananya", relationship: "Granddaughter", avatar: "👧", bg: "#f3e8fd", isFallback: true },
    { family_id: "fb_7", name: "Vikram", relationship: "Brother", avatar: "👨‍🦳", bg: "#edf2f7", isFallback: true },
    { family_id: "fb_8", name: "Sunita", relationship: "Sister", avatar: "👩‍🦳", bg: "#fff0f6", isFallback: true }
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
    } catch {
        userId = 1;
        return userId;
    }
}

function photoUrl(person) {
    if (person.photo_path) return `${API}/family-photos/${encodeURIComponent(person.photo_path.split("/").pop())}`;
    return "";
}

function renderVisual(person, isSmall = false) {
    if (person.photo_path) {
        return `<img src="${photoUrl(person)}" alt="${person.name}" class="${isSmall ? 'family-photo' : 'game-photo'}" style="${isSmall ? 'width:116px;height:116px;object-fit:cover;border-radius:50%;' : 'width:160px;height:160px;object-fit:cover;border-radius:50%;border:6px solid #e5f1eb;margin:15px auto;display:block;'}">`;
    }
    const avatar = person.avatar || "👤";
    const bg = person.bg || "#e8f5ed";
    const size = isSmall ? "116px" : "150px";
    const fontSize = isSmall ? "56px" : "74px";
    return `<div class="avatar-badge" style="width:${size};height:${size};font-size:${fontSize};background:${bg};display:flex;align-items:center;justify-content:center;border-radius:50%;margin:15px auto;border:4px solid #d5e4db;" aria-hidden="true">${avatar}</div>`;
}

async function loadFamily() {
    try {
        await setupPlayer();
        const response = await fetch(`${API}/users/${userId}/family-members`);
        if (response.ok) {
            uploadedFamily = await response.json();
        }
    } catch (e) {
        console.warn("Using fallback family deck", e);
    }

    if (uploadedFamily && uploadedFamily.length > 0) {
        activeFamilyPool = uploadedFamily;
    } else {
        activeFamilyPool = fallbackFamily;
    }

    showFamily();
}

function openForm() { $("form").classList.remove("hidden"); }
function closeForm() { $("form").classList.add("hidden"); }

function scrollToGame() {
    const el = $("games");
    if (el) el.scrollIntoView({ behavior: "smooth" });
}

async function addPerson() {
    const name = $("name").value.trim();
    const relationship = $("relation").value;
    const photo = $("photo").files[0];
    const contextNote = $("contextNote") ? $("contextNote").value.trim() : "";
    const voiceNote = $("voiceNote") && $("voiceNote").files ? $("voiceNote").files[0] : null;
    if (!name || !relationship) return alert("Please enter a name and relationship.");

    try {
        await setupPlayer();
        const form = new FormData();
        form.append("user_id", userId);
        form.append("name", name);
        form.append("relationship", relationship);
        if (contextNote) form.append("context_note", contextNote);
        if (photo) form.append("photo", photo);
        if (voiceNote) form.append("voice_note", voiceNote);

        const response = await fetch(`${API}/family-members/upload`, { method: "POST", body: form });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not save family member");

        $("name").value = "";
        $("relation").value = "";
        $("photo").value = "";
        if ($("contextNote")) $("contextNote").value = "";
        if ($("voiceNote")) $("voiceNote").value = "";
        closeForm();
        await loadFamily();
    } catch (error) {
        alert(error.message);
    }
}

function showFamily() {
    const box = $("family");
    box.replaceChildren();

    const displayList = uploadedFamily.length > 0 ? uploadedFamily : fallbackFamily;

    displayList.forEach(person => {
        const card = document.createElement("article");
        card.className = "person";
        card.innerHTML = renderVisual(person, true);

        const name = document.createElement("h3");
        name.textContent = person.name;

        const relation = document.createElement("small");
        relation.textContent = person.relationship;

        card.append(name, relation);

        if (person.context_note) {
            const note = document.createElement("p");
            note.style.cssText = "margin:6px 0 0;font-size:14px;color:#355952;";
            note.textContent = person.context_note;
            card.append(note);
        }

        const voiceBtn = document.createElement("button");
        voiceBtn.type = "button";
        voiceBtn.style.cssText = "margin-top:8px;padding:6px 12px;border-radius:999px;border:1px solid #176d59;background:#e8f5ed;color:#173d36;font-weight:600;cursor:pointer;";
        voiceBtn.textContent = person.voice_note_url ? "🔊 Play Voice Note" : "🔊 Listen";
        voiceBtn.onclick = () => {
            if (person.voice_note_url) {
                const audio = new Audio(`${API}${person.voice_note_url}`);
                audio.play().catch(() => {});
            } else if (window.Smaran && Smaran.speak) {
                const text = person.context_note
                    ? `${person.name}, ${person.relationship}. ${person.context_note}`
                    : `${person.name}, ${person.relationship}`;
                Smaran.speak(text, { force: true });
            }
        };
        card.append(voiceBtn);

        if (!person.isFallback) {
            const remove = document.createElement("button");
            remove.className = "remove";
            remove.textContent = Smaran.t("remove") || "Remove";
            remove.onclick = () => removePerson(person.family_id, person.name);
            card.append(remove);
        }

        box.append(card);
    });

    const memberCount = displayList.length;
    $("count").textContent = `${memberCount} ${Smaran.t("members") || "members"}${uploadedFamily.length === 0 ? " (Sample Deck)" : ""}`;

    if (window.Smaran) Smaran.applyLanguage();
}

async function removePerson(id, name) {
    if (!confirm(`Remove ${name}?`)) return;
    try {
        const response = await fetch(`${API}/family-members/${id}?user_id=${encodeURIComponent(userId)}`, { method: "DELETE" });
        if (!response.ok) throw new Error("Could not remove family member");
        await loadFamily();
    } catch (error) {
        alert(error.message);
    }
}

// ==========================================
// 4-CHOICE MCQ ACTIVITIES
// ==========================================
function startGame(type = "name") {
    const pool = activeFamilyPool && activeFamilyPool.length > 0 ? activeFamilyPool : fallbackFamily;
    gameState = {
        type,
        pool,
        level: familyLevel,
        round: 0,
        totalRounds: 4,
        correct: 0,
        mistakes: 0,
        startedAt: Date.now(),
        roundActive: false
    };

    $("score").textContent = `${Smaran.t("score") || "Score"}: 0`;
    scrollToGame();
    nextQuestion();
}

function nextQuestion() {
    const state = gameState;
    if (state.round >= state.totalRounds) {
        return finishGame();
    }

    state.round++;
    state.roundActive = true;

    // Pick target person
    const pool = state.pool;
    const target = pool[Math.floor(Math.random() * pool.length)];
    state.person = target;

    // Decide question type (if random, choose between name and relation)
    let qType = state.type;
    if (qType === "random") {
        qType = Math.random() > 0.5 ? "name" : "relation";
    }

    let titleText = "";
    let voicePrompt = "";
    let answerText = "";
    let choices = [];

    const labels = ["A", "B", "C", "D"];

    if (qType === "relation") {
        titleText = `${target.name} ${Smaran.t("relationshipQuestion") || "is your...?"}`;
        voicePrompt = `Who is ${target.name} to you? Choose their relationship.`;
        answerText = target.relationship;

        // Distractors from relations pool
        const relationPool = [...new Set([...pool.map(p => p.relationship), ...defaultRelations])].filter(r => r !== answerText);
        const distractors = relationPool.sort(() => Math.random() - 0.5).slice(0, 3);
        choices = [answerText, ...distractors].sort(() => Math.random() - 0.5);

    } else if (qType === "find") {
        titleText = `${Smaran.t("find") || "Find"} ${target.name} (${target.relationship})`;
        voicePrompt = `Find ${target.name}, who is your ${target.relationship}.`;
        answerText = target.name;

        // Distractors are other persons in pool
        const otherPersons = pool.filter(p => p.name !== target.name);
        const distractors = otherPersons.sort(() => Math.random() - 0.5).slice(0, 3);
        const personChoices = [target, ...distractors].sort(() => Math.random() - 0.5);

        renderFindQuestion(titleText, voicePrompt, target, personChoices);
        return;

    } else {
        // "name" mode
        titleText = Smaran.t("whoIsThisPerson") || Smaran.t("whoIsThis") || "Who is this person?";
        voicePrompt = "Who is this family member in the picture?";
        answerText = target.name;

        // Distractors from names pool
        const namePool = [...new Set([...pool.map(p => p.name), ...defaultNames])].filter(n => n !== answerText);
        const distractors = namePool.sort(() => Math.random() - 0.5).slice(0, 3);
        choices = [answerText, ...distractors].sort(() => Math.random() - 0.5);
    }

    state.currentChoices = choices;
    state.correctAnswer = answerText;

    const gameEl = $("game");
    gameEl.innerHTML = `
        <h2 style="font-size:26px;margin-bottom:12px;">${titleText} <small style="font-size:16px;color:#647a72;">(${state.round}/${state.totalRounds})</small></h2>
        ${renderVisual(target, false)}
        <div class="family-mcq-grid" role="group" aria-label="Choices">
            ${choices.map((choice, idx) => `
                <button type="button" class="family-mcq-card" data-idx="${idx}" data-val="${choice}"
                        aria-label="${Smaran.t("option" + (idx + 1)) || "Option " + (idx + 1)}: ${choice}"
                        onclick="handleFamilyChoice('${choice}', ${idx})">
                    <span class="fam-badge">${labels[idx]}</span>
                    <span class="fam-text">${choice}</span>
                </button>
            `).join("")}
        </div>
        <p id="gameResult" class="result" aria-live="polite"></p>
    `;

    Smaran.speak(voicePrompt);
}

function renderFindQuestion(titleText, voicePrompt, target, personChoices) {
    const state = gameState;
    state.currentChoices = personChoices.map(p => p.name);
    state.correctAnswer = target.name;
    const labels = ["A", "B", "C", "D"];

    const gameEl = $("game");
    gameEl.innerHTML = `
        <h2 style="font-size:26px;margin-bottom:12px;">${titleText} <small style="font-size:16px;color:#647a72;">(${state.round}/${state.totalRounds})</small></h2>
        <div class="family-mcq-grid" role="group" aria-label="Photo Choices">
            ${personChoices.map((p, idx) => `
                <button type="button" class="family-mcq-card" data-idx="${idx}" data-val="${p.name}"
                        style="flex-direction:column;align-items:center;padding:16px;"
                        aria-label="${Smaran.t("option" + (idx + 1)) || "Option " + (idx + 1)}: ${p.name}"
                        onclick="handleFamilyChoice('${p.name}', ${idx})">
                    <span class="fam-badge" style="align-self:flex-start;">${labels[idx]}</span>
                    ${renderVisual(p, true)}
                    <span class="fam-text" style="margin-top:8px;">${p.name}</span>
                </button>
            `).join("")}
        </div>
        <p id="gameResult" class="result" aria-live="polite"></p>
    `;

    Smaran.speak(voicePrompt);
}

function handleFamilyChoice(val, chosenIdx) {
    const state = gameState;
    if (!state || !state.roundActive) return;
    state.roundActive = false;

    const buttons = document.querySelectorAll(".family-mcq-card");
    buttons.forEach(b => b.disabled = true);

    const isCorrect = val === state.correctAnswer;
    const clickedBtn = buttons[chosenIdx];
    const resEl = $("gameResult");

    if (isCorrect) {
        state.correct++;
        if (clickedBtn) clickedBtn.classList.add("correct");
        Smaran.playTone("success");
        if (resEl) resEl.innerHTML = `<span style="color:#0d5925;">🌟 ${Smaran.t("wellDone") || "Well done!"} ${val}</span>`;
        Smaran.speak(Smaran.t("wellDone") || "Well done!");
    } else {
        state.mistakes++;
        if (clickedBtn) clickedBtn.classList.add("wrong");
        // Highlight correct option
        buttons.forEach((b) => {
            if (b.dataset.val === state.correctAnswer) b.classList.add("correct");
        });
        Smaran.playTone("tap");
        if (resEl) resEl.innerHTML = `<span style="color:#c5221f;">💡 ${Smaran.t("correct") || "Correct was"}: <b>${state.correctAnswer}</b></span>`;
        Smaran.speak(`${Smaran.t("correct") || "Correct was"}: ${state.correctAnswer}`);
    }

    $("score").textContent = `${Smaran.t("score") || "Score"}: ${state.correct * 25}`;

    setTimeout(() => {
        nextQuestion();
    }, 1500);
}

// ==========================================
// VOICE COMMAND HANDLER REGISTRATION
// ==========================================
if (window.Smaran && Smaran.registerGameCommandHandler) {
    Smaran.registerGameCommandHandler((transcript, meta) => {
        const text = String(transcript || "").toLowerCase().trim();

        if (text.includes("listen") || text.includes("instructions")) {
            Smaran.speak(Smaran.t("familyIntro") || "Family Memory. A gentle space for familiar faces and connections.");
            return true;
        }

        if (gameState && gameState.roundActive) {
            if (text.includes("option 1") || text.includes("option a") || text.includes("first") || text.includes("one")) {
                handleFamilyChoice(gameState.currentChoices[0], 0);
                return true;
            }
            if (text.includes("option 2") || text.includes("option b") || text.includes("second") || text.includes("two")) {
                handleFamilyChoice(gameState.currentChoices[1], 1);
                return true;
            }
            if (text.includes("option 3") || text.includes("option c") || text.includes("third") || text.includes("three")) {
                handleFamilyChoice(gameState.currentChoices[2], 2);
                return true;
            }
            if (text.includes("option 4") || text.includes("option d") || text.includes("fourth") || text.includes("four")) {
                handleFamilyChoice(gameState.currentChoices[3], 3);
                return true;
            }

            // Check if user spoke a person name or relation directly
            for (let i = 0; i < gameState.currentChoices.length; i++) {
                const choiceStr = String(gameState.currentChoices[i]).toLowerCase();
                if (text.includes(choiceStr)) {
                    handleFamilyChoice(gameState.currentChoices[i], i);
                    return true;
                }
            }
        }

        return false;
    });
}

// Keyboard shortcuts (1-4, A-D)
window.addEventListener("keydown", (e) => {
    if (!gameState || !gameState.roundActive) return;
    const key = e.key.toUpperCase();
    if (key === "1" || key === "A") handleFamilyChoice(gameState.currentChoices[0], 0);
    else if (key === "2" || key === "B") handleFamilyChoice(gameState.currentChoices[1], 1);
    else if (key === "3" || key === "C") handleFamilyChoice(gameState.currentChoices[2], 2);
    else if (key === "4" || key === "D") handleFamilyChoice(gameState.currentChoices[3], 3);
});

// ==========================================
// FINISH & ADAPTIVE ML INTEGRATION
// ==========================================
async function finishGame() {
    const state = gameState;
    state.roundActive = false;
    const total = state.totalRounds;
    const accuracy = total > 0 ? Math.round((state.correct / total) * 100) : 100;
    const finalScore = state.correct * 25;
    const timeTaken = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));

    $("game").innerHTML = `
        <div style="background:#e8f5ed;padding:24px;border-radius:20px;color:#173b35;">
            <h2 style="font-size:26px;margin:0 0 10px;">🎉 ${Smaran.t("activityComplete") || "Activity complete!"}</h2>
            <p style="font-size:18px;margin:6px 0;">${Smaran.t("score") || "Score"}: <b>${finalScore}</b> · ${Smaran.t("accuracy") || "Accuracy"}: <b>${accuracy}%</b> · ${Smaran.t("time") || "Time"}: <b>${timeTaken}s</b></p>
            <p id="familyAdaptiveReason" style="font-size:15px;color:#126e5b;margin-top:12px;">${Smaran.t("evaluating") || "Updating your recommended comfort level..."}</p>
            <div style="display:flex;gap:12px;justify-content:center;margin-top:20px;">
                <button type="button" class="next" onclick="startGame('${state.type}')" style="margin-top:0;">${Smaran.t("playAgain") || "Play again"}</button>
                <a href="../../player/progress/index.html" class="quiet" style="display:inline-flex;align-items:center;text-decoration:none;">${Smaran.t("progress") || "View Progress"}</a>
            </div>
        </div>
    `;

    Smaran.speak(`${Smaran.t("activityComplete") || "Great job!"} Score: ${finalScore}`);

    try {
        const body = {
            user_id: Number(userId),
            game_name: "Family Memory",
            score: finalScore,
            accuracy: accuracy,
            time_taken: timeTaken,
            mistakes: state.mistakes,
            difficulty_level: state.level
        };

        await Smaran.postOrQueue("/game-sessions", "POST", body);

        const response = await fetch(`${API}/adaptive/recommend`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                ...body,
                current_level: state.level
            })
        });

        if (response.ok) {
            const data = await response.json();
            familyLevel = Number(data.recommended_level) || familyLevel;
            localStorage.setItem("family_memory_level", familyLevel);

            const reasonEl = $("familyAdaptiveReason");
            if (reasonEl) {
                reasonEl.innerText = data.reason
                    ? `🤖 ${data.reason} (${Smaran.t("nextLevel") || "Next level"}: ${familyLevel})`
                    : `🤖 ${Smaran.t("nextLevel") || "Next level"}: ${familyLevel}`;
            }
        }
    } catch (e) {
        console.error("Family save failed", e);
    }
}

loadFamily();

window.addEventListener("smaran-language", () => {
    showFamily();
});
