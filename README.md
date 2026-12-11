# SMARAN (স্মৰণ / স্মরণ / স্মৰণীয় / স্মৰণমালা)

> **Empowering Senior Citizens & Cognitive Health with 10-Language Regional Care, EWMA Adaptive Pacing, Sliding-Window Geofencing, Multi-Channel SOS, and Caregiver Support.**

SMARAN is a free, self-hosted, offline-capable web & PWA cognitive activity, daily orientation, safety geofencing, and remote caregiver support platform built for senior citizens and their families across India and the North-Eastern Region (NER).

---

## 🌐 Supported Languages (All 10 Languages)

SMARAN's centralized translation & speech engine (`frontend/shared.js`) supports **10 languages** with synchronized `localStorage` persistence (`smaran_language` + `language`), live cross-page switching without reload, script-appropriate typography (`line-height: 1.45` to prevent Indic matra clipping), and **Romanized phonetic TTS fallback** (`transliterateToPhonetic`) when a device lacks native regional voices.

| # | Language | Native Script | BCP-47 Voice Code | Phonetic TTS Fallback | Translation Status |
|---|---|---|---|---|---|
| 1 | **English** | Latin | `en-IN` / `en-US` | Native | Primary |
| 2 | **Hindi** (हिन्दी) | Devanagari | `hi-IN` | Yes (`transliterateToPhonetic`) | Verified |
| 3 | **Assamese** (অসমীয়া) | Assamese | `as-IN` (falls back to `bn-IN`/`en-IN`) | Yes (`transliterateToPhonetic`) | Verified |
| 4 | **Bengali** (বাংলা) | Bengali | `bn-IN` | Yes (`transliterateToPhonetic`) | Verified |
| 5 | **Nepali** (नेपाली) | Devanagari | `ne-NP` | Yes (`transliterateToPhonetic`) | Verified |
| 6 | **Khasi** | Latin | `en-IN` | Latin-readable | Machine-assisted (`TODO: human review`) |
| 7 | **Manipuri / Meitei** | Bengali / Meitei script | `bn-IN` / `en-IN` | Yes (`transliterateToPhonetic`) | Machine-assisted (`TODO: human review`) |
| 8 | **Mizo** | Latin | `en-IN` | Latin-readable | Machine-assisted (`TODO: human review`) |
| 9 | **Bodo** (बड़ो) | Devanagari | `hi-IN` / `en-IN` | Yes (`transliterateToPhonetic`) | Machine-assisted (`TODO: human review`) |
| 10 | **Nagamese** | Latin | `en-IN` | Latin-readable | Machine-assisted (`TODO: human review`) |

---

## 📁 Codebase Architecture & Function Reference

### 1. Backend (`backend/`)

#### [`backend/app.py`](backend/app.py) — Flask REST API, Auth, Geofencing, SOS & Reports
- **Storage & Sessions:**
  - `load(name)` / `save(name, data)` — Reads/writes JSON collections via SQLite WAL storage (`backend/storage.py`).
  - `create_guardian_session(guardian_id)` / `_resolve_guardian_session(token)` — Generates bearer tokens persisted in SQLite (`guardian_sessions`) so restarts do not log guardians out.
  - `require_guardian_session` & `_require_player_owned(user_id)` — Enforces authentication and guardian-to-player ownership checks (`401`/`403`) on all guardian, geofence, safe-places, custom-routine, and SOS-ack routes.
- **Activity & Non-Diagnostic Analytics:**
  - `progress_analytics(user_id, days=14)` — Builds 14-day chart series and per-game breakdowns, guarding against future-dated sessions.
  - `calculate_mmse_moca_index(user_id)` — Computes a non-diagnostic 30-point SMARAN Activity Index normalized by difficulty level; leaves unplayed domains as `None` (never filled with overall averages).
  - `build_care_summary(player, start_date, end_date)` & `build_care_alert(player, sessions)` — Summarizes activities, reminders, observations, and gentle check-in prompts for guardian reports.
- **Adaptive & Game Endpoints:**
  - `POST /adaptive/recommend` — Smooths player history via EWMA (`ewma_smooth_performance`) and recommends difficulty (`1..4`) with optional `comfort_bias` (`gentler` / `balanced` / `challenging`).
  - `POST /game-sessions`, `GET /users/<id>/game-sessions`, `GET /users/<id>/stats` — Records and queries player scores, accuracy, mistakes, and time taken.
