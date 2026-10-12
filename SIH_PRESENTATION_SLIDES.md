# SMARAN: SIH Presentation Slide Deck & Pitch Script

---

## 📽️ Slide 1: Title & Cover
**Slide Title**: SMARAN (स्मरण) — Culturally Familiar, Multilingual Cognitive Engagement & Care Platform  
**Subtitle**: Empowering Dementia Patients with Gentle Cognitive Activities & Clinical Guardian Insights  
**Tagline**: *Preserving dignity, memory, and connection in every home.*  

---

## 🚨 Slide 2: Problem Statement & Clinical Challenges
**Key Points**:
1. **Rising Dementia Prevalence**: Millions of elderly adults across India face progressive memory loss and executive function decline.
2. **Cognitive Apathy & Inertia**: Patients lose initiative to start tasks, leading to rapid mental decline if unengaged.
3. **Language & Cultural Barriers**: Existing digital tools are English-only, abstract, and confusing for non-English speaking elderly patients.
4. **Caregiver Burden**: Family guardians lack objective, non-intrusive ways to monitor daily cognitive health and memory routines.

---

## 💡 Slide 3: Proposed Solution — The SMARAN Ecosystem
**Key Points**:
- **Player Space**: Low-pressure, culturally familiar micro-activities requiring no complex logins.
- **5 Regional Languages**: English, Hindi, Assamese, Bengali, and Khasi with full Speech Synthesis (TTS).
- **Reminiscence Therapy**: Integrates real uploaded family photos and custom voice prompts.
- **Guardian Dashboard**: OTP-authenticated care space providing analytics, observations, and downloadable summaries.

---

## 🎮 Slide 4: 5 Core Cognitive Activity Modules
**Key Points**:
1. **Daily Routine Recall**: Re-orders familiar daily events (morning tea, medicine, meals, market visit) to maintain functional independence.
2. **Family Memory**: Personal face & relationship matching using uploaded family photos (*"Who is Rahul?"*).
3. **Sequence Recall**: Trains short-term working digit memory and ordering.
4. **Pattern Focus**: Enhances focused visual discrimination and attention span.
5. **Visual Memory**: Card-matching activity for spatial recognition.

---

## 🩺 Slide 5: Key Innovation 1 — Standardized MMSE / MoCA Clinical Index
**Key Points**:
- **From Raw Stats to Clinical Meaning**: Translates raw accuracy and speed into a recognized **30-Point MMSE / MoCA Clinical Cognitive Index**.
- **Domain Mapping**:
  - *Orientation & Routine* (6 pts)
  - *Working Memory* (6 pts)
  - *Visual Spatial & Attention* (10 pts)
  - *Personal Reminiscence* (8 pts)
- **Clinical Classifications**:
  - **26–30**: Normal Cognitive Function
  - **18–25**: Mild Cognitive Impairment (MCI)
  - **10–17**: Moderate Cognitive Decline
  - **< 10**: Severe Cognitive Impairment

---

## 🔬 Slide 6: Scientific Validation & Clinical Foundation (The 4 Research Keys)
**Key Points**:
1. **Reminiscence & Music Therapy Key**: Jacobsen et al. (*Brain*, 2015) & Woods et al. (*Cochrane Review*, 2018) — fMRI scans prove 1970s–80s musical memory network in the caudal anterior cingulate cortex is spared from Alzheimer's atrophy.
2. **Voice-First Companion Key**: Rampioni et al. (*JMIR*, 2021) — Hands-free conversational agents eliminate executive function friction and increase daily engagement by >60%.
3. **Clinical Cognitive Scoring Key**: Nasreddine et al. (*MoCA*, 2005) & Creavin et al. (*Cochrane*, 2016) — Standardized 30-Point MMSE/MoCA mapping translates gameplay metrics into actionable medical OPD data.
4. **Indian Cultural Adaptation Key**: ICMR Neuro-Cognitive Tool Box (*ICMR-NCTB*, 2019) — Native language support (Assamese, Bengali, Khasi, Hindi) and regional cultural triggers prevent false cognitive bias in South Asian populations.

---

## 🔊 Slide 7: Key Innovation 2 — Proactive Auditory Nudging
**Key Points**:
- **Combats Apathy**: Detects 15 minutes of inactivity during daytime (8 AM – 8 PM).
- **Gentle Voice Prompt**: Speaks a warm prompt in the user's native language rather than sounding harsh digital alarms.
- **Regional Voice Fallback**: Smart routing (`bn-IN`, `hi-IN`) ensures clear local speech synthesis even when native browser voices are missing.

---

## 📊 Slide 8: Guardian Care Space & Analytics
**Key Points**:
- **Password-Free Auth**: Secure Gmail OTP verification.
- **Behavioral Observations**: Log real-world observations (*Good mood, Seemed tired, Needed help, Forgot routine*).
- **Care Summary Export**: One-click generation of PDF/HTML care summaries for medical visits.

---

## 🌐 Slide 9: Offline-First Architecture & Technology Stack
**Key Points**:
- **Frontend**: Lightweight HTML, CSS, Vanilla JS with Service Worker caching.
- **Backend**: Python Flask API with JSON file persistence.
- **Adaptive AI**: Scikit-Learn Decision Tree model for dynamic difficulty scaling (Levels 1–4).
- **Offline Queue**: Saves activity results locally when offline and auto-syncs upon reconnection.

---

## 🎬 Slide 10: 1-Minute Live Demo Pitch Script
**Speaker Script**:
> *"Good morning judges! This is SMARAN. Notice how a player can select Bengali or Assamese with one tap. When I click Daily Routine, the app speaks instructions in native voice: 'দৈনন্দিন কাজগুলি সঠিক ক্রমে রাখুন'. If the patient is idle for 15 minutes, SMARAN gently speaks to prompt them. On the Guardian Dashboard, caregivers don't just see percentage numbers—they see an estimated **26/30 MMSE Clinical Score** ready to show their doctor."*

---

## 🚀 Slide 11: Future Scope & Roadmap
**Key Points**:
1. **Hands-Free Voice Input (Speech-to-Text)** for patients with hand tremors.
2. **WhatsApp / SMS Instant Alerts** for sudden cognitive score drops.
3. **IoT Smart Pillbox Integration** for direct medication adherence tracking.

---

## ❓ Slide 12: Expected Jury Q&A
- **Q: Is SMARAN a medical diagnostic tool?**  
  *A: No, SMARAN is a cognitive engagement and care-support platform. It provides explainable, non-diagnostic activity metrics to assist caregivers and doctors.*
- **Q: How does it work in rural areas with poor internet?**  
  *A: SMARAN is 100% offline-first. Service Workers cache the app, and activity results queue locally in localStorage until network returns.*

---

## 🏆 Slide 13: Conclusion & Summary
**Summary**:
SMARAN bridges everyday cultural familiarity with clinical oversight, offering dementia patients a dignified, accessible path to cognitive health.
