const API = window.location.origin;
let family = [];
let userId = localStorage.getItem("user_id");
let gameState = null;
let familyLevel = Number(localStorage.getItem("family_memory_level")) || 1;
let familyManagementVisible = false;

const $ = id => document.getElementById(id);

const defaultNames = ["Rahul", "Priya", "Vikram", "Sunita", "Amit", "Meera", "Anil", "Kavita"];
const defaultRelations = ["Son", "Daughter", "Brother", "Sister", "Grandson", "Granddaughter", "Spouse", "Friend", "Nephew"];

function installBackButton() {
    if (document.getElementById("familyBack")) return;
    const back = document.createElement("a");
    back.id = "familyBack";
    back.className = "quiet";
    back.href = "../index.html";
    back.dataset.i18n = "back";
    back.textContent = Smaran.t("back");
    document.querySelector(".topbar").prepend(back);
}

async function setupPlayer() {
    if (userId) return userId;
    const response = await fetch(`${API}/guest`, { method: "POST" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Guest setup failed");
    userId = data.user_id;
    localStorage.setItem("user_id", userId);
    localStorage.setItem("player_name", data.name);
    return userId;
}

function photoUrl(person) {
    if (person.photo_path) return `${API}/family-photos/${encodeURIComponent(person.photo_path.split("/").pop())}`;
    return "";
}

async function loadFamily() {
    try {
        await setupPlayer();
        const response = await fetch(`${API}/users/${userId}/family-members`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load family members");
        family = data;
        showFamily();
    } catch (error) {
        $("family").textContent = error.message;
    }
}

function openForm() { $("form").classList.remove("hidden"); }
function closeForm() { $("form").classList.add("hidden"); }

async function addPerson() {
    const name = $("name").value.trim();
    const relationship = $("relation").value;
    const photo = $("photo").files[0];
    if (!name || !relationship || !photo) return alert("Please enter a name, relationship, and photo.");

    try {
        await setupPlayer();
        const form = new FormData();
        form.append("user_id", userId);
        form.append("name", name);
        form.append("relationship", relationship);
        form.append("photo", photo);
        const response = await fetch(`${API}/family-members/upload`, { method: "POST", body: form });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not save family member");
        $("name").value = "";
        $("relation").value = "";
        $("photo").value = "";
        closeForm();
        familyManagementVisible = false;
        await loadFamily();
    } catch (error) { alert(error.message); }
}

function showFamily() {
    const box = $("family");
    box.replaceChildren();
    family.forEach(person => {
        const card = document.createElement("article");
        card.className = "person";
        const image = document.createElement("img");
        image.src = photoUrl(person);
        image.className = "family-photo";
        image.alt = person.name;
        const name = document.createElement("h3"); name.textContent = person.name;
        const relation = document.createElement("small"); relation.textContent = person.relationship;
        const remove = document.createElement("button");
        remove.className = "remove"; remove.textContent = Smaran.t("remove");
        remove.onclick = () => removePerson(person.family_id, person.name);
        card.append(image, name, relation, remove);
        box.append(card);
    });
    $("count").textContent = `${family.length} ${Smaran.t("members")}`;
    $("family").classList.toggle("hidden", family.length > 0 && !familyManagementVisible);
    $("manageFamily").textContent = familyManagementVisible ? Smaran.t("hidePhotos") : Smaran.t("managePhotos");
    $("games").classList.toggle("hidden", family.length < 1);
    if (window.Smaran) Smaran.applyLanguage();
}

function setupFamilyManagement() {
    const heading = document.querySelector(".family-section .section-heading");
    const count = $("count");
    const actions = document.createElement("div");
    actions.className = "family-actions";
    const manage = document.createElement("button");
    manage.id = "manageFamily";
    manage.className = "manage-family";
    manage.textContent = Smaran.t("managePhotos");
    manage.onclick = toggleFamilyManagement;
    const note = document.createElement("p");
    note.className = "family-note";
    note.textContent = Smaran.t("photoPrivacy");
    heading.querySelector("div").append(note);
    heading.replaceChild(actions, count);
    actions.append(count, manage);
    const style = document.createElement("style");
    style.textContent = ".family-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end}.family-note{margin-top:7px;color:#647a72;font-size:15px;line-height:1.4}.manage-family{min-height:42px;padding:9px 13px;border:1px solid #d5e4db;border-radius:10px;background:#fff;color:#084a3c;font:inherit;font-size:15px;font-weight:750;cursor:pointer}.person .family-photo,.game .game-photo{display:block;width:100%;height:auto;max-height:min(48vw,330px);object-fit:contain;border:1px solid #e5f1eb;border-radius:12px;background:#f8fbf8}.person .family-photo{aspect-ratio:4/3;margin:0 auto}.game .game-photo{max-width:min(100%,460px);margin:20px auto}";
    document.head.append(style);
}

function toggleFamilyManagement() {
    familyManagementVisible = !familyManagementVisible;
    $("family").classList.toggle("hidden", !familyManagementVisible);
    $("manageFamily").textContent = familyManagementVisible ? Smaran.t("hidePhotos") : Smaran.t("managePhotos");
    if (window.Smaran) Smaran.applyLanguage();
}

async function removePerson(id, name) {
    if (!confirm(`Remove ${name}?`)) return;
    try {
        const response = await fetch(`${API}/family-members/${id}?user_id=${encodeURIComponent(userId)}`, { method: "DELETE" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not remove family member");
        await loadFamily();
    } catch (error) { alert(error.message); }
}

function startGame(type) {
    if (family.length < 1) {
        return alert("Please add at least 1 family photo first.");
    }
    gameState = { type, level: familyLevel, round: 0, correct: 0, mistakes: 0, startedAt: Date.now() };
    $("score").textContent = `${Smaran.t("score")}: 0`;
    nextQuestion();
}

function nextQuestion() {
    const state = gameState;
    const rounds = state.level + 2;
    if (state.round >= rounds) return finishGame();
    state.person = family[Math.floor(Math.random() * family.length)];
    state.round++;

    const isRelation = state.type === "relation" || state.type === "find";
    const answer = isRelation ? state.person.relationship : state.person.name;
    const pool = isRelation 
        ? [...new Set([...family.map(p => p.relationship), ...defaultRelations])]
        : [...new Set([...family.map(p => p.name), ...defaultNames])];

    const choices = pool.filter(v => v !== answer).sort(() => Math.random() - 0.5).slice(0, Math.min(3, state.level + 1));
    choices.push(answer);
    choices.sort(() => Math.random() - 0.5);

    let titleText = "";
    let voicePrompt = "";

    if (state.type === "relation") {
        titleText = `${state.person.name} is your...?`;
        voicePrompt = `Who is ${state.person.name} to you? What is their relationship?`;
    } else if (state.type === "find") {
        titleText = `${Smaran.t("find")} ${state.person.name} (${state.person.relationship})`;
        voicePrompt = `Find ${state.person.name}, who is your ${state.person.relationship}.`;
    } else {
        titleText = Smaran.t("whoIsThis");
        voicePrompt = `Who is this family member in the photo?`;
    }

    const game = $("game"); 
    game.replaceChildren();

    const heading = document.createElement("h2"); 
    heading.textContent = `${titleText} (${state.round}/${rounds})`;

    const image = document.createElement("img"); 
    image.className = "game-photo"; 
    image.src = photoUrl(state.person); 
    image.alt = Smaran.t("familyMember");

    const options = document.createElement("div"); 
    options.className = "options";

    choices.forEach(choice => { 
        const button = document.createElement("button"); 
        button.className = "option"; 
        button.textContent = choice; 
        button.onclick = () => checkAnswer(choice, answer, button); 
        options.append(button); 
    });

    const result = document.createElement("p"); 
    result.id = "result"; 
    result.className = "result";

    game.append(heading, image, options, result);

    if (window.Smaran && Smaran.speak) {
        Smaran.speak(voicePrompt);
    }
}

function checkAnswer(value, answer, button) {
    const spokenAnswer = button.dataset.smaranVoiceInput === "true";
    delete button.dataset.smaranVoiceInput;
    document.querySelectorAll(".option").forEach(item => item.disabled = true);
    const correct = value === answer;
    if (correct) { 
        gameState.correct++; 
        button.classList.add("correct"); 
    } else { 
        gameState.mistakes++; 
        button.classList.add("wrong"); 
    }
    $("score").textContent = `${Smaran.t("score")}: ${gameState.correct}`;
    $("result").textContent = correct ? Smaran.t("correct") : `${Smaran.t("answerIs")} ${answer}.`;
    const next = document.createElement("button"); 
    next.className = "next"; 
    next.textContent = Smaran.t("next"); 
    next.onclick = nextQuestion;
    $("game").append(next);

    if (spokenAnswer && correct) setTimeout(nextQuestion, 1000);
}

async function finishGame() {
    const state = gameState;
    const total = state.correct + state.mistakes;
    const accuracy = total ? Math.round(state.correct / total * 100) : 0;
    const timeTaken = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
    try {
        const save = await fetch(`${API}/game-sessions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user_id: Number(userId), game_name: "Family Memory", score: state.correct * 10, accuracy, time_taken: timeTaken, mistakes: state.mistakes, difficulty_level: state.level }) });
        if (!save.ok) throw new Error("Could not save the game result");
        const adaptive = await fetch(`${API}/adaptive/recommend`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accuracy, mistakes: state.mistakes, time_taken: timeTaken, score: state.correct * 10, current_level: state.level }) });
        const recommendation = adaptive.ok ? await adaptive.json() : { recommended_level: state.level };
        familyLevel = Number(recommendation.recommended_level) || state.level;
        localStorage.setItem("family_memory_level", familyLevel);
        $("game").innerHTML = `<h2>Activity complete</h2><p class="result">Score: ${state.correct * 10} · Accuracy: ${accuracy}%<br>Next level: ${recommendation.recommended_level}</p><button class="next" onclick="startGame('${state.type}')">Play again</button>`;
    } catch (error) { $("game").textContent = `${error.message}. Your activity is complete.`; }
}

setupFamilyManagement();
installBackButton();
loadFamily();
window.addEventListener("smaran-language", () => { showFamily(); if (gameState) nextQuestion(); });
