from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
from adaptive import recommend_difficulty
from datetime import datetime, timedelta
import os
import json
import re
import secrets
import smtplib
import ssl
import certifi
import socket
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

os.makedirs(DATA, exist_ok=True)
os.makedirs(UPLOADS, exist_ok=True)

FILES = {
    "users": os.path.join(DATA, "users.json"),
    "games": os.path.join(DATA, "games.json"),
    "family": os.path.join(DATA, "family.json"),
    "guardians": os.path.join(DATA, "guardians.json"),
    "reminders": os.path.join(DATA, "reminders.json"),
    "observations": os.path.join(DATA, "observations.json"),
    "recall_checkins": os.path.join(DATA, "recall_checkins.json")
}

app = Flask(__name__, static_folder=FRONTEND)
CORS(app)

# OTPs are short-lived and deliberately not stored in the JSON records.
# Codes are short-lived, server-side only, and delivered by email.
OTP_CODES = {}
OTP_LAST_SENT = {}
# Browser sessions are intentionally kept server-side.  They expire when the
# server restarts, which is appropriate for this small JSON-backed app.
GUARDIAN_SESSIONS = {}


# =========================
# JSON FUNCTIONS
# =========================

def load(name):
    path = FILES[name]

    if not os.path.exists(path):
        save(name, [])

    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except Exception:
        return []


def save(name, data):
    with open(FILES[name], "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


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
        "disclaimer": "This summary shows SMARAN activity and reminder records only. It is not a medical diagnosis."
    }


def progress_analytics(user_id, days=14):
    """Return chart-ready daily and activity data without medical conclusions."""
    today, start = datetime.now().date(), datetime.now().date() - timedelta(days=days - 1)
    daily = {str(start + timedelta(days=i)): {"date": str(start + timedelta(days=i)), "sessions": 0, "score": 0, "accuracy_total": 0} for i in range(days)}
    games = {}
    for item in load("games"):
        if int(item.get("user_id", 0)) != int(user_id): continue
        try: played = datetime.fromisoformat(item.get("created_at", ""))
        except (TypeError, ValueError): continue
        if played.date() < start: continue
        score, accuracy, name = float(item.get("score", 0)), float(item.get("accuracy", 0)), str(item.get("game_name") or "Activity")
        point = daily[played.date().isoformat()]; point["sessions"] += 1; point["score"] += score; point["accuracy_total"] += accuracy
        bucket = games.setdefault(name, {"game": name, "sessions": 0, "score_total": 0, "accuracy_total": 0, "best_score": 0, "daily": {key: {"sessions": 0, "accuracy_total": 0} for key in daily}})
        bucket["sessions"] += 1; bucket["score_total"] += score; bucket["accuracy_total"] += accuracy; bucket["best_score"] = max(bucket["best_score"], score)
        game_day = bucket["daily"][played.date().isoformat()]
        game_day["sessions"] += 1; game_day["accuracy_total"] += accuracy
    daily_points = [{"date": p["date"], "sessions": p["sessions"], "score": round(p["score"], 1), "accuracy": round(p["accuracy_total"] / p["sessions"], 1) if p["sessions"] else 0} for p in daily.values()]
    game_points = [{"game": p["game"], "sessions": p["sessions"], "average_score": round(p["score_total"] / p["sessions"], 1), "accuracy": round(p["accuracy_total"] / p["sessions"], 1), "best_score": p["best_score"], "daily": [{"date": day, "sessions": values["sessions"], "accuracy": round(values["accuracy_total"] / values["sessions"], 1) if values["sessions"] else 0} for day, values in p["daily"].items()]} for p in games.values()]
    total = sum(p["sessions"] for p in daily_points)
    return {"period_days": days, "daily": daily_points, "by_game": game_points, "summary": {"sessions": total, "average_accuracy": round(sum(p["accuracy"] * p["sessions"] for p in daily_points) / total, 1) if total else 0, "active_days": sum(1 for p in daily_points if p["sessions"]), "message": "No activity recorded in this period yet." if not total else f"{total} activities across {sum(1 for p in daily_points if p['sessions'])} active days."}}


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
    return token


def require_guardian_session(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        authorization = request.headers.get("Authorization", "")
        token = authorization.removeprefix("Bearer ").strip()
        guardian_id = GUARDIAN_SESSIONS.get(token)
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
        "guest": False,
        "created_at": datetime.now().isoformat()
    }

    users.append(user)
    save("users", users)

    return jsonify({
        "message": "Player created!",
        "user_id": user["user_id"],
        "name": name
    }), 201


@app.route("/users")
def all_users():
    return jsonify(load("users"))


@app.route("/users/<int:user_id>")
def one_user(user_id):

    user = get_user(user_id)

    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify(user)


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
def all_games():
    games = load("games")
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
        level = recommend_difficulty(
            float(data["accuracy"]),
            int(data["mistakes"]),
            float(data["time_taken"]),
            float(data["score"]),
            int(data["current_level"])
        )

        return jsonify({
            "recommended_level": int(level)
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
        "photo_path": data.get("photo_path")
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

    family = load("family")

    member = {
        "family_id": next_id(family, "family_id"),
        "user_id": int(user_id),
        "name": name,
        "relationship": relation,
        "photo_path": "uploads/family/" + filename
    }

    family.append(member)
    save("family", family)

    return jsonify({
        "message": "Family member saved!",
        "family_id": member["family_id"],
        "photo_path": member["photo_path"],
        "photo_url": f"/family-photos/{filename}"
    }), 201


@app.route("/family-photos/<filename>")
def family_photo(filename):
    return send_from_directory(UPLOADS, filename)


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
        "completed": 0,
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

    reminders = load("reminders")

    for r in reminders:
        if int(r.get("reminder_id", 0)) == reminder_id:

            r["completed"] = 1
            save("reminders", reminders)

            return jsonify({
                "message": "Reminder completed!"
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
# HEALTH CHECK
# =========================

@app.route("/api/health")
def health():

    return jsonify({
        "status": "online",
        "project": "SMARAN",
        "login": "guardian OTP and player name",
        "storage": "JSON",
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
    print("Storage: JSON")
    print("AI: ENABLED")
    print("==============================\n")




    import webbrowser
    from threading import Timer

    Timer(
        1,
        lambda: webbrowser.open("http://127.0.0.1:5000")
    ).start()

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True,
        use_reloader=False
    )
