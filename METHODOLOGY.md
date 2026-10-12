# SMARAN Methodology and Implementation Documentation

## 1. Purpose and scope

SMARAN is a local, web-based cognitive-activity and care-support prototype. Its methodology is based on providing short, familiar, low-pressure activities for players, while giving guardians a practical way to organise player profiles, reminders, activity records, and observations.

The system is designed to support engagement and routine. It does **not** diagnose, treat, or clinically assess cognitive conditions. Scores, trends, adaptive recommendations, insights, summaries, and alerts describe application activity data only.

## 2. Design approach

The application follows five main design principles:

1. **Familiarity:** Activities use everyday concepts such as family photos, meals, medicine, tea, water, gardening, local market visits, and family connection.
2. **Gentle interaction:** Each activity uses clear tasks, short rounds, direct feedback, and language that encourages the player to take their time.
3. **Personalisation:** Family Memory uses photos and relationships supplied for a particular player. Difficulty can change gradually based on recent game results.
4. **Support for caregivers:** Guardians can create player profiles, review progress, manage care-related information, add observations, and see non-diagnostic summaries.
5. **Accessible and resilient delivery:** The interface supports multiple languages, browser speech guidance, responsive web pages, static offline caching, and queued saves for selected actions when connectivity is unavailable.

## 3. System methodology

### 3.1 Architecture

SMARAN uses a simple client-server architecture:

| Layer | Implementation | Responsibility |
| --- | --- | --- |
| Frontend | Static HTML, CSS, and JavaScript | Presents pages, runs activities, stores local preferences, and sends requests to the API. |
| Backend | Flask with CORS enabled | Serves the frontend, validates requests, stores records, calculates summaries, and manages guardian authentication. |
| Adaptive module | Scikit-learn decision tree | Recommends a difficulty level from a completed activity's performance data. |
| Local persistence | JSON files in `data/` | Stores users, guardians, game sessions, family members, reminders, and observations. |
| Photo storage | `uploads/family/` | Stores family images used in personalised activities. |
| Offline layer | Service worker and localStorage queue | Caches core pages/assets and retries selected activity/reminder writes after reconnection. |

This architecture is appropriate for a local prototype because it is easy to run and inspect. It is not intended as a production architecture for sensitive personal data.

### 3.2 Player entry and identity

The player journey begins in one of two ways:

- A player created by a guardian signs in using their name.
- A user can start as a guest; the backend creates or reuses a local guest profile.

The current player identifier and display name are retained in browser `localStorage` so activity pages, reminders, and progress pages can refer to the same profile. Player records include name, optional age, optional guardian relationship, selected language, guest status, and creation time.

### 3.3 Activity-result lifecycle

Each completed activity generates a game-session record. The record contains:

- game name
- player ID
- score
- accuracy
- time taken
- mistakes
- difficulty level
- creation timestamp

The frontend submits the result to `POST /game-sessions`. The backend validates the game name and player, supplies a guest profile if no player ID is provided, assigns a session ID, and writes the record to `data/games.json`.

This common structure makes results comparable across activities and supports individual progress statistics, guardian dashboards, care summaries, trends, and adaptive recommendations.

## 4. Activity methodology

All activities are intended as brief interactive exercises. Their in-app scores are engagement/performance measures, not clinical scores.

### 4.1 Visual Memory

The player is shown pairs of picture cards, which are briefly visible before being hidden. The player then selects cards to find matching pairs.

- The number of pairs is based on the current level and is capped at eight.
- The activity records moves, incorrect pair attempts, elapsed time, score, and matching accuracy.
- Score begins at 100 and decreases by five for each mistake.

This method focuses on visual recall and matching in a familiar card-based interaction.

### 4.2 Sequence Recall

The application shows a short sequence made from the digits 1 to 4. After the viewing period, the digits are hidden and the player enters the sequence in the same order.

- Sequence length is the current level plus two.
- A correct sequence earns level-based points; partially correct answers receive points for correctly placed digits.
- Accuracy is calculated from positions recalled correctly.