- **Geofencing & Safe Places:**
  - `haversine_distance(lat1, lon1, lat2, lon2)` — Computes distance in meters between GPS coordinates.
  - `POST /users/<id>/location` — Filters noisy GPS fixes (`accuracy > 100m`), applies **sliding-window median coordinate smoothing** (last 3 valid fixes), checks whitelisted `safe_places`, applies a 90% radius exit buffer, and evaluates 3-tier night-sensitive alerts (8 PM–6 AM tighter thresholds) + 50-point walk trail.
  - `GET /users/<id>/geofence` — Returns geofence state, Google Maps link, `minutes_since_last_fix`, and `lost_contact` (`> 30 min`).
  - `POST /users/<id>/home-location`, `POST /users/<id>/whatsapp-number`, `GET/POST/DELETE /users/<id>/safe-places` — Guardian-protected perimeter and safe-place management.
- **Multi-Channel SOS System:**
  - `POST /users/<id>/sos` — Sets `sos_active = True`, generates `wa_url` (`wa.me`), `sms_url` (`sms:`), and `tel_url` (`tel:`), and triggers `_dispatch_sos_background(...)` for automatic server-side delivery via **Gmail**, **Telegram Bot**, **Fast2SMS**, **Meta WhatsApp Cloud API**, and **Twilio** (whichever keys are set in `.env`).
  - `POST /users/<id>/sos/ack` — Guardian-authenticated acknowledgement that clears `sos_active`.
- **Reminders, Routines & Family Memory:**
  - `POST /reminders`, `GET /users/<id>/reminders`, `PATCH /reminders/<id>`, `DELETE /reminders/<id>` — Supports `context_hint`, `recurring` (`none`/`daily`), `completed_at` timestamps, and `snooze_minutes`.
  - `GET/POST/DELETE /api/guardians/custom-routines` — Guardian-scoped daily routine builder.
  - `POST /family-members`, `POST /family-members/upload`, `GET /family-photos/<filename>`, `GET /family-audio/<filename>` — Stores family photos, `context_note`, and `voice_note` audio files.

#### [`backend/adaptive.py`](backend/adaptive.py) — Adaptive Difficulty & EWMA Pacing
- `recommend_difficulty(...)` — Depth-4 `DecisionTreeClassifier` (with heuristic fallback) mapping accuracy, mistakes, time taken, score, and current level into levels `1..4` (capped at ±1 step per session).
- `get_game_parameters(game_name, level)` — Returns game-specific parameters (exposure time, sequence length, cue detail, step count).
- `ewma_smooth_performance(history, ...)` — Smooths recent performance using Exponentially Weighted Moving Average (`alpha=0.4`) so one tired day does not abruptly spike or drop difficulty.
- `apply_comfort_bias(level, comfort_bias)` — Applies optional `gentler` / `balanced` / `challenging` player preference within `1..4`.

#### [`backend/storage.py`](backend/storage.py) — SQLite WAL Storage Engine
- `load_collection(db_path, name, legacy_json_path)` — Loads JSON collections from `smaran.db` (SQLite WAL mode) with automatic one-time import from `data/*.json`.
- `save_collection(db_path, name, data)` — Atomically persists collections using `BEGIN IMMEDIATE` transactions.

---

### 2. Frontend Core (`frontend/`)

#### [`frontend/shared.js`](frontend/shared.js) — Multilingual, Voice, Offline & Safety Runtime
- **Translation Engine:** `t(key)`, `speechText(text)`, `applyLanguage()`, `translateNode()`, `mountLanguageSelect()`, `mountGlobalLanguageSelect()`.
- **Voice & Speech Engine:** `matchingVoice()`, `speak(text, options)`, `stopSpeech()`, `testVoice()`, `transliterateToPhonetic(text, lang)`, `playAudioChime()`, `updateVoiceStatus()`.
- **Voice Commands (STT):** `initVoiceRecognition()`, `startVoiceCommands()`, `stopVoiceCommands()`, `toggleVoiceCommands()`, `toggleVoiceControl()`, `registerGameCommandHandler(handlers)`.
- **Offline Sync & Trackers:** `postOrQueue(path, method, body)`, `syncPending()`, `initInactivityTracker()`, `initGeofenceTracker(userId)`, `handleGeofenceAlert(data)`.
- **SOS Client:** `triggerSOS(userId)` & `showSosPanel(data, isError)` — Captures GPS, calls `/users/<id>/sos`, and renders direct clickable WhatsApp, SMS, and Call buttons.

