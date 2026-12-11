document.addEventListener("DOMContentLoaded", async () => {
  if (window.Smaran) {
    Smaran.mountLanguageSelect(document.getElementById("language"));
  }

  let playerRegion = localStorage.getItem("smaran_player_region") || "All Regions";
  let sessionStartTime = Date.now();

  const user = window.Smaran ? Smaran.getUser() : null;
  if (user && user.user_id) {
    try {
      const res = await fetch(`${location.origin}/users/${user.user_id}`);
      if (res.ok) {
        const udata = await res.json();
        if (udata.region) {
          playerRegion = udata.region;
          localStorage.setItem("smaran_player_region", playerRegion);
        }
      }
    } catch(e) {}
  }

  const regionSelect = document.getElementById("gameRegionSelect");
  if (regionSelect) {
    regionSelect.value = playerRegion;
  }

  const langCodeMap = {
    English: "en", Hindi: "hi", Assamese: "as", Bengali: "bn",
    Khasi: "kh", Manipuri: "mni", Mizo: "lus", Bodo: "brx", Nagamese: "nag"
  };

  const ALL_QUESTIONS = [
    // ASSAM REGION
    {
      region: "Assam",
      prompts: {
        en: "Which spring harvest festival of Assam is celebrated with Rongali melodies & Pepa horn music?",
        hi: "असम का कौन सा वसंत उत्सव ढोल और पेपा की धुन के साथ रंगाली बिहू के रूप में मनाया जाता है?",
        as: "ঢোল আৰু পেপাৰ সুৰেৰে অসমৰ কোনটো বসন্তোৎসৱ ৰঙালী হিচাপে পালন কৰা হয়?",
        bn: "আসামের কোন বসন্ত উৎসব ঢোল ও পেপার সুরে রঙালি বিহু হিসেবে পালিত হয়?",
        kh: "Kiei ka leh niam pyrem jong ka jylla Assam ba pynhap jingrwai Rongali bad Ka Pepa?",
        mni: "ঢোল অমসুং পেপাগী ইশৈগা লোইননা পাংথোকপা অসামগী বসন্ত কুমহৈ কনানো?",
        lus: "Assam thal lai kuthmingthang Rongali Bihu leh Pepa tum a hmanna kha tunge?",
        brx: "ढोल आरो पेपानि मेथाइजों आसामनि रंगाली बिहु फालिनाइआ मा?",
        nag: "Assam lagaa spring festival Rongali music aura Pepa horn lagat kuntu manay?"
      },
      options: ["Rongali Bihu", "Durga Puja", "Shad Suk Mynsiem", "Chhath Puja"],
      answer: 0,
      detail: "Rongali Bihu marks the Assamese New Year and spring sowing season."
    },
    {
      region: "Assam",
      prompts: {
        en: "Which famous national park in Assam is world-renowned for the one-horned rhinoceros?",
        hi: "एक सींग वाले गैंडे के लिए प्रसिद्ध असम का कौन सा राष्ट्रीय उद्यान दुनिया भर में विख्यात है?",
        as: "এশিংগীয়া গঁড়ৰ বাবে বিখ্যাত অসমৰ বিশ্ববিখ্যাত ৰাষ্ট্ৰীয় উদ্যানখনৰ নাম কি?",
        bn: "একশৃঙ্গ গণ্ডারের জন্য বিখ্যাত আসামের বিশ্বখ্যাত জাতীয় উদ্যান কোনটি?",
        kh: "Kiei ka Kaziranga National Park ha Assam ba pawkhmat ha satlak ka pyrthei?",
        mni: "একশৃঙ্গ গণ্ডারগীদমক মমিং চৎপা অসামগী উদ্যান কনানো?",
        lus: "Kaziranga National Park khawvela one-horned rhino awmna kha khoiah nge a awm?",
        brx: "मोनसे गं थानाइ गँडारनि थाखाय मुंदांखा आसामनि रास्ट्रिय उद्यानआ मा?",
        nag: "One-horned rhino lagaa famous park Assam te kuntu ase?"
      },
      options: ["Kaziranga National Park", "Sundarbans National Park", "Nokrek Biosphere Reserve", "Jim Corbett Park"],
      answer: 0,
      detail: "Kaziranga National Park is a UNESCO World Heritage site home to the one-horned rhino."
    },
    {
      region: "Assam",
      prompts: {
        en: "Which sacred temple atop Nilachal Hills in Guwahati is famous for the annual Ambubachi Mela?",
        hi: "गुवाहाटी की नीलाचल पहाड़ी पर स्थित कौन सा पवित्र मंदिर वार्षिक अंबूबाची मेले के लिए प्रसिद्ध है?",
        as: "গুৱাহাটীৰ নীলাচল পাহাৰত অৱস্থিত কোনটো পৱিত্ৰ শক্তিপীঠ অম্বুবাচী মেলাৰ বাবে বিখ্যাত?",
        bn: "গুয়াহাটির নীলাচল পাহাড়ে অবস্থিত কোন বিখ্যাত শক্তিপীঠ অম্বুবাচী মেলার জন্য পরিচিত?",
        kh: "Kiei ka temple ba rim Kamakhya ha Nilachal Hill Guwahati?",
        mni: "গুৱাহাটিগী নীলাচল চিংদোলদা লৈবা অম্বুবাচী মেলাগী মমিং চৎপা তীর্থ কনানো?",
        lus: "Guwahati Nilachal Hill a Ambubachi Mela hmanna biak in hmingthang kha tunge?",
        brx: "गुवाहाटिनि नीलाचल हाजोसायाव थानाइ अम्बुबाची मेलायाव मुंदांखा मोदाइआ सोर?",
        nag: "Guwahati Nilachal Hills te Ambubachi Mela lagaa sacred temple kuntu ase?"
      },
      options: ["Kamakhya Temple", "Kalighat Temple", "Dakshineswar Temple", "Puri Jagannath Temple"],
      answer: 0,
      detail: "Kamakhya Temple is the historic Shakti Peeth celebrating Ambubachi Mela."
    },
    {
      region: "Assam",
      prompts: {
        en: "Which winter harvest festival of Assam features feasts, Pitha sweets, and lighting of Meji bonfires?",
        hi: "अमम का कौन सा शीतकालीन फसल उत्सव मेजी जलाने और पीठा मिठाइयों के लिए जाना जाता है?",
        as: "মেজি জ্বলোৱা আৰু পিঠা-পনা খোৱা অসমৰ শীতকালীন বিহুটিৰ নাম কি?",
        bn: "মেজি জ্বালানো ও পিঠে খাওয়ার আসামের শীতকালীন নবান্ন উৎসব কোনটি?",
        kh: "Kiei ka Magh Bihu festival ha Assam?",
        mni: "মেজি থাবগা লোইননা পাংথোকপা মাঘ বিহু কনানো?",
        lus: "Assam thal lai kuthmingthang Magh Bihu (Bhogali Bihu) chu engnge?",
        brx: "मेजि फुननाइ आरो पिथा जानाइ आसामनि माघ बिहुआ मा?",
        nag: "Meji bonfire aura Pitha sweets lagat Assam winter harvest festival kuntu ase?"
      },
      options: ["Magh Bihu (Bhogali Bihu)", "Kati Bihu", "Pohela Boishakh", "Makar Sankranti"],
      answer: 0,
      detail: "Magh Bihu or Bhogali Bihu is Assam's grand winter harvest festival celebrated with community feasts."
    },

    // BENGAL REGION
    {
      region: "Bengal",
      prompts: {
        en: "Which grand autumn festival brings Dhak drums, Pandals, and Dhunuchi dance across Bengal?",
        hi: "बंगाल में ढाक की थाप, भव्य पंडाल और धुनुची नृत्य के साथ कौन सा भव्य शरद उत्सव मनाया जाता है?",
        as: "বংগলত ঢাকৰ শব্দ আৰু ধুনুচী নৃত্যৰে কোনটো ডাঙৰ উৎসৱ পালন কৰা হয়?",
        bn: "বাংলার ঢাকের আওয়াজ, মণ্ডপ ও ধুনুচি নাচের সেরা শারদোৎসব কোনটি?",
        kh: "Kiei ka leh niam bah ha Bengal ba pynkhraw ia Ka Durga Puja?",
        mni: "বেঙ্গলদা ঢাক অমসুং ধুনুচি নৃত্যগা লোইননা পাংথোকপা কুমহৈ কনানো?",
        lus: "Bengal a Dhak drum leh Dhunuchi lam nen a hman kumkhat kuthmingthang kha tunge?",
        brx: "बंगल आव ढाक आरो धुनुची गेलेनाइजों फालिनाइ फालिनाइआ मा?",
        nag: "Bengal te Dhak drums aura Dhunuchi dance lagat grand autumn festival kuntu manay?"
      },
      options: ["Durga Puja", "Rongali Bihu", "Hornbill Festival", "Losoong"],
      answer: 0,
      detail: "Durga Puja in Bengal is a UNESCO Intangible Cultural Heritage celebration."
    },
    {
      region: "Bengal",
      prompts: {
        en: "Which Bengali New Year spring festival is celebrated with traditional sweets and Noboborsho joy?",
        hi: "बंगाल का कौन सा नव वर्ष उत्सव मिठाइयों और खुशियों के साथ मनाया जाता है?",
        as: "বংগীয় নৱবৰ্ষৰ উৎসৱটো কি বুলি জনা যায়?",
        bn: "শুভ নববর্ষ ও মিষ্টিমুখের মধ্য দিয়ে বাঙালির বছরের প্রথম দিন পালিত হয় কোন উৎসবে?",
        kh: "Kiei ka Bengali New Year festival?",
        mni: "বেঙ্গলগী নৌবা চহীগী কুমহৈ কনানো?",
        lus: "Bengali New Year festival chu engnge?",
        brx: "बंगालनि गोदान बोसोर फालिनाइआ मा?",
        nag: "Bengali New Year spring festival kuntu ase?"
      },
      options: ["Pohela Boishakh", "Chhath Puja", "Bihu", "Wangala"],
      answer: 0,
      detail: "Pohela Boishakh marks the traditional Bengali New Year across Bengal."
    },
    {
      region: "Bengal",
      prompts: {
        en: "Which spring festival of colors is celebrated in Shantiniketan with yellow attire and Rabindra Sangeet?",
        hi: "शांतिनिकेतन में पीले वस्त्रों और रवींद्र संगीत के साथ मनाया जाने वाला वसंत उत्सव कौन सा है?",
        as: "শান্তিনিকেতনত ৰবীন্দ্ৰ সংগীতেৰে পালিত বসন্ত উৎসৱৰ নাম কি?",
        bn: "শান্তিনিকেতনে হলুদ পোশাক ও রবীন্দ্রসংগীতের মূর্ছনায় পালিত বসন্ত উৎসব কোনটি?",
        kh: "Kiei ka Basanta Utsav ha Shantiniketan?",
        mni: "শান্তিনিকেতনদা পাংথোকপা বসন্ত উৎসব কনানো?",
        lus: "Shantiniketan a Basanta Utsav festival chu engnge?",
        brx: "शान्तिनिकेतन आव फालिनाइ बसन्त उत्सवआ मा?",
        nag: "Shantiniketan te Rabindra Sangeet lagat Basanta Utsav kuntu manay?"
      },
      options: ["Basanta Utsav (Dol Jatra)", "Hornbill", "Bihu", "Wangala"],
      answer: 0,
      detail: "Basanta Utsav at Shantiniketan was started by Rabindranath Tagore to welcome spring with song and colors."
    },

    // MEGHALAYA REGION
    {
      region: "Meghalaya",
      prompts: {
        en: "Which traditional Khasi thanksgiving dance festival celebrates spring in Shillong?",
        hi: "शिलांग में वसंत ऋतु के स्वागत में खासी समुदाय का कौन सा पारंपरिक धन्यवाद नृत्य मनाया जाता है?",
        as: "শ্বিলঙত খাচী সম্প্ৰদায়ে বসন্তৰ আদৰণিত পালন কৰা পৰম্পৰাগত নৃত্য উৎসৱটো কি?",
        bn: "শিলং-এ খাসি সম্প্রদায়ের বসন্তকালের ঐতিহ্যবাহী ধন্যবাদ জ্ঞাপন নৃত্য উৎসব কোনটি?",
        kh: "Kiei ka leh niam Shad Suk Mynsiem jong ki Khasi ha Shillong?",
        mni: "শিলংদা খালাং সম্পাসায়না বসন্ত তাঙ্কক্তা পাংথোকপা নৃত্য কুমহৈ কনানো?",
        lus: "Shillong a Khasi ho thal lai kut lam leh lawmthu hrilhna kuthmingthang kha tunge?",
        brx: "शिलं आव खासी सुबुंफोरनि गोसोखांनाइ गेलेनाइ फालिनाइआ मा?",
        nag: "Shillong te Khasi tribe lagaa thanksgiving spring dance festival kuntu ase?"
      },
      options: ["Shad Suk Mynsiem", "Nongkrem Dance", "Wangala Festival", "Bihu"],
      answer: 0,
      detail: "Shad Suk Mynsiem is the traditional Khasi dance of peaceful hearts celebrating nature's bounty."
    },
    {
      region: "Meghalaya",
      prompts: {
        en: "Which famous 100-Drums harvest festival is celebrated by the Garo tribe of Meghalaya?",
        hi: "मेघालय की गारो जनजाति द्वारा मनाया जाने वाला प्रसिद्ध 100 ड्रमों का फसल उत्सव कौन सा है?",
        as: "মেঘালয়ৰ গাৰো জনজাতিৰ ১০০ টা ঢোলৰ প্ৰসিদ্ধ উৎসৱটো কি?",
        bn: "মেঘালয়ের গারো উপজাতির বিখ্যাত ১০০ ঢাকের নবান্ন উৎসব কোনটি?",
        kh: "Kiei ka 100 Drums Wangala festival jong ki Garo?",
        mni: "গারো কাংবুনগী ১০০ দলগী কুমহৈ কনানো?",
        lus: "Garo hnam 100-Drums harvest festival chu engnge?",
        brx: "गारो सुबुंफोरनि १०० ड्रमनि फालिनाइआ मा?",
        nag: "Meghalaya Garo tribe lagaa 100-Drums harvest festival kuntu ase?"
      },
      options: ["Wangala Festival", "Hornbill", "Chapchar Kut", "Yaoshang"],
      answer: 0,
      detail: "Wangala is the grand post-harvest festival of the Garo tribe filled with rhythm and dance."
    },

    // NAGALAND REGION
    {
      region: "Nagaland",
      prompts: {
        en: "Which world-famous 'Festival of Festivals' brings all Naga tribes together in Kohima every December?",
        hi: "दिसंबर में कोहिमा में सभी नागा जनजातियों को एक साथ लाने वाला विश्व प्रसिद्ध 'त्योहारों का त्योहार' कौन सा है?",
        as: "ডিচেম্বৰ মাহত কোহিমাত পালিত নাগাললেণ্ডৰ বিশ্ববিখ্যাত 'উৎসৱৰ উৎসৱ' টো কি?",
        bn: "ডিসেম্বরে কোহিমায় সমস্ত নাগা উপজাতিকে একত্রিত করা বিখ্যাত 'উৎসবের উৎসব' কোনটি?",
        kh: "Kiei ka Hornbill Festival ha Nagaland?",
        mni: "নাগালেন্দগী কোহিমাদা পাংথোকপা হোর্নবিল কুমহৈ কনানো?",
        lus: "Nagaland a 'Festival of Festivals' hmingthang kha engnge?",
        brx: "नागालेन्दनि हर्नबिल फालिनाइआ मा?",
        nag: "Kohima te December te sob Naga tribes milipina manabole 'Festival of Festivals' kuntu ase?"
      },
      options: ["Hornbill Festival", "Moatsu Festival", "Sekrenyi Festival", "Bihu"],
      answer: 0,
      detail: "Hornbill Festival showcases rich Naga heritage, warrior dances, music, and crafts."
    },
    {
      region: "Nagaland",
      prompts: {
        en: "Which spring seed-sowing festival of the Ao Naga tribe is celebrated with songs and community bonding?",
        hi: "आओ नागा जनजाति का कौन सा वसंत बीज-रोपण त्योहार गीतों और भाईचारे के साथ मनाया जाता है?",
        as: "আও নাগা জনজাতিৰ বসন্তকালীন বীজ ৰোপণ উৎসৱটো কি?",
        bn: "আও নাগা উপজাতির বসন্তকালের বীজ বপন উৎসব কোনটি?",
        kh: "Kiei ka Moatsu festival jong ki Ao Naga?",
        mni: "আও নাগা কাংবুনগী মোআতসু কুমহৈ কনানো?",
        lus: "Ao Naga ho Moatsu festival chu engnge?",
        brx: "आओ नागा सुबुंफोरनि मोआत्सु फालिनाइआ मा?",
        nag: "Ao Naga tribe lagaa seed-sowing spring festival Moatsu kuntu ase?"
      },
      options: ["Moatsu Festival", "Hornbill", "Wangala", "Chapchar Kut"],
      answer: 0,
      detail: "Moatsu Festival is celebrated by the Ao Naga tribe after clearing fields and sowing seeds."
    },

    // MIZORAM REGION
    {
      region: "Mizoram",
      prompts: {
        en: "Which joyful spring festival of Mizoram features the colorful Cheraw bamboo dance?",
        hi: "मिजोरम का कौन सा आनंदमय वसंत त्योहार रंगीन चेराव बांस नृत्य के लिए जाना जाता है?",
        as: "মিজোৰামৰ বিখ্যাত বাঁহ নৃত্য 'চেৰাও' কোনটো উৎসৱৰ মুখ্য আকৰ্ষণ?",
        bn: "মিজোরামের কোন বসন্ত উৎসবে বিখ্যাত চেরাও বাঁশ নাচ পরিবেশন করা হয়?",
        kh: "Kiei ka Chapchar Kut festival bad ka Cheraw bamboo dance ha Mizoram?",
        mni: "মিজোরামগী চেরাৱ বাঁশ নৃত্যগা লোইননা পাংথোকপা চপচার কুত কনানো?",
        lus: "Mizoram thal lai kut Cheraw bamboo dance nen a hman hmingthang chu engnge?",
        brx: "मिजोरमनि चेराव बांस गेलेनाइ फालिनाइआ मा?",
        nag: "Mizoram te Cheraw bamboo dance lagat spring festival kuntu ase?"
      },
      options: ["Chapchar Kut", "Mim Kut", "Pawl Kut", "Wangala"],
      answer: 0,
      detail: "Chapchar Kut is the grandest Mizo spring festival featuring traditional Cheraw bamboo dances."
    },

    // MANIPUR REGION
    {
      region: "Manipur",
      prompts: {
        en: "Which spring festival of Manipur is celebrated with colors, sports, and the moonlight Thabal Chongba dance?",
        hi: "मणिपुर का कौन सा वसंत त्योहार रंगों, खेलों और चांदनी रात में थबल चोंगबा नृत्य के साथ मनाया जाता है?",
        as: "মণিপুৰৰ থবল চোংবা নৃত্য আৰু ৰঙৰ বিখ্যাত উৎসৱটো কি?",
        bn: "মণিপুরের থাবল চোংবা নাচ ও রঙের বসন্ত উৎসব কোনটি?",
        kh: "Kiei ka Yaoshang festival ha Manipur?",
        mni: "মনিপুরগী থবল চোংবা নৃত্য অমসুং মচু-মঙালগী য়াওশং কুমহৈ কনানো?",
        lus: "Manipur a Thabal Chongba lam nen a hman Yaoshang kut chu engnge?",
        brx: "मणिपुरनि याओशं फालिनाइआ मा?",
        nag: "Manipur te Thabal Chongba dance aura colors lagat spring festival kuntu ase?"
      },
      options: ["Yaoshang Festival", "Kang Rath Yatra", "Ningol Chakouba", "Bihu"],
      answer: 0,
      detail: "Yaoshang is Manipur's 5-day spring festival celebrating youth, sports, and moonlight Thabal Chongba dance."
    },

    // GENERAL INDIA REGION
    {
      region: "General India",
      prompts: {
        en: "Which vibrant festival of lights signifies the victory of light over darkness across India?",
        hi: "प्रकाश का कौन सा भव्य त्योहार भारत भर में अंधकार पर प्रकाश की विजय का प्रतीक है?",
        as: "সমগ্ৰ ভাৰতবৰ্ষত আন্ধাৰৰ ওপৰত পোহৰৰ জয় সূচোৱা পোহৰৰ উৎসৱটোৰ নাম কি?",
        bn: "সমগ্র ভারতে অন্ধকারের ওপর আলোর জয়ের প্রতীক আলোকময় উৎসব কোনটি?",
        kh: "Kiei ka leh niam thaba Diwali ha satlak ka ri India?",
        mni: "ভারত শিনবা থুংনা মৈরাঙগী অমসুং নুংাইবগী কুমহৈ কনানো?",
        lus: "India ram pum pui a eng in thim a hneh a entirna Kut Hmingthang chu a ni?",
        brx: "सोमांथि आरो जोंनाइनि फालिनाइ भारत आव फुंनि फालिनाइआ मा?",
        nag: "India te victory of light over darkness manabole festival of lights kuntu ase?"
      },
      options: ["Diwali", "Holi", "Onam", "Pongal"],
      answer: 0,
      detail: "Diwali is celebrated across India with oil lamps, rangoli, and family gatherings."
    },
    {
      region: "General India",
      prompts: {
        en: "Which spring festival of colors marks the arrival of spring and joy across India?",
        hi: "रंगों का कौन सा वसंत त्योहार भारत में उल्लास और भाईचारे का संदेश देता है?",
        as: "ৰঙৰ উৎসৱ ফাকুৱা বা হুলি কোনটো ঋতুৰ আদৰণিত পালন কৰা হয়?",
        bn: "বসন্তের আবাহনে দোযাত্রার রঙে রঙিন হওয়া ভারতের সেরা উৎসব কোনটি?",
        kh: "Kiei ka Holi festival ha India?",
        mni: "মচু-মচাংগী হোলি কুমহৈ কনানো?",
        lus: "Rung colorful Holi kut chu engnge?",
        brx: "गाबफोरनि होली फालिनाइआ मा?",
        nag: "Colors lagaa spring festival India te kuntu ase?"
      },
      options: ["Holi", "Diwali", "Dussehra", "Makar Sankranti"],
      answer: 0,
      detail: "Holi is the festival of colors bringing people together in laughter and celebration."
    },
    {
      region: "General India",
      prompts: {
        en: "Which grand harvest festival of Kerala features Pookkalam flower carpets and Snake Boat races?",
        hi: "केरल का कौन सा भव्य फसल उत्सव फूलों की रंगोली (पूक्कलम) और सर्प नौका दौड़ के लिए प्रसिद्ध है?",
        as: "কেৰালাৰ বিখ্যাত নৌকা দৌৰ আৰু ফুলৰ ৰংগালীৰ উৎসৱটো কি?",
        bn: "কেরালার বিখ্যাত নৌকা বাইচ ও ফুলের নকশার নবান্ন উৎসব কোনটি?",
        kh: "Kiei ka Onam harvest festival ha Kerala?",
        mni: "কে রলাগী ওনাম কুমহৈ কনানো?",
        lus: "Kerala ram a Pookkalam leh sangha lawng intsiakna hmanna Onam kut chu engnge?",
        brx: "केराला आव फालिनाइ ओनाम फालिनाइआ मा?",
        nag: "Kerala te Pookkalam flower carpets aura Snake Boat races lagat Onam harvest festival kuntu ase?"
      },
      options: ["Onam", "Pongal", "Bihu", "Baisakhi"],
      answer: 0,
      detail: "Onam is Kerala's harvest festival celebrated with grand feasts (Onasadya) and Vallamkali boat races."
    }
  ];

  let regionQuestions = [];
  let currentIndex = 0;
  let score = 0;

  const mcqBadge = document.getElementById("mcq-badge");
  const questionTitle = document.getElementById("question-title");
  const optionsGrid = document.getElementById("options-grid");
  const feedbackCard = document.getElementById("feedback-card");
  const feedbackTitle = document.getElementById("feedback-title");
  const feedbackDesc = document.getElementById("feedback-desc");
  const btnNext = document.getElementById("btn-next");
  const btnRestart = document.getElementById("btn-restart");
  const btnListen = document.getElementById("btn-listen");

  function filterQuestionsForRegion(region) {
    let filtered = [];
    if (!region || region === "All Regions" || region === "all") {
      filtered = [...ALL_QUESTIONS];
    } else {
      filtered = ALL_QUESTIONS.filter(q => q.region === region || q.region === "General India");
      if (!filtered.length) filtered = [...ALL_QUESTIONS];
    }

    // Shuffle options for each question so correct answer is randomly distributed among A, B, C, D
    return filtered.map(item => {
      const originalOptions = [...item.options];
      const correctAnswer = originalOptions[item.answer || 0];

      const shuffled = [...originalOptions];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      const correctIndex = shuffled.indexOf(correctAnswer);
      return {
        ...item,
        shuffledOptions: shuffled,
        correctIndex: correctIndex,
        correctAnswerText: correctAnswer
      };
    });
  }

  function getPrompt(item) {
    const rawLang = localStorage.getItem("smaran_language") || "English";
    const shortCode = langCodeMap[rawLang] || "en";
    return item.prompts[rawLang] || item.prompts[shortCode] || item.prompts["en"];
  }

  function loadQuestion(index) {
    if (!regionQuestions.length) {
      regionQuestions = filterQuestionsForRegion(playerRegion);
    }
    feedbackCard.classList.add("hidden");
    const item = regionQuestions[index];
    if (!item) return;

    if (mcqBadge) {
      mcqBadge.textContent = `MCQ Question ${index + 1} of ${regionQuestions.length} · ${item.region}`;
    }

    const promptText = getPrompt(item);
    questionTitle.textContent = promptText;

    // Render 4 Bold MCQ Choice Buttons (A, B, C, D)
    optionsGrid.innerHTML = "";
    const badges = ["A", "B", "C", "D"];
    item.shuffledOptions.forEach((optText, i) => {
      const btn = document.createElement("button");
      btn.className = "option-btn mcq-choice";
      btn.dataset.option = String(i + 1);
      btn.innerHTML = `<span class="mcq-badge">${badges[i]}</span><span>${optText}</span>`;
      btn.addEventListener("click", () => handleAnswer(i, btn));
      optionsGrid.appendChild(btn);
    });
  }

  function chooseOptionByVoice(idx) {
    const btns = optionsGrid.querySelectorAll(".option-btn");
    if (btns && btns[idx] && !btns[idx].disabled) {
      btns[idx].click();
    }
  }

  function registerVoiceHandlers() {
    if (window.Smaran && Smaran.registerGameCommandHandler) {
      Smaran.registerGameCommandHandler({
        select_option_1: () => chooseOptionByVoice(0),
        select_option_2: () => chooseOptionByVoice(1),
        select_option_3: () => chooseOptionByVoice(2),
        select_option_4: () => chooseOptionByVoice(3),
        next_question: () => btnNext?.click(),
        repeat_question: () => btnListen?.click(),
        start_game: () => btnRestart?.click(),
        onRawSpeech: (transcript) => {
          const item = regionQuestions[currentIndex];
          if (!item || !item.shuffledOptions) return false;
          const clean = (transcript || "").toLowerCase().trim();
          for (let i = 0; i < item.shuffledOptions.length; i++) {
            const opt = item.shuffledOptions[i].toLowerCase();
            if (clean.includes(opt) || opt.includes(clean)) {
              chooseOptionByVoice(i);
              return true;
            }
          }
          return false;
        }
      });
    }
  }

  registerVoiceHandlers();
  window.addEventListener("beforeunload", () => {
    if (window.Smaran && Smaran.unregisterGameCommandHandler) {
      Smaran.unregisterGameCommandHandler();
    }
  });

  function startNewGameSession(newRegion) {
    playerRegion = newRegion || "All Regions";
    localStorage.setItem("smaran_player_region", playerRegion);
    regionQuestions = filterQuestionsForRegion(playerRegion);
    currentIndex = 0;
    score = 0;
    sessionStartTime = Date.now();
    loadQuestion(0);
  }

  if (regionSelect) {
    regionSelect.addEventListener("change", (e) => {
      startNewGameSession(e.target.value);
    });
  }

  btnListen?.addEventListener("click", () => {
    const item = regionQuestions[currentIndex];
    if (item && window.Smaran && Smaran.speak) {
      Smaran.speak(getPrompt(item));
    }
  });

  function handleAnswer(selectedIndex, clickedBtn) {
    const item = regionQuestions[currentIndex];
    const allBtns = optionsGrid.querySelectorAll(".option-btn");

    allBtns.forEach((b) => (b.disabled = true));

    if (selectedIndex === item.correctIndex) {
      if (clickedBtn) clickedBtn.classList.add("correct");
      score++;
      feedbackTitle.textContent = Smaran.t("wellDone") || "✨ Wonderful Cultural Recall!";
      feedbackTitle.style.color = "#137333";
      if (window.Smaran && Smaran.speak) {
        Smaran.speak(Smaran.t("wellDone") || "Well done!");
      }
    } else {
      if (clickedBtn) clickedBtn.classList.add("wrong");
      if (allBtns[item.correctIndex]) allBtns[item.correctIndex].classList.add("correct");
      feedbackTitle.textContent = "💡 Heritage Remembered!";
      feedbackTitle.style.color = "#c5221f";
    }

    feedbackDesc.textContent = item.detail;
    feedbackCard.classList.remove("hidden");
  }

  btnNext?.addEventListener("click", () => {
    currentIndex++;
    if (currentIndex < regionQuestions.length) {
      loadQuestion(currentIndex);
    } else {
      finishGame();
    }
  });

  btnRestart?.addEventListener("click", () => {
    startNewGameSession(playerRegion);
  });

  async function finishGame() {
    const completedText = Smaran.t("activityComplete") || "🎉 Cultural Recall Complete!";
    questionTitle.textContent = completedText;
    const recalledMsg = `${Smaran.t("wellDone") || "Well done!"} ${score} / ${regionQuestions.length} (${playerRegion})`;
    optionsGrid.innerHTML = `<p style="font-size:20px; font-weight:bold; color:#173d36; text-align:center; padding:20px 0;">${recalledMsg}</p>`;
    feedbackCard.classList.add("hidden");

    const timeTaken = Math.max(5, Math.round((Date.now() - sessionStartTime) / 1000));
    const mistakes = regionQuestions.length - score;
    const acc = Math.round((score / regionQuestions.length) * 100);
    const currentLevel = parseInt(localStorage.getItem("smaran_festivals_level") || "1", 10);
    const sessionBody = {
      user_id: user ? user.user_id : null,
      game_name: "Regional Festivals",
      score: acc,
      accuracy: acc,
      time_taken: timeTaken,
      mistakes: mistakes,
      difficulty_level: currentLevel
    };

    try {
      if (window.Smaran && Smaran.postOrQueue) {
        await Smaran.postOrQueue("/game-sessions", "POST", sessionBody);
      } else {
        await fetch(`${location.origin}/game-sessions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sessionBody)
        });
      }
    } catch(e) {
      console.warn("Could not save game session:", e);
    }

    try {
      const adaptRes = await fetch(`${location.origin}/adaptive/recommend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accuracy: acc,
          mistakes: mistakes,
          time_taken: timeTaken,
          score: acc,
          current_level: currentLevel,
          game_name: "Regional Festivals"
        })
      });
      if (adaptRes.ok) {
        const adaptData = await adaptRes.json();
        if (adaptData.recommended_level) {
          localStorage.setItem("smaran_festivals_level", adaptData.recommended_level);
        }
      }
    } catch(err) {
      console.warn("Adaptive difficulty recommendation error:", err);
    }
  }

  window.addEventListener("smaran-language", () => {
    if (currentIndex < regionQuestions.length) {
      const item = regionQuestions[currentIndex];
      if (item) {
        const promptText = getPrompt(item);
        questionTitle.textContent = promptText;
        if (mcqBadge) {
          mcqBadge.textContent = `MCQ Question ${currentIndex + 1} of ${regionQuestions.length} · ${item.region}`;
        }
      }
    }
    if (window.Smaran && Smaran.translateNode) {
      Smaran.translateNode(document.body);
    }
  });

  startNewGameSession(playerRegion);
});
