# AUDIT: ALERTS, PHONE & GUARDIAN (Combined Verification)

## A. Alert & Emergency Contacts Loophole Status
- **A1/L2/L3 (Fake Defaults)**: CONFIRMED. `app.py` line 1419 defaulted to `+919876543210` and `(26.1445, 91.7362)`.
- **A2 (Unowned Contacts)**: CONFIRMED. Phone stored on `geofence.json` without E.164 verification, relationships, or multiple contacts.
- **A3/L5 (No Authorisation on Geofence Mutation)**: CONFIRMED. Geofence endpoints lacked session verification.
- **A4/G7 (Hard-coded User ID 1)**: CONFIRMED. `guardian/app.js` hard-coded `userId = 1`.
- **A5 (Patient Sent Own Alert)**: CONFIRMED. Player screen triggered direct WhatsApp link.
- **A6/P4 (Tab Dependent Evaluation)**: CONFIRMED. Geofence only evaluated on incoming location pings.
- **A7/L6 (Tracker on Guardian Page)**: CONFIRMED. `shared.js` ran `initGeofenceTracker()` globally on all pages.
- **B1-B8 (Notification Flooding)**: CONFIRMED. Simultaneous banners, companion auto-speaking, no prioritization.

## B. Guardian Dashboard & Graphs Status
- **G1-G4 (Scroll / Inline Styles / Brittle JS)**: CONFIRMED. Minified one-liners and table DOM manipulation in `guardian/app.js`.
- **G8-G10 (Crude CSS Bar Charts & Date Out-of-bounds)**: CONFIRMED. Zero-axis bar strips with max(4, accuracy) hiding inactive days.
- **G13-G15 (Plain TXT Downloads & Clinical Stage Labels)**: CONFIRMED. Only `.txt` export existed, labeling patients as "Severe Cognitive Impairment".

## C. Phone Readiness Status
- **P1 (No Manifest / Service Worker Unregistered)**: CONFIRMED. `sw.js` was never called via `navigator.serviceWorker.register`.
- **P2 (Hard-coded window.location.origin)**: CONFIRMED. Breaks under native app wrapper.
- **P5 (JSON Concurrency Risk)**: CONFIRMED. File writes lacked transactional locking.
- **P6 (Hardcoded Games Registry)**: CONFIRMED. 7 static game cards with string-based domain mapping.