#### [`frontend/npc-guide.js`](frontend/npc-guide.js) — Interactive Animal Companion
- `mountGuide()` — Mounts the animated SVG companion on the left/right rail, handles drag-and-drop clamping, breathing/blinking/wagging animations, `showBubble()`, `showTip()`, `startVoiceCommand()`, and exposes `window.SmaranNpc` (`showNotification`, `speak`, `showTip`).

#### [`frontend/charts/smaran-charts.js`](frontend/charts/smaran-charts.js) — Dependency-Free SVG Charts
- `SmaranCharts.renderLineChart(containerId, options)` — Renders accuracy trendlines with `null` gaps on inactive days (never fake `0%` bars), personal baseline band, keyboard-focusable points, and a `"View as table"` toggle.
- `SmaranCharts.renderBarChart(containerId, options)` — Renders sessions-per-day SVG bar charts.
- `SmaranCharts.exportCsvWithBom(filename, headers, rows)` — Downloads UTF-8 BOM CSV files so Indic scripts render cleanly in Excel.

#### [`frontend/guardian/app.js`](frontend/guardian/app.js) & [`frontend/guardian/v2/guardian-v2.js`](frontend/guardian/v2/guardian-v2.js) — Guardian Dashboard
- `loadProgress()`, `installControls()`, `saveObservation()`, `showCareSummary()` — Displays player stats, AI insights, SVG trend charts, and observations.
- `downloadCareSummary(id)`, `downloadCareSummaryCsv(id)`, `printCareSummary(id)` — Exports `.txt`, UTF-8 BOM `.csv`, and `@media print` PDF-ready Care Summaries.
- `initSmaranMap()`, `saveHomeGeofence()`, `loadGeofenceStatus()`, `addSafePlace()`, `loadSafePlaces()`, `acknowledgeSos()` — Leaflet map safe-zone management + 10-second live SOS polling & chime alarm.
- `GuardianV2.setupTabs()` / `switchSection(tabName)` — Tabbed Guardian V2 layout with Classic View toggle.

#### [`frontend/reminders/app.js`](frontend/reminders/app.js) & [`frontend/player/progress/app.js`](frontend/player/progress/app.js)
- **Reminders:** `loadReminders()`, `render()` (Morning / Afternoon / Evening grouping), `speakReminder()`, `completeReminder()`, `snoozeReminder()`, `deleteReminder()`.
- **Player Progress:** `loadProgress()`, `renderAnalytics()` (wired to `SmaranCharts.renderLineChart`), `downloadProgress()`.

#### [`frontend/sw.js`](frontend/sw.js) & [`frontend/manifest.json`](frontend/manifest.json) — PWA & Offline Cache
- Caches static HTML/CSS/JS assets (`smaran-static-v26`) while explicitly bypassing authenticated and dynamic API routes (`/users/`, `/guardian/`, `/api/`, `/reminders`, `Authorization` headers), paired with `192x192` and `512x512` PNG icons.

---

### 3. Seven Cognitive Games (`frontend/games/`)
1. **Visual Memory** (`visual-memory/`) — Picture-pair recall & visuospatial matching.
2. **Sequence Recall** (`sequence-recall/`) — Number/symbol span working memory.
3. **Family Memory** (`family-memory/`) — Personalized photo reminiscence with `context_note` & `voice_note` playback.
4. **Pattern Focus** (`attention-pattern/`) — Visual discrimination & sustained attention.
5. **Daily Routine Recall** (`daily-routine/`) — Morning-to-night task sequencing.
6. **Sur-Smaran** (`sur-smaran/`) — Retro 70s–80s melody recognition synthesizer.
7. **Regional Festivals** (`regional-festivals/`) — 4-choice cultural MCQ with region filter & voice selection.

---

## ⚙️ Quick Setup & Run

```powershell
# 1. Install Python dependencies
pip install -r backend/requirements.txt

# 2. Configure optional credentials (copy .env.example -> .env)
copy .env.example .env

# 3. Run the Flask server
python backend/app.py
```

Open `http://127.0.0.1:5000/` in your browser.
