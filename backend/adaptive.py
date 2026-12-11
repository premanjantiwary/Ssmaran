from sklearn.tree import DecisionTreeClassifier


# accuracy, mistakes, time_taken, score, current_level
X = [
    [45, 10, 180, 35, 1],
    [50, 9, 160, 40, 1],
    [55, 8, 150, 45, 1],
    [60, 7, 140, 50, 1],

    [65, 6, 130, 55, 1],
    [70, 5, 120, 60, 1],
    [75, 4, 110, 65, 2],
    [80, 3, 100, 70, 2],

    [75, 4, 110, 70, 2],
    [80, 3, 100, 75, 2],
    [85, 2, 90, 80, 2],
    [88, 2, 80, 82, 2],

    [85, 2, 90, 82, 3],
    [90, 2, 80, 88, 3],
    [92, 1, 70, 92, 3],
    [95, 1, 60, 95, 3],

    [90, 2, 90, 85, 4],
    [93, 1, 80, 90, 4],
    [95, 1, 70, 94, 4],
    [98, 0, 60, 98, 4]
]

y = [
    1, 1, 1, 1,
    2, 2, 2, 2,
    2, 2, 3, 3,
    3, 3, 3, 4,
    3, 4, 4, 4
]


model = DecisionTreeClassifier(
    max_depth=4,
    random_state=42
)

model.fit(X, y)


def recommend_difficulty(
    accuracy,
    mistakes,
    time_taken,
    score,
    current_level,
    game_name=None
):
    try:
        acc = max(0.0, min(100.0, float(accuracy)))
        mst = max(0, int(mistakes))
        tt = max(1.0, float(time_taken))
        sc = max(0.0, float(score))
        lvl = max(1, min(4, int(current_level)))
    except (ValueError, TypeError):
        return max(1, min(4, int(current_level or 1)))

    try:
        result = model.predict([[acc, mst, tt, sc, lvl]])[0]
    except Exception:
        # Heuristic fallback if model prediction encounters any issue
        if acc >= 85 and mst <= 1:
            result = lvl + 1
        elif acc < 60 or mst >= 4:
            result = lvl - 1
        else:
            result = lvl

    # Change only one level at a time (stability guardrail)
    if result > lvl + 1:
        result = lvl + 1
    if result < lvl - 1:
        result = lvl - 1

    # Keep difficulty strictly between Level 1 and 4
    return max(1, min(4, int(result)))


def get_game_parameters(game_name, level):
    lvl = max(1, min(4, int(level)))
    norm_name = str(game_name or "").lower().replace("-", " ").strip()

    if "visual" in norm_name:
        return {
            "exposure_time_ms": {1: 4500, 2: 3500, 3: 2500, 4: 2000}.get(lvl, 3500),
            "choice_count": 4,
            "rounds_count": 4,
            "items_to_remember": 1 if lvl <= 2 else 2
        }
    elif "sequence" in norm_name:
        return {
            "sequence_length": {1: 3, 2: 3, 3: 4, 4: 5}.get(lvl, 3),
            "display_speed_ms": {1: 1500, 2: 1200, 3: 1000, 4: 800}.get(lvl, 1200),
            "choice_count": 4,
            "rounds_count": 3
        }
    elif "pattern" in norm_name or "focus" in norm_name or "attention" in norm_name:
        return {
            "choice_count": 4,
            "rounds_count": 4,
            "complexity": {1: "shapes_basic", 2: "shapes_variety", 3: "patterns_medium", 4: "patterns_advanced"}.get(lvl, "shapes_basic")
        }
    elif "family" in norm_name:
        return {
            "choice_count": 4,
            "rounds_count": 4,
            "cue_detail": {1: "photo_and_hint", 2: "photo_only", 3: "relation_first", 4: "rapid_recall"}.get(lvl, "photo_and_hint")
        }
    elif "routine" in norm_name:
        return {
            "choice_count": 4,
            "rounds_count": 4,
            "step_count": {1: 3, 2: 3, 3: 4, 4: 4}.get(lvl, 3)
        }
    else:
        return {
            "choice_count": 4,
            "rounds_count": 4,
            "pace_ms": {1: 4000, 2: 3000, 3: 2500, 4: 2000}.get(lvl, 3000)
        }


def recommend_difficulty_details(
    accuracy,
    mistakes,
    time_taken,
    score,
    current_level,
    game_name=None
):
    try:
        curr = max(1, min(4, int(current_level)))
    except (ValueError, TypeError):
        curr = 1

    rec_lvl = recommend_difficulty(accuracy, mistakes, time_taken, score, curr, game_name=game_name)

    acc = float(accuracy) if accuracy is not None else 0.0

    if rec_lvl > curr:
        reason = "Great focus and steady progress! Gently advancing to a new level."
    elif rec_lvl < curr:
        reason = "Taking gentle care and time. Adjusting to a calmer, comfortable pace."
    else:
        if acc >= 80:
            reason = "Wonderful consistency! Continuing at this comfortable, enjoyable rhythm."
        else:
            reason = "Practicing smoothly. Keeping the current level for steady familiarity."

    params = get_game_parameters(game_name, rec_lvl)

    return {
        "recommended_level": rec_lvl,
        "reason": reason,
        "parameters": params
    }


def ewma_smooth_performance(history, current_accuracy, current_mistakes, current_time_taken, alpha=0.4):
    """Smooth recent game performance using Exponentially Weighted Moving Average (EWMA).

    Prevents a single off-day from abruptly changing a senior's activity level.
    """
    try:
        acc = max(0.0, min(100.0, float(current_accuracy)))
        mst = max(0, int(current_mistakes))
        tt = max(1.0, float(current_time_taken))
    except (TypeError, ValueError):
        return 75.0, 1, 60.0

    if not history:
        return acc, mst, tt

    recent = history[-5:]
    s_acc = float(recent[0].get("accuracy", acc))
    s_mst = float(recent[0].get("mistakes", mst))
    s_tt = float(recent[0].get("time_taken", tt))

    for item in recent[1:]:
        s_acc = alpha * float(item.get("accuracy", s_acc)) + (1.0 - alpha) * s_acc
        s_mst = alpha * float(item.get("mistakes", s_mst)) + (1.0 - alpha) * s_mst
        s_tt = alpha * float(item.get("time_taken", s_tt)) + (1.0 - alpha) * s_tt

    s_acc = alpha * acc + (1.0 - alpha) * s_acc
    s_mst = alpha * mst + (1.0 - alpha) * s_mst
    s_tt = alpha * tt + (1.0 - alpha) * s_tt

    return round(s_acc, 1), int(round(s_mst)), round(s_tt, 1)


def apply_comfort_bias(level, comfort_bias="balanced"):
    """Apply optional player comfort preference ('gentler', 'balanced', 'challenging') within 1..4."""
    lvl = max(1, min(4, int(level or 1)))
    bias = str(comfort_bias or "balanced").strip().lower()
    if bias == "gentler":
        return max(1, lvl - 1)
    if bias == "challenging":
        return min(4, lvl + 1)
    return lvl