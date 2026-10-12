const API = window.location.origin;

const message = document.getElementById("message");
const nameInput = document.getElementById("playerName");

function showMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle("error", isError);
}

function savePlayer(player) {
    localStorage.setItem("user_id", player.user_id);
    localStorage.setItem("player_name", player.name);
    if (player.language) {
        localStorage.setItem("smaran_language", player.language);
    }
    sessionStorage.setItem("smaran_recall_after_login", "true");
}

async function login() {
    const name = nameInput.value.trim();
    if (!name) {
        showMessage(Smaran.t("enterName"), true);
        nameInput.focus();
        return;
    }
    try {
        const response = await fetch(`${API}/player/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || Smaran.t("unableToStart"));
        savePlayer(data);
        window.location.href = "../games/index.html";
    } catch (error) {
        showMessage(error.message, true);
    }
}

async function continueAsGuest() {
    try {
        const response = await fetch(`${API}/guest`, { method: "POST" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || Smaran.t("unableToStart"));
        savePlayer(data);
        window.location.href = "../games/index.html";
    } catch (error) {
        showMessage(error.message, true);
    }
}

document.getElementById("loginButton").addEventListener("click", login);
document.getElementById("guestButton").addEventListener("click", continueAsGuest);
nameInput.addEventListener("keydown", event => {
    if (event.key === "Enter") login();
});
