# SMARAN Deployment & Mobile Readiness Guide

## 1. Local Testing
Run the Flask server:
```bash
python backend/app.py
```
Open in desktop browser or phone on the same Wi-Fi: `http://<YOUR_LAN_IP>:5000`

## 2. HTTPS & Production Host
Browsers enforce that Geolocation, Service Worker, and PWA installation only function over **HTTPS** (or `localhost`).
Deploy the backend using `waitress` (Windows) or `gunicorn` (Linux):
```bash
pip install waitress
waitress-serve --port=5000 backend.app:app
```

## 3. PWA Installation
- Open SMARAN in Chrome on Android.
- Tap the three-dot menu -> **"Install app"** or **"Add to Home Screen"**.
- The app installs with standalone display and SMARAN green theme.

## 4. Capacitor Android Native Build
To compile as an Android APK:
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init SMARAN com.smaran.app --web-dir=frontend
npx cap add android
npx cap sync
```
Open in Android Studio and build APK.
