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
            const sessCountLabel = sessions.length === 1 ? (Smaran.t("completedSessionSingle") || "completed session") : (Smaran.t("completedSessionsPlural") || "completed sessions");
            const avgPtsLabel = Smaran.t("avgPts") || "avg pts";
            const accuracyLabel = Smaran.t("accuracy") || "accuracy";
            return `<div class="activity"><div><b>${escapeHtml(name)}</b><br><small>${sessions.length} ${sessCountLabel}</small></div><div>${(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)} ${avgPtsLabel}<br><small>${Math.round(accuracy.reduce((a, b) => a + b, 0) / accuracy.length)}% ${accuracyLabel}</small></div></div>`;
        }).join("");

    }catch(e){

        console.error(e);

        document.getElementById("history").innerText =
            Smaran.t("unableProgress");
    }
}

function graphBars(points) {
    return points.map(point => `<i class="mini-bar" style="height:${Math.max(4, Math.min(100, point.accuracy || 0))}%" title="${point.date}: ${point.sessions ? Math.round(point.accuracy) + "%" : "No activity"}"></i>`).join("");
}

function renderAnalytics(data) {
    document.getElementById("analysis").textContent = data.summary.message;
    const dailySeries = (data.daily || []).map(point => ({
        label: point.date.slice(5),
        value: point.sessions > 0 ? Math.round(point.accuracy) : null
    }));
    if (window.SmaranCharts) {
        SmaranCharts.renderLineChart("dailyChart", {
            title: Smaran.t("combinedProgress14Days") || "Daily accuracy (last 14 days)",
            data: dailySeries,
            minPoints: 1,
            emptyMessage: Smaran.t("noActivities") || "No activity recorded in this period yet."
        });
    } else {
        document.getElementById("dailyChart").innerHTML = data.daily.map(point => `<div class="combined-day"><i style="height:${point.sessions ? Math.max(4, Math.min(100, point.accuracy || 0)) : 2}%" title="${point.date}: ${point.sessions ? Math.round(point.accuracy) + "%" : "No activity"}"></i><span>${point.date.slice(5)}</span></div>`).join("");
    }
    const emptyMsg = Smaran.t("gameGraphsEmpty") || "Complete an activity to see individual game graphs.";
    document.getElementById("gameChart").innerHTML = data.by_game.length ? data.by_game.map(game => {
        const sessWord = game.sessions === 1 ? (Smaran.t("completedSessionSingle") || "session") : (Smaran.t("completedSessionsPlural") || "sessions");
        const accWord = Smaran.t("accuracy") || "accuracy";
        return `<article class="mini-game-card"><div class="mini-game-title"><b>${escapeHtml(game.game)}</b><span>${Math.round(game.accuracy)}% ${accWord} · ${game.sessions} ${sessWord}</span></div><div class="mini-chart" role="img" aria-label="${escapeHtml(game.game)} accuracy trend">${graphBars(game.daily || [])}</div></article>`;
    }).join("") : `<p class="game-empty">${escapeHtml(emptyMsg)}</p>`;
}

function downloadProgress() {
    if (!latestAnalytics || !latestStats) return;
    const name = localStorage.getItem("player_name") || "SMARAN player";
    const gt = k => Smaran.t(k);
    const lines = [
        gt("progressReportTitle") || "SMARAN Progress Report",
        `${gt("playerLabel") || "Player"}: ${name}`,
        `${gt("generatedLabel") || "Generated"}: ${new Date().toLocaleString()}`,
        "",
        gt("combinedProgress14Days") || "Combined progress (last 14 days)",
        gt("dateSessionsScoreAccuracyHeader") || "Date, Sessions, Score, Accuracy",
        ...latestAnalytics.daily.map(day => `${day.date}, ${day.sessions}, ${day.score}, ${day.accuracy}%`),
        "",
        gt("progressByActivity") || "Progress by activity",
        gt("activitySessionsAvgBestAccuracyHeader") || "Activity, Sessions, Average score, Best score, Accuracy",
        ...latestAnalytics.by_game.map(game => `${game.game}, ${game.sessions}, ${game.average_score}, ${game.best_score}, ${game.accuracy}%`),
        "",
        `${gt("totalSessionsLabel") || "Total sessions"}: ${latestStats.total_games}`,
        `${gt("overallAvgAccuracyLabel") || "Overall average accuracy"}: ${latestStats.average_accuracy}%`,
        gt("medicalDisclaimer") || "This report records SMARAN activity only. It is not a medical diagnosis."
    ];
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