This method provides a simple ordered-recall exercise with keyboard input and spoken guidance available through the shared accessibility tools.

### 4.3 Pattern Focus

The player sees a group of shapes in which one shape differs from the others and selects the different shape.

- A session contains `level + 2` rounds.
- The number of displayed items increases gradually, up to five.
- Correct selections add points; incorrect selections add to the mistake count.
- Overall accuracy is calculated from rounds completed and mistakes.

This method targets focused visual attention through a single, clear choice in each round.

### 4.4 Family Memory

This activity is personalised with family members added for the current player. A guardian or player can add a name, relationship, and photo; supported image formats are JPG, JPEG, PNG, and WEBP.

The activity uses the saved photos to ask questions such as identifying a person, identifying their relationship, or finding a named family member.

- At least two family members are required before play begins.
- A session contains `level + 2` questions.
- Answer choices are drawn from that player's saved family data.
- Names and relationships are intentionally hidden during play except where required by the prompt, helping the photo remain the primary cue.
- The activity saves score, accuracy, mistakes, duration, and difficulty level.

This method makes memory practice more personally meaningful while keeping family data linked to the individual player.

### 4.5 Daily Routine Recall

The player places familiar daily moments in chronological order. Routine sets include examples such as waking up, tea, prescribed medicine, meals, water, gardening, a walk, a market visit, family connection, and preparing for rest.

- The number of routine steps is based on the level and capped at six.
- The player selects items one at a time to build an ordered answer.
- Accuracy equals the proportion of steps in their correct positions.
- Score is ten points for each correctly placed step.

This method uses everyday, culturally familiar routines rather than abstract items, making the task approachable and relevant to daily life.

## 5. Adaptive-difficulty methodology

SMARAN includes an adaptive recommendation service at `POST /adaptive/recommend`.

### Inputs

The recommendation uses five inputs from the completed activity:

1. accuracy
2. mistake count
3. time taken
4. score
5. current difficulty level

### Model and safeguards

The backend trains a small `DecisionTreeClassifier` using fixed example performance rows. The classifier returns a recommended level from 1 to 4.

Two safeguards make the adjustment gradual:

- A recommendation may move only one level above or below the current level in a single update.
- The final recommendation is constrained to Levels 1 through 4.

Each relevant activity retains its recommended next level in browser `localStorage`, allowing the player to continue at the suggested level during future visits. The model is a prototype rule-learning component based on example data; it is not a validated clinical or predictive model.

### Guardian-facing interpretation

For a guardian dashboard, the backend also reviews recent sessions. It considers the three newest records and, when enough history exists, compares recent accuracy with the preceding three records. It provides a plain-language status such as learning, steady, improving, or support. The wording recommends gentle actions such as offering a familiar Level 1 activity or a short break; it does not make a medical conclusion.


### 5.3 Standardized Clinical Cognitive Index Mapping (MMSE / MoCA Alignment)

To bridge engagement analytics with clinical relevance for guardians and health professionals, SMARAN includes a 30-point standardized cognitive index estimator (`calculate_mmse_moca_index`). Performance across the five core activities is mapped into four recognized neurological domains:

1. **Orientation & Routine Sequencing (Daily Routine Recall)**: Up to 6 points. Evaluates chronological reasoning for everyday life events.
2. **Working Memory & Registration (Sequence Recall)**: Up to 6 points. Evaluates short-term digit span recall.
3. **Visual Spatial & Attention (Pattern Focus & Visual Memory)**: Up to 10 points. Evaluates visual discrimination, matching, and focused attention.
4. **Personal Reminiscence & Language (Family Memory)**: Up to 8 points. Evaluates personal facial recognition and relational memory.

#### Score Range Classification:
- **26 – 30 / 30**: Normal / Healthy Cognitive Range. Performance aligns with expected baseline.
- **18 – 25 / 30**: Mild Cognitive Impairment (MCI). Slight reduction in short-term recall or routine sequencing.
- **10 – 17 / 30**: Moderate Cognitive Decline. Noticeable decrease across memory and orientation domains.
- **< 10 / 30**: Severe Cognitive Impairment. Intensive support and caregiver assistance recommended.

