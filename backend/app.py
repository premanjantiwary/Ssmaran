from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
from adaptive import (
    recommend_difficulty,
    recommend_difficulty_details,
    ewma_smooth_performance,
    apply_comfort_bias
)
from storage import load_collection, save_collection
from datetime import datetime, timedelta
import os
import json
import re
import secrets
import smtplib
import ssl
import certifi
import socket
import math
from functools import wraps
from dotenv import load_dotenv
from email.message import EmailMessage

load_dotenv(os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env"))


# =========================
# SETUP
# =========================

BASE = os.path.dirname(os.path.dirname(__file__))
FRONTEND = os.path.join(BASE, "frontend")
DATA = os.path.join(BASE, "data")
UPLOADS = os.path.join(BASE, "uploads", "family")
AUDIO_UPLOADS = os.path.join(BASE, "uploads", "audio")

os.makedirs(DATA, exist_ok=True)
os.makedirs(UPLOADS, exist_ok=True)
os.makedirs(AUDIO_UPLOADS, exist_ok=True)

FILES = {
    "users": os.path.join(DATA, "users.json"),
    "games": os.path.join(DATA, "games.json"),
    "family": os.path.join(DATA, "family.json"),
    "guardians": os.path.join(DATA, "guardians.json"),
    "reminders": os.path.join(DATA, "reminders.json"),
    "observations": os.path.join(DATA, "observations.json"),
    "recall_checkins": os.path.join(DATA, "recall_checkins.json"),
    "custom_routines": os.path.join(DATA, "custom_routines.json"),
    "geofence": os.path.join(DATA, "geofence.json"),
    "safe_places": os.path.join(DATA, "safe_places.json"),
    "guardian_sessions": os.path.join(DATA, "guardian_sessions.json")
}

app = Flask(__name__, static_folder=FRONTEND)
_allowed_origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]
CORS(app, origins=_allowed_origins or "*")

# OTPs are short-lived and deliberately not stored in persistent records.
OTP_CODES = {}
OTP_LAST_SENT = {}
# Cache of active guardian sessions; persisted to SQLite via guardian_sessions collection.
GUARDIAN_SESSIONS = {}


# =========================
# SQLITE-BACKED STORAGE
# =========================

def _db_path():
    return os.path.join(os.path.dirname(FILES["users"]), "smaran.db")


def load(name):
    return load_collection(_db_path(), name, FILES.get(name))


def save(name, data):
    save_collection(_db_path(), name, data)


def next_id(data, key):
    values = []

    for item in data:
        try:
            values.append(int(item.get(key, 0)))
        except:
            pass

    return max(values, default=0) + 1


def get_user(user_id):
    try:
        user_id = int(user_id)
    except:
        return None

    return next(
        (u for u in load("users")
         if int(u.get("user_id", 0)) == user_id),
        None
    )


def user_exists(user_id):
    return get_user(user_id) is not None


def haversine_distance(lat1, lon1, lat2, lon2):
    """Compute exact surface distance in meters between two lat/lng coordinates."""
    R = 6371000.0  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda / 2.0) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    return R * c


def touch_user_activity(user_id):
    """Update last_activity_at timestamp whenever player logs in, starts, or completes an activity."""
    try:
        user_id = int(user_id)
    except (TypeError, ValueError):
        return
    users = load("users")
    for u in users:
        if int(u.get("user_id", 0)) == user_id:
            u["last_activity_at"] = datetime.now().isoformat()
            break
    save("users", users)


def get_guardian(guardian_id):
    try:
        guardian_id = int(guardian_id)
    except:
        return None

    return next(
        (g for g in load("guardians")
         if int(g.get("guardian_id", 0)) == guardian_id),
        None
    )


def normalize_email(email):
    email = str(email).strip().lower()
    return email if re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email) else ""


def cognitive_insight(sessions):
    """Return an explainable, non-diagnostic AI-assisted activity insight."""
    if not sessions:
        return {
            "level": "getting_started",
            "message": "No activity data yet. Start with a short Level 1 activity.",
            "recommended_level": 1
        }

    newest_first = sorted(sessions, key=lambda item: item.get("created_at", ""), reverse=True)
    recent = newest_first[:3]
    recent_accuracy = sum(float(item.get("accuracy", 0)) for item in recent) / len(recent)
    recent_mistakes = sum(int(item.get("mistakes", 0)) for item in recent) / len(recent)
    recent_time = sum(float(item.get("time_taken", 0)) for item in recent) / len(recent)
    recent_score = sum(float(item.get("score", 0)) for item in recent) / len(recent)
    current_level = int(recent[0].get("difficulty_level", 1))
    recommended_level = recommend_difficulty(recent_accuracy, round(recent_mistakes), recent_time, recent_score, current_level)

    if len(newest_first) < 3:
        message = "Keep playing short activities. The system will personalise the next level after more sessions."
        level = "learning"
    else:
        previous = newest_first[3:6]
        previous_accuracy = sum(float(item.get("accuracy", 0)) for item in previous) / len(previous) if previous else recent_accuracy
        change = recent_accuracy - previous_accuracy
        if change <= -15:
            message = "Recent accuracy is lower than earlier sessions. Offer a calm Level 1 activity and a short break."
            level = "support"
            recommended_level = min(recommended_level, current_level)
        elif change >= 10:
            message = "Recent accuracy is improving. The next activity can gently increase in difficulty."
            level = "improving"
        else:
            message = "Performance is steady. Continue with familiar activities at a comfortable pace."
            level = "steady"
    return {"level": level, "message": message, "recommended_level": recommended_level, "recent_accuracy": round(recent_accuracy, 1)}



def calculate_mmse_moca_index(user_id):
    """Estimate a 30-point MMSE/MoCA standardized clinical cognitive index based on multi-domain game performance."""
    try:
        user_id = int(user_id)
    except (TypeError, ValueError):
        return {
            "estimated_score": None,
            "max_score": 30,
            "stage": "Invalid User ID",
            "clinical_classification": "Invalid user identifier provided.",
            "domains": {}
        }

    sessions = [item for item in load("games") if int(item.get("user_id", 0)) == user_id]
    if not sessions:
        return {
            "estimated_score": None,
            "max_score": 30,
            "stage": "No Data",
            "clinical_classification": "Insufficient activity records to estimate clinical index.",
            "domains": {}
        }

    domain_scores = {
        "orientation_routine": [],
        "working_memory": [],
        "visual_attention": [],
        "personal_reminiscence": []
    }

    for s in sessions:
        name = str(s.get("game_name", "")).lower()
        lvl = max(1, min(4, int(s.get("difficulty_level") or 1)))
        acc = min(100.0, float(s.get("accuracy", 0)) * (0.9 + (lvl - 1) * 0.05))
        if "routine" in name:
            domain_scores["orientation_routine"].append(acc)
        elif "sequence" in name:
            domain_scores["working_memory"].append(acc)
        elif "family" in name or "sur" in name or "festival" in name:
            domain_scores["personal_reminiscence"].append(acc)
        else:
            domain_scores["visual_attention"].append(acc)

    def _dom_pts(values, max_pts):
        if not values:
            return None
        return round((sum(values) / len(values) / 100.0) * max_pts, 1)

    pts_routine = _dom_pts(domain_scores["orientation_routine"], 6)
    pts_seq = _dom_pts(domain_scores["working_memory"], 6)
    pts_visual = _dom_pts(domain_scores["visual_attention"], 10)
    pts_fam = _dom_pts(domain_scores["personal_reminiscence"], 8)

    scored_domains = [
        (pts, mx) for pts, mx in [
            (pts_routine, 6), (pts_seq, 6), (pts_visual, 10), (pts_fam, 8)
        ] if pts is not None
    ]
    if scored_domains:
        earned = sum(p for p, _ in scored_domains)
        possible = sum(m for _, m in scored_domains)
        total_pts = round((earned / possible) * 30.0, 1)
    else:
        total_pts = None

    if total_pts is None:
        stage = "No Activity Yet"
        classification = "Complete a few activities to build a personal activity baseline."
    elif total_pts >= 24:
        stage = "Steady & Engaged"
        classification = "Activity aligns comfortably with personal baseline (24-30 / 30). Non-diagnostic summary."
    elif total_pts >= 16:
        stage = "Gentle Support Helpful"
        classification = "Moderate variation in recall or pacing (16-23.9 / 30). Familiar routines and calm practice help."
    else:
        stage = "Extra Care Recommended"
        classification = "Noticeable difficulty across recent activities (<16 / 30). Consider comforting, familiar sessions."

    return {
        "estimated_score": total_pts,
        "max_score": 30,
        "stage": stage,
        "clinical_classification": classification,
        "disclaimer": "SMARAN Activity Index reflects game practice only and is not a medical diagnosis.",
        "domains": {
            "orientation_and_routine": {"score": pts_routine, "max": 6},
            "working_memory_and_sequence": {"score": pts_seq, "max": 6},
            "visual_spatial_and_attention": {"score": pts_visual, "max": 10},
            "reminiscence_and_language": {"score": pts_fam, "max": 8}
        }
    }


