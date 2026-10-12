/* Shared accessibility, language, voice engine, and offline helpers for SMARAN. */
(() => {
  const API = window.location.origin;

  // Primary 9-Language Dictionary covering every UI key across SMARAN
  const dictionary = {
    English: {
      listen: "Listen", reminders: "Reminders", back: "Back", addReminder: "Add reminder", complete: "Complete", delete: "Delete",
      noReminders: "No reminders yet.", save: "Save reminder", medicine: "Medicine", hydration: "Hydration", activity: "Activity",
      appointment: "Appointment", language: "Language", offlineSaved: "Saved safely on this device. It will sync when online.",
      startNow: "Start now", guardianAccess: "Guardian access", howItHelps: "How it helps", playerSpace: "PLAYER SPACE",
      readyToPlay: "Ready to play?", startPlaying: "Start playing", tryGuest: "Try as a guest", welcomeBack: "Welcome back",
      yourName: "Your name", continueActivities: "Continue to activities", myProgress: "My progress", chooseActivity: "Choose an activity",
      playActivity: "Play activity", backHome: "Back to home", gamesPlayed: "Games played", averageAccuracy: "Average accuracy",
      gameHistory: "Game History", progressByActivity: "Progress by activity", loading: "Loading...", noGames: "No games played yet.",
      completeActivityProgress: "Complete an activity to see game-by-game progress.", unableProgress: "Unable to load progress.",
      players: "Players", addPlayer: "Add a player", playerName: "Player name", createPlayer: "Create player", logOut: "Log out",
      refresh: "Refresh", enterName: "Please enter the name created by your guardian.", unableToStart: "Unable to start right now.",
      chooseDifferent: "Choose the different shape.", wellDone: "Well done!", tryNextPattern: "That one matches. Let us try the next pattern.",
      activityComplete: "Activity complete.", nextLevel: "Next level", watchSequence: "Watch the sequence…", enterSequence: "Enter the numbers in the same order. Take your time.",
      enterNumbersFirst: "Please enter the numbers first.", correctSequence: "Correct sequence! Well done.", sequenceWas: "The sequence was",
      reminderSaved: "Reminder saved.", reminderDeleted: "Reminder deleted.", reminderComplete: "Reminder marked complete.",
      deleteReminderConfirm: "Delete this reminder?", offlineReminders: "Unable to load reminders while offline.",
      chooseFirst: "Choose what happens first, then continue in order.", routinePlaced: "You placed", of: "of", stepsInOrder: "steps in order.",
      nextLevelIs: "Your next level is", home: "Home", or: "or", login: "Log in", createAccount: "Create account",
      guardianSpace: "GUARDIAN SPACE", guardianDashboard: "GUARDIAN DASHBOARD", supportProgress: "Support their progress, with clarity.",
      guardianIntro: "One calm place to follow every player’s activity and achievements.", secureCode: "We’ll send a secure code to your Gmail.",
      gmailAddress: "Gmail address", sendCode: "Send verification code", verificationCode: "6-digit verification code", verifyLogin: "Verify and log in",
      resendCode: "Resend code", createAccountIntro: "No password to remember. Sign in safely with Gmail OTP.", fullName: "Your full name",
      verifyCreate: "Verify and create account", dashboardGreeting: "Good to see you,", dashboardIntro: "Here is the latest activity across your players.",
      progressRecords: "Progress records", performanceIntro: "Performance and recent activities in one view.", playersLogin: "Players use only their name to log in.",
      optional: "optional", loadingProgress: "Loading progress…", loginName: "Login:", games: "games", aiInsight: "AI activity insight",
      activityInsight: "Activity insight will appear after a few sessions.", noPlayers: "No players yet. Add a player to start following their progress.",
      observationIntro: "Save a short real-life context note for this player.", goodMood: "Good mood", seemedTired: "Seemed tired",
      neededHelp: "Needed help", forgotRoutine: "Forgot routine", moreEngaged: "More engaged than usual", observationExample: "For example: Needed help starting an activity today.",
      chooseObservation: "Choose one observation option first.", careAlert: "Care alert:", couldNotLoad: "Could not load progress.",
      couldNotSaveObservation: "Could not save the observation.", couldNotPrepareSummary: "Could not prepare the care summary.",
      couldNotDownloadSummary: "Could not download the care summary.", sessionExpired: "Your session expired. Please log in again.",
      somethingWrong: "Something went wrong. Please try again.", playerLogin: "PLAYER SPACE", playerIntro: "Take your time. Enter the name your guardian created for you.",
      passwordNote: "There is no password to remember.", exampleMeera: "For example, Meera", activityProgress: "Your Activity Progress",
      activityAcross: "Your activity across all SMARAN games.", guestSetupFailed: "Guest setup failed", cognitiveActivity: "COGNITIVE ACTIVITY",
      startRoutine: "Start routine", checkOrder: "Check my order", writeSequence: "Write your number sequence", exampleSequence: "Example: 123",
      watchFirst: "Watch first. The writing space will open automatically when it is your turn.", clear: "Clear", checkAnswer: "Check my answer",
      patternIntro: "Look carefully and choose the shape that is different.", visualIntro: "Remember the pictures and find their pairs.",
      rememberPictures: "Remember the pictures!", findPictures: "Find the matching pictures!", gameSaveFailed: "Game finished, but result could not be saved.",
      memoryActivities: "MEMORY ACTIVITIES", gamesIntro: "Take your time. Every completed round is saved to your progress record.",
      memoryMatch: "MEMORY MATCH", findPairs: "Find matching picture pairs.", orderFocus: "ORDER & FOCUS", repeatSequence: "Remember and repeat the number sequence.",
      familiarFaces: "FAMILIAR FACES", familyIntro: "Add loved ones and play with their photos.", attentionPatterns: "ATTENTION & PATTERNS",
      findDifferent: "Find the shape that does not match.", familiarRoutines: "FAMILIAR ROUTINES", routineIntro: "Put familiar moments of the day in order.",
      dailyIntro: "Put familiar moments of the day in order. Take your time; there is no rush.", routineNote: "Routines can be different in every home. These gentle examples include tea, meals, family, and everyday care.",
      sequenceGuide: "Watch the numbers. Then type them in the same order.", visualGuide: "Remember the pictures and find their pairs.",
      patternGuide: "Look carefully and choose the shape that is different.", startWhenReady: "Press Start when you feel ready.",
      inactivityReminder: "Gentle nudge: Ready to try a quick activity?", dailyReminders: "Daily reminders", remindersIntro: "A simple list for medicines, water, activities, and appointments.",
      whatRemember: "What would you like to remember?", exampleReminder: "For example: Take morning medicine", reminderType: "Reminder type", dateTime: "Date and time",
      backToActivities: "← Back to activities", recentPerformance: "Recent performance", culturalRegion: "Cultural Region", customRoutineBuilder: "Custom Routine Builder",
      customRoutineIntro: "Set custom daily events & prompts for NPC voice companion.", routineTitle: "Routine Title", routineTitleExample: "e.g. Take BP Medicine",
      routineTime: "Time Slot", routineTimeExample: "e.g. 10:00 AM", saveCustomRoutine: "Save Custom Routine", heroEyebrow: "A GENTLE DAILY COMPANION",
      heroTitle: "A little help for every day.", heroDesc: "Simple activities to support memory, routine and confidence — at your own pace.", heroStone: "Small Steps Brighter Days",
      stayActive: "Stay Active", feelConnected: "Feel Connected", seeProgress: "See Progress", everyMemoryMatters: "Because every memory matters.",
      chooseSpace: "CHOOSE YOUR SPACE", howUseSmaran: "How would you like to use SMARAN?", imPlayer: "I'm a Player", playerCardDesc: "Play simple activities and keep your mind active.",
      startAsPlayer: "Start as Player →", imGuardian: "I'm a Guardian", guardianCardDesc: "View progress, support daily routine and stay connected.", guardianAccessCard: "Guardian Access →",
      howItHelpsEyebrow: "HOW SMARAN HELPS", gentlePractice: "Gentle practice, meaningful support.", supportsMemory: "Supports memory", supportsMemoryDesc: "Simple activities like picture matching and sequence recall.",
      encouragesAttention: "Encourages attention", encouragesAttentionDesc: "Short, enjoyable tasks that help focus.", buildsConnection: "Builds connection", buildsConnectionDesc: "Play with familiar faces and routines.",
      tracksProgress: "Tracks progress", tracksProgressDesc: "Guardians can see activity and progress over time.", footerText: "Small activities. A brighter tomorrow.",
      whatCallYou: "What should we call you?", playerDialogSub: "Enter the name your guardian created, or start a guest activity.",
      retroNostalgia: "70s-80s RETRO NOSTALGIA", surSmaranTitle: "Sur-Smaran", surSmaranIntro: "Listen to iconic tunes & match classic melodies.",
      regionalHeritage: "REGIONAL HERITAGE", regionalFestivals: "Regional Festivals", festivalsIntro: "Recall traditions of Bihu, Durga Puja, & Shad Suk Mynsiem.",
      memoryTag: "Memory", orderTag: "Order", familyTag: "Family", patternTag: "Pattern", routineTag: "Routine", musicTag: "Music", cultureTag: "Culture",
      reminiscenceTherapy: "REMINISCENCE THERAPY", surSmaranHeader: "Sur-Smaran (70s–80s Music Memory)", surSmaranDesc: "Listen to retro melodies and identify iconic singers & tunes from the golden era of Indian music.",
      playRetroMelody: "Play Retro Melody", audioHint: "Click the button to listen to the retro melody chime.", nextMelody: "Next Melody →",
      culturalReminiscence: "CULTURAL REMINISCENCE", regionalFestivalsHeader: "Regional Festivals Recall", regionalFestivalsDesc: "Connect cherished traditions, seasonal celebrations, and cultural heritage across Assam, Bengal, Meghalaya, and India.", nextFestival: "Next Festival →",
      selectRegionLabel: "🌏 Select Cultural Region:", allRegionsOption: "All Regions / Whole India", listenQuestion: "🔊 Listen Question",
      switchToWriteMode: "✍️ Write Answer Mode", switchToOptionMode: "🔘 Click Option Mode", writeAnswerLabel: "Type or speak your answer:",
      restartGame: "↻ Restart Round"
    },
    Hindi: {
      listen: "सुनें", reminders: "रिमाइंडर", back: "वापस", addReminder: "रिमाइंडर जोड़ें", complete: "पूरा करें", delete: "हटाएं",
      noReminders: "अभी कोई रिमाइंडर नहीं है।", save: "रिमाइंडर सहेजें", medicine: "दवा", hydration: "पानी", activity: "गतिविधि",
      appointment: "मुलाकात", language: "भाषा", offlineSaved: "आपकी जानकारी सुरक्षित है। ऑनलाइन होने पर सिंक होगी।",
      startNow: "अभी शुरू करें", guardianAccess: "अभिभावक प्रवेश", howItHelps: "यह कैसे मदद करता है", playerSpace: "खिलाड़ी स्थान",
      readyToPlay: "खेलने के लिए तैयार हैं?", startPlaying: "खेलना शुरू करें", tryGuest: "अतिथि के रूप में प्रयास करें", welcomeBack: "वापसी पर स्वागत है",
      yourName: "आपका नाम", continueActivities: "गतिविधियों पर जाएँ", myProgress: "मेरी प्रगति", chooseActivity: "गतिविधि चुनें",
      playActivity: "गतिविधि खेलें", backHome: "होम पर जाएँ", gamesPlayed: "खेले गए खेल", averageAccuracy: "औसत सटीकता",
      gameHistory: "खेल इतिहास", progressByActivity: "गतिविधि अनुसार प्रगति", loading: "लोड हो रहा है...", noGames: "अभी कोई खेल नहीं खेला गया।",
      completeActivityProgress: "खेल-दर-खेल प्रगति देखने के लिए एक गतिविधि पूरी करें।", unableProgress: "प्रगति लोड नहीं हो सकी।",
      players: "खिलाड़ी", addPlayer: "खिलाड़ी जोड़ें", playerName: "खिलाड़ी का नाम", createPlayer: "खिलाड़ी बनाएँ", logOut: "लॉग आउट",
      refresh: "रीफ़्रेश", enterName: "कृपया अपने अभिभावक द्वारा बनाया गया नाम लिखें।", unableToStart: "अभी शुरू नहीं हो सका।",
      chooseDifferent: "अलग आकृति चुनें।", wellDone: "बहुत अच्छा!", tryNextPattern: "यह दूसरी आकृतियों जैसा है। अगला पैटर्न आज़माएँ।",
      activityComplete: "गतिविधि पूरी हुई।", nextLevel: "अगला स्तर", watchSequence: "क्रम देखें…", enterSequence: "संख्याएँ उसी क्रम में लिखें। आराम से करें।",
      enterNumbersFirst: "पहले संख्याएँ लिखें।", correctSequence: "सही क्रम! बहुत अच्छा।", sequenceWas: "क्रम था",
      reminderSaved: "रिमाइंडर सहेजा गया।", reminderDeleted: "रिमाइंडर हटाया गया।", reminderComplete: "रिमाइंडर पूरा हुआ।",
      deleteReminderConfirm: "क्या यह रिमाइंडर हटाएँ?", offlineReminders: "ऑफ़लाइन होने पर रिमाइंडर लोड नहीं हो सके।",
      chooseFirst: "पहले होने वाला काम चुनें, फिर क्रम जारी रखें।", routinePlaced: "आपने", of: "में से", stepsInOrder: "कदम सही क्रम में रखे।",
      nextLevelIs: "आपका अगला स्तर है", home: "होम", or: "या", login: "लॉग इन", createAccount: "खाता बनाएँ",
      guardianSpace: "अभिभावक स्थान", guardianDashboard: "अभिभावक डैशबोर्ड", supportProgress: "उनकी प्रगति को स्पष्टता से सहारा दें।",
      guardianIntro: "हर खिलाड़ी की गतिविधि और उपलब्धियों को देखने की एक शांत जगह।", secureCode: "हम आपके Gmail पर सुरक्षित कोड भेजेंगे।",
      gmailAddress: "Gmail पता", sendCode: "सत्यापन कोड भेजें", verificationCode: "6-अंकीय सत्यापन कोड", verifyLogin: "सत्यापित करें और लॉग इन करें",
      resendCode: "कोड फिर भेजें", createAccountIntro: "याद रखने के लिए कोई पासवर्ड नहीं। Gmail OTP से सुरक्षित साइन इन करें।", fullName: "आपका पूरा नाम",
      verifyCreate: "सत्यापित करें और खाता बनाएँ", dashboardGreeting: "आपको देखकर अच्छा लगा,", dashboardIntro: "यहाँ आपके खिलाड़ियों की नवीनतम गतिविधि है।",
      progressRecords: "प्रगति रिकॉर्ड", performanceIntro: "एक जगह प्रदर्शन और हाल की गतिविधियाँ।", playersLogin: "खिलाड़ी केवल अपने नाम से लॉग इन करते हैं।",
      optional: "वैकल्पिक", loadingProgress: "प्रगति लोड हो रही है…", loginName: "लॉगिन:", games: "खेल", aiInsight: "AI गतिविधि जानकारी",
      activityInsight: "कुछ सत्रों के बाद गतिविधि जानकारी दिखाई देगी।", noPlayers: "अभी कोई खिलाड़ी नहीं। प्रगति देखने के लिए खिलाड़ी जोड़ें।",
      observationIntro: "इस खिलाड़ी के लिए वास्तविक जीवन का छोटा संदर्भ नोट सहेजें।", goodMood: "अच्छा मूड", seemedTired: "थके हुए लगे",
      neededHelp: "मदद चाहिए थी", forgotRoutine: "दिनचर्या भूल गए", moreEngaged: "सामान्य से अधिक जुड़े हुए", observationExample: "उदाहरण: आज गतिविधि शुरू करने में मदद चाहिए थी।",
      chooseObservation: "पहले एक अवलोकन विकल्प चुनें।", careAlert: "देखभाल चेतावनी:", couldNotLoad: "प्रगति लोड नहीं हो सकी।",
      couldNotSaveObservation: "अवलोकन सहेजा नहीं जा सका।", couldNotPrepareSummary: "देखभाल सारांश तैयार नहीं हो सका।",
      couldNotDownloadSummary: "सारांश डाउनलोड नहीं हो सका।", sessionExpired: "आपका सत्र समाप्त हो गया। कृपया फिर लॉग इन करें।",
      somethingWrong: "कुछ गलत हुआ। फिर प्रयास करें।", playerLogin: "खिलाड़ी स्थान", playerIntro: "आराम से करें। अपने अभिभावक द्वारा बनाया नाम लिखें।",
      passwordNote: "याद रखने के लिए कोई पासवर्ड नहीं है।", exampleMeera: "उदाहरण, मीरा", activityProgress: "आपकी गतिविधि प्रगति",
      activityAcross: "सभी SMARAN खेलों में आपकी गतिविधि।", guestSetupFailed: "अतिथि सेटअप विफल हुआ", cognitiveActivity: "मानसिक गतिविधि",
      startRoutine: "दिनचर्या शुरू करें", checkOrder: "मेरा क्रम जाँचें", writeSequence: "अपना संख्या क्रम लिखें", exampleSequence: "उदाहरण: 123",
      watchFirst: "पहले देखें। आपकी बारी आने पर लिखने की जगह खुलेगी।", clear: "साफ़ करें", checkAnswer: "मेरा उत्तर जाँचें",
      patternIntro: "ध्यान से देखें और अलग आकृति चुनें।", visualIntro: "तस्वीरें याद रखें और उनके जोड़े खोजें।",
      rememberPictures: "तस्वीरें याद रखें!", findPictures: "मिलती तस्वीरें खोजें!", gameSaveFailed: "खेल पूरा हुआ, पर परिणाम सहेजा नहीं जा सका।",
      memoryActivities: "स्मृति गतिविधियाँ", gamesIntro: "आराम से करें। हर पूरा राउंड आपकी प्रगति में सहेजा जाता है।",
      memoryMatch: "स्मृति मिलान", findPairs: "मिलती तस्वीरों के जोड़े खोजें।", orderFocus: "क्रम और ध्यान", repeatSequence: "संख्या क्रम याद रखें और दोहराएँ।",
      familiarFaces: "परिचित चेहरे", familyIntro: "प्रियजनों को जोड़ें और उनकी तस्वीरों से खेलें।", attentionPatterns: "ध्यान और पैटर्न",
      findDifferent: "वह आकृति खोजें जो मेल नहीं खाती।", familiarRoutines: "परिचित दिनचर्याएँ", routineIntro: "दिन के परिचित पलों को क्रम में रखें।",
      dailyIntro: "दिन के परिचित पलों को क्रम में रखें। आराम से करें; कोई जल्दी नहीं है।", routineNote: "हर घर की दिनचर्या अलग हो सकती है। इन उदाहरणों में चाय, भोजन, परिवार और रोज़ की देखभाल शामिल है।",
      sequenceGuide: "संख्याएँ देखें। फिर उन्हें उसी क्रम में लिखें।", visualGuide: "तस्वीरें याद रखें और उनके जोड़े खोजें।",
      patternGuide: "ध्यान से देखें और अलग आकृति चुनें।", startWhenReady: "तैयार होने पर शुरू दबाएँ।",
      inactivityReminder: "हल्का स्मरण: क्या आप एक छोटी गतिविधि के लिए तैयार हैं?", dailyReminders: "दैनिक रिमाइंडर", remindersIntro: "दवा, पानी, गतिविधियों और अपॉइंटमेंट की एक सरल सूची।",
      whatRemember: "आप क्या याद रखना चाहते हैं?", exampleReminder: "उदाहरण: सुबह की दवा लें", reminderType: "रिमाइंडर प्रकार", dateTime: "दिनांक और समय",
      backToActivities: "← गतिविधियों पर वापस जाएँ", recentPerformance: "हाल का प्रदर्शन", culturalRegion: "सांस्कृतिक क्षेत्र", customRoutineBuilder: "कस्टम रूटीन बिल्डर",
      customRoutineIntro: "एनपीसी आवाज साथी के लिए कस्टम दैनिक कार्यक्रम निर्धारित करें।", routineTitle: "रूटीन शीर्षक", routineTitleExample: "उदा. बीपी दवा लें",
      routineTime: "समय सीमा", routineTimeExample: "उदा. सुबह 10:00 बजे", saveCustomRoutine: "कस्टम रूटीन सहेजें", heroEyebrow: "एक सौम्य दैनिक साथी",
      heroTitle: "हर दिन के लिए थोड़ी सी मदद।", heroDesc: "अपनी गति से स्मृति, दिनचर्या और आत्मविश्वास का समर्थन करने वाली सरल गतिविधियाँ।", heroStone: "छोटे कदम उज्ज्वल दिन",
      stayActive: "सक्रिय रहें", feelConnected: "जुड़े रहें", seeProgress: "प्रगति देखें", everyMemoryMatters: "क्योंकि हर याद मायने रखती है।",
      chooseSpace: "अपना स्थान चुनें", howUseSmaran: "आप SMARAN का उपयोग कैसे करना चाहेंगे?", imPlayer: "मैं एक खिलाड़ी हूँ", playerCardDesc: "सरल गतिविधियाँ खेलें और अपने दिमाग को सक्रिय रखें।",
      startAsPlayer: "खिलाड़ी के रूप में शुरू करें →", imGuardian: "मैं एक अभिभावक हूँ", guardianCardDesc: "प्रगति देखें, दैनिक दिनचर्या का समर्थन करें और जुड़े रहें।", guardianAccessCard: "अभिभावक प्रवेश →",
      howItHelpsEyebrow: "स्मरण कैसे मदद करता है", gentlePractice: "सौम्य अभ्यास, सार्थक समर्थन।", supportsMemory: "स्मृति का समर्थन करता है", supportsMemoryDesc: "चित्र मिलान और क्रम स्मरण जैसी सरल गतिविधियाँ।",
      encouragesAttention: "ध्यान को बढ़ावा देता है", encouragesAttentionDesc: "छोटे, सुखद कार्य जो ध्यान केंद्रित करने में मदद करते हैं।", buildsConnection: "संबंध बनाता है", buildsConnectionDesc: "परिचित चेहरों और दिनचर्या के साथ खेलें।",
      tracksProgress: "प्रगति को ट्रैक करता है", tracksProgressDesc: "अभिभावक समय के साथ गतिविधि और प्रगति देख सकते हैं।", footerText: "छोटी गतिविधियाँ। एक उज्ज्वल कल।",
      whatCallYou: "हम आपको क्या कहें?", playerDialogSub: "अपने अभिभावक द्वारा बनाया गया नाम दर्ज करें, या अतिथि गतिविधि शुरू करें।",
      retroNostalgia: "70-80 के दशक का संगीतमय सफर", surSmaranTitle: "सुर-स्मरण", surSmaranIntro: "सदाबहार धुनें सुनें और क्लासिक संगीत का मिलान करें।",
      regionalHeritage: "क्षेत्रीय विरासत", regionalFestivals: "क्षेत्रीय त्योहार", festivalsIntro: "बिहू, दुर्गा पूजा और शाद सुक मायन्सिएम की परंपराओं को याद करें।",
      memoryTag: "स्मृति", orderTag: "क्रम", familyTag: "परिवार", patternTag: "पैटर्न", routineTag: "दिनचर्या", musicTag: "संगीत", cultureTag: "संस्कृति",
      reminiscenceTherapy: "संस्मरण थेरेपी", surSmaranHeader: "सुर-स्मरण (70-80 दशक संगीत स्मरण)", surSmaranDesc: "रेट्रो धुनें सुनें और भारतीय संगीत के स्वर्ण युग के गायकों और धुनों को पहचानें।",
      playRetroMelody: "रेट्रो धुन बजाएं", audioHint: "रेट्रो धुन सुनने के लिए बटन पर क्लिक करें।", nextMelody: "अगला त्योहार →",
      culturalReminiscence: "सांस्कृतिक संस्मरण", regionalFestivalsHeader: "क्षेत्रीय त्योहार स्मरण", regionalFestivalsDesc: "असम, बंगाल, मेघालय और भारत की परंपराओं और त्योहारों से जुड़ें।", nextFestival: "अगला त्योहार →",
      selectRegionLabel: "🌏 सांस्कृतिक क्षेत्र चुनें:", allRegionsOption: "सभी क्षेत्र / संपूर्ण भारत", listenQuestion: "🔊 प्रश्न सुनें",
      switchToWriteMode: "✍️ उत्तर लिखें मोड", switchToOptionMode: "🔘 विकल्प चुनें मोड", writeAnswerLabel: "अपना उत्तर लिखें या बोलें:",
      restartGame: "↻ राउंड पुनः शुरू करें"
    },
    Assamese: {
      listen: "শুনক", reminders: "সোঁৱৰণী", back: "পিছলৈ", addReminder: "সোঁৱৰণী যোগ কৰক", complete: "সম্পূৰ্ণ", delete: "আঁতৰাওক",
      noReminders: "এতিয়াও কোনো সোঁৱৰণী নাই।", save: "সোঁৱৰণী সাঁচক", medicine: "ঔষধ", hydration: "পানী", activity: "কাৰ্যকলাপ",
      appointment: "সাক্ষাৎ", language: "ভাষা", offlineSaved: "তথ্য সুৰক্ষিত আছে। অনলাইন হ’লে ছিংক হ’ব।",
      startNow: "এতিয়াই আৰম্ভ কৰক", guardianAccess: "অভিভাৱক প্ৰৱেশ", howItHelps: "ই কেনেকৈ সহায় কৰে", playerSpace: "খেলুৱৈ স্থান",
      readyToPlay: "খেলিবলৈ সাজু?", startPlaying: "খেল আৰম্ভ কৰক", tryGuest: "অতিথি হিচাপে চেষ্টা কৰক", welcomeBack: "পুনৰ স্বাগতম",
      yourName: "আপোনাৰ নাম", continueActivities: "কাৰ্যকলাপলৈ যাওক", myProgress: "মোৰ অগ্ৰগতি", chooseActivity: "কাৰ্যকলাপ বাছক",
      playActivity: "কাৰ্যকলাপ খেলক", backHome: "হোমলৈ যাওক", gamesPlayed: "খেলা খেল", averageAccuracy: "গড় সঠিকতা",
      gameHistory: "খেলৰ ইতিহাস", progressByActivity: "কাৰ্যকলাপ অনুসৰি অগ্ৰগতি", loading: "লোড হৈ আছে...", noGames: "এতিয়াও কোনো খেল খেলা হোৱা নাই।",
      completeActivityProgress: "খেল অনুসৰি অগ্ৰগতি চাবলৈ কাৰ্যকলাপ সম্পূৰ্ণ কৰক।", unableProgress: "অগ্ৰগতি লোড কৰিব নোৱাৰি।",
      players: "খেলুৱৈ", addPlayer: "খেলুৱৈ যোগ কৰক", playerName: "খেলুৱৈৰ নাম", createPlayer: "খেলুৱৈ সৃষ্টি কৰক", logOut: "লগ আউট",
      refresh: "সতেজ কৰক", enterName: "অনুগ্ৰহ কৰি আপোনাৰ অভিভাৱকে সৃষ্টি কৰা নামটো লিখক।", unableToStart: "এতিয়া আৰম্ভ কৰিব নোৱাৰি।",
      chooseDifferent: "বেলেগ আকৃতিটো বাছক।", wellDone: "খুব ভাল!", tryNextPattern: "সেইটো মিল খায়। পৰৱৰ্তী আৰ্হিটো চেষ্টা কৰক।",
      activityComplete: "কাৰ্যকলাপ সম্পূৰ্ণ।", nextLevel: "পৰৱৰ্তী স্তৰ", watchSequence: "ক্ৰমটো চাওক…", enterSequence: "একেই ক্ৰমত সংখ্যাবোৰ দিয়ক। লাহে লাহে কৰক।",
      enterNumbersFirst: "আগতে সংখ্যাবোৰ দিয়ক।", correctSequence: "সঠিক ক্ৰম! খুব ভাল।", sequenceWas: "ক্ৰমটো আছিল",
      reminderSaved: "সোঁৱৰণী সাঁচি থোৱা হ’ল।", reminderDeleted: "সোঁৱৰণী আঁতৰোৱা হ’ল।", reminderComplete: "সোঁৱৰণী সম্পূৰ্ণ হ’ল।",
      deleteReminderConfirm: "এই সোঁৱৰণী আঁতৰাব নেকি?", offlineReminders: "অফলাইনত সোঁৱৰণী লোড কৰিব নোৱাৰি।",
      chooseFirst: "প্ৰথমে হোৱা কামটো বাছক, তাৰ পিছত ক্ৰম কৰক।", routinePlaced: "আপুনি", of: "ৰ ভিতৰত", stepsInOrder: "পদক্ষেপ ক্ৰমত ৰাখিলে।",
      nextLevelIs: "আপোনাৰ পৰৱৰ্তী স্তৰ", home: "হোম", or: "বা", login: "লগ ইন", createAccount: "একাউণ্ট খোলক",
      guardianSpace: "অভিভাৱক স্থান", guardianDashboard: "অভিভাৱক ডেশ্বব’ৰ্ড", supportProgress: "তেওঁলোকৰ অগ্ৰগতি স্পষ্টভাৱে সমৰ্থন কৰক।",
      guardianIntro: "প্ৰতিজন খেলুৱৈৰ কাৰ্যকলাপ আৰু সাফল্য চোৱাৰ এখন শান্ত ঠাই।", secureCode: "আমি আপোনাৰ Gmail লৈ এক সুৰক্ষিত ক’ড পঠাম।",
      gmailAddress: "Gmail ঠিকনা", sendCode: "যাচাইকৰণ ক’ড পঠাওক", verificationCode: "৬ অংকৰ যাচাইকৰণ ক’ড", verifyLogin: "যাচাই কৰি লগ ইন কৰক",
      resendCode: "ক’ড পুনৰ পঠাওক", createAccountIntro: "মনত ৰাখিবলৈ কোনো পাসৱৰ্ড নাই। Gmail OTP ৰে সুৰক্ষিতভাৱে চাইন ইন কৰক।", fullName: "আপোনাৰ সম্পূৰ্ণ নাম",
      verifyCreate: "যাচাই কৰক আৰু একাউণ্ট সৃষ্টি কৰক", dashboardGreeting: "আপোনাক দেখি ভাল লাগিল,", dashboardIntro: "ইয়াত আপোনাৰ খেলুৱৈসকলৰ শেহতীয়া কাৰ্যকলাপ আছে।",
      progressRecords: "অগ্ৰগতি ৰেকৰ্ড", performanceIntro: "এক স্থানত প্ৰদৰ্শন আৰু শেহতীয়া কাৰ্যকলাপ।", playersLogin: "খেলুৱৈসকলে কেৱল নিজৰ নাম ব্যৱহাৰ কৰি লগ ইন কৰে।",
      optional: "ঐচ্ছিক", loadingProgress: "অগ্ৰগতি লোড হৈ আছে…", loginName: "লগইন:", games: "খেল", aiInsight: "AI কাৰ্যকলাপ তথ্য",
      activityInsight: "কিছুমান সত্ৰৰ পিছত কাৰ্যকলাপৰ তথ্য ওলাব।", noPlayers: "এতিয়াও কোনো খেলুৱৈ নাই। অগ্ৰগতি চাবলৈ খেলুৱৈ যোগ কৰক।",
      observationIntro: "এই খেলুৱৈজনৰ বাবে বাস্তব জীৱনৰ চমু টোকা সাঁচক।", goodMood: "ভাল মেজাজ", seemedTired: "ক্লান্ত যেন লাগিছিল",
      neededHelp: "সহায় লাগিছিল", forgotRoutine: "দিনচৰ্যা পাহৰিছিল", moreEngaged: "সাধাৰণতকৈ বেছি আগ্ৰহী", observationExample: "উদাহৰণ: আজি কাৰ্যকলাপ আৰম্ভ কৰাত সহায়ৰ প্ৰয়োজন আছিল।",
      chooseObservation: "প্ৰথমে এটা পৰ্যবেক্ষণ বাছক।", careAlert: "যত্ন সতৰ্কতা:", couldNotLoad: "অগ্ৰগতি লোড কৰিব নোৱাৰি।",
      couldNotSaveObservation: "পৰ্যবেক্ষণ সাঁচিব নোৱাৰি।", couldNotPrepareSummary: "যত্ন সাৰাংশ প্ৰস্তুত কৰিব নোৱাৰি।",
      couldNotDownloadSummary: "সাৰাংশ ডাউনল’ড কৰিব নোৱাৰি।", sessionExpired: "আপোনাৰ সত্ৰৰ সময় পাৰ হ’ল। অনুগ্ৰহ কৰি পুনৰ লগ ইন কৰক।",
      somethingWrong: "কিবা ভুল হ’ল। পুনৰ চেষ্টা কৰক।", playerLogin: "খেলুৱৈ স্থান", playerIntro: "লাহে লাহে কৰক। আপোনাৰ অভিভাৱকে সৃষ্টি কৰা নামটো দিয়ক।",
      passwordNote: "মনত ৰাখিবলৈ কোনো পাসৱৰ্ড নাই।", exampleMeera: "উদাহৰণ, মীৰা", activityProgress: "আপোনাৰ কাৰ্যকলাপ অগ্ৰগতি",
      activityAcross: "সকলো SMARAN খেলত আপোনাৰ কাৰ্যকলাপ।", guestSetupFailed: "অতিথি চেটআপ ব্যৰ্থ হ’ল", cognitiveActivity: "মানসিক কাৰ্যকলাপ",
      startRoutine: "দিনচৰ্যা আৰম্ভ কৰক", checkOrder: "মোৰ ক্ৰম যাচাই কৰক", writeSequence: "আপোনাৰ সংখ্যা ক্ৰম লিখক", exampleSequence: "উদাহৰণ: ১২৩",
      watchFirst: "প্ৰথমে চাওক। আপোনাৰ পাল আহিলে লিখাৰ ঠাই খোল খাব।", clear: "পৰিষ্কাৰ কৰক", checkAnswer: "মোৰ উত্তৰ যাচাই কৰক",
      patternIntro: "মন দি চাওক আৰু বেলেগ আকৃতিটো বাছক।", visualIntro: "ছবিবোৰ মনত ৰাখক আৰু মিল থকা যোৰ বিচাৰক।",
      rememberPictures: "ছবিবোৰ মনত ৰাখক!", findPictures: "মিল থকা ছবি বিচাৰক!", gameSaveFailed: "খেল সম্পূৰ্ণ হ’ল, কিন্তু ফলাফল সাঁচিব পৰা নগ’ল।",
      memoryActivities: "স্মৃতি কাৰ্যকলাপ", gamesIntro: "লাহে লাহে কৰক। প্ৰতিটো সম্পূৰ্ণ ৰাউণ্ড আপোনাৰ অগ্ৰগতিত সাঁচি থোৱা হয়।",
      memoryMatch: "স্মৃতি মিলান", findPairs: "মিল থকা ছবিৰ যোৰ বিচাৰক।", orderFocus: "ক্ৰম আৰু মনোযোগ", repeatSequence: "সংখ্যা ক্ৰম মনত ৰাখক আৰু পুনৰাবৃত্তি কৰক।",
      familiarFaces: "চিনাকি মুখ", familyIntro: "আপোনজনক যোগ কৰক আৰু তেওঁলোকৰ ফটোৰে খেলক।", attentionPatterns: "মনোযোগ আৰু আৰ্হি",
      findDifferent: "মিল নথকা আকৃতিটো বিচাৰক।", familiarRoutines: "চিনাকি দিনচৰ্যা", routineIntro: "দিনটোৰ চিনাকি সময়বোৰ ক্ৰমত ৰাখক।",
      dailyIntro: "দিনটোৰ চিনাকি সময়বোৰ ক্ৰমত ৰাখক। লাহে লাহে কৰক; কোনো খৰখেদা নাই।", routineNote: "প্ৰতিটো ঘৰৰ দিনচৰ্যা বেলেগ হ’ব পাৰে। চাহ, আহাৰ আৰু দৈনিক যত্ন ইয়াত অন্তৰ্ভুক্ত।",
      sequenceGuide: "সংখ্যাবোৰ চাওক। তাৰ পিছত একে ক্ৰমত লিখক।", visualGuide: "ছবিবোৰ মনত ৰাখক আৰু মিল থকা যোৰ বিচাৰক।",
      patternGuide: "মন দি চাওক আৰু বেলেগ আকৃতিটো বাছক।", startWhenReady: "সাজু হ’লে আৰম্ভ টিপক।",
      inactivityReminder: "কোমল সোঁৱৰণী: এটা সৰু কাৰ্যকলাপ কৰিবলৈ সাজুনে?", dailyReminders: "দৈনিক সোঁৱৰণী", remindersIntro: "ঔষধ, পানী, কাৰ্যকলাপ আৰু সাক্ষাৎৰ এক সৰল তালিকা।",
      whatRemember: "আপুনি কি মনত ৰাখিব বিচাৰে?", exampleReminder: "উদাহৰণ: ৰাতিপুৱাৰ ঔষধ লওক", reminderType: "সোঁৱৰণীৰ প্ৰকাৰ", dateTime: "তাৰিখ আৰু সময়",
      backToActivities: "← কাৰ্যকলাপলৈ ঘূৰি যাওক", recentPerformance: "শেহতীয়া প্ৰদৰ্শন", culturalRegion: "সাংস্কৃতিক অঞ্চল", customRoutineBuilder: "কষ্টম ৰুটিন বিল্ডাৰ",
      customRoutineIntro: "NPC ভয়েচ সংগীৰ বাবে দৈনিক অনুষ্ঠান নিৰ্ধাৰণ কৰক।", routineTitle: "ৰুটিনৰ শিৰোনাম", routineTitleExample: "উদাহৰণ: বিপি ঔষধ লওক",
      routineTime: "সময়", routineTimeExample: "উদাহৰণ: ৰাতিপুৱা ১০:০০ বজাত", saveCustomRoutine: "কষ্টম ৰুটিন সাঁচক", heroEyebrow: "এজন কোমল দৈনিক সংগী",
      heroTitle: "প্ৰতিটো দিনৰ বাবে অলপ সহায়।", heroDesc: "আপোনাৰ নিজৰ গতিত স্মৃতি, দিনচৰ্যা আৰু আত্মবিশ্বাস সমৰ্থন কৰা সৰল কাৰ্যকলাপ।", heroStone: "সৰু পদক্ষেপ উজ্জ্বল দিন",
      stayActive: "সক্ৰিয় থাকক", feelConnected: "সংযুক্ত থাকক", seeProgress: "অগ্ৰগতি চাওক", everyMemoryMatters: "কাৰণ প্ৰতিটো স্মৃতি গুৰুত্বপূৰ্ণ।",
      chooseSpace: "আপোনাৰ স্থান বাছক", howUseSmaran: "আপুনি SMARAN কেনেকৈ ব্যৱহাৰ কৰিব বিচাৰে?", imPlayer: "মই এজন খেলুৱৈ", playerCardDesc: "সৰল কাৰ্যকলাপ খেলক আৰু মন সক্ৰিয় ৰাখক।",
      startAsPlayer: "খেলুৱৈ হিচাপে আৰম্ভ কৰক →", imGuardian: "মই এজন অভিভাৱক", guardianCardDesc: "অগ্ৰগতি চাওক, দিনচৰ্যা সমৰ্থন কৰক আৰু সংযুক্ত থাকক।", guardianAccessCard: "অভিভাৱক প্ৰৱেশ →",
      howItHelpsEyebrow: "স্মৰণে কেনেকৈ সহায় কৰে", gentlePractice: "কোমল অনুশীলন, অৰ্থপূৰ্ণ সমৰ্থন।", supportsMemory: "স্মৃতি সমৰ্থন কৰে", supportsMemoryDesc: "ছবি মিলোৱা আৰু ক্ৰম মনত পেলোৱাৰ দৰে সৰল কাৰ্যকলাপ।",
      encouragesAttention: "মনোযোগ বৃদ্ধি কৰে", encouragesAttentionDesc: "মনোযোগ দিয়াত সহায় কৰা চুটি, আনন্দদায়ক কাম।", buildsConnection: "সম্পৰ্ক গঢ়ি তোলে", buildsConnectionDesc: "চিনাকি মুখ আৰু দিনচৰ্যাৰ সৈতে খেলক।",
      tracksProgress: "অগ্ৰগতি ট্ৰেক কৰে", tracksProgressDesc: "অভিভাৱকে সময়ৰ লগে লগে কাৰ্যকলাপ আৰু অগ্ৰগতি চাব পাৰে।", footerText: "সৰু কাৰ্যকলাপ। এক উজ্জ্বল ভৱিষ্যত।",
      whatCallYou: "আমি আপোনাক কি বুলি মাতিম?", playerDialogSub: "আপোনাৰ অভিভাৱকে সৃষ্টি কৰা নামটো দিয়ক, বা অতিথি হিচাপে খেলক।",
      retroNostalgia: "৭০-৮০ দশকৰ স্মৃতিমন্থন", surSmaranTitle: "সুৰ-স্মৰণ", surSmaranIntro: "সদাৱহাৰ সুৰ শুনক আৰু ক্লাছিক সংগীত মিলাওক।",
      regionalHeritage: "আঞ্চলিক ঐতিহ্য", regionalFestivals: "আঞ্চলিক উৎসৱ", festivalsIntro: "বিহু, দুৰ্গাপূজা আৰু ছাদ সুক মাইনছিয়েমৰ পৰম্পৰা মনত পেলাওক।",
      memoryTag: "স্মৃতি", orderTag: "ক্ৰম", familyTag: "পৰিয়াল", patternTag: "আৰ্হি", routineTag: "দিনচৰ্যা", musicTag: "সংগীত", cultureTag: "সংস্কৃতি",
      reminiscenceTherapy: "স্মৃতিমন্থন থেৰাপী", surSmaranHeader: "সুৰ-স্মৰণ (৭০-৮০ দশকৰ সংগীত স্মৃতি)", surSmaranDesc: "ৰেট্ৰ’ সুৰ শুনক আৰু ভাৰতীয় সংগীতৰ স্বৰ্ণযুগৰ গায়কসকলক চিনাক্ত কৰক।",
      playRetroMelody: "ৰেট্ৰ’ সুৰ বজায়ক", audioHint: "ৰেট্ৰ’ সুৰ শুনিবলৈ বুটামত টিপক।", nextMelody: "পৰৱৰ্তী উৎসৱ →",
      culturalReminiscence: "সাংস্কৃতিক স্মৃতিমন্থন", regionalFestivalsHeader: "আঞ্চলিক উৎসৱ স্মৰণ", regionalFestivalsDesc: "অসম, বংগ, মেঘালয় আৰু ভাৰতৰ উৎসৱ আৰু পৰম্পৰাৰ সৈতে সংযোজিত হওক।", nextFestival: "পৰৱৰ্তী উৎসৱ →",
      selectRegionLabel: "🌏 সাংস্কৃতিক অঞ্চল বাছক:", allRegionsOption: "সকলো অঞ্চল / সমগ্ৰ ভাৰত", listenQuestion: "🔊 প্রশ্ন শুনক",
      switchToWriteMode: "✍️ উত্তৰ লিখক ম'ড", switchToOptionMode: "🔘 বিকল্প বাছক ম'ড", writeAnswerLabel: "আপোনাৰ উত্তৰ লিখক বা কওক:",
      restartGame: "↻ ৰাউণ্ড পুনৰ আৰম্ভ কৰক"
    },
    Bengali: {
      listen: "শুনুন", reminders: "অনুস্মারক", back: "ফিরুন", addReminder: "অনুস্মারক যোগ করুন", complete: "সম্পন্ন", delete: "মুছুন",
      noReminders: "এখনও কোনো অনুস্মারক নেই।", save: "অনুস্মারক সংরক্ষণ করুন", medicine: "ওষুধ", hydration: "পানি", activity: "কার্যকলাপ",
      appointment: "সাক্ষাৎ", language: "ভাষা", offlineSaved: "তথ্য নিরাপদে রাখা হয়েছে। অনলাইনে এলে সিঙ্ক হবে।",
      startNow: "এখনই শুরু করুন", guardianAccess: "অভিভাবক প্রবেশ", howItHelps: "এটি কীভাবে সাহায্য করে", playerSpace: "খেলোয়াড়ের স্থান",
      readyToPlay: "খেলতে প্রস্তুত?", startPlaying: "খেলা শুরু করুন", tryGuest: "অতিথি হিসেবে চেষ্টা করুন", welcomeBack: "আবার স্বাগতম",
      yourName: "আপনার নাম", continueActivities: "কার্যকলাপে যান", myProgress: "আমার অগ্রগতি", chooseActivity: "একটি কার্যকলাপ বেছে নিন",
      playActivity: "কার্যকলাপ খেলুন", backHome: "হোমে যান", gamesPlayed: "খেলা হয়েছে", averageAccuracy: "গড় নির্ভুলতা",
      gameHistory: "খেলার ইতিহাস", progressByActivity: "কার্যকলাপভিত্তিক অগ্রগতি", loading: "লোড হচ্ছে...", noGames: "এখনও কোনো খেলা হয়নি।",
      completeActivityProgress: "খেলাভিত্তিক অগ্রগতি দেখতে একটি কার্যকলাপ সম্পূর্ণ করুন।", unableProgress: "অগ্রগতি লোড করা যায়নি।",
      players: "খেলোয়াড়", addPlayer: "খেলোয়াড় যোগ করুন", playerName: "খেলোয়াড়ের নাম", createPlayer: "খেলোয়াড় তৈরি করুন", logOut: "লগ আউট",
      refresh: "রিফ্রেশ", enterName: "অনুগ্রহ করে আপনার অভিভাবকের তৈরি করা নামটি লিখুন।", unableToStart: "এখন শুরু করা যাচ্ছে না।",
      chooseDifferent: "আলাদা আকৃতিটি বেছে নিন।", wellDone: "খুব ভালো!", tryNextPattern: "ওটি অন্যগুলির মতো। পরের প্যাটার্নটি চেষ্টা করুন।",
      activityComplete: "কার্যক্রম সম্পূর্ণ।", nextLevel: "পরের স্তর", watchSequence: "ক্রমটি দেখুন…", enterSequence: "সংখ্যাগুলি একই ক্রমে দিন। সময় নিন।",
      enterNumbersFirst: "আগে সংখ্যাগুলি দিন।", correctSequence: "সঠিক ক্রম! খুব ভালো।", sequenceWas: "ক্রমটি ছিল",
      reminderSaved: "অনুস্মারক সংরক্ষিত হয়েছে।", reminderDeleted: "অনুস্মারক মুছে ফেলা হয়েছে।", reminderComplete: "অনুস্মারক সম্পূর্ণ হয়েছে।",
      deleteReminderConfirm: "এই অনুস্মারকটি মুছবেন?", offlineReminders: "অফলাইনে অনুস্মারক লোড করা যায়নি।",
      chooseFirst: "প্রথমে যা হয় তা বেছে নিন, তারপর ক্রম চালিয়ে যান।", routinePlaced: "আপনি", of: "টির মধ্যে", stepsInOrder: "ধাপ সঠিক ক্রমে রেখেছেন।",
      nextLevelIs: "আপনার পরের স্তর", home: "হোম", or: "অথবা", login: "লগ ইন", createAccount: "অ্যাকাউন্ট তৈরি করুন",
      guardianSpace: "অভিভাবক স্থান", guardianDashboard: "অভিভাবক ড্যাশবোর্ড", supportProgress: "তাদের অগ্রগতি স্পষ্টতার সাথে সমর্থন করুন।",
      guardianIntro: "প্রতিটি খেলোয়াড়ের কার্যকলাপ ও কৃতিত্ব দেখার এক শান্ত স্থান।", secureCode: "আমরা আপনার Gmail-এ একটি সুরক্ষিত কোড পাঠাব।",
      gmailAddress: "Gmail ঠিকানা", sendCode: "যাচাইকরণ কোড পাঠান", verificationCode: "৬-সংখ্যার যাচাইকরণ কোড", verifyLogin: "যাচাই করে লগ ইন করুন",
      resendCode: "কোড আবার পাঠান", createAccountIntro: "মনে রাখার জন্য কোনো পাসওয়ার্ড নেই। Gmail OTP দিয়ে নিরাপদে সাইন ইন করুন।", fullName: "আপনার পুরো নাম",
      verifyCreate: "যাচাই করুন এবং অ্যাকাউন্ট তৈরি করুন", dashboardGreeting: "আপনাকে দেখে ভালো লাগলো,", dashboardIntro: "এখানে আপনার খেলোয়াড়দের সাম্প্রতিক কার্যকলাপ রয়েছে।",
      progressRecords: "অগ্রগতি রেকর্ড", performanceIntro: "এক স্থানে পারফরম্যান্স এবং সাম্প্রতিক কার্যকলাপ।", playersLogin: "খেলোয়াড়রা কেবল তাদের নাম ব্যবহার করে লগ ইন করে।",
      optional: "ঐচ্ছিক", loadingProgress: "লোড হচ্ছে…", loginName: "লগইন:", games: "খেলা", aiInsight: "AI কার্যকলাপ বিশ্লেষণ",
      activityInsight: "কিছু সেশনের পর কার্যকলাপ বিশ্লেষণ দেখা যাবে।", noPlayers: "এখনও কোনো খেলোয়াড় নেই। অগ্রগতি দেখতে খেলোয়াড় যোগ করুন।",
      observationIntro: "এই খেলোয়াড়ের জন্য বাস্তব জীবনের একটি সংক্ষিপ্ত নোট সংরক্ষণ করুন।", goodMood: "ভালো মেজাজ", seemedTired: "ক্লান্ত মনে হয়েছে",
      neededHelp: "সাহায্য দরকার ছিল", forgotRoutine: "রুটিন ভুলে গেছে", moreEngaged: "স্বাভাবিকের চেয়ে বেশি আগ্রহী", observationExample: "উদাহরণ: আজ একটি কাজ শুরু করতে সাহায্যের প্রয়োজন ছিল।",
      chooseObservation: "প্রথমে একটি পর্যবেক্ষণ নির্বাচন করুন।", careAlert: "যত্ন সতর্কতা:", couldNotLoad: "অগ্রগতি লোড করা যায়নি।",
      couldNotSaveObservation: "পর্যবেক্ষণ সংরক্ষণ করা যায়নি।", couldNotPrepareSummary: "যত্নের সারাংশ তৈরি করা যায়নি।",
      couldNotDownloadSummary: "সারাংশ ডাউনলোড করা যায়নি।", sessionExpired: "আপনার সেশনের সময় শেষ। অনুগ্রহ করে আবার লগ ইন করুন।",
      somethingWrong: "কিছু ভুল হয়েছে। আবার চেষ্টা করুন।", playerLogin: "খেলোয়াড় স্থান", playerIntro: "সময় নিন। আপনার অভিভাবকের তৈরি নাম প্রবেশ করান।",
      passwordNote: "মনে রাখার জন্য কোনো পাসওয়ার্ড নেই।", exampleMeera: "উদাহরণ, মীরা", activityProgress: "আপনার কার্যকলাপের অগ্রগতি",
      activityAcross: "সমস্ত SMARAN খেলায় আপনার অগ্রগতি।", guestSetupFailed: "গেস্ট সেটআপ ব্যর্থ হয়েছে", cognitiveActivity: "মানসিক কার্যক্রম",
      startRoutine: "রুটিন শুরু করুন", checkOrder: "আমার ক্রম যাচাই করুন", writeSequence: "আপনার সংখ্যার ক্রম লিখুন", exampleSequence: "উদাহরণ: ১২৩",
      watchFirst: "আগে দেখুন। আপনার পালা এলে লেখার স্থান খুলে যাবে।", clear: "মুছুন", checkAnswer: "আমার উত্তর যাচাই করুন",
      patternIntro: "মনোযোগ দিয়ে দেখুন এবং আলাদা আকৃতিটি বেছে নিন।", visualIntro: "ছবিগুলি মনে রাখুন এবং তাদের জোড়া খুঁজুন।",
      rememberPictures: "ছবিগুলি মনে রাখুন!", findPictures: "মিল থাকা ছবি খুঁজুন!", gameSaveFailed: "খেলা শেষ হয়েছে, কিন্তু ফলাফল সংরক্ষণ করা যায়নি।",
      memoryActivities: "স্মৃতি কার্যক্রম", gamesIntro: "সময় নিন। প্রতিটি সম্পন্ন রাউন্ড আপনার অগ্রগতিতে সংরক্ষিত হয়।",
      memoryMatch: "স্মৃতি মেলা", findPairs: "ছবিগুলির জোড়া খুঁজুন।", orderFocus: "ক্রম ও মনোযোগ", repeatSequence: "সংখ্যার ক্রম মনে রাখুন এবং পুনরাবৃত্তি করুন।",
      familiarFaces: "পরিচিত মুখ", familyIntro: "প্রিয়জনদের যোগ করুন এবং তাদের ছবি নিয়ে খেলুন।", attentionPatterns: "মনোযোগ ও প্যাটার্ন",
      findDifferent: "আলাদা আকৃতিটি খুঁজে বের করুন।", familiarRoutines: "পরিচিত রুটিন", routineIntro: "দিনের পরিচিত মুহূর্তগুলি ক্রমে সাজান।",
      dailyIntro: "দিনের পরিচিত মুহূর্তগুলি ক্রমে সাজান। সময় নিন; কোনো তাড়াহুড়ো নেই।", routineNote: "প্রতিটি বাড়ির রুটিন আলাদা হতে পারে। চা, খাবার ও যত্নের বিষয় এতে রয়েছে।",
      sequenceGuide: "সংখ্যাগুলি দেখুন। তারপর একই ক্রমে লিখুন।", visualGuide: "ছবিগুলি মনে রাখুন এবং তাদের জোড়া খুঁজুন।",
      patternGuide: "মনোযোগ দিয়ে দেখুন এবং আলাদা আকৃতিটি বেছে নিন।", startWhenReady: "প্রস্তুত হলে শুরু চাপুন।",
      inactivityReminder: "সহজ অনুস্মারক: একটি ছোট কাজ করতে প্রস্তুত?", dailyReminders: "দৈনিক অনুস্মারক", remindersIntro: "ওষুধ, পানি, কাজ ও সাক্ষাতের একটি সহজ তালিকা।",
      whatRemember: "আপনি কী মনে রাখতে চান?", exampleReminder: "উদাহরণ: সকালের ওষুধ নিন", reminderType: "অনুস্মারকের ধরন", dateTime: "তারিখ ও সময়",
      backToActivities: "← কার্যকলাপে ফিরে যান", recentPerformance: "সাম্প্রতিক পারফরম্যান্স", culturalRegion: "সাংস্কৃতিক অঞ্চল", customRoutineBuilder: "কাস্টম রুটিন বিল্ডার",
      customRoutineIntro: "ভয়েস সঙ্গীর জন্য কাস্টম দৈনিক সময়সূচী সেট করুন।", routineTitle: "রুটিনের শিরোনাম", routineTitleExample: "যেমন: বিপি ওষুধ নিন",
      routineTime: "সময়", routineTimeExample: "যেমন: সকাল ১০:০০ টা", saveCustomRoutine: "কাস্টম রুটিন সংরক্ষণ করুন", heroEyebrow: "একটি সহজ দৈনিক সঙ্গী",
      heroTitle: "প্রতিটি দিনের জন্য কিছুটা সাহায্য।", heroDesc: "আপনার নিজস্ব গতিতে স্মৃতি, রুটিন ও আত্মবিশ্বাস বাড়াতে সহজ কাজ।", heroStone: "ছোট পদক্ষেপ উজ্জ্বল দিন",
      stayActive: "সক্রিয় থাকুন", feelConnected: "সংযুক্ত থাকুন", seeProgress: "অগ্রগতি দেখুন", everyMemoryMatters: "কারণ প্রতিটি স্মৃতি গুরুত্বপূর্ণ।",
      chooseSpace: "আপনার স্থান বেছে নিন", howUseSmaran: "আপনি SMARAN কীভাবে ব্যবহার করতে চান?", imPlayer: "আমি একজন খেলোয়াড়", playerCardDesc: "সহজ কাজ খেলুন এবং মন সক্রিয় রাখুন।",
      startAsPlayer: "খেলোয়াড় হিসেবে শুরু করুন →", imGuardian: "আমি একজন অভিভাবক", guardianCardDesc: "অগ্রগতি দেখুন, রুটিনে সাহায্য করুন এবং যুক্ত থাকুন।", guardianAccessCard: "অভিভাবক প্রবেশ →",
      howItHelpsEyebrow: "স্মরণ কীভাবে সাহায্য করে", gentlePractice: "সহজ অনুশীলন, অর্থপূর্ণ সমর্থন।", supportsMemory: "স্মৃতিশক্তি বাড়ায়", supportsMemoryDesc: "ছবি মেলানো এবং ক্রম মনে করার মতো সহজ কাজ।",
      encouragesAttention: "মনোযোগ বৃদ্ধি করে", encouragesAttentionDesc: "মনোযোগ দিতে সাহায্য করে এমন ছোট আনন্দদায়ক কাজ।", buildsConnection: "সম্পর্ক গড়ে তোলে", buildsConnectionDesc: "পরিচিত মুখ ও রুটিনের সাথে খেলুন।",
      tracksProgress: "অগ্রগতি ট্র্যাক করে", tracksProgressDesc: "অভিভাবকরা সময়ের সাথে অগ্রগতি দেখতে পারেন।", footerText: "ছোট ছোট কাজ। সুন্দর এক আগামী।",
      whatCallYou: "আমরা আপনাকে কী নামে ডাকব?", playerDialogSub: "অভিভাবকের তৈরি নাম দিন, বা অতিথি হিসেবে শুরু করুন।",
      retroNostalgia: "৭০-৮০ দশকের স্মৃতিমন্থন", surSmaranTitle: "সুর-স্মরণ", surSmaranIntro: "সদালাই সুৰ শুনুন এবং ক্লাসিক গান মেলান।",
      regionalHeritage: "আঞ্চলিক ঐতিহ্য", regionalFestivals: "আঞ্চলিক উৎসব", festivalsIntro: "বিহু, দুর্গাপূজা ও অন্যান্য উৎসবের ঐতিহ্য স্মরণ করুন।",
      memoryTag: "স্মৃতি", orderTag: "ক্রম", familyTag: "পরিবার", patternTag: "প্যাটার্ন", routineTag: "রুটিন", musicTag: "সঙ্গীত", cultureTag: "সংস্কৃতি",
      reminiscenceTherapy: "স্মৃতিমন্থন থেরাপি", surSmaranHeader: "সুর-স্মরণ (৭০-৮০ দশক গান স্মৃতি)", surSmaranDesc: "পুরানো সুর শুনুন এবং ভারতীয় সঙ্গীতের স্বর্ণযুগের শিল্পীদের চিনুন।",
      playRetroMelody: "সুর বাজান", audioHint: "সুর শুনতে বোতামে ক্লিক করুন।", nextMelody: "পরের উৎসব →",
      culturalReminiscence: "সাংস্কৃতিক স্মৃতিমন্থন", regionalFestivalsHeader: "আঞ্চলিক উৎসব স্মরণ", regionalFestivalsDesc: "আসাম, বেঙ্গল, মেঘালয় ও ভারতের সংস্কৃতি ও উৎসবের সাথে যুক্ত হন।", nextFestival: "পরের উৎসব →",
      selectRegionLabel: "🌏 সাংস্কৃতিক অঞ্চল বেছে নিন:", allRegionsOption: "সব অঞ্চল / সমগ্র ভারত", listenQuestion: "🔊 প্রশ্ন শুনুন",
      switchToWriteMode: "✍️ উত্তর লিখুন মোড", switchToOptionMode: "🔘 বিকল্প নির্বাচন মোড", writeAnswerLabel: "আপনার উত্তর লিখুন বা বলুন:",
      restartGame: "↻ রাউন্ড পুনরায় শুরু করুন"
    },
    Khasi: {
      listen: "Sngap", reminders: "Ki jingkynmaw", back: "Phai", addReminder: "Byntang jingkynmaw", complete: "La dep", delete: "Noh",
      noReminders: "Ym pat don jingkynmaw.", save: "Pynneh jingkynmaw", medicine: "Dawai", hydration: "Um", activity: "Kam",
      appointment: "Jingialang", language: "Ktien", offlineSaved: "La pynneh bha ha kane ka device. Kan sync haba phi online.",
      startNow: "Sdang mynta", guardianAccess: "Rung jingïarap", howItHelps: "Kumno ka jingïarap", playerSpace: "Ka bynta jingïalehkai",
      readyToPlay: "Phi la jylla ban lehkai?", startPlaying: "Sdang jingïalehkai", tryGuest: "Pyrshang kum u nongwan", welcomeBack: "Pdiang sngewbha biang",
      yourName: "Ka kyrteng jong phi", continueActivities: "Leit sha ki kam", myProgress: "Ka jingïaid shaphrang jong nga", chooseActivity: "Jied ïa ka kam",
      playActivity: "Lehkai ïa ka kam", backHome: "Leit sha Home", gamesPlayed: "Ki jingïalehkai ba la dep", averageAccuracy: "Ka jingïadei paidbah",
      gameHistory: "Ka jingïathuh jingïalehkai", progressByActivity: "Ka jingïaid shaphrang katkum ka kam", loading: "Dang load...", noGames: "Ym pat don jingkynmaw.",
      selectRegionLabel: "🌏 Jied Jylla:", allRegionsOption: "Baroh ki Jylla / India", listenQuestion: "🔊 Sngap Jingkylli",
      switchToWriteMode: "✍️ Thoh Jubab Mode", switchToOptionMode: "🔘 Jied Mode", writeAnswerLabel: "Thoh ne kren ïa ka jubab:",
      restartGame: "↻ Sdang biang"
    },
    Manipuri: {
      listen: "তৌবা শুনগনি", reminders: "নিংশিংবা", back: "হল্লকপা", addReminder: "নিংশিংবা হাাপচিনবা", complete: "লোইরে", delete: "মুতথোকপা",
      selectRegionLabel: "🌏 লমদম খনবিয়ু:", allRegionsOption: "পুম্নমক / ভারত", listenQuestion: "🔊 ৱাহং শুনবিয়ু",
      switchToWriteMode: "✍️ উত্তর ইবা মোদ", switchToOptionMode: "🔘 অপাম্বা মোদ", writeAnswerLabel: "নহাকগী উত্তর ইবিয়ু:",
      restartGame: "↻ অমুক হৌগনি"
    },
    Mizo: {
      listen: "Ngaihna", reminders: "Hre rengna", back: "Kir leh",
      selectRegionLabel: "🌏 Region Thlang rawh:", allRegionsOption: "All Regions / Whole India", listenQuestion: "🔊 Sngap rawh",
      switchToWriteMode: "✍️ Write Answer Mode", switchToOptionMode: "🔘 Option Mode", writeAnswerLabel: "I jawhna ziak rawh:",
      restartGame: "↻ Restart Round"
    },
    Bodo: {
      listen: "खोनासंबो", reminders: "गोसोखांफैनाइ", back: "फैफिननाइ",
      selectRegionLabel: "🌏 जायगा सायख':", allRegionsOption: "गौबौ जायगा / भारत", listenQuestion: "🔊 सोंनाइ खोनासं",
      switchToWriteMode: "✍️ फिननाइ लिरनाइ मोद", switchToOptionMode: "🔘 सायख'नाइ मोद", writeAnswerLabel: "नोंनि फिननाइ लिर एबा बुं:",
      restartGame: "↻ फिन जागाय"
    },
    Nagamese: {
      listen: "Huni lobi", reminders: "Yaad kora", back: "Wapas",
      selectRegionLabel: "🌏 Region Chuno:", allRegionsOption: "Sob Region / Puro India", listenQuestion: "🔊 Sawaal huni lobi",
      switchToWriteMode: "✍️ Answer Likhibo Mode", switchToOptionMode: "🔘 Option Chuno Mode", writeAnswerLabel: "Apne lagaa answer likhibi:",
      restartGame: "↻ Restart Round"
    }
  };

  const languageCodes = {
    English: "en-IN", Hindi: "hi-IN", Assamese: "as-IN", Bengali: "bn-IN",
    Khasi: "en", Manipuri: "mni-IN", Mizo: "lus-IN", Bodo: "brx-IN", Nagamese: "nag-IN"
  };

  const voiceFallbacks = Object.freeze({
    English: ["en-IN", "en-US", "en-GB"],
    Hindi: ["hi-IN", "hi"],
    Assamese: ["as-IN", "as", "bn-IN", "bn", "hi-IN", "en-IN"],
    Bengali: ["bn-IN", "bn", "hi-IN", "en-IN"],
    Khasi: ["en-IN", "en", "hi-IN"],
    Manipuri: ["mni-IN", "bn-IN", "hi-IN", "en-IN"],
    Mizo: ["lus-IN", "en-IN", "hi-IN"],
    Bodo: ["brx-IN", "hi-IN", "bn-IN", "as-IN", "en-IN"],
    Nagamese: ["nag-IN", "hi-IN", "as-IN", "bn-IN", "en-IN"]
  });

  const regionalThemes = Object.freeze({
    English: { accent: "#167660", soft: "#e8f3ed", motif: "✦" },
    Hindi: { accent: "#bd6a32", soft: "#fff0df", motif: "✺" },
    Assamese: { accent: "#7c4c9d", soft: "#f3eafa", motif: "✿" },
    Bengali: { accent: "#b64058", soft: "#fff0f2", motif: "❋" },
    Khasi: { accent: "#2f7481", soft: "#e7f4f5", motif: "◈" },
    Manipuri: { accent: "#c2593f", soft: "#fdf0ec", motif: "❖" },
    Mizo: { accent: "#267b54", soft: "#eaf6f0", motif: "✦" },
    Bodo: { accent: "#8c591c", soft: "#faf2e8", motif: "✵" },
    Nagamese: { accent: "#3b5998", soft: "#edf1f8", motif: "✷" }
  });

  const romanTransliterations = {
    Assamese: {
      "শুনক": "Shunok", "সোঁৱৰণী": "Soowaroni", "পিছলৈ": "Picholoi", "সোঁৱৰণী যোগ কৰক": "Soowaroni jog korok",
      "সম্পূৰ্ণ": "Xampurna", "আঁতৰাওক": "Aatoraok", "সোঁৱৰণী সাঁচক": "Soowaroni xaanchok", "ঔষধ": "Oukhadh",
      "পানী": "Paani", "কাৰ্যকলাপ": "Karyakolap", "সাক্ষাৎ": "Xakxat", "ভাষা": "Bhasha"
    },
    Bengali: {
      "শুনুন": "Shunun", "অনুস্মারক": "Anusmarok", "ফিরুন": "Phirun", "অনুস্মারক যোগ করুন": "Anusmarok songrokkhon",
      "সম্পন্ন": "Somponno", "মুছুন": "Muchhun", "ওষুধ": "Oshudh", "পানি": "Paani", "কার্যকলাপ": "Karyokrom"
    }
  };

  function transliterateToPhonetic(text, lang) {
    if (!text) return "";
    const map = romanTransliterations[lang] || {};
    if (map[text]) return map[text];
    return text;
  }

  const speechTranslations = {
    English: { "SMARAN guide. Tap for help.": "SMARAN guide. Tap for help." },
    Hindi: { "SMARAN guide. Tap for help.": "स्मरण मार्गदर्शक। सहायता के लिए दबाएँ।" },
    Assamese: { "SMARAN guide. Tap for help.": "স্মৰণ সহায়ক। সহায়ৰ বাবে টিপক।" },
    Bengali: { "SMARAN guide. Tap for help.": "স্মরণ সহায়ক। সাহায্যের জন্য চাপুন।" }
  };

  let voices = [];
  let hasUserInteracted = false;
  let queuedAutoNarration = null;

  function refreshVoices() {
    voices = "speechSynthesis" in window ? window.speechSynthesis.getVoices() : [];
    updateVoiceStatus();
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
    window.speechSynthesis.onvoiceschanged = refreshVoices;
    refreshVoices();
  }

  function setUserInteraction() {
    if (hasUserInteracted) return;
    hasUserInteracted = true;
    if (queuedAutoNarration) {
      const text = queuedAutoNarration;
      queuedAutoNarration = null;
      speak(text);
    }
  }
  ["click", "keydown", "touchstart"].forEach(evt => window.addEventListener(evt, setUserInteraction, { once: true, capture: true, passive: evt === "touchstart" }));

  function language() { return localStorage.getItem("smaran_language") || "English"; }
  function t(key) {
    const lang = language();
    const langDict = dictionary[lang] || dictionary.English;
    return langDict[key] || dictionary.English[key] || key;
  }

  function updateVoiceStatus(state, detail) {
    const value = state || ("speechSynthesis" in window && voices.length ? "Voice: On" : "Voice: Unavailable");
    document.querySelectorAll(".smaran-voice-status").forEach(el => {
      el.textContent = value; el.title = detail || value;
      el.setAttribute("aria-label", detail ? `${value}. ${detail}` : value);
      el.dataset.voiceState = state === "Voice: Off" ? "off" : value.includes("Unavailable") ? "unavailable" : "on";
    });
  }

  function applyRegionalTheme() {
    const theme = regionalThemes[language()] || regionalThemes.English;
    document.documentElement.dataset.smaranTheme = language().toLowerCase();
    document.documentElement.style.setProperty("--smaran-regional-accent", theme.accent);
    document.documentElement.style.setProperty("--smaran-regional-soft", theme.soft);
    document.documentElement.style.setProperty("--smaran-regional-motif", `"${theme.motif}"`);
  }

  function syncAllLanguageDropdowns() {
    const currentLang = language();
    document.querySelectorAll(".language-select, #language select, select.language-select, select#language").forEach(select => {
      if (select && select.value !== currentLang) select.value = currentLang;
    });
  }

  function applyLanguage() {
    document.documentElement.lang = languageCodes[language()] || "en";
    applyRegionalTheme();
    translateNode(document);
    syncAllLanguageDropdowns();
  }

  function translateNode(root) {
    if (!root) return;
    const scope = root.matches ? [root, ...root.querySelectorAll("*")] : [...root.querySelectorAll("*")];
    scope.forEach(el => {
      if (!el.dataset) return;
      if (el.dataset.i18n) el.textContent = t(el.dataset.i18n);
      if (el.dataset.i18nPlaceholder) el.placeholder = t(el.dataset.i18nPlaceholder);
      if (el.dataset.i18nAriaLabel) el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel));
      if (el.dataset.i18nTitle) el.title = t(el.dataset.i18nTitle);
    });
  }

  function mountLanguageSelect(target) {
    if (!target) return;
    let select = target.querySelector("select.language-select");
    if (!select) {
      select = document.createElement("select");
      select.className = "language-select";
      select.setAttribute("aria-label", t("language"));
      Object.keys(dictionary).forEach(name => {
        const option = new Option(name, name, false, name === language());
        select.add(option);
      });
      target.append(select);
    }
    select.value = language();
    select.addEventListener("change", () => {
      localStorage.setItem("smaran_language", select.value);
      applyLanguage();
      window.dispatchEvent(new Event("smaran-language"));
    });
  }

  function speechText(text) {
    const lang = language();
    const map = speechTranslations[lang] || {};
    if (map[text]) return map[text];
    return t(text) || text;
  }

  function matchingVoice() {
    const curLang = language();
    const lang = (languageCodes[curLang] || "en").toLowerCase();
    const base = lang.split("-")[0];
    const exact = voices.find(voice => voice.lang.toLowerCase() === lang);
    if (exact) return { voice: exact, source: "exact language" };
    const baseMatch = voices.find(voice => voice.lang.toLowerCase().split("-")[0] === base);
    if (baseMatch) return { voice: baseMatch, source: "same language family" };
    const related = voiceFallbacks[curLang] || [];
    for (const fallback of related) {
      const fallbackBase = fallback.toLowerCase().split("-")[0];
      const voice = voices.find(item => item.lang.toLowerCase() === fallback.toLowerCase())
        || voices.find(item => item.lang.toLowerCase().split("-")[0] === fallbackBase);
      if (voice) return { voice, source: `related-language fallback (${voice.lang})` };
    }
    const defaultVoice = voices.find(voice => voice.default) || voices[0];
    return defaultVoice ? { voice: defaultVoice, source: `device fallback (${defaultVoice.lang})` } : null;
  }

  function speak(text, options = {}) {
    if (options.autoNarration && !hasUserInteracted) {
      queuedAutoNarration = text;
      return false;
    }
    if (!("speechSynthesis" in window)) {
      playAudioChime();
      return false;
    }

    try {
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      window.speechSynthesis.cancel();
    } catch (e) {}

    refreshVoices();
    const selection = matchingVoice();
    if (!selection) {
      playAudioChime();
      updateVoiceStatus("Voice: Unavailable", "Playing audio chime fallback.");
      return false;
    }

    const { voice, source } = selection;
    let targetText = speechText(text);
    const curLang = language();

    if (!voice.lang.toLowerCase().startsWith(curLang.toLowerCase().slice(0, 2))) {
      targetText = transliterateToPhonetic(targetText, curLang);
    }

    const utterance = new SpeechSynthesisUtterance(targetText);
    utterance.lang = (voice && voice.lang) ? voice.lang : (languageCodes[curLang] || "en-IN");
    utterance.voice = voice;
    utterance.rate = 0.9;
    utterance.onstart = () => { updateVoiceStatus("Voice: On", `${voice.name} (${voice.lang}) · ${source}`); };
    utterance.onerror = () => { playAudioChime(); updateVoiceStatus("Voice: Audio Chime", "Voice error fallback chime"); };

    try {
      window.speechSynthesis.speak(utterance);
      return true;
    } catch (e) {
      playAudioChime();
      return false;
    }
  }

  function playAudioChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.18);
        gain.gain.setValueAtTime(0.15, now + i * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.18 + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.18);
        osc.stop(now + i * 0.18 + 0.4);
      });
    } catch {}
  }

  const pendingKey = "smaran_pending_requests";
  const nativeFetch = window.fetch.bind(window);
  function queued() { try { return JSON.parse(localStorage.getItem(pendingKey) || "[]"); } catch { return []; } }
  function enqueue(request) { const requests = queued(); requests.push(request); localStorage.setItem(pendingKey, JSON.stringify(requests)); }
  async function postOrQueue(path, method, body) {
    const request = { path, method, body };
    try {
      const response = await nativeFetch(`${API}${path}`, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
      if (!response.ok) throw new Error("Server unavailable");
      return { queued: false, response };
    } catch (error) { enqueue(request); return { queued: true, error }; }
  }
  async function syncPending() {
    if (!navigator.onLine) return;
    const requests = queued(); const remaining = [];
    for (const request of requests) {
      try {
        const response = await nativeFetch(`${API}${request.path}`, { method: request.method, headers: { "Content-Type": "application/json" }, body: request.body ? JSON.stringify(request.body) : undefined });
        if (!response.ok) remaining.push(request);
      } catch { remaining.push(request); }
    }
    localStorage.setItem(pendingKey, JSON.stringify(remaining));
  }

  function mountGlobalLanguageSelect() {
    if (!document.getElementById("smaran-shared-accessibility-style")) {
      const style = document.createElement("style");
      style.id = "smaran-shared-accessibility-style";
      style.textContent = ".smaran-unified-header{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;flex-wrap:nowrap!important}.smaran-unified-header>.smaran-header-brand{flex:0 0 auto!important;margin:0!important;text-align:left!important}.smaran-unified-header>.header-actions{display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:clamp(7px,1.8vw,20px)!important;min-width:0!important;flex:1 1 auto!important;white-space:nowrap!important}.smaran-language-holder,#language{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto}.smaran-language-holder::before,#language::before{content:'Language / भाषा';font:600 11px/1 Arial,sans-serif;white-space:nowrap}.language-select{min-height:40px;max-width:130px;padding:7px 9px;border:1px solid #c9ddd4;border-radius:9px;background:#fff;color:#173d36;font:inherit;font-size:14px}.smaran-voice-status{font:600 12px/1.2 Arial,sans-serif;color:#176c5b;white-space:nowrap}.smaran-voice-status[data-voice-state=unavailable]{color:#9a542d}.smaran-voice-status[data-voice-state=off]{color:#5e6b68}";
      document.head.append(style);
    }
    const header = document.querySelector("header.smaran-unified-header") || document.querySelector("header") || document.querySelector(".topbar") || document.querySelector("nav");
    if (!header) return;
    if (header.querySelector(".language-select") || document.getElementById("language")?.querySelector("select")) {
      syncAllLanguageDropdowns();
      return;
    }
    const holder = document.createElement("span");
    holder.className = "smaran-language-holder";
    const container = header.querySelector(".header-actions") || header.querySelector("nav") || header;
    container.append(holder);
    mountLanguageSelect(holder);
    syncAllLanguageDropdowns();
  }

  function loadNpcGuide() {
    if (document.querySelector('script[data-smaran-npc]')) return;
    const script = document.createElement("script");
    script.src = "/npc-guide.js";
    script.dataset.smaranNpc = "true";
    document.head.append(script);
  }

  async function initInactivityTracker() {
    const userId = localStorage.getItem("smaran_user_id") || 1;
    try {
      const res = await nativeFetch(`${API}/users/${userId}/inactivity-status`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.inactive_24h) {
        showInactivityBanner(data.nudge_prompt);
        speak(data.nudge_prompt);
      }
    } catch (err) {
      console.warn("Inactivity tracker check failed:", err);
    }
  }

  function showInactivityBanner(promptText) {
    if (document.getElementById("smaran-inactivity-banner")) return;
    const banner = document.createElement("div");
    banner.id = "smaran-inactivity-banner";
    banner.style.cssText = "position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:99999;background:#fff8e1;color:#856404;border:2px solid #ffeeba;padding:12px 20px;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,0.15);display:flex;align-items:center;gap:14px;max-width:90vw;font-weight:600;font-size:15px;";
    banner.innerHTML = `
      <span>🔔 <strong>Daily Activity Reminder:</strong> ${promptText}</span>
      <a href="/games/" style="background:#176c5b;color:#fff;padding:6px 14px;border-radius:6px;text-decoration:none;font-weight:bold;font-size:13px;">Play 15-Min Game</a>
      <button onclick="this.parentElement.remove()" style="background:none;border:none;font-size:18px;cursor:pointer;color:#856404;">×</button>
    `;
    document.body.prepend(banner);
  }

  async function initGeofenceTracker(userId) {
    // Only track if on a player/game page and a real player is logged in
    const isPlayerPage = location.pathname.includes("/games/") || location.pathname.includes("/player/");
    userId = userId || localStorage.getItem("user_id") || localStorage.getItem("smaran_user_id");
    if (!isPlayerPage || !userId) return;

    const updateLoc = async (lat, lng, accuracy) => {
      try {
        const res = await nativeFetch(`${API}/users/${userId}/location`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ current_lat: lat, current_lng: lng, accuracy: accuracy || 20 })
        });
        if (!res.ok) return;
        const status = await res.json();
        handleGeofenceAlert(status);
      } catch (e) {
        console.warn("Geofence update error:", e);
      }
    };

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        pos => updateLoc(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy),
        err => {
          console.warn("Location permission denied or unavailable:", err);
          nativeFetch(`${API}/users/${userId}/location-status`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "location_unavailable", reason: err.message })
          }).catch(() => {});
        }
      );
      navigator.geolocation.watchPosition(
        pos => updateLoc(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy),
        null,
        { enableHighAccuracy: true, maximumAge: 30000, timeout: 27000 }
      );
    }
  }

  function handleGeofenceAlert(status) {
    if (!status || !status.is_out_of_bounds) {
      const existing = document.getElementById("smaran-geofence-alert");
      if (existing) existing.remove();
      return;
    }

    const alertLevel = status.alert_level || 1;
    const minsOut = status.minutes_out_of_bounds || 0;
    const voiceMsg = status.voice_alert || `Warning: Patient is ${status.distance_meters} meters away from safe zone.`;

    let banner = document.getElementById("smaran-geofence-alert");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "smaran-geofence-alert";
      document.body.prepend(banner);
    }

    const isCritical = alertLevel === 3;
    banner.style.cssText = `position:fixed;bottom:16px;right:16px;z-index:99999;background:${isCritical ? '#dc3545' : '#ffc107'};color:${isCritical ? '#fff' : '#212529'};padding:14px 20px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.25);max-width:380px;font-family:sans-serif;`;
    banner.innerHTML = `
      <div style="font-weight:bold;font-size:16px;margin-bottom:6px;">⚠️ ${status.alert_title || 'Safe Zone Perimeter Alert'}</div>
      <div style="font-size:14px;margin-bottom:8px;">Patient is <strong>${status.distance_meters}m</strong> from home (${minsOut} mins out of bounds).</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a href="${status.maps_url}" target="_blank" style="background:#fff;color:#000;padding:5px 12px;border-radius:6px;text-decoration:none;font-weight:bold;font-size:12px;">🗺️ View Live Google Maps</a>
        ${isCritical ? `<button id="smaran-send-wa-btn" onclick="Smaran.triggerWhatsAppAlert(${status.user_id})" style="background:#25D366;color:#fff;border:none;padding:5px 12px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">📲 Send WhatsApp Alert</button>` : ''}
      </div>
    `;

    if (!banner.dataset.spokenLevel || banner.dataset.spokenLevel != alertLevel) {
      banner.dataset.spokenLevel = alertLevel;
      speak(voiceMsg);
    }
  }

  async function triggerWhatsAppAlert(userId) {
    try {
      const res = await nativeFetch(`${API}/users/${userId}/whatsapp-alert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
      const data = await res.json();
      const waUrl = data.wa_url;
      const smsUrl = data.sms_url;

      // Mobile: use native Web Share API (shows WhatsApp, SMS, Telegram etc.)
      if (navigator.share) {
        try {
          await navigator.share({
            title: "\uD83D\uDEA8 SMARAN Emergency Alert",
            text: data.message,
            url: data.maps_url
          });
        } catch (shareErr) {
          // User cancelled share — still open wa.me as fallback
          if (shareErr.name !== "AbortError") window.open(waUrl, "_blank");
        }
      } else {
        // Desktop/browser: open WhatsApp deep link (opens WhatsApp Web or app)
        const opened = window.open(waUrl, "_blank");
        // If popup blocked or WhatsApp not installed, fall back to SMS
        if (!opened) window.location.href = smsUrl;
      }

      // Update button to green "sent" state — no intrusive alert popup
      const btn = document.getElementById("smaran-send-wa-btn");
      if (btn) {
        btn.textContent = "\u2705 Alert Sent";
        btn.style.background = "#28a745";
        btn.disabled = true;
      }
    } catch (err) {
      alert("\u26A0\uFE0F Could not reach SMARAN server. Please send an alert manually.");
    }
  }

  async function triggerSOS(userId) {
    userId = userId || localStorage.getItem("smaran_user_id") || 1;
    // Play urgent voice alert immediately
    speak("S.O.S. Emergency. Help is being notified. Please stay where you are.");
    try {
      let lat = null, lng = null;
      try {
        const pos = await new Promise((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 }));
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
      } catch (_) { /* use backend fallback */ }

      const body = lat ? { lat, lng } : {};
      const res = await nativeFetch(`${API}/users/${userId}/sos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();

      // Open WhatsApp for each contact (open first immediately, others via timeout)
      if (data.wa_urls && data.wa_urls.length) {
        data.wa_urls.forEach((url, i) => {
          setTimeout(() => window.open(url, "_blank"), i * 800);
        });
      } else if (data.wa_url) {
        window.open(data.wa_url, "_blank");
      }
    } catch (err) {
      console.warn("SOS error:", err);
    }
  }

  window.Smaran = {
    t, speak, speechText, postOrQueue, syncPending, mountLanguageSelect,
    applyLanguage, translateNode, regionalThemes, updateVoiceStatus, playAudioChime,
    initInactivityTracker, initGeofenceTracker, handleGeofenceAlert,
    triggerWhatsAppAlert, triggerSOS
  };

  window.addEventListener("online", syncPending);
  window.addEventListener("storage", event => {
    if (event.key === "smaran_language") {
      applyLanguage();
      window.dispatchEvent(new Event("smaran-language"));
    }
  });

  window.addEventListener("DOMContentLoaded", () => {
    mountGlobalLanguageSelect();
    applyLanguage();
    syncPending();
    loadNpcGuide();
    initInactivityTracker();
    initGeofenceTracker();

    // PWA Service Worker Registration
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("/sw.js").catch(err => {
        console.warn("ServiceWorker registration failed:", err);
      });
    }
  });
})();
