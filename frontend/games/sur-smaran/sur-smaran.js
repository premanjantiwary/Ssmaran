document.addEventListener("DOMContentLoaded", () => {
  if (window.Smaran) {
    Smaran.mountLanguageSelect(document.getElementById("language"));
  }

  let currentAudioOscillators = [];

  function stopCurrentMelody() {
    currentAudioOscillators.forEach(osc => {
      try { osc.stop(); } catch(e) {}
    });
    currentAudioOscillators = [];
  }

  function playMelody(notes) {
    stopCurrentMelody();
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      let now = ctx.currentTime;

      notes.forEach(([freq, duration, type = "sine"]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration - 0.04);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + duration);
        currentAudioOscillators.push(osc);
        now += duration;
      });
    } catch (e) {
      console.warn("Audio synthesis error:", e);
    }
  }

  const langCodeMap = {
    English: "en", Hindi: "hi", Assamese: "as", Bengali: "bn",
    Khasi: "kh", Manipuri: "mni", Mizo: "lus", Bodo: "brx", Nagamese: "nag"
  };

  const MELODIES = [
    {
      id: 1,
      notes: [
        [392, 0.4, "sine"], [440, 0.4, "sine"], [493, 0.4, "sine"], [523, 0.6, "sine"],
        [440, 0.4, "sine"], [392, 0.6, "sine"], [523, 0.5, "sine"], [587, 0.5, "sine"],
        [659, 0.7, "sine"], [587, 0.5, "sine"], [523, 0.8, "sine"], [493, 0.6, "sine"]
      ],
      prompts: {
        en: "Which 1970s legend sang iconic retro romantic classics like 'Pal Pal Dil Ke Paas'?",
        hi: "1970 के किस महान गायक ने 'पल पल दिल के पास' जैसे सदाबहार गीत गाए?",
        as: "১৯৭০ ৰ কোনজন মহান গায়কে 'পল পল দিল কে পাছ' ৰ দৰে গীত গাইছিল?",
        bn: "১৯৭০-এর কোন কিংবদন্তি গায়ক 'পল পল দিল কে পাস'-এর মতো কালজয়ী গান গেয়েছেন?",
        kh: "Uei u nongrwai bakhraw ba rwai ia ki jingrwai 1970s kum 'Pal Pal Dil Ke Paas'?",
        mni: "১৯৭০ গী কানৌবা শেকপাবাগী মনুংদা 'পল পল দিল কে পাস' ইশৈ শেকখিবা কনানো?",
        lus: "Kum 1970s zai thiam hmingthang 'Pal Pal Dil Ke Paas' sa tu kha tunge?",
        brx: "১৯৭০ मायथायनि 'पल पल दिल के पास' मोजां मेथाइ रोजाबगिरिआ सोर?",
        nag: "1970s te 'Pal Pal Dil Ke Paas' gaana gaise legend singer tu kuntu thakishe?"
      },
      options: ["Kishore Kumar", "Bhupen Hazarika", "Hemanta Mukherjee", "Lata Mangeshkar"],
      answer: 0,
      detail: "Kishore Kumar defined 1970s retro music with evergreen classics like 'Pal Pal Dil Ke Paas'."
    },
    {
      id: 2,
      notes: [
        [261, 0.6, "triangle"], [293, 0.5, "triangle"], [329, 0.6, "triangle"], [349, 0.8, "triangle"],
        [329, 0.5, "triangle"], [293, 0.7, "triangle"], [261, 0.6, "triangle"], [220, 0.6, "triangle"],
        [261, 0.9, "triangle"]
      ],
      prompts: {
        en: "Which Northeast Bharat Ratna legend sang 'Dil Hoom Hoom Kare' & 'Bistirno Parore'?",
        hi: "पूर्वांचल के किस भारत रत्न गायक ने 'दिल हूम हूम करे' और 'विस्तीर्ण पारोरे' गाया?",
        as: "অসমৰ কোনগৰাকী মহান সুধাকণ্ঠই 'মানুহে মানুহৰ বাবে' আৰু 'বিস্তীর্ণ পাৰৰে' গাইছিল?",
        bn: "উত্তর-পূর্ব ভারতের কোন ভারতরত্ন শিল্পী 'গঙ্গা আমার মা' ও 'বিস্তীর্ণ পাররে' গেয়েছিলেন?",
        kh: "Uei u nongrwai ba pawkhmat nangne shaphang shatei mihngi ba rwai 'Dil Hoom Hoom Kare'?",
        mni: "নোংপোক থংবা ভারতকী ভারত রত্ন শেকপাবা 'দিল হূম হূম করে' অমসুং 'বিস্তীর্ণ পাররে' শেকখিবা কনানো?",
        lus: "Northeast hmingthang 'Dil Hoom Hoom Kare' sa tu kha tunge?",
        brx: "पूर्वांचल नि 'दिल हूम हूम करे' रोजाबनाइ भारत रत्न रोजाबगिरिआ सोर?",
        nag: "Northeast lagaa Bharat Ratna singer 'Dil Hoom Hoom Kare' gaise kuntu thakishe?"
      },
      options: ["Bhupen Hazarika", "Kishore Kumar", "Manna Dey", "RD Burman"],
      answer: 0,
      detail: "Dr. Bhupen Hazarika is the revered cultural icon of Assam & Northeast India."
    },
    {
      id: 3,
      notes: [
        [329, 0.5, "sine"], [392, 0.5, "sine"], [440, 0.5, "sine"], [392, 0.5, "sine"],
        [329, 0.7, "sine"], [293, 0.5, "sine"], [329, 0.6, "sine"], [392, 0.6, "sine"],
        [440, 0.8, "sine"], [392, 0.8, "sine"]
      ],
      prompts: {
        en: "Which legendary master of Rabindra Sangeet & 70s retro sang 'Yeh Nayan Dare Dare'?",
        hi: "रवीन्द्र संगीत और 70 के दशक के किस महान गायक ने 'ये नयन डरे डरे' गाया?",
        as: "ৰবীন্দ্র সংগীত আৰু ৭০ ৰ দশকৰ বিখ্যাত গায়ক হেমন্ত মুখোপাধ্যায়ে কোনটো গীত গায়ছিল?",
        bn: "রবীন্দ্রসংগীত ও ৭০ দশকের সুরসাধক যিনি 'মুছে যাওয়া দিনগুলি' ও 'হে দোলা' গেয়েছেন?",
        kh: "Uei u nongrwai Rabindra Sangeet ba rwai 'Yeh Nayan Dare Dare'?",
        mni: "রবীন্দ্র সংগীত অমসুং ৭০ গী শেকপাবা 'যে নয়ান দরে দরে' শেকখিবা কনানো?",
        lus: "Rabindra Sangeet thiam 'Yeh Nayan Dare Dare' sa tu kha tunge?",
        brx: "रवीन्द्र संगीत आरो ७० नि रोजाबगिरि 'ये नयन डरे डरे' रोजाबनाइआ सोर?",
        nag: "Rabindra Sangeet singer 'Yeh Nayan Dare Dare' gaise kuntu thakishe?"
      },
      options: ["Hemanta Mukherjee", "Kishore Kumar", "Bhupen Hazarika", "SD Burman"],
      answer: 0,
      detail: "Hemanta Mukherjee was a legend of Bengali Rabindra Sangeet and 70s retro cinema."
    },
    {
      id: 4,
      notes: [
        [440, 0.4, "sine"], [523, 0.4, "sine"], [659, 0.6, "sine"], [587, 0.5, "sine"],
        [523, 0.5, "sine"], [440, 0.5, "sine"], [493, 0.6, "sine"], [523, 0.8, "sine"],
        [587, 0.6, "sine"], [523, 0.8, "sine"]
      ],
      prompts: {
        en: "Which iconic 1970s composer created retro magic in 'Yeh Shaam Mastani' & 'Dum Maro Dum'?",
        hi: "70 के दशक के किस संगीतकार ने 'ये शाम मस्तानी' और 'दम मारो दम' में सदाबहार संगीत दिया?",
        as: "৭০ ৰ দশকৰ কোনজন বিখ্যাত সঙ্গীত পরিচালকে 'ইয়ে শাম মস্তানী' সৃষ্টি কৰিছিল?",
        bn: "৭০ দশকের কোন সঙ্গীত পরিচালক 'ইয়ে শাম মাস্তানি' ও 'দম মারো দম' সৃষ্টি করেছিলেন?",
        kh: "Uei u composer ba rim RD Burman ba thaw ia 'Yeh Shaam Mastani'?",
        mni: "১৯৭০ গী 'ইয়ে শাম মস্তানী' অমসুং 'দম মারো দম' মিউজিক শেম্বা কনানো?",
        lus: "1970s music director 'Yeh Shaam Mastani' siam tu kha tunge?",
        brx: "७० नि संगीतकार 'ये शाम मस्तानी' सोरजैनाइआ सोर?",
        nag: "1970s composer 'Yeh Shaam Mastani' banaa composer kuntu thakishe?"
      },
      options: ["RD Burman", "SD Burman", "Laxmikant-Pyarelal", "Kalyanji-Anandji"],
      answer: 0,
      detail: "R.D. Burman (Pancham Da) revolutionized Indian retro music in the 1970s."
    }
  ];

  let currentIndex = 0;
  let score = 0;

  const btnPlay = document.getElementById("btn-play-tune");
  const questionTitle = document.getElementById("question-title");
  const optionsGrid = document.getElementById("options-grid");
  const feedbackCard = document.getElementById("feedback-card");
  const feedbackTitle = document.getElementById("feedback-title");
  const feedbackDesc = document.getElementById("feedback-desc");
  const btnNext = document.getElementById("btn-next");

  function getPrompt(item) {
    const rawLang = localStorage.getItem("smaran_language") || "English";
    const shortCode = langCodeMap[rawLang] || "en";
    return item.prompts[rawLang] || item.prompts[shortCode] || item.prompts["en"];
  }

  function loadQuestion(index) {
    feedbackCard.classList.add("hidden");
    const item = MELODIES[index];
    const promptText = getPrompt(item);

    questionTitle.textContent = `${index + 1}. ${promptText}`;
    optionsGrid.innerHTML = "";

    item.options.forEach((optText, i) => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.textContent = optText;
      btn.addEventListener("click", () => handleAnswer(i, btn));
      optionsGrid.appendChild(btn);
    });

    playMelody(item.notes);
  }

  btnPlay.addEventListener("click", () => {
    playMelody(MELODIES[currentIndex].notes);
  });

  function handleAnswer(selectedIndex, clickedBtn) {
    const item = MELODIES[currentIndex];
    const allBtns = optionsGrid.querySelectorAll(".option-btn");

    allBtns.forEach((b) => (b.disabled = true));

    if (selectedIndex === item.answer) {
      clickedBtn.classList.add("correct");
      score++;
      feedbackTitle.textContent = Smaran.t("wellDone") || "✨ Excellent Recall!";
      feedbackTitle.style.color = "#137333";
    } else {
      clickedBtn.classList.add("wrong");
      allBtns[item.answer].classList.add("correct");
      feedbackTitle.textContent = "💡 Good Effort!";
      feedbackTitle.style.color = "#c5221f";
    }

    feedbackDesc.textContent = item.detail;
    feedbackCard.classList.remove("hidden");
  }

  btnNext.addEventListener("click", () => {
    currentIndex++;
    if (currentIndex < MELODIES.length) {
      loadQuestion(currentIndex);
    } else {
      finishGame();
    }
  });

  async function finishGame() {
    questionTitle.textContent = Smaran.t("activityComplete") || "🎉 Activity Complete!";
    optionsGrid.innerHTML = `<p style="font-size:20px; font-weight:bold; color:#173d36;">You remembered ${score} out of ${MELODIES.length} retro nostalgic melodies!</p>`;
    feedbackCard.classList.add("hidden");
    btnPlay.style.display = "none";

    try {
      const user = window.Smaran ? Smaran.getUser() : null;
      const API = location.origin;
      const acc = Math.round((score / MELODIES.length) * 100);
      await fetch(`${API}/game-sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user ? user.user_id : null,
          game_name: "Sur-Smaran",
          score: acc,
          accuracy: acc,
          time_taken: 30,
          mistakes: MELODIES.length - score,
          difficulty_level: 1
        })
      });
    } catch(e) {
      console.warn("Could not save game session:", e);
    }
  }

  window.addEventListener("smaran-language", () => {
    if (currentIndex < MELODIES.length) {
      const item = MELODIES[currentIndex];
      const promptText = getPrompt(item);
      questionTitle.textContent = `${currentIndex + 1}. ${promptText}`;
    }
  });

  loadQuestion(0);
});
