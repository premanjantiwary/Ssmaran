# SMARAN: SIH Presentation and Cross-Questioning Guide

## 1. One-minute explanation

SMARAN is a multilingual, low-pressure web platform that helps older adults engage with short memory, attention, and routine activities while giving guardians a private view of activity records, reminders, observations, and non-diagnostic progress summaries. It is built as a lightweight Flask and JavaScript application so it can run locally, work on low-cost devices, and retain selected actions during temporary network loss.

The central idea is not to diagnose cognitive conditions. It is to make daily cognitive engagement more approachable through familiar content, regional-language interfaces, adaptive difficulty, and a guardian support layer.

## 2. Problem, users, and solution

| Question | Answer |
| --- | --- |
| Problem | Cognitive-engagement tools are often abstract, English-first, difficult to operate, and provide little caregiver context. |
| Primary users | Older adults / players and family guardians or caregivers. |
| Solution | Familiar micro-activities, five-language UI, speech support, reminders, personalised family photos, adaptive levels, and guardian summaries. |
| Value | A player gets a calm, repeatable experience; a guardian gets structured, non-clinical activity context. |

## 3. End-to-end data pipeline

```text
Player or guest login
        ↓
Choose an activity or reminder
        ↓
Activity emits score, accuracy, mistakes, duration, level, timestamp
        ↓
POST /game-sessions → games.json
        ↓
Adaptive recommendation (next level 1–4)
        ↓
Player dashboard: overall, daily, and per-game analytics
        ↓
Guardian authenticated with email OTP
        ↓
Guardian dashboard + care summary: activity, reminders, observations, trend data
```

When offline, game-session and reminder writes are queued in browser storage and retried when connectivity returns. Guardian authentication and photo uploads intentionally require an active connection.

## 4. Technology choices

| Layer | Technology | Why it was chosen |
| --- | --- | --- |
| UI | HTML, CSS, vanilla JavaScript | Small footprint, easy deployment, no framework dependency. |
| API | Python Flask | Clear route structure and simple local execution. |
| Adaptive logic | Scikit-learn decision tree plus guardrails | Transparent prototype recommendation from score, accuracy, mistakes, time, and current level. |
| Persistence | JSON files | Easy to demonstrate and inspect during a prototype; replace in production. |
| Offline | Service worker + localStorage queue | Network-first display with cached fallback and retained selected writes. |
| Authentication | Gmail SMTP OTP + bearer session token | Password-free guardian login for the prototype. |

## 5. What each activity measures

- Visual Memory: picture-pair matching; tracks moves, mistakes, score, accuracy, and time.
- Sequence Recall: ordered digit recall; measures correctly recalled positions.
- Pattern Focus: detect the different shape; measures attention across rounds.
- Family Memory: familiar photos, names, and relationships; makes practice personal.
- Daily Routine Recall: orders familiar moments such as meals, water, medicine, family connection, and rest.

These are engagement measures only. They are not medical assessments and do not produce a diagnosis.


## 5.1 Clinical Cognitive Index & Auditory Nudging Innovations

- **Standardized Clinical Cognitive Index (MMSE / MoCA Alignment)**: Maps multi-domain game performance (Orientation in *Routine*, Working Memory in *Sequence*, Visual Attention in *Pattern/Visual*, Reminiscence in *Family*) into a 30-point standardized scale. Provides guardians and neurologists with recognizable score ranges (26-30: Normal, 18-25: MCI, 10-17: Moderate, <10: Severe).
- **Proactive Auditory Nudging**: Automated daytime (8 AM - 8 PM) inactivity detection. If a player remains idle for 15 minutes, SMARAN speaks a gentle prompt in their native language (English, Hindi, Assamese, Bengali, Khasi) with fallback voice routing (`bn-IN`/`hi-IN`), tackling cognitive apathy without triggering alarm distress.

## 6. Progress analytics

The progress endpoint produces a chart-ready 14-day view:

- daily sessions, score, and average accuracy;
- combined total sessions, active days, and average accuracy;
- per-game sessions, average score, best score, and accuracy.

The player progress page renders the combined daily chart and per-game bars. The guardian care-summary API includes the same analytics payload for a selected player, so activity context is consistent across interfaces.