def build_care_summary(player, start_date=None, end_date=None):
    """Create a non-diagnostic activity snapshot for a guardian-selected date range."""
    now = datetime.now()
    if start_date is None:
        start_date = (now - timedelta(days=6)).date()
    if end_date is None:
        end_date = now.date()
    current_start = datetime.combine(start_date, datetime.min.time())
    current_end = min(datetime.combine(end_date + timedelta(days=1), datetime.min.time()), now + timedelta(microseconds=1))
    previous_start = current_start - (current_end - current_start)
    sessions = [item for item in load("games") if int(item.get("user_id", 0)) == player["user_id"]]

    def session_time(item):
        try:
            return datetime.fromisoformat(item.get("created_at", ""))
        except (TypeError, ValueError):
            return None

    current_sessions = [item for item in sessions if (time := session_time(item)) and current_start <= time < current_end]
    previous_sessions = [item for item in sessions if (time := session_time(item)) and previous_start <= time < current_start]
    activity_names = {}
    for item in current_sessions:
        name = str(item.get("game_name") or "Activity")
        activity_names[name] = activity_names.get(name, 0) + 1
    current_accuracy = [float(item.get("accuracy", 0)) for item in current_sessions]
    previous_accuracy = [float(item.get("accuracy", 0)) for item in previous_sessions]
    if len(current_accuracy) >= 2 and len(previous_accuracy) >= 2:
        difference = (sum(current_accuracy) / len(current_accuracy)) - (sum(previous_accuracy) / len(previous_accuracy))
        accuracy_trend = "higher than the preceding period" if difference >= 10 else "lower than the preceding period" if difference <= -10 else "similar to the preceding period"
    else:
        accuracy_trend = "not enough activity yet to compare periods"
    def reminder_time(item):
        try:
            return datetime.fromisoformat(str(item.get("reminder_time", "")).replace(" ", "T"))
        except (TypeError, ValueError):
            return None

    reminders = [
        item for item in load("reminders")
        if int(item.get("user_id", 0)) == player["user_id"]
        and (time := reminder_time(item)) and current_start <= time < current_end
    ]
    completed_reminders = sum(1 for item in reminders if int(item.get("completed", 0)) == 1)
    observations = [
        item for item in load("observations")
        if int(item.get("user_id", 0)) == player["user_id"]
        and (time := session_time(item)) and current_start <= time < current_end
    ]
    dated_sessions = [(session_time(item), item) for item in sessions if session_time(item)]
    latest_session = max(dated_sessions, default=(None, None), key=lambda pair: pair[0])[0]
    return {
        "player": {"user_id": player["user_id"], "name": player["name"], "age": player.get("age")},
        "period": {"start": start_date.isoformat(), "end": end_date.isoformat()},
        "activities_completed": len(current_sessions), "activities": activity_names,
        "most_played_activity": max(activity_names, key=activity_names.get) if activity_names else None,
        "average_accuracy": round(sum(current_accuracy) / len(current_accuracy), 1) if current_accuracy else None,
        "accuracy_trend": accuracy_trend, "reminders_completed": completed_reminders,
        "reminders_total": len(reminders), "last_activity_at": latest_session.isoformat() if latest_session else None,
        "observations": sorted(observations, key=lambda item: item.get("created_at", ""), reverse=True),
        "progress_analytics": progress_analytics(player["user_id"]),
        "mmse_moca_index": calculate_mmse_moca_index(player["user_id"]),
        "disclaimer": "This summary shows SMARAN activity and reminder records only. It is not a medical diagnosis."
    }


def progress_analytics(user_id, days=14):
    """Return chart-ready daily and activity data without medical conclusions."""
    today, start = datetime.now().date(), datetime.now().date() - timedelta(days=days - 1)
    daily = {str(start + timedelta(days=i)): {"date": str(start + timedelta(days=i)), "sessions": 0, "score": 0, "accuracy_total": 0} for i in range(days)}
    games = {}
    user_sessions = []
    for item in load("games"):
        if int(item.get("user_id", 0)) != int(user_id): continue
        user_sessions.append(item)
        try: played = datetime.fromisoformat(item.get("created_at", ""))
        except (TypeError, ValueError): continue
        if played.date() < start or played.date() > today: continue
        score, accuracy, name = float(item.get("score", 0)), float(item.get("accuracy", 0)), str(item.get("game_name") or "Activity")
        point = daily[played.date().isoformat()]; point["sessions"] += 1; point["score"] += score; point["accuracy_total"] += accuracy
        bucket = games.setdefault(name, {"game": name, "sessions": 0, "score_total": 0, "accuracy_total": 0, "best_score": 0, "daily": {key: {"sessions": 0, "accuracy_total": 0} for key in daily}})
        bucket["sessions"] += 1; bucket["score_total"] += score; bucket["accuracy_total"] += accuracy; bucket["best_score"] = max(bucket["best_score"], score)
        game_day = bucket["daily"][played.date().isoformat()]
        game_day["sessions"] += 1; game_day["accuracy_total"] += accuracy
    daily_points = [{"date": p["date"], "sessions": p["sessions"], "score": round(p["score"], 1), "accuracy": round(p["accuracy_total"] / p["sessions"], 1) if p["sessions"] else 0} for p in daily.values()]
    game_points = [{"game": p["game"], "sessions": p["sessions"], "average_score": round(p["score_total"] / p["sessions"], 1), "accuracy": round(p["accuracy_total"] / p["sessions"], 1), "best_score": p["best_score"], "daily": [{"date": day, "sessions": values["sessions"], "accuracy": round(values["accuracy_total"] / values["sessions"], 1) if values["sessions"] else 0} for day, values in p["daily"].items()]} for p in games.values()]
    total = sum(p["sessions"] for p in daily_points)
    return {"period_days": days, "daily": daily_points, "by_game": game_points, "summary": {"sessions": total, "average_accuracy": round(sum(p["accuracy"] * p["sessions"] for p in daily_points) / total, 1) if total else 0, "active_days": sum(1 for p in daily_points if p["sessions"]), "message": "No activity recorded in this period yet." if not total else f"{total} activities across {sum(1 for p in daily_points if p['sessions'])} active days.", "mmse_moca_index": calculate_mmse_moca_index(user_id)}}


def build_care_alert(player, sessions):
    """Return a gentle activity-pattern prompt, never a clinical conclusion."""
    now = datetime.now()
    current_start = now - timedelta(days=7)
    previous_start = now - timedelta(days=14)

    def session_time(item):
        try:
            return datetime.fromisoformat(item.get("created_at", ""))
        except (TypeError, ValueError):
            return None

    current = [item for item in sessions if (time := session_time(item)) and time >= current_start]
    previous = [item for item in sessions if (time := session_time(item)) and previous_start <= time < current_start]
    if len(previous) >= 4 and len(current) <= len(previous) / 2:
        return {"level": "check_in", "message": f"{player['name']} has completed fewer activities than their usual recent pattern. Consider checking in."}
    current_accuracy = [float(item.get("accuracy", 0)) for item in current]
    previous_accuracy = [float(item.get("accuracy", 0)) for item in previous]
    if len(current_accuracy) >= 3 and len(previous_accuracy) >= 3 and (sum(current_accuracy) / len(current_accuracy)) <= (sum(previous_accuracy) / len(previous_accuracy)) - 15:
        return {"level": "check_in", "message": f"{player['name']}'s recent activity results are lower than their earlier pattern. Consider offering a familiar activity or a short break."}
    return None


def send_email_otp(email, code):
    sender = os.getenv("GMAIL_ADDRESS", "").strip()
    app_password = os.getenv("GMAIL_APP_PASSWORD", "").replace(" ", "")
    if not sender or not app_password or sender.startswith("your_"):
        raise ValueError("Email is not configured. Add GMAIL_ADDRESS and GMAIL_APP_PASSWORD to .env.")

    message = EmailMessage()
    message["Subject"] = "Your SMARAN verification code"
    message["From"] = f"SMARAN <{sender}>"
    message["To"] = email
    message.set_content(f"Your SMARAN verification code is: {code}\n\nIt expires in 10 minutes. Do not share this code with anyone.")
    # Windows Python installations sometimes have no usable system CA bundle.
    # certifi provides a current trusted bundle for Gmail's TLS certificate.
    # A managed network may intercept TLS with a private certificate. For a
    # local-only demo, GMAIL_TLS_VERIFY=false is an explicit opt-in fallback.
    verify_tls = os.getenv("GMAIL_TLS_VERIFY", "true").strip().lower() not in {"0", "false", "no"}
    tls_context = (
        ssl.create_default_context(cafile=certifi.where())
        if verify_tls else ssl._create_unverified_context()
    )
    # Do not leave the guardian screen waiting indefinitely when a network or
    # firewall blocks SMTP. This can be overridden for unusually slow networks.
    timeout = max(5, min(int(os.getenv("GMAIL_TIMEOUT_SECONDS", "12")), 30))
    with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=tls_context, timeout=timeout) as smtp:
        smtp.login(sender, app_password)
        smtp.send_message(message)


def otp_delivery_error_message(error):
    """Return a safe, actionable error without exposing email credentials."""
    if isinstance(error, ValueError):
        return str(error)
    if isinstance(error, smtplib.SMTPAuthenticationError):
        return "Gmail rejected the email login. Check the Gmail address and 16-character App Password in .env."
    if isinstance(error, (TimeoutError, socket.timeout, OSError)):
        return "Could not reach Gmail. Check your internet connection and try again."
    return "Gmail could not send the verification code. Please try again in a minute."


def issue_otp(email, purpose, payload=None):
    last_sent = OTP_LAST_SENT.get((email, purpose))
    if last_sent and datetime.now() - last_sent < timedelta(seconds=60):
        raise ValueError("Please wait one minute before requesting another code.")
    code = f"{secrets.randbelow(1000000):06d}"
    send_email_otp(email, code)
    OTP_CODES[(email, purpose)] = {
        "code": code,
        "expires": datetime.now() + timedelta(minutes=10),
        "payload": payload or {}
    }
    OTP_LAST_SENT[(email, purpose)] = datetime.now()


def consume_otp(email, purpose, code):
    entry = OTP_CODES.get((email, purpose))
    if not entry or entry["expires"] < datetime.now() or entry["code"] != code:
        return None
    del OTP_CODES[(email, purpose)]
    return entry["payload"]