This score is included in the Guardian Dashboard and exported PDF/HTML Care Summaries as an explainable non-diagnostic clinical reference index.

## 6. Guardian and care-support methodology

### 6.1 Email verification and sessions

Guardians register and sign in using an email one-time password (OTP):

1. The guardian submits a name and valid email address for registration, or an email address for sign-in.
2. The backend creates a six-digit code and sends it through configured Gmail SMTP.
3. Codes expire after 10 minutes and requests are rate-limited to one per minute for each email/purpose combination.
4. After successful verification, the application creates an opaque bearer token held in an in-memory server-side session map.

Protected guardian routes require this bearer token. The backend checks that a guardian can access only their own player records.

### 6.2 Player management

An authenticated guardian can create player profiles and select their preferred interface language. The system checks that player names are unique and associates the new player with the creating guardian.

### 6.3 Progress dashboard

For each associated player, the guardian dashboard calculates and presents:

- total activities completed
- average score
- best score
- average accuracy
- five most recent sessions
- a gentle activity insight
- a possible activity-pattern check-in prompt
- up to three recent guardian observations

A check-in prompt may be generated when activity volume is much lower than the preceding week, or when there is a substantial reduction in average accuracy across comparable periods. It is framed as an invitation to check in, offer a familiar activity, or allow a break.

### 6.4 Care summaries

The guardian can request a summary for a selected date range. The summary contains the player's basic profile details, activities completed, most-played activity, average accuracy, a comparison with the preceding period when enough data exists, reminder completion counts, last activity time, and saved observations.

The default date range covers the previous seven days. All summaries include an explicit disclaimer that they are activity and reminder records, not a medical diagnosis.

### 6.5 Progress analytics and support chat

The application produces a chart-ready 14-day analytics view for each player. It includes daily session counts, daily score, daily average accuracy, active days, overall accuracy, and per-game sessions, average score, best score, and accuracy. The player dashboard renders combined and per-game views; the guardian care-summary response includes the same analytics data so a guardian can review activity context alongside reminders and observations.

The home-page support chat is a local, rule-based help assistant. It offers guidance about activities, progress, and using SMARAN. It is not clinical support, emergency support, or a diagnostic service. When offline, only authenticated guardians are offered an email-support fallback.

### 6.5 Observations and reminders

Guardians can save a structured observation for a player. Available categories are Good mood, Seemed tired, Needed help, Forgot routine, and More engaged than usual; an optional note is limited to 300 characters.

Reminders can be created for a player with a title, type, date/time, and completion status. They can be listed, marked complete, or deleted. Reminder completion is included in guardian care summaries for the selected period.

## 7. Accessibility and localisation methodology

SMARAN's shared frontend layer provides cross-page support for accessibility and language preference.

- The language selector supports English, Hindi, Assamese, Bengali, and Khasi.
- The selected language is stored locally and applied to marked page text, key controls, placeholders, and ARIA labels.
- The browser Speech Synthesis API can read activity instructions and guide text aloud when supported by the device/browser.
- A guide component is loaded across pages to make help available in context.
- Activity copy uses direct, supportive wording such as “Take your time.”
- Interfaces use familiar labels, visible controls, and responsive layouts for different screen sizes.

Language output depends on the translations and voices available in the user's browser and operating system.


### 7.2 Proactive Auditory Nudging for Inactivity and Apathy

To address cognitive apathy—a frequent symptom of mild-to-moderate dementia where patients lose executive initiative to start tasks—SMARAN features an automated **Inactivity Voice Nudge Engine** (`initInactivityVoiceNudge` in `shared.js`):

