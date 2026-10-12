# SMARAN (স্মৰণ / স্মরণ / স্মৰণীয় / স্মৰণমালা)

> **Empowering Senior Citizens & Cognitive Health with Inclusive 9-Language Regional Care, Adaptive AI, Geofencing, and Caregiver Support.**

SMARAN is a local, web-based cognitive activity, daily orientation, geofencing, and remote caregiver support platform designed specifically for senior citizens and individuals facing mild cognitive impairment (MCI) or dementia across India and the North-Eastern Region (NER).

---

## 🌟 Key Platform Features

### 🔊 1-Touch 9-Language Universal Voice & UI Engine
- **Universal Synchronization**: Single-touch language selector instantly translates 100% of UI elements, titles, navigation headers, player spaces, game prompts, and guardian tools across all open browser windows and tabs.
- **9 Regional Languages**: 
  - **English**, **Hindi**, **Assamese** (`as-IN`), **Bengali** (`bn-IN`), **Khasi** (`kha-IN`), **Manipuri** (`mni-IN`), **Mizo** (`lus-IN`), **Bodo** (`brx-IN`), **Nagamese** (`nag-IN`).
- **Phonetic Speech Fallback System**: On browsers without native regional TTS voices, SMARAN uses Romanized phonetic transliteration fallbacks (`en-IN` voice engine) to guarantee 100% audible voice guidance without silences or errors.

---

### 🎮 7 Neuro-Cognitive Games
1. **Visual Memory**: Spatial recall and visual pattern recognition.
2. **Sequence Recall**: Short-term working memory and number/symbol sequencing.
3. **Family Memory**: Personalized reminiscence game using uploaded family photos and custom relationship prompts.
4. **Pattern Focus**: Sustained attention and visual discrimination task.
5. **Daily Routine Recall**: Temporal orientation and daily task ordering (tea, medicine, morning walk, market).
6. **Sur-Smaran (Music Memory)**: Acoustic nostalgia and retro melody recognition using famous 5-10 second song hooks and regional classics.
7. **Regional Festivals Recall**: Cultural reminiscence game featuring regional festivals (Bihu, Durga Puja, Shad Suk Mynsiem, Yaoshang, Chapchar Kut, Hornbill, etc.) with MCQ Mode, Write/Speak Mode, and an in-game Region Switcher (`All Regions`, `Assam`, `Bengal`, `Meghalaya`, `Nagaland`, `Mizoram`, `Manipur`, `General India`).

---

### 🩺 Standardized MMSE / MoCA Clinical Index
- **30-Point Clinical Index**: Maps multi-domain game performance into standardized clinical scoring:
  - **Orientation & Routine** (6 points)
  - **Working Memory & Sequence** (6 points)
  - **Visual-Spatial & Attention** (10 points)
  - **Reminiscence & Language** (8 points)
- **Clinical Stages**: Normal Function (26-30), Mild Cognitive Impairment (18-25), Moderate Decline (10-17), Severe Impairment (<10).

---

### 🔔 Daily Engagement & 24h Inactivity Nudge Engine
- **Inactivity Monitoring**: Tracks player login and activity timestamps (`last_activity_at`).
- **3-Tier Daytime Nudges**:
  - **Alert 1 (24 Hours Inactive)**: Soft Voice Prompt (*"Gentle reminder: Ready for a 15-minute brain activity to keep your mind active today?"*) + Top Notification Banner.
  - **Alert 2 (15-Min Repeat Loop)**: Repeated gentle voice nudges every 15 minutes until an activity is launched.
  - **Completion Resolution**: Clears automatically once a game session is completed.

---

### 📍 Geofencing & 250m Safe Perimeter Perimeter Security
- **Haversine Distance Math**: Real-time GPS distance calculation between player device location and Guardian-set Home Base coordinates.
- **Safe Zone Radius**: Default 250-meter safety perimeter.
- **3-Tier Alert Escalation**:
  - **Alert 1 (0-35 mins out of bounds)**: 1st Soft Voice Alert (*"Notice: Patient is outside 250m safe perimeter."*).
  - **Alert 2 (35-44 mins out of bounds)**: 2nd Soft Voice Alert + Warning Banner on Guardian & Player UI.
  - **Alert 3 (45+ mins out of bounds)**: Critical Emergency Alert + Simulated WhatsApp Emergency Message with **Live Google Maps Link** (`https://maps.google.com/?q=lat,lng`) + Emergency Red Card on Guardian Dashboard.