def create_guardian_session(guardian_id):
    token = secrets.token_urlsafe(32)
    GUARDIAN_SESSIONS[token] = guardian_id
    sessions = load("guardian_sessions")
    sessions.append({
        "token": token,
        "guardian_id": int(guardian_id),
        "created_at": datetime.now().isoformat()
    })
    save("guardian_sessions", sessions[-200:])
    return token


def _resolve_guardian_session(token):
    if not token:
        return None
    if token in GUARDIAN_SESSIONS:
        return GUARDIAN_SESSIONS[token]
    for row in load("guardian_sessions"):
        if row.get("token") == token and row.get("guardian_id") is not None:
            gid = int(row["guardian_id"])
            GUARDIAN_SESSIONS[token] = gid
            return gid
    return None


def _require_player_owned(user_id):
    player = get_user(user_id)
    if not player:
        return None, (jsonify({"error": "User not found"}), 404)
    if int(player.get("guardian_id") or 0) != int(getattr(request, "guardian_id", -1)):
        return None, (jsonify({"error": "You cannot access another guardian's player."}), 403)
    return player, None


def require_guardian_session(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        authorization = request.headers.get("Authorization", "")
        token = authorization.removeprefix("Bearer ").strip()
        guardian_id = _resolve_guardian_session(token)
        if not guardian_id:
            return jsonify({"error": "Please log in as a guardian."}), 401
        requested_id = kwargs.get("guardian_id")
        if requested_id is not None and int(requested_id) != guardian_id:
            return jsonify({"error": "You cannot access another guardian's data."}), 403
        request.guardian_id = guardian_id
        return view(*args, **kwargs)
    return wrapped


# =========================
# FRONTEND
# =========================

def serve_frontend_html(filename):
    """Attach shared accessibility tools to pages that do not already load them."""
    with open(os.path.join(FRONTEND, filename), "r", encoding="utf-8") as file:
        html = file.read()
    if "shared.js" not in html:
        html = html.replace("</body>", '<script src="/shared.js"></script></body>')
    return html

@app.route("/")
def home():
    return serve_frontend_html("index.html")


@app.route("/<path:path>")
def files(path):
    full_path = os.path.join(FRONTEND, path)

    if os.path.isfile(full_path) and path.endswith(".html"):
        return serve_frontend_html(path)

    if os.path.isfile(full_path):
        return send_from_directory(FRONTEND, path)

    return send_from_directory(FRONTEND, "index.html")


# =========================
# GUEST PLAYER
# =========================

@app.route("/guest", methods=["POST"])
def guest():

    users = load("users")

    # Use existing guest
    for user in users:
        if user.get("guest") is True:
            return jsonify({
                "user_id": user["user_id"],
                "name": user["name"]
            })

    # Create guest
    user = {
        "user_id": next_id(users, "user_id"),
        "name": "Guest Player",
        "age": None,
        "guardian_id": None,
        "language": "English",
        "guest": True,
        "created_at": datetime.now().isoformat()
    }

    users.append(user)
    save("users", users)

    return jsonify({
        "user_id": user["user_id"],
        "name": user["name"]
    }), 201


# =========================
# PLAYERS
# =========================

@app.route("/users", methods=["POST"])
def create_user():

    data = request.get_json() or {}
    name = str(data.get("name", "")).strip()

    if not name:
        return jsonify({"error": "Name is required"}), 400

    users = load("users")

    user = {
        "user_id": next_id(users, "user_id"),
        "name": name,
        "age": data.get("age"),
        "guardian_id": data.get("guardian_id"),
        "language": data.get("language", "English"),
        "region": data.get("region", "Assam"),
        "guest": False,
        "created_at": datetime.now().isoformat()
    }

    users.append(user)
    save("users", users)

    return jsonify({
        "message": "Player created!",
        "user_id": user["user_id"],
        "name": name,
        "region": user["region"]
    }), 201


@app.route("/users")
@require_guardian_session
def all_users():
    return jsonify([u for u in load("users") if int(u.get("guardian_id") or 0) == request.guardian_id])


@app.route("/users/<int:user_id>")
def one_user(user_id):
    user = get_user(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify(user)


@app.route("/users/<int:user_id>/region", methods=["PUT", "POST"])
def update_user_region(user_id):
    data = request.get_json() or {}
    region = str(data.get("region", "Assam")).strip()
    users = load("users")
    user = next((u for u in users if int(u.get("user_id", 0)) == user_id), None)
    if not user:
        return jsonify({"error": "User not found"}), 404
    user["region"] = region
    save("users", users)
    return jsonify({"message": "Region updated successfully", "user_id": user_id, "region": region})


# =========================
# GAMES
# =========================

@app.route("/game-sessions", methods=["POST"])
def save_game():

    data = request.get_json() or {}

    game_name = str(data.get("game_name", "")).strip()
    user_id = data.get("user_id")

    if not game_name:
        return jsonify({"error": "game_name is required"}), 400

    # Automatically use guest player
    if not user_id:
        users = load("users")

        guest = next(
            (u for u in users if u.get("guest") is True),
            None
        )

        if not guest:
            guest = {
                "user_id": next_id(users, "user_id"),
                "name": "Guest Player",
                "age": None,
                "guardian_id": None,
                "language": "English",
                "guest": True,
                "created_at": datetime.now().isoformat()
            }

            users.append(guest)
            save("users", users)

        user_id = guest["user_id"]

    if not user_exists(user_id):
        return jsonify({"error": "User not found"}), 404

    games = load("games")

    game = {
        "session_id": next_id(games, "session_id"),
        "user_id": int(user_id),
        "game_name": game_name,
        "score": float(data.get("score", 0)),
        "accuracy": float(data.get("accuracy", 0)),
        "time_taken": float(data.get("time_taken", 0)),
        "mistakes": int(data.get("mistakes", 0)),
        "difficulty_level": int(data.get("difficulty_level", 1)),
        "created_at": datetime.now().isoformat()
    }

    games.append(game)
    save("games", games)

    return jsonify({
        "message": "Game saved!",
        "session_id": game["session_id"],
        "user_id": game["user_id"]
    }), 201


@app.route("/game-sessions")
@require_guardian_session
def all_games():
    owned_ids = {int(u.get("user_id", 0)) for u in load("users") if int(u.get("guardian_id") or 0) == request.guardian_id}
    games = [g for g in load("games") if int(g.get("user_id", 0)) in owned_ids]
    return jsonify(sorted(
        games,
        key=lambda x: int(x.get("session_id", 0)),
        reverse=True
    ))


@app.route("/users/<int:user_id>/game-sessions")
def player_games(user_id):

    if not user_exists(user_id):
        return jsonify({"error": "User not found"}), 404

    games = [
        g for g in load("games")
        if int(g.get("user_id", 0)) == user_id
    ]

    return jsonify(sorted(
        games,
        key=lambda x: int(x.get("session_id", 0)),
        reverse=True
    ))


# =========================
# PROGRESS
# =========================

@app.route("/users/<int:user_id>/stats")
def progress(user_id):

    if not user_exists(user_id):
        return jsonify({"error": "User not found"}), 404

    games = [
        g for g in load("games")
        if int(g.get("user_id", 0)) == user_id
    ]

    if not games:
        return jsonify({
            "total_games": 0,
            "average_score": 0,
            "best_score": 0,
            "average_accuracy": 0
        })

    scores = [float(g.get("score", 0)) for g in games]
    accuracy = [float(g.get("accuracy", 0)) for g in games]

    return jsonify({
        "total_games": len(games),
        "average_score": round(sum(scores) / len(scores), 2),
        "best_score": max(scores),
        "average_accuracy": round(
            sum(accuracy) / len(accuracy), 2
        )
    })


# =========================
# AI
# =========================

@app.route("/adaptive/recommend", methods=["POST"])
def adaptive():

    data = request.get_json() or {}

    required = [
        "accuracy",
        "mistakes",
        "time_taken",
        "score",
        "current_level"
    ]

    if any(data.get(x) is None for x in required):
        return jsonify({
            "error": "Performance details required"
        }), 400

    try:
        history = []
        if data.get("user_id") is not None:
            uid = int(data["user_id"])
            gname = str(data.get("game_name") or "").lower()
            history = [
                g for g in load("games")
                if int(g.get("user_id", 0)) == uid and (not gname or str(g.get("game_name", "")).lower() == gname)
            ]

        smoothed_acc, smoothed_mst, smoothed_tt = ewma_smooth_performance(
            history,
            data["accuracy"],
            data["mistakes"],
            data["time_taken"]
        )

        details = recommend_difficulty_details(
            accuracy=smoothed_acc,
            mistakes=smoothed_mst,
            time_taken=smoothed_tt,
            score=float(data["score"]),
            current_level=int(data["current_level"]),
            game_name=data.get("game_name")
        )
        final_level = apply_comfort_bias(details["recommended_level"], data.get("comfort_bias", "balanced"))

        return jsonify({
            "recommended_level": int(final_level),
            "smoothed_accuracy": smoothed_acc,
            "reason": details["reason"],
            "parameters": details["parameters"]
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# =========================
# FAMILY
# =========================

@app.route("/family-members", methods=["POST"])
def add_family():

    data = request.get_json() or {}

    user_id = data.get("user_id")
    name = str(data.get("name", "")).strip()
    relation = str(
        data.get("relationship", "")
    ).strip()

    if not user_id or not name or not relation:
        return jsonify({
            "error": "User ID, name and relationship are required"
        }), 400

    if not user_exists(user_id):
        return jsonify({"error": "User not found"}), 404

    family = load("family")

    member = {
        "family_id": next_id(family, "family_id"),
        "user_id": int(user_id),
        "name": name,
        "relationship": relation,
        "context_note": str(data.get("context_note", "")).strip()[:250],
        "photo_path": data.get("photo_path"),
        "voice_note_url": str(data.get("voice_note_url", "")).strip()
    }

    family.append(member)
    save("family", family)

    return jsonify({
        "message": "Family member added!",
        "family_id": member["family_id"]
    }), 201


@app.route("/users/<int:user_id>/family-members")
def get_family(user_id):

    if not user_exists(user_id):
        return jsonify({"error": "User not found"}), 404

    return jsonify([
        x for x in load("family")
        if int(x.get("user_id", 0)) == user_id
    ])


@app.route("/family-members/upload", methods=["POST"])
def family_upload():

    user_id = request.form.get("user_id")
    name = request.form.get("name", "").strip()
    relation = request.form.get(
        "relationship", ""
    ).strip()

    photo = request.files.get("photo")

    if not user_id or not name or not relation or not photo:
        return jsonify({
            "error": "All fields and photo are required"
        }), 400

    if not user_exists(user_id):
        return jsonify({"error": "User not found"}), 404

    filename = secure_filename(photo.filename)

    if not filename.lower().endswith(
        (".jpg", ".jpeg", ".png", ".webp")
    ):
        return jsonify({
            "error": "Only JPG, JPEG, PNG and WEBP allowed"
        }), 400

    filename = (
        f"{user_id}_{int(datetime.now().timestamp())}_"
        f"{filename}"
    )

    photo.save(os.path.join(UPLOADS, filename))

    voice_note_url = ""
    voice_file = request.files.get("voice_note")
    if voice_file and voice_file.filename:
        v_name = secure_filename(voice_file.filename)
        if v_name.lower().endswith((".mp3", ".wav", ".webm", ".ogg", ".m4a")):
            v_saved = f"{user_id}_{int(datetime.now().timestamp())}_{v_name}"
            voice_file.save(os.path.join(AUDIO_UPLOADS, v_saved))
            voice_note_url = f"/family-audio/{v_saved}"

    context_note = str(request.form.get("context_note", "")).strip()[:250]

    family = load("family")

    member = {
        "family_id": next_id(family, "family_id"),
        "user_id": int(user_id),
        "name": name,
        "relationship": relation,
        "context_note": context_note,
        "photo_path": "uploads/family/" + filename,
        "voice_note_url": voice_note_url
    }

    family.append(member)
    save("family", family)

    return jsonify({
        "message": "Family member saved!",
        "family_id": member["family_id"],
        "photo_path": member["photo_path"],
        "photo_url": f"/family-photos/{filename}",
        "voice_note_url": voice_note_url,
        "context_note": context_note
    }), 201


@app.route("/family-photos/<filename>")
def family_photo(filename):
    return send_from_directory(UPLOADS, filename)


@app.route("/family-audio/<filename>")
def family_audio(filename):
    return send_from_directory(AUDIO_UPLOADS, filename)


@app.route("/family-members/<int:family_id>", methods=["DELETE"])
def delete_family_member(family_id):
    user_id = request.args.get("user_id")
    if not user_id or not user_exists(user_id):
        return jsonify({"error": "A valid user ID is required"}), 400

    family = load("family")
    member = next((item for item in family if int(item.get("family_id", 0)) == family_id), None)
    if not member:
        return jsonify({"error": "Family member not found"}), 404
    if int(member.get("user_id", 0)) != int(user_id):
        return jsonify({"error": "Family member does not belong to this player"}), 403

    save("family", [item for item in family if int(item.get("family_id", 0)) != family_id])
    return jsonify({"message": "Family member removed"})


# =========================
# GUARDIAN
# =========================

@app.route("/guardian/register/start", methods=["POST"])
def guardian_register_start():
    data = request.get_json() or {}
    name = str(data.get("name", "")).strip()
    email = normalize_email(data.get("email", ""))
    if not name or not email:
        return jsonify({"error": "Name and a valid Gmail address are required"}), 400
    guardians = load("guardians")
    if any(g.get("email") == email for g in guardians):
        return jsonify({"error": "This email already has a guardian account"}), 409
    try:
        issue_otp(email, "register", {"name": name, "email": email})
    except (OSError, smtplib.SMTPException, ValueError) as error:
        return jsonify({"error": otp_delivery_error_message(error)}), 503
    return jsonify({"message": "Verification code sent to your Gmail address."})


@app.route("/guardian/register/verify", methods=["POST"])
def guardian_register_verify():
    data = request.get_json() or {}
    email = normalize_email(data.get("email", ""))
    payload = consume_otp(email, "register", str(data.get("code", "")).strip())
    if not payload:
        return jsonify({"error": "The code is invalid or has expired"}), 400

    guardians = load("guardians")
    if any(g.get("email") == email for g in guardians):
        return jsonify({"error": "This email already has a guardian account"}), 409
    guardian = {
        "guardian_id": next_id(guardians, "guardian_id"),
        "name": payload["name"], "email": email,
        "created_at": datetime.now().isoformat()
    }
    guardians.append(guardian)
    save("guardians", guardians)
    return jsonify({
        "message": "Guardian account created",
        "guardian_id": guardian["guardian_id"],
        "name": guardian["name"],
        "token": create_guardian_session(guardian["guardian_id"])
    }), 201


@app.route("/guardian/login/start", methods=["POST"])
def guardian_login_start():
    email = normalize_email((request.get_json() or {}).get("email", ""))
    if not email:
        return jsonify({"error": "Enter a valid Gmail address"}), 400
    if not any(g.get("email") == email for g in load("guardians")):
        return jsonify({"error": "Guardian account not found. Create an account first."}), 404
    try:
        issue_otp(email, "login")
    except (OSError, smtplib.SMTPException, ValueError) as error:
        return jsonify({"error": otp_delivery_error_message(error)}), 503
    return jsonify({"message": "Verification code sent to your Gmail address."})


@app.route("/guardian/login/verify", methods=["POST"])
def guardian_login_verify():
    data = request.get_json() or {}
    email = normalize_email(data.get("email", ""))
    if consume_otp(email, "login", str(data.get("code", "")).strip()) is None:
        return jsonify({"error": "The code is invalid or has expired"}), 400
    guardian = next((g for g in load("guardians") if g.get("email") == email), None)
    if not guardian:
        return jsonify({"error": "Guardian account not found"}), 404
    return jsonify({
        "message": "Login successful",
        "guardian_id": guardian["guardian_id"],
        "name": guardian["name"],
        "token": create_guardian_session(guardian["guardian_id"])
    })


@app.route("/users/<int:user_id>/progress-analytics")
def user_progress_analytics(user_id):
    if not user_exists(user_id):
        return jsonify({"error": "User not found"}), 404
    return jsonify(progress_analytics(user_id))


@app.route("/guardian/player", methods=["POST"])
@require_guardian_session
def guardian_player():

    data = request.get_json() or {}

    guardian_id = data.get("guardian_id")
    name = str(data.get("name", "")).strip()

    if not guardian_id or not name:
        return jsonify({
            "error": "Guardian ID and player name are required"
        }), 400

    if int(guardian_id) != request.guardian_id:
        return jsonify({"error": "You cannot create a player for another guardian."}), 403

    if not get_guardian(guardian_id):
        return jsonify({
            "error": "Guardian not found"
        }), 404

    users = load("users")

    if any(u.get("name", "").casefold() == name.casefold() for u in users):
        return jsonify({"error": "A player with this name already exists. Use a unique name."}), 409

    player = {
        "user_id": next_id(users, "user_id"),
        "name": name,
        "age": data.get("age"),
        "guardian_id": int(guardian_id),
        "language": data.get("language", "English"),
        "guest": False,
        "created_at": datetime.now().isoformat()
    }

    users.append(player)
    save("users", users)

    return jsonify({
        "message": "Player created!",
        "user_id": player["user_id"],
        "name": name
    }), 201


@app.route("/guardian/<int:guardian_id>/players")
@require_guardian_session
def guardian_players(guardian_id):

    if not get_guardian(guardian_id):
        return jsonify({
            "error": "Guardian not found"
        }), 404

    return jsonify([
        u for u in load("users")
        if int(u.get("guardian_id") or 0) == guardian_id
    ])


@app.route("/guardian/<int:guardian_id>/progress")
@require_guardian_session
def guardian_progress(guardian_id):
    if not get_guardian(guardian_id):
        return jsonify({"error": "Guardian not found"}), 404
    players = [u for u in load("users") if int(u.get("guardian_id") or 0) == guardian_id]
    games = load("games")
    observations = load("observations")
    result = []
    for player in players:
        sessions = [g for g in games if int(g.get("user_id", 0)) == player["user_id"]]
        scores = [float(g.get("score", 0)) for g in sessions]
        accuracy = [float(g.get("accuracy", 0)) for g in sessions]
        result.append({
            "user_id": player["user_id"], "name": player["name"], "age": player.get("age"),
            "total_games": len(sessions),
            "average_score": round(sum(scores) / len(scores), 2) if scores else 0,
            "best_score": max(scores) if scores else 0,
            "average_accuracy": round(sum(accuracy) / len(accuracy), 2) if accuracy else 0,
            "recent_sessions": sorted(sessions, key=lambda x: x.get("created_at", ""), reverse=True)[:5],
            "insight": cognitive_insight(sessions),
            "care_alert": build_care_alert(player, sessions),
            "recent_observations": sorted(
                [item for item in observations if int(item.get("user_id", 0)) == player["user_id"]],
                key=lambda item: item.get("created_at", ""), reverse=True
            )[:3]
        })
    return jsonify(result)


@app.route("/guardian/<int:guardian_id>/players/<int:user_id>/care-summary")
@require_guardian_session
def guardian_care_summary(guardian_id, user_id):
    player = get_user(user_id)
    if not player or int(player.get("guardian_id") or 0) != guardian_id:
        return jsonify({"error": "Player not found in your guardian account"}), 404
    start_text = request.args.get("start")
    end_text = request.args.get("end")
    if bool(start_text) != bool(end_text):
        return jsonify({"error": "Choose both a start date and an end date."}), 400
    try:
        start_date = datetime.strptime(start_text, "%Y-%m-%d").date() if start_text else None
        end_date = datetime.strptime(end_text, "%Y-%m-%d").date() if end_text else None
    except ValueError:
        return jsonify({"error": "Use valid dates for the care summary."}), 400
    today = datetime.now().date()
    if start_date and (start_date > end_date or end_date > today):
        return jsonify({"error": "Choose a valid date range ending today or earlier."}), 400
    return jsonify(build_care_summary(player, start_date, end_date))


@app.route("/guardian/<int:guardian_id>/players/<int:user_id>/observations", methods=["POST"])
@require_guardian_session
def add_guardian_observation(guardian_id, user_id):
    player = get_user(user_id)
    if not player or int(player.get("guardian_id") or 0) != guardian_id:
        return jsonify({"error": "Player not found in your guardian account"}), 404
    data = request.get_json() or {}
    category = str(data.get("category", "")).strip()
    note = str(data.get("note", "")).strip()
    # The browser submits a stable identifier so translated button labels do
    # not make observation saving fail in Hindi, Assamese, Bengali or Khasi.
    categories = {
        "goodMood": "Good mood",
        "seemedTired": "Seemed tired",
        "neededHelp": "Needed help",
        "forgotRoutine": "Forgot routine",
        "moreEngaged": "More engaged than usual",
    }
    if category in categories:
        category = categories[category]
    elif category not in set(categories.values()):
        return jsonify({"error": "Choose one observation option."}), 400
    if len(note) > 300:
        return jsonify({"error": "Keep the optional note under 300 characters."}), 400
    observations = load("observations")
    observation = {
        "observation_id": next_id(observations, "observation_id"),
        "user_id": user_id, "guardian_id": guardian_id, "category": category,
        "note": note, "created_at": datetime.now().isoformat()
    }
    observations.append(observation)
    save("observations", observations)
    return jsonify({"message": "Guardian observation saved.", "observation": observation}), 201


@app.route("/player/login", methods=["POST"])
def player_login():
    name = str((request.get_json() or {}).get("name", "")).strip()
    if not name:
        return jsonify({"error": "Enter your name"}), 400
    player = next((u for u in load("users") if not u.get("guest") and u.get("name", "").casefold() == name.casefold()), None)
    if not player:
        return jsonify({"error": "We could not find that player name. Ask your guardian to create your profile."}), 404
    return jsonify({"user_id": player["user_id"], "name": player["name"]})


@app.route("/recall-checkins", methods=["POST"])
def save_recall_checkin():
    """Store a player's short daily self-reported routine check-in."""
    data = request.get_json() or {}
    user = get_user(data.get("user_id"))
    if not user:
        return jsonify({"error": "Player not found"}), 404

    allowed_items = {"breakfast", "water", "medicine", "lunch", "dinner", "meals"}
    completed = data.get("completed", [])
    if not isinstance(completed, list) or any(item not in allowed_items for item in completed):
        return jsonify({"error": "Use valid recall items."}), 400

    checkins = load("recall_checkins")
    checkin = {
        "checkin_id": next_id(checkins, "checkin_id"),
        "user_id": user["user_id"],
        "guardian_id": user.get("guardian_id"),
        "period": str(data.get("period", "daily"))[:30],
        "completed": completed,
        "created_at": datetime.now().isoformat()
    }
    checkins.append(checkin)
    save("recall_checkins", checkins)
    return jsonify({"message": "Recall check-in saved.", "checkin": checkin}), 201


# =========================
# REMINDERS
# =========================

@app.route("/reminders", methods=["POST"])
def add_reminder():

    data = request.get_json() or {}

    user_id = data.get("user_id")
    title = str(data.get("title", "")).strip()
    reminder_type = str(
        data.get("reminder_type", "")
    ).strip()
    reminder_time = str(
        data.get("reminder_time", "")
    ).strip()

    if not user_id or not title or not reminder_type or not reminder_time:
        return jsonify({
            "error": "Required fields missing"
        }), 400

    user = get_user(user_id)

    if not user:
        return jsonify({"error": "User not found"}), 404

    reminders = load("reminders")

    reminder = {
        "reminder_id": next_id(
            reminders, "reminder_id"
        ),
        "user_id": int(user_id),
        "guardian_id": user.get("guardian_id"),
        "title": title,
        "reminder_type": reminder_type,
        "reminder_time": reminder_time.replace("T", " "),
        "context_hint": str(data.get("context_hint", "")).strip()[:200],
        "recurring": str(data.get("recurring", "none")).strip().lower() if str(data.get("recurring", "none")).strip().lower() in {"none", "daily"} else "none",
        "completed": 0,
        "completed_at": None,
        "snoozed_count": 0,
        "created_at": datetime.now().isoformat()
    }

    reminders.append(reminder)
    save("reminders", reminders)

    return jsonify({
        "message": "Reminder added!",
        "reminder_id": reminder["reminder_id"]
    }), 201


@app.route("/users/<int:user_id>/reminders")
def reminders(user_id):

    if not user_exists(user_id):
        return jsonify({"error": "User not found"}), 404

    result = [
        r for r in load("reminders")
        if int(r.get("user_id", 0)) == user_id
    ]

    return jsonify(sorted(
        result,
        key=lambda x: x.get("reminder_time", "")
    ))


@app.route("/reminders/<int:reminder_id>", methods=["PATCH"])
def complete_reminder(reminder_id):

    body = request.get_json(silent=True) or {}
    reminders = load("reminders")

    for r in reminders:
        if int(r.get("reminder_id", 0)) == reminder_id:
            snooze_mins = body.get("snooze_minutes")
            if snooze_mins is not None:
                try:
                    mins = max(5, min(120, int(snooze_mins)))
                except (TypeError, ValueError):
                    mins = 15
                try:
                    cur_dt = datetime.fromisoformat(str(r.get("reminder_time", "")).replace(" ", "T"))
                except ValueError:
                    cur_dt = datetime.now()
                new_dt = max(cur_dt, datetime.now()) + timedelta(minutes=mins)
                r["reminder_time"] = new_dt.strftime("%Y-%m-%d %H:%M")
                r["snoozed_count"] = int(r.get("snoozed_count", 0)) + 1
                save("reminders", reminders)
                return jsonify({
                    "message": f"Reminder snoozed by {mins} minutes",
                    "reminder_time": r["reminder_time"]
                })

            r["completed"] = 1
            r["completed_at"] = datetime.now().isoformat()
            save("reminders", reminders)

            return jsonify({
                "message": "Reminder completed!",
                "completed_at": r["completed_at"]
            })

    return jsonify({
        "error": "Reminder not found"
    }), 404


@app.route("/reminders/<int:reminder_id>", methods=["DELETE"])
def delete_reminder(reminder_id):

    reminders = load("reminders")

    new_data = [
        r for r in reminders
        if int(r.get("reminder_id", 0)) != reminder_id
    ]

    if len(new_data) == len(reminders):
        return jsonify({
            "error": "Reminder not found"
        }), 404

    save("reminders", new_data)

    return jsonify({
        "message": "Reminder removed!"
    })


# =========================
# GUARDIAN CUSTOM ROUTINES
# =========================

@app.route("/api/guardians/custom-routines", methods=["GET", "POST"])
@require_guardian_session
def manage_custom_routines():
    routines = load("custom_routines")
    gid = request.guardian_id

    if request.method == "POST":
        body = request.get_json() or {}
        title = body.get("title", "").strip()
        time_slot = body.get("time_slot", "").strip()
        category = body.get("category", "General").strip()
        lang_prompt = body.get("lang_prompt", {})

        if not title:
            return jsonify({"error": "Title required"}), 400

        new_item = {
            "id": next_id(routines, "id"),
            "guardian_id": gid,
            "title": title,
            "time_slot": time_slot or "10:00 AM",
            "category": category,
            "lang_prompt": lang_prompt,
            "created_at": datetime.now().isoformat()
        }
        routines.append(new_item)
        save("custom_routines", routines)
        return jsonify({"message": "Routine created", "routine": new_item}), 201

    scoped = [
        r for r in routines
        if r.get("guardian_id") == gid or (r.get("guardian_id") is None and gid == 1)
    ]
    return jsonify(scoped)


@app.route("/api/guardians/custom-routines/<int:routine_id>", methods=["DELETE"])
@require_guardian_session
def delete_custom_routine(routine_id):
    routines = load("custom_routines")
    gid = request.guardian_id
    target = next((r for r in routines if int(r.get("id", 0)) == routine_id), None)
    if not target:
        return jsonify({"error": "Routine not found"}), 404
    owner = target.get("guardian_id")
    if owner is not None and int(owner) != gid:
        return jsonify({"error": "You cannot delete another guardian's routine"}), 403
    if owner is None and gid != 1:
        return jsonify({"error": "You cannot delete this routine"}), 403

    updated = [r for r in routines if int(r.get("id", 0)) != routine_id]
    save("custom_routines", updated)
    return jsonify({"message": "Routine deleted"})


# =========================
# INACTIVITY & DAILY NUDGE
# =========================

@app.route("/users/<int:user_id>/inactivity-status", methods=["GET"])
def inactivity_status(user_id):
    user = get_user(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    last_act_str = user.get("last_activity_at") or user.get("created_at") or datetime.now().isoformat()
    try:
        last_act = datetime.fromisoformat(last_act_str)
    except Exception:
        last_act = datetime.now()

    diff_seconds = (datetime.now() - last_act).total_seconds()
    minutes_inactive = max(0.0, diff_seconds / 60.0)
    hours_inactive = minutes_inactive / 60.0

    # Flag 24h inactivity (query simulate_inactive allowed only in development)
    is_dev = os.getenv("APP_ENV", "").strip().lower() == "development"
    force_inactive = is_dev and (request.args.get("simulate_inactive") == "true")
    inactive_24h = hours_inactive >= 24.0 or force_inactive

    soft_alert = "Gentle reminder: Ready for a 15-minute activity to keep your brain active?" if inactive_24h else "Activity on track today."

    return jsonify({
        "user_id": user_id,
        "name": user.get("name"),
        "last_activity_at": last_act_str,
        "minutes_inactive": round(minutes_inactive, 1),
        "hours_inactive": round(hours_inactive, 1),
        "inactive_24h": inactive_24h,
        "nudge_prompt": soft_alert,
        "nudge_interval_minutes": 15
    })


# =========================
# GEOFENCING & SAFE ZONE
# =========================

@app.route("/users/<int:user_id>/geofence", methods=["GET"])
@require_guardian_session
def get_user_geofence(user_id):
    _, err = _require_player_owned(user_id)
    if err:
        return err

    records = load("geofence")
    rec = next((g for g in records if int(g.get("user_id", 0)) == user_id), None)

    if not rec:
        rec = {
            "user_id": user_id,
            "home_set": False,
            "home_lat": None,
            "home_lng": None,
            "safe_radius_meters": 250,
            "current_lat": None,
            "current_lng": None,
            "distance_meters": 0.0,
            "is_out_of_bounds": False,
            "out_of_bounds_since": None,
            "minutes_out_of_bounds": 0,
            "alert_level": 0,
            "whatsapp_sent": False,
            "updated_at": datetime.now().isoformat()
        }
        records.append(rec)
        save("geofence", records)

    cur_lat = rec.get("current_lat")
    cur_lng = rec.get("current_lng")
    rec["maps_url"] = f"https://maps.google.com/?q={cur_lat},{cur_lng}" if (cur_lat is not None and cur_lng is not None) else None

    last_seen_str = rec.get("last_seen_at") or rec.get("updated_at")
    mins_since_fix = None
    if last_seen_str and cur_lat is not None:
        try:
            mins_since_fix = round(max(0.0, (datetime.now() - datetime.fromisoformat(last_seen_str)).total_seconds() / 60.0), 1)
        except Exception:
            mins_since_fix = None
    rec["minutes_since_last_fix"] = mins_since_fix
    rec["lost_contact"] = bool(mins_since_fix is not None and mins_since_fix > 30.0)
    return jsonify(rec)


@app.route("/users/<int:user_id>/home-location", methods=["POST"])
@require_guardian_session
def set_home_location(user_id):
    _, err = _require_player_owned(user_id)
    if err:
        return err

    body = request.get_json(silent=True) or {}
    try:
        home_lat = float(body.get("home_lat") if body.get("home_lat") is not None else body.get("latitude"))
        home_lng = float(body.get("home_lng") if body.get("home_lng") is not None else body.get("longitude"))
        radius = float(body.get("safe_radius_meters") if body.get("safe_radius_meters") is not None else body.get("radius", 250))
    except (TypeError, ValueError):
        return jsonify({"error": "Valid latitude and longitude required to set safe zone"}), 400

    if not (-90.0 <= home_lat <= 90.0) or not (-180.0 <= home_lng <= 180.0):
        return jsonify({"error": "Latitude must be between -90 and 90, and longitude between -180 and 180"}), 400

    if home_lat == 0.0 and home_lng == 0.0:
        return jsonify({"error": "Invalid coordinates (0, 0)"}), 400

    phone = str(body.get("guardian_phone", body.get("phone", ""))).strip()
    alert_contacts = [c.strip() for c in body.get("alert_contacts", []) if str(c).strip()]

    records = load("geofence")
    rec = next((g for g in records if int(g.get("user_id", 0)) == user_id), None)

    if not rec:
        rec = {"user_id": user_id}
        records.append(rec)

    rec["home_lat"] = home_lat
    rec["home_lng"] = home_lng
    rec["safe_radius_meters"] = radius
    if phone:
        rec["guardian_phone"] = phone
    rec["alert_contacts"] = alert_contacts
    rec["home_set"] = True
    rec["home_set_at"] = datetime.now().isoformat()
    rec["home_source"] = body.get("home_source", "manual_confirm")

    # Evaluate distance only if actual patient location is present
    has_patient = rec.get("current_lat") is not None and rec.get("current_lng") is not None
    rec["has_patient_location"] = has_patient

    if has_patient:
        cur_lat = rec.get("current_lat")
        cur_lng = rec.get("current_lng")
        dist = haversine_distance(home_lat, home_lng, cur_lat, cur_lng)
        rec["distance_meters"] = round(dist, 1)
        rec["is_out_of_bounds"] = dist > radius
        rec["maps_url"] = f"https://maps.google.com/?q={cur_lat},{cur_lng}"
    else:
        rec["distance_meters"] = None
        rec["is_out_of_bounds"] = False
        rec["maps_url"] = f"https://maps.google.com/?q={home_lat},{home_lng}"

    rec["updated_at"] = datetime.now().isoformat()
    save("geofence", records)
    return jsonify({"message": "Home safe zone & WhatsApp number saved successfully", "geofence": rec}), 200


@app.route("/users/<int:user_id>/whatsapp-number", methods=["POST"])
@require_guardian_session
def set_whatsapp_number(user_id):
    _, err = _require_player_owned(user_id)
    if err:
        return err

    body = request.get_json() or {}
    phone = str(body.get("guardian_phone", "")).strip()

    if not phone:
        return jsonify({"error": "WhatsApp phone number required"}), 400

    records = load("geofence")
    rec = next((g for g in records if int(g.get("user_id", 0)) == user_id), None)

    if not rec:
        rec = {
            "user_id": user_id,
            "home_set": False,
            "home_lat": None,
            "home_lng": None,
            "safe_radius_meters": 250
        }
        records.append(rec)

    rec["guardian_phone"] = phone
    rec["updated_at"] = datetime.now().isoformat()
    save("geofence", records)

    return jsonify({"message": "WhatsApp number saved successfully", "guardian_phone": phone}), 200


@app.route("/users/<int:user_id>/location", methods=["POST"])
def update_user_location(user_id):
    if not user_exists(user_id):
        return jsonify({"error": "User not found"}), 404

    body = request.get_json() or {}
    try:
        cur_lat = float(body.get("current_lat"))
        cur_lng = float(body.get("current_lng"))
        accuracy = float(body.get("accuracy") if body.get("accuracy") is not None else 25.0)
    except (TypeError, ValueError):
        return jsonify({"error": "Valid current_lat and current_lng required"}), 400

    if not (-90.0 <= cur_lat <= 90.0) or not (-180.0 <= cur_lng <= 180.0) or (cur_lat == 0.0 and cur_lng == 0.0):
        return jsonify({"error": "Coordinates out of valid range"}), 400

    records = load("geofence")
    rec = next((g for g in records if int(g.get("user_id", 0)) == user_id), None)

    if not rec:
        rec = {
            "user_id": user_id,
            "home_set": False,
            "home_lat": None,
            "home_lng": None,
            "current_lat": cur_lat,
            "current_lng": cur_lng,
            "safe_radius_meters": 250,
            "consecutive_out_pings": 0,
            "whatsapp_sent": False
        }
        records.append(rec)

    now_iso = datetime.now().isoformat()
    rec["current_lat"] = cur_lat
    rec["current_lng"] = cur_lng
    rec["gps_accuracy_m"] = round(accuracy, 1)
    rec["last_seen_at"] = now_iso

    home_lat = rec.get("home_lat")
    home_lng = rec.get("home_lng")
    home_is_set = (home_lat is not None and home_lng is not None and rec.get("home_set", True) is not False)
    radius = float(rec.get("safe_radius_meters", 250))

    if not home_is_set:
        rec["distance_meters"] = 0.0
        rec["is_out_of_bounds"] = False
        rec["out_of_bounds_since"] = None
        rec["minutes_out_of_bounds"] = 0
        rec["alert_level"] = 0
        rec["alert_title"] = "Safe Zone Not Set"
        rec["voice_alert"] = ""
        rec["jitter_filtered"] = False
        rec["updated_at"] = now_iso
        trail = rec.get("location_trail", [])
        trail.append({"lat": cur_lat, "lng": cur_lng, "accuracy": round(accuracy, 1), "ts": now_iso})
        rec["location_trail"] = trail[-50:]
        save("geofence", records)
        rec["maps_url"] = f"https://maps.google.com/?q={cur_lat},{cur_lng}"
        return jsonify(rec)

    dist = haversine_distance(home_lat, home_lng, cur_lat, cur_lng)
    rec["distance_meters"] = round(dist, 1)

    # Low-accuracy GPS gate (>100m): record last seen, but don't update smoothed boundary state
    if accuracy > 100.0:
        rec["jitter_filtered"] = True
        rec["updated_at"] = now_iso
        save("geofence", records)
        rec["maps_url"] = f"https://maps.google.com/?q={cur_lat},{cur_lng}"
        return jsonify(rec)

    rec["jitter_filtered"] = False

    # Sliding-window median coordinate smoothing (last 3 valid GPS fixes) to suppress multipath spikes
    recent_fixes = rec.get("recent_valid_fixes", [])
    recent_fixes.append({"lat": cur_lat, "lng": cur_lng})
    recent_fixes = recent_fixes[-3:]
    rec["recent_valid_fixes"] = recent_fixes
    smoothed_lat = sorted(f["lat"] for f in recent_fixes)[len(recent_fixes) // 2]
    smoothed_lng = sorted(f["lng"] for f in recent_fixes)[len(recent_fixes) // 2]

    dist = haversine_distance(home_lat, home_lng, smoothed_lat, smoothed_lng)
    rec["distance_meters"] = round(dist, 1)

    # Check if inside any registered Safe Place (hospital, temple, etc.)
    safe_places = [p for p in load("safe_places") if int(p.get("user_id", -1)) == user_id]
    in_safe_place = None
    for sp in safe_places:
        sp_dist = haversine_distance(sp.get("lat", 0), sp.get("lng", 0), smoothed_lat, smoothed_lng)
        if sp_dist <= float(sp.get("radius", 100)):
            in_safe_place = sp
            break

    was_out = bool(rec.get("is_out_of_bounds"))
    if in_safe_place:
        is_out = False
        rec["in_safe_place"] = in_safe_place.get("name")
    else:
        rec["in_safe_place"] = None
        if was_out:
            # Return inside at <= 90% of radius to prevent boundary flip-flopping
            is_out = dist > (radius * 0.9)
        else:
            is_out = dist > radius

    rec["is_out_of_bounds"] = is_out
    radius_label = int(round(radius))

    if is_out:
        if not rec.get("out_of_bounds_since"):
            rec["out_of_bounds_since"] = now_iso

        try:
            since_dt = datetime.fromisoformat(rec["out_of_bounds_since"])
        except Exception:
            since_dt = datetime.now()

        mins_out = max(0.0, (datetime.now() - since_dt).total_seconds() / 60.0)
        # Allow simulate_mins only in development environment
        if os.getenv("APP_ENV", "").strip().lower() == "development" and request.args.get("simulate_mins"):
            try:
                mins_out = float(request.args.get("simulate_mins"))
            except ValueError:
                pass
        rec["minutes_out_of_bounds"] = round(mins_out, 1)

        # Night-time sensitivity: 8pm–6am → tighter alert thresholds
        hour = datetime.now().hour
        is_night = hour >= 20 or hour < 6
        t1 = 5 if is_night else 35    # Tier 2 threshold (minutes)
        t2 = 10 if is_night else 45   # Tier 3 threshold (minutes)

        # 3-tier Alert System (night-sensitive, dynamic radius, calm wording)
        if mins_out >= t2:
            rec["alert_level"] = 3
            rec["alert_title"] = "🌙 NIGHT EMERGENCY ALERT" if is_night else "CRITICAL EMERGENCY ALERT"
            rec["voice_alert"] = f"Care alert: outside the {radius_label}m home safe zone for {int(round(mins_out))} minutes."
        elif mins_out >= t1:
            rec["alert_level"] = 2
            rec["alert_title"] = "SAFE ZONE WARNING"
            rec["voice_alert"] = f"Safety check: outside the {radius_label}m safe zone."
        else:
            rec["alert_level"] = 1
            rec["alert_title"] = "SAFE ZONE NOTICE"
            rec["voice_alert"] = f"Notice: stepped beyond the {radius_label}m home perimeter."

        rec["night_mode_active"] = is_night
    else:
        rec["out_of_bounds_since"] = None
        rec["minutes_out_of_bounds"] = 0
        rec["alert_level"] = 0
        rec["alert_title"] = "Inside Safe Zone"
        rec["voice_alert"] = ""
        rec["whatsapp_sent"] = False
        rec["night_mode_active"] = False

    # Feature 6: Append to walk trail (keep last 50 points for 24h history map)
    trail = rec.get("location_trail", [])
    trail.append({"lat": cur_lat, "lng": cur_lng, "accuracy": round(accuracy, 1), "ts": now_iso})
    rec["location_trail"] = trail[-50:]

    rec["updated_at"] = datetime.now().isoformat()
    save("geofence", records)

    rec["maps_url"] = f"https://maps.google.com/?q={cur_lat},{cur_lng}"
    return jsonify(rec)


@app.route("/users/<int:user_id>/whatsapp-alert", methods=["POST"])
@require_guardian_session
def send_whatsapp_alert(user_id):
    _, err = _require_player_owned(user_id)
    if err:
        return err

    import urllib.parse
    body = request.get_json(silent=True) or {}
    records = load("geofence")
    rec = next((g for g in records if int(g.get("user_id", 0)) == user_id), None)

    # Get guardian phone from saved record or body (must be explicitly configured)
    phone_raw = str(body.get("guardian_phone") or (rec.get("guardian_phone") if rec else "") or "").strip()
    phone_digits = re.sub(r"[^\d]", "", phone_raw)

    if not phone_digits or len(phone_digits) < 10:
        return jsonify({
            "error": "Guardian WhatsApp phone number is not configured. Please set your mobile number in the Guardian Dashboard under Safe Zone & Emergency Contact.",
            "phone_not_configured": True,
            "status": "phone_missing"
        }), 400

    # Get live location from saved geofence record
    cur_lat = rec.get("current_lat", 26.1445) if rec else 26.1445
    cur_lng = rec.get("current_lng", 91.7362) if rec else 91.7362
    dist = rec.get("distance_meters", 350) if rec else 350
    maps_link = f"https://maps.google.com/?q={cur_lat},{cur_lng}"

    # Build the pre-filled WhatsApp message text
    alert_text = (
        f"\U0001f6a8 EMERGENCY GEOFENCE ALERT \U0001f6a8\n"
        f"SMARAN Patient is currently {dist}m away from Home Base (>250m perimeter limit).\n"
        f"Live Location: {maps_link}\n"
        f"Please check Guardian Dashboard immediately."
    )

    # Build official WhatsApp deep link (wa.me) — zero credentials needed
    encoded_msg = urllib.parse.quote(alert_text)
    wa_url = f"https://wa.me/{phone_digits}?text={encoded_msg}"

    all_contacts = [phone_raw] + (rec.get("alert_contacts", []) if rec else [])
    wa_urls = []
    for c in all_contacts:
        d = re.sub(r"[^\d]", "", c)
        if d and len(d) >= 10:
            wa_urls.append(f"https://wa.me/{d}?text={encoded_msg}")

    # SMS fallback deep link (when WhatsApp not installed)
    sms_url = f"sms:{phone_digits}?body={urllib.parse.quote(alert_text)}"

    # Mark whatsapp_sent in geofence record
    if rec:
        rec["whatsapp_sent"] = True
        save("geofence", records)

    return jsonify({
        "status": "link_generated",
        "wa_url": wa_url,
        "wa_urls": wa_urls,
        "sms_url": sms_url,
        "recipient": phone_raw,
        "message": alert_text,
        "maps_url": maps_link,
        "timestamp": datetime.now().isoformat()
    }), 200



# =========================
# FEATURE 2: SOS PANIC BUTTON
# =========================

def _normalize_phone_digits(phone_raw):
    digits = re.sub(r"[^\d]", "", str(phone_raw or ""))
    if len(digits) == 10:
        return "91" + digits
    return digits


def _dispatch_sos_background(guardian_email, phone_digits_list, patient_name, sos_text):
    """Best-effort server-side SOS delivery via Gmail, Telegram, Fast2SMS, Meta WhatsApp Cloud, and Twilio."""
    import threading
    import urllib.request
    import urllib.parse
    import base64

    def _run():
        # 1. Email alert to guardian (reuses Gmail config if set)
        sender = os.getenv("GMAIL_ADDRESS", "").strip()
        app_password = os.getenv("GMAIL_APP_PASSWORD", "").replace(" ", "")
        if guardian_email and sender and app_password and not sender.startswith("your_"):
            try:
                msg = EmailMessage()
                msg["Subject"] = f"SOS EMERGENCY ALERT — {patient_name}"
                msg["From"] = f"SMARAN SOS <{sender}>"
                msg["To"] = guardian_email
                msg.set_content(sos_text)
                verify_tls = os.getenv("GMAIL_TLS_VERIFY", "true").strip().lower() not in {"0", "false", "no"}
                ctx = ssl.create_default_context(cafile=certifi.where()) if verify_tls else ssl._create_unverified_context()
                with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=ctx, timeout=12) as smtp:
                    smtp.login(sender, app_password)
                    smtp.send_message(msg)
            except Exception:
                pass

        # 2. Free Telegram Bot push alert (zero-cost instant notification)
        tg_token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
        tg_chat = os.getenv("TELEGRAM_CHAT_ID", "").strip()
        if tg_token and tg_chat:
            try:
                tg_url = f"https://api.telegram.org/bot{tg_token}/sendMessage"
                payload = json.dumps({"chat_id": tg_chat, "text": sos_text}).encode("utf-8")
                req = urllib.request.Request(tg_url, data=payload, headers={"Content-Type": "application/json"})
                urllib.request.urlopen(req, timeout=10).read()
            except Exception:
                pass

        # 3. Fast2SMS (India quick SMS gateway)
        fast2sms_key = os.getenv("FAST2SMS_API_KEY", "").strip()
        if fast2sms_key:
            ten_digit_nums = [d[-10:] for d in phone_digits_list if len(d) >= 10]
            if ten_digit_nums:
                try:
                    payload = json.dumps({
                        "route": "q",
                        "message": sos_text[:160],
                        "numbers": ",".join(ten_digit_nums)
                    }).encode("utf-8")
                    req = urllib.request.Request(
                        "https://www.fast2sms.com/dev/bulkV2",
                        data=payload,
                        headers={"authorization": fast2sms_key, "Content-Type": "application/json"}
                    )
                    urllib.request.urlopen(req, timeout=10).read()
                except Exception:
                    pass

        # 4. Meta WhatsApp Cloud API (Official WhatsApp Business Cloud)
        wa_cloud_token = os.getenv("WHATSAPP_CLOUD_TOKEN", "").strip()
        wa_phone_id = os.getenv("WHATSAPP_PHONE_ID", "").strip()
        if wa_cloud_token and wa_phone_id:
            wa_api_url = f"https://graph.facebook.com/v19.0/{wa_phone_id}/messages"
            for digits in phone_digits_list:
                try:
                    payload = json.dumps({
                        "messaging_product": "whatsapp",
                        "to": digits,
                        "type": "text",
                        "text": {"body": sos_text}
                    }).encode("utf-8")
                    req = urllib.request.Request(
                        wa_api_url,
                        data=payload,
                        headers={"Authorization": f"Bearer {wa_cloud_token}", "Content-Type": "application/json"}
                    )
                    urllib.request.urlopen(req, timeout=10).read()
                except Exception:
                    pass

        # 5. Optional automated SMS & WhatsApp via Twilio if configured in .env
        sid = os.getenv("TWILIO_ACCOUNT_SID", "").strip()
        token = os.getenv("TWILIO_AUTH_TOKEN", "").strip()
        sms_from = os.getenv("TWILIO_SMS_FROM", "").strip()
        wa_from = os.getenv("TWILIO_WHATSAPP_FROM", "").strip()
        if sid and token and (sms_from or wa_from):
            auth_b64 = base64.b64encode(f"{sid}:{token}".encode("utf-8")).decode("ascii")
            url = f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json"
            for digits in phone_digits_list:
                to_e164 = f"+{digits}"
                if sms_from:
                    try:
                        payload = urllib.parse.urlencode({"From": sms_from, "To": to_e164, "Body": sos_text}).encode("utf-8")
                        req = urllib.request.Request(url, data=payload, headers={"Authorization": f"Basic {auth_b64}"})
                        urllib.request.urlopen(req, timeout=10).read()
                    except Exception:
                        pass
                if wa_from:
                    try:
                        wa_sender = wa_from if wa_from.startswith("whatsapp:") else f"whatsapp:{wa_from}"
                        payload = urllib.parse.urlencode({"From": wa_sender, "To": f"whatsapp:{to_e164}", "Body": sos_text}).encode("utf-8")
                        req = urllib.request.Request(url, data=payload, headers={"Authorization": f"Basic {auth_b64}"})
                        urllib.request.urlopen(req, timeout=10).read()
                    except Exception:
                        pass

    threading.Thread(target=_run, daemon=True).start()


@app.route("/users/<int:user_id>/sos", methods=["POST"])
def patient_sos(user_id):
    """Immediate SOS alert — generates WhatsApp, SMS & Call links and dispatches guardian alerts."""
    if not user_exists(user_id):
        return jsonify({"error": "User not found"}), 404

    import urllib.parse
    body = request.get_json(silent=True) or {}
    records = load("geofence")
    rec = next((g for g in records if int(g.get("user_id", 0)) == user_id), None)

    phone_raw = str(body.get("guardian_phone") or (rec.get("guardian_phone") if rec else "") or "").strip()
    phone_digits = _normalize_phone_digits(phone_raw)

    if not phone_digits or len(phone_digits) < 10:
        return jsonify({
            "error": "Guardian emergency phone number is not configured. Please set your mobile number in the Guardian Dashboard.",
            "phone_not_configured": True,
            "status": "phone_missing"
        }), 400

    raw_lat = body.get("lat") if body.get("lat") is not None else (rec.get("current_lat") if rec else None)
    raw_lng = body.get("lng") if body.get("lng") is not None else (rec.get("current_lng") if rec else None)
    cur_lat = None
    cur_lng = None
    try:
        if raw_lat is not None and raw_lng is not None:
            cur_lat = float(raw_lat)
            cur_lng = float(raw_lng)
    except (TypeError, ValueError):
        cur_lat = cur_lng = None

    maps_link = f"https://maps.google.com/?q={cur_lat},{cur_lng}" if (cur_lat is not None and cur_lng is not None) else None

    users = load("users")
    user_rec = next((u for u in users if int(u.get("user_id", -1)) == user_id), None)
    patient_name = user_rec.get("name", "Your family member") if user_rec else "Your family member"
    guardian_rec = get_guardian(user_rec.get("guardian_id")) if user_rec and user_rec.get("guardian_id") else None
    guardian_email = guardian_rec.get("email") if guardian_rec else None

    loc_line = f"Live Location: {maps_link}" if maps_link else "Live Location: GPS not available on device"
    sos_text = (
        f"\U0001f198 SOS EMERGENCY — {patient_name} pressed the help button!\n"
        f"Immediate assistance requested.\n"
        f"{loc_line}\n"
        f"— SMARAN SOS System"
    )

    encoded_msg = urllib.parse.quote(sos_text)
    all_contacts = [phone_raw] + (rec.get("alert_contacts", []) if rec else [])
    digits_list = []
    wa_urls = []
    sms_urls = []
    for c in all_contacts:
        d = _normalize_phone_digits(c)
        if d and len(d) >= 10 and d not in digits_list:
            digits_list.append(d)
            wa_urls.append(f"https://wa.me/{d}?text={encoded_msg}")
            sms_urls.append(f"sms:+{d}?body={encoded_msg}")

    wa_url = wa_urls[0] if wa_urls else f"https://wa.me/{phone_digits}?text={encoded_msg}"
    sms_url = sms_urls[0] if sms_urls else f"sms:+{phone_digits}?body={encoded_msg}"
    tel_url = f"tel:+{phone_digits}"

    now_iso = datetime.now().isoformat()
    if not rec:
        rec = {
            "user_id": user_id,
            "home_set": False,
            "home_lat": None,
            "home_lng": None,
            "safe_radius_meters": 250,
            "guardian_phone": phone_raw
        }
        records.append(rec)

    rec["sos_active"] = True
    rec["sos_triggered_at"] = now_iso
    if cur_lat is not None and cur_lng is not None:
        rec["current_lat"] = cur_lat
        rec["current_lng"] = cur_lng
    save("geofence", records)

    _dispatch_sos_background(guardian_email, digits_list, patient_name, sos_text)

    return jsonify({
        "status": "sos_triggered",
        "patient": patient_name,
        "wa_url": wa_url,
        "wa_urls": wa_urls,
        "sms_url": sms_url,
        "sms_urls": sms_urls,
        "tel_url": tel_url,
        "maps_url": maps_link,
        "message": sos_text,
        "email_dispatched": bool(guardian_email and os.getenv("GMAIL_ADDRESS")),
        "twilio_configured": bool(os.getenv("TWILIO_ACCOUNT_SID") and os.getenv("TWILIO_AUTH_TOKEN")),
        "timestamp": now_iso
    }), 200


@app.route("/users/<int:user_id>/sos/ack", methods=["POST"])
@require_guardian_session
def acknowledge_sos(user_id):
    _, err = _require_player_owned(user_id)
    if err:
        return err
    records = load("geofence")
    rec = next((g for g in records if int(g.get("user_id", 0)) == user_id), None)
    if rec:
        rec["sos_active"] = False
        rec["sos_acknowledged_at"] = datetime.now().isoformat()
        save("geofence", records)
    return jsonify({"message": "SOS acknowledged", "sos_active": False}), 200


# =========================
# FEATURE 5: SAFE PLACES
# =========================

@app.route("/users/<int:user_id>/safe-places", methods=["GET"])
@require_guardian_session
def get_safe_places(user_id):
    _, err = _require_player_owned(user_id)
    if err:
        return err
    places = [p for p in load("safe_places") if int(p.get("user_id", -1)) == user_id]
    return jsonify(places)

@app.route("/users/<int:user_id>/safe-places", methods=["POST"])
@require_guardian_session
def add_safe_place(user_id):
    _, err = _require_player_owned(user_id)
    if err:
        return err
    body = request.get_json() or {}
    name = str(body.get("name", "Safe Place")).strip()
    try:
        lat = float(body.get("lat"))
        lng = float(body.get("lng"))
    except (TypeError, ValueError):
        return jsonify({"error": "Valid lat and lng required"}), 400
    radius = float(body.get("radius", 100))

    if "safe_places" not in FILES:
        import os as _os
        FILES["safe_places"] = _os.path.join(DATA, "safe_places.json")

    places = load("safe_places")
    place = {
        "id": int(datetime.now().timestamp() * 1000) % 1000000,
        "user_id": user_id,
        "name": name,
        "lat": lat,
        "lng": lng,
        "radius": radius,
        "created_at": datetime.now().isoformat()
    }
    places.append(place)
    save("safe_places", places)
    return jsonify({"message": f"Safe place '{name}' added", "place": place}), 201

@app.route("/users/<int:user_id>/safe-places/<int:place_id>", methods=["DELETE"])
@require_guardian_session
def delete_safe_place(user_id, place_id):
    _, err = _require_player_owned(user_id)
    if err:
        return err
    places = load("safe_places")
    before = len(places)
    places = [p for p in places if not (int(p.get("user_id", -1)) == user_id and int(p.get("id", -1)) == place_id)]
    save("safe_places", places)
    removed = before - len(places)
    return jsonify({"message": f"Removed {removed} safe place(s)"}), 200


# =========================
# HEALTH CHECK
# =========================

@app.route("/api/health")
def health():

    return jsonify({
        "status": "online",
        "project": "SMARAN",
        "login": "guardian OTP and player name",
        "storage": "SQLite",
        "ai": "adaptive"
    })


# =========================
# RUN
# =========================

if __name__ == "__main__":
    print("\n==============================")
    print("       SMARAN BACKEND")
    print("==============================")
    print("URL: http://127.0.0.1:5000")
    print("Player Login: NAME ONLY")
    print("Storage: SQLite")
    print("AI: ENABLED")
    print("==============================\n")

    if os.getenv("APP_ENV", "").strip().lower() == "development":
        import webbrowser
        from threading import Timer
        Timer(1, lambda: webbrowser.open("http://127.0.0.1:5000")).start()

    app.run(
        host=os.getenv("HOST", "0.0.0.0"),
        port=int(os.getenv("PORT", "5000")),
        debug=os.getenv("FLASK_DEBUG", "false").strip().lower() == "true",
        use_reloader=False
    )
