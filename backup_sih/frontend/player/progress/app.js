const API = window.location.origin;
let latestAnalytics = null;
let latestStats = null;

function escapeHtml(value){
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

async function setupPlayer(){
    let id = localStorage.getItem("user_id");

    if(id) return id;

    const r = await fetch(`${API}/guest`, {method:"POST"});
    const data = await r.json();

    if(!r.ok) throw new Error(data.error || "Guest setup failed");

    localStorage.setItem("user_id", data.user_id);
    localStorage.setItem("player_name", data.name);

    return data.user_id;
}

async function loadProgress(){

    try{
        const userId = await setupPlayer();

        const [statsRes,gamesRes,analyticsRes] = await Promise.all([
            fetch(`${API}/users/${userId}/stats`),
            fetch(`${API}/users/${userId}/game-sessions`),
            fetch(`${API}/users/${userId}/progress-analytics`)
        ]);

        const [stats, games, analytics] = await Promise.all([
            statsRes.json(), gamesRes.json(), analyticsRes.json()
        ]);

        if(!statsRes.ok || !gamesRes.ok || !analyticsRes.ok)
            throw new Error("Could not load progress");

        document.getElementById("games").innerText =
            stats.total_games;

        document.getElementById("average").innerText =
            stats.average_score;

        document.getElementById("best").innerText =
            stats.best_score;

        document.getElementById("accuracy").innerText =
            stats.average_accuracy + "%";
        latestAnalytics = analytics;
        latestStats = stats;
        renderAnalytics(analytics);

        const box = document.getElementById("history");

        if(!games.length){
            box.innerHTML = `<p>${Smaran.t("noGames")}</p>`;
            document.getElementById("breakdown").innerHTML = `<p>${Smaran.t("completeActivityProgress")}</p>`;
            return;
        }

        box.innerHTML = games.slice(0,20).map(g => `
            <div class="activity">
                <div>
                    <b>${escapeHtml(g.game_name || "Cognitive Activity")}</b><br>
                    <small>${new Date(g.created_at).toLocaleString()}</small>
                </div>

                <div>
                    ${g.score} pts · ${g.accuracy}%
                </div>
            </div>
        `).join("");

        const byGame = games.reduce((all, game) => {
            const name = game.game_name || "Cognitive Activity";
            (all[name] ||= []).push(game);
            return all;
        }, {});
        document.getElementById("breakdown").innerHTML = Object.entries(byGame).map(([name, sessions]) => {
            const scores = sessions.map(s => Number(s.score) || 0);
            const accuracy = sessions.map(s => Number(s.accuracy) || 0);
            return `<div class="activity"><div><b>${escapeHtml(name)}</b><br><small>${sessions.length} completed session${sessions.length === 1 ? "" : "s"}</small></div><div>${(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)} avg pts<br><small>${Math.round(accuracy.reduce((a, b) => a + b, 0) / accuracy.length)}% accuracy</small></div></div>`;
        }).join("");

    }catch(e){

        console.error(e);

        document.getElementById("history").innerText =
            Smaran.t("unableProgress");
    }
}

function renderAnalytics(data) {
    const daily = document.getElementById("dailyChart"), games = document.getElementById("gameChart");
    document.getElementById("analysis").textContent = data.summary.message;
    daily.innerHTML = data.daily.map(point => `<div class="chart-bar" style="height:${Math.max(4, point.accuracy)}%" title="${point.date}: ${point.accuracy}%"><b>${point.sessions ? Math.round(point.accuracy) + "%" : ""}</b><span>${point.date.slice(5)}</span></div>`).join("");
    games.innerHTML = data.by_game.length ? data.by_game.map(game => `<div class="game-row"><b>${escapeHtml(game.game)}</b><div class="game-meter"><i style="width:${Math.min(100, game.accuracy)}%"></i></div><span>${Math.round(game.accuracy)}% · ${game.sessions}</span></div>`).join("") : '<p class="game-empty">Complete an activity to see your game-by-game analysis.</p>';
}

function graphBars(points) {
    return points.map(point => `<i class="mini-bar" style="height:${Math.max(4, Math.min(100, point.accuracy || 0))}%" title="${point.date}: ${point.sessions ? Math.round(point.accuracy) + "%" : "No activity"}"></i>`).join("");
}

function renderAnalytics(data) {
    document.getElementById("analysis").textContent = data.summary.message;
    document.getElementById("dailyChart").innerHTML = data.daily.map(point => `<div class="combined-day"><i style="height:${Math.max(4, Math.min(100, point.accuracy || 0))}%" title="${point.date}: ${point.sessions ? Math.round(point.accuracy) + "%" : "No activity"}"></i><span>${point.date.slice(5)}</span></div>`).join("");
    document.getElementById("gameChart").innerHTML = data.by_game.length ? data.by_game.map(game => `<article class="mini-game-card"><div class="mini-game-title"><b>${escapeHtml(game.game)}</b><span>${Math.round(game.accuracy)}% accuracy · ${game.sessions} session${game.sessions === 1 ? "" : "s"}</span></div><div class="mini-chart" role="img" aria-label="${escapeHtml(game.game)} accuracy trend">${graphBars(game.daily || [])}</div></article>`).join("") : '<p class="game-empty">Complete an activity to see individual game graphs.</p>';
}

function downloadProgress() {
    if (!latestAnalytics || !latestStats) return;
    const name = localStorage.getItem("player_name") || "SMARAN player";
    const lines = ["SMARAN Progress Report", `Player: ${name}`, `Generated: ${new Date().toLocaleString()}`, "", "Combined progress (last 14 days)", "Date, Sessions, Score, Accuracy", ...latestAnalytics.daily.map(day => `${day.date}, ${day.sessions}, ${day.score}, ${day.accuracy}%`), "", "Progress by activity", "Activity, Sessions, Average score, Best score, Accuracy", ...latestAnalytics.by_game.map(game => `${game.game}, ${game.sessions}, ${game.average_score}, ${game.best_score}, ${game.accuracy}%`), "", `Total sessions: ${latestStats.total_games}`, `Overall average accuracy: ${latestStats.average_accuracy}%`, "This report records SMARAN activity only. It is not a medical diagnosis."];
    const file = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = `smaran-progress-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
}

window.addEventListener("smaran-language", loadProgress);
document.getElementById("downloadProgress").addEventListener("click", downloadProgress);
loadProgress();