---

### 🛡️ Guardian Remote Caregiver Dashboard
- **Passwordless OTP Login**: Safe sign-in using Gmail 6-digit OTP verification codes.
- **Player Management**: Easily add players with custom cultural regions and single-name login.
- **Custom Routine Builder**: Create daily care events and custom voice prompts for the NPC Companion.
- **Live Geofence Setup**: Define Home Base coordinates using device GPS or manual inputs.
- **Exportable Care Summaries**: Download text reports containing daily activity trends, accuracy metrics, and clinical index breakdown.

---

## 📁 Project Directory Structure

```text
C:\Users\Lenovo\new smaran\
├── backend/
│   ├── app.py                     # Flask REST API server & routing
│   ├── adaptive.py                # AI adaptive difficulty algorithm
│   └── requirements.txt           # Python dependencies
├── frontend/
│   ├── index.html                 # Main landing page & space selector
│   ├── shared.js                  # 9-Language dictionary, TTS voice engine, geofencing & inactivity trackers
│   ├── npc-guide.js               # NPC Companion voice guide widget
│   ├── player/                    # Player space, dashboard & progress analytics
│   ├── guardian/                  # Guardian OTP dashboard, geofence setup & routine builder
│   ├── games/                     # 7 Neuro-cognitive games
│   ├── reminders/                 # Daily medication & task reminder space
│   └── sw.js                      # Service worker for offline PWA capabilities
├── data/                          # JSON storage records (users, games, geofence, routines, guardians)
├── uploads/                       # Uploaded family photos for memory game
├── scratch/
│   └── full_system_verification.py# Automated system verification test suite
└── README.md                      # Project documentation
```

---

## 🚀 Quick Setup & Installation Guide

### Prerequisites
- **Python 3.10** or later
- Standard Web Browser (Chrome / Edge / Firefox)

### Installation Steps

1. **Clone / Navigate to Workspace**:
   ```powershell
   cd "C:\Users\Lenovo\new smaran"
   ```

2. **Set up Virtual Environment**:
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r backend\requirements.txt
   ```

3. **Configure Environment Variables (`.env`)**:
   Create a `.env` file in the root directory:
   ```env
   GMAIL_ADDRESS=your-email@gmail.com
   GMAIL_APP_PASSWORD=your-16-character-app-password
   GMAIL_TLS_VERIFY=true
   ```

4. **Launch Flask Server**:
   ```powershell
   python backend\app.py
   ```
   *The server runs at `http://127.0.0.1:5000` and automatically opens in your default browser.*

---

## 🧪 Automated System Verification

To run the full automated verification test suite covering all 18 backend API endpoints, adaptive AI, geofence alerts, and inactivity nudges:

```powershell
python scratch/full_system_verification.py
```

**Expected Result**: `VERIFICATION SUMMARY: 18/18 Passed (100%)`.

---

## 📡 Key API Endpoint Reference

| Category | Endpoint | Method | Description |
| :--- | :--- | :--- | :--- |
| **System** | `/api/health` | `GET` | Backend service health check |
| **Players** | `/users` | `POST` / `GET` | Create player record or list players |
| **Player Login** | `/guest` | `POST` | Create/login as Guest player |
| **Game Sessions** | `/game-sessions` | `POST` / `GET` | Record game performance & update `last_activity_at` |
| **MMSE / Stats** | `/users/{id}/stats` | `GET` | Retrieve accuracy, score averages, and MMSE index |
| **Inactivity Nudge** | `/users/{id}/inactivity-status` | `GET` | Check 24h inactivity status and prompt |
| **Geofence Home** | `/users/{id}/home-location` | `POST` | Set home latitude, longitude, and safe radius |
| **Geofence Live** | `/users/{id}/geofence` | `GET` | Retrieve live geofence parameters and out-of-bounds status |
| **Location Update** | `/users/{id}/location` | `POST` | Update current GPS location and calculate Haversine distance |
| **WhatsApp Alert** | `/users/{id}/whatsapp-alert` | `POST` | Trigger emergency WhatsApp alert simulation |
| **Custom Routines** | `/api/guardians/custom-routines` | `POST` / `GET` | Add or retrieve guardian custom routines |

---

## 🔐 Local Data & Privacy Notice

SMARAN stores application records locally in JSON format under `data/` and uploaded images under `uploads/family/`. All data remains strictly local on the host system. For production deployments, replace JSON files with an encrypted SQL database, HTTPS, and secure token management.
