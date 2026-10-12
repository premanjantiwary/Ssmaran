from pathlib import Path


html = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>SMARAN Progress</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <header>
        <b>🧠 SMARAN</b>
        <button type="button" onclick="history.back()">← Back</button>
    </header>
    <main>
        <p class="tag" data-i18n="myProgress">MY PROGRESS</p>
        <h1 data-i18n="activityProgress">Your Activity Progress</h1>
        <p class="sub" data-i18n="activityAcross">Your activity across all SMARAN games.</p>
        <div class="stats">
            <div><small data-i18n="gamesPlayed">Games Played</small><b id="games">0</b></div>
            <div><small data-i18n="averageScore">Average Score</small><b id="average">0</b></div>
            <div><small data-i18n="best">Best Score</small><b id="best">0</b></div>
            <div><small data-i18n="accuracy">Accuracy</small><b id="accuracy">0%</b></div>
        </div>
        <section class="progress-dashboard" aria-labelledby="trendTitle">
            <div class="dashboard-heading">
                <div>
                    <p class="tag">ACTIVITY INSIGHTS</p>
                    <h2 id="trendTitle">Your combined progress</h2>
                    <p id="analysis" class="sub">Loading your activity trend...</p>
                </div>
                <button id="downloadProgress" class="download-progress" type="button">Download progress report</button>
            </div>
            <div class="chart-key"><span><i class="key-dot"></i> Daily accuracy</span><span>Last 14 days</span></div>
            <div id="dailyChart" class="combined-chart" role="img" aria-label="Combined daily accuracy graph"></div>
            <h3>Individual game progress</h3>
            <p class="chart-help">Each small graph shows that activity's accuracy on the days it was played.</p>
            <div id="gameChart" class="mini-game-charts" aria-live="polite"></div>
        </section>
        <section>
            <h2 data-i18n="gameHistory">Game History</h2>
            <div id="history" data-i18n="loading">Loading...</div>
        </section>
        <section>
            <h2 data-i18n="progressByActivity">Progress by activity</h2>
            <div id="breakdown" class="breakdown" data-i18n="loading">Loading...</div>
        </section>
    </main>
    <script src="../../shared.js?v=13"></script>
    <script src="app.js"></script>
</body>
</html>
"""

output_path = Path(__file__).parent / "frontend" / "player" / "progress" / "index.html"
output_path.write_text(html, encoding="utf-8")
print(f"Wrote {output_path}")