## 7. Localisation and accessibility

The shared frontend layer stores the selected language locally and broadcasts a `smaran-language` event. Static marked elements and known legacy controls are translated immediately; pages that rebuild dynamic content rerender it through the same translator.

Supported UI languages: English, Hindi, Assamese, Bengali, and Khasi. Browser text-to-speech and voice input are used when the device supports them; typed interaction remains available if speech services are unavailable.

## 8. Privacy and safety answer

SMARAN deliberately presents activity information, not health conclusions. Guardian summaries contain a non-diagnostic disclaimer. In the prototype, records are local JSON files and photos are local uploads. A production release would migrate to encrypted database storage, HTTPS, durable OTP/session storage, role-based access control, consent flows, retention policy, audit logs, backups, and a security/privacy review.

## 9. Likely jury questions and precise answers

### Is this a medical diagnosis tool?
No. It supports engagement and records in-app activity. Scores, trends, recommendations, and alerts are explicitly non-diagnostic.

### How is the AI used?
After a game, a small decision-tree prototype recommends a next difficulty from accuracy, mistakes, time, score, and current level. Guardrails limit a change to one level and keep levels between 1 and 4. It does not infer a disease or clinical condition.

### Why use JSON instead of a database?
The current build is a demonstrable prototype that works locally without infrastructure. The interfaces and API boundaries are deliberately separated so JSON storage can be replaced by PostgreSQL/Firebase or another secure service for deployment.

### How does it work without internet?
The service worker keeps core assets available, and selected failed writes are queued locally then synced after reconnecting. Email OTP and photo upload need the network because they rely on external services and server storage.

### How is guardian access protected?
Guardian registration/login uses a short-lived, single-use email OTP. The backend issues a bearer session token, then checks both token validity and guardian ownership on protected player routes.

### How are regional needs addressed?
The interface supports Hindi, Assamese, Bengali, and Khasi alongside English. Daily-routine content uses familiar activities such as tea, water, meals, gardening, market visits, and family connection; Family Memory uses each user's own photos.

### What happens if a user has no activity data?
The dashboard presents an honest empty state and suggests completing a short activity. It does not fabricate trends or insights.

## 10. Demo script

1. Open the home page; change the language and show immediate UI translation.
2. Enter as a guest, open a game, and complete a short round.
3. Open See Progress to show combined daily and per-game analytics.
4. Register/sign in as a guardian using configured OTP email.
5. Create a player, open their progress record, add an observation, and generate a care summary.
6. Turn off connectivity briefly to demonstrate queued selected actions, then reconnect.

### Voice-command demo

Tap the NPC guide and say: `start game`, `visual memory`, `progress`, `reminders`, `back`, `login`, `guest`, `create care summary`, `download summary`, `save observation`, `refresh`, `listen`, `close`, or `language Khasi`. The same core commands accept Hindi, Assamese, Bengali, and Khasi aliases, for example `खेल शुरू करो`, `অগ্ৰগতি`, `খেলা শুরু করুন`, or `sdang jingïalehkai`. Context-sensitive commands act only when the relevant control is present on the current page.

### Hands-free wake-word demo

After one initial NPC tap and microphone permission, wake mode stays available on that page. Say `Hey SMARAN`, `Hi SMARAN`, `Hello SMARAN`, or simply `SMARAN`, then speak a command. Hindi, Assamese, Bengali, and Khasi wake phrases are also accepted. A user can say the wake phrase followed by a player name on the player-login page, for example: `Hey SMARAN Meera`; SMARAN fills the player-name field and submits the login. Browser microphone policies require that first tap/permission and may pause wake mode when the tab is backgrounded.

## 11. Honest limitations and next steps

- The chatbot is a local support assistant with rule-based responses, not a crisis or clinical service.
- Browser speech availability varies by browser and installed device voices.
- JSON data storage and in-memory sessions are prototype-only.
- The adaptive model is illustrative and needs ethically sourced, validated data and expert evaluation before any high-stakes use.
- Future work: secure cloud deployment, verified accessibility testing with target users, consent-led family-photo controls, analytics export controls, and professional clinical/care partnerships.