- **Daytime Window Enforced**: Operates exclusively between 8:00 AM and 8:00 PM to protect user sleep and evening rest.
- **Idle Threshold**: If a player remains idle on the platform for 15 minutes, a gentle voice prompt is spoken in their active language (English, Hindi, Assamese, Bengali, Khasi) alongside a soft visual toast badge (`🌱 Gentle nudge: Ready to try a quick activity?`).
- **Multi-tier Voice Fallbacks**: For regional languages lacking pre-installed browser TTS voices (such as Assamese or Bengali on Windows), the audio system falls back gracefully to `bn-IN` or `hi-IN` voices while setting matching language parameters, ensuring reliable local vocalization without reverting to English.
- **Fatigue Safeguard**: Capped at a maximum of 2 nudges per session; any user touch, click, or activity completion immediately resets the idle timer.

## 8. Offline and resilience methodology

The application uses two complementary browser-side strategies:

1. A service worker caches core static pages, styles, scripts, and selected activity assets. For same-origin `GET` requests, it attempts the network first, caches successful responses, and falls back to cached content when offline.
2. A `localStorage` queue holds failed non-GET requests for game sessions and reminders. When the device reconnects, the application attempts to send queued requests again.

This allows selected activity results and reminder actions to be retained on the device during temporary connectivity loss. Family uploads and guardian authentication are not part of this queue.

## 9. Data handling and privacy methodology

### Stored data

The prototype stores data locally in JSON files:

- `users.json` — player profiles
- `games.json` — activity sessions and performance fields
- `family.json` — family member names, relationships, and photo paths
- `guardians.json` — guardian names and email addresses
- `reminders.json` — reminder details and completion state
- `observations.json` — guardian observation records

Family photos are saved in `uploads/family/`. OTPs and guardian session tokens are held only in server memory and are lost when the server restarts.

### Current safeguards

- Guardian-only routes require a bearer token and verify guardian ownership of the requested data.
- OTPs are short-lived, single-use, and rate-limited.
- Email configuration is loaded from `.env`, rather than being embedded in source code.
- Photo filenames are sanitised and restricted to common image formats.
- The application presents non-diagnostic disclaimers for care summaries and activity information.

### Prototype limitations and production considerations

JSON files, local uploads, in-memory sessions, and localStorage are suitable for development but not for production handling of personal data. A production deployment should use HTTPS, a secure database, durable session/OTP storage, access controls, encrypted storage and uploads, appropriate audit logging, account recovery, backups, retention rules, consent/privacy processes, and security review.

## 10. API methodology summary

The Flask backend exposes routes for the following workflows:

| Workflow | Main route group |
| --- | --- |
| Application health | `GET /api/health` |
| Guest/player creation and sign-in | `POST /guest`, `POST /users`, `POST /player/login` |
| Activity recording and progress | `POST /game-sessions`, `GET /users/{id}/game-sessions`, `GET /users/{id}/stats` |
| Difficulty recommendation | `POST /adaptive/recommend` |
| Family personalisation | `POST /family-members`, `POST /family-members/upload`, `GET /users/{id}/family-members` |
| Guardian verification and access | `/guardian/register/*`, `/guardian/login/*`, `/guardian/{id}/players`, `/guardian/{id}/progress` |
| Care summary and observations | `/guardian/{id}/players/{playerId}/care-summary`, `/guardian/{id}/players/{playerId}/observations` |
| Reminders | `POST /reminders`, `GET /users/{id}/reminders`, `PATCH` or `DELETE /reminders/{id}` |

## 11. End-to-end methodology flow

```text
Player/guest selection
        |
        v
Choose a short familiar activity
        |
        v
Record score, accuracy, mistakes, time, and level
        |
        +--> Save now, or queue selected writes while offline
        |
        v
Recommend the next Level (1–4) gradually
        |
        v
Show player progress and guardian-facing non-diagnostic summaries

Guardian verification
        |
        v
Create/select linked player profiles
        |
        +--> Manage family photos, reminders, and observations
        |
        v
Review activity patterns and selected-period care summary
```

## 12. Methodology boundaries

SMARAN should be used as a supportive activity and care-organisation tool. Its adaptive logic and guardian insights are based only on records generated in the app. They should not replace professional assessment, diagnosis, medication advice, emergency support, or caregiver judgement.
