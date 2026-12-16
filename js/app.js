/* MSA Chat Bot · Live Internet Bilingual MSA University Guide (PWA) */
(() => {
  'use strict';

  const MAX_QUERY_LEN = 400;
  const QUERY_COOLDOWN_MS = 350;
  let lastQueryAt = 0;

  // Privacy-safe Vercel Web Analytics queue (no cookies, no personal data)
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  function trackEvent(name, props) {
    try {
      if (typeof window.va === 'function') window.va('event', { name, data: props || {} });
    } catch {}
  }

  // Strict URL allowlist (blocks javascript: / data: / untrusted schemes)
  function sanitizeUrl(raw) {
    try {
      const u = new URL(String(raw || ''), window.location.origin);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
    } catch {}
    return '#';
  }

  // Safe DOM renderer for Room Finder & Blueprint taps (zero innerHTML)
  function renderRoomResult(answer, links) {
    const box = $('roomResult');
    if (!box) return;
    box.classList.remove('hidden');
    box.textContent = '';
    const strong = document.createElement('strong');
    strong.textContent = answer;
    box.appendChild(strong);
    if (links && links.length) {
      const actions = document.createElement('div');
      actions.className = 'msg-actions';
      links.forEach((l) => {
        const a = document.createElement('a');
        a.className = 'map-link-btn';
        a.href = sanitizeUrl(l.url);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = l.label;
        actions.appendChild(a);
      });
      box.appendChild(actions);
    }
  }

  const state = {
    data: null,
    lang: 'en',
    currency: 'egp',
    deferredPrompt: null,
    recognition: null,
    isRecording: false,
    pendingList: null, // { type: 'food' | 'faculty', isAr: boolean }
    aiModel: localStorage.getItem('msa_ai_model') || 'gemini-2.5-flash',
    aiApiKey: localStorage.getItem('msa_ai_key') || '',
  };

  const I18N = {
    en: {
      brandTitle: 'MSA Chat Bot',
      brandSub: 'MSA Online Guide',
      langBtn: 'العربية',
      tabChat: 'MSA Chat Bot',
      tabTuition: 'Tuition & Fees',
      tabFaculties: '11 Faculties',
      tabMap: 'Rooms & Map',
      tabChatShort: 'Ask',
      tabTuitionShort: 'Fees',
      tabFacultiesShort: 'Faculties',
      tabMapShort: 'Map',
      sendBtn: 'Ask',
      inputPlaceholder: 'Ask in English, Arabic, or Franco (e.g. fen C111, masaref handasa)...',
      tuitionTitle: 'Official 2026/27 Tuition Fees',
      tuitionSub: 'Categories A–D · Egyptian (EGP) & International (USD) + UK Validation',
      facTitle: '11 Faculties & 27 Majors',
      facSub: 'Egyptian + British Dual Degree (University of Greenwich & Bedfordshire)',
      mapTitle: 'Campus Room Finder & GPS Map',
      mapSub: 'Enter any room code (e.g., C111, D116, B205) or tap a campus landmark',
      roomPlaceholder: 'Type room code: C111, D116, B205, K108, SSB...',
      findRoomBtn: 'Locate',
      bpHint: '📐 Tap any building, gate, or court · Scroll or use + / − to zoom',
      zoneScience: '⬅ LEFT · SCIENCE & TECH SIDE',
      zoneArts: 'RIGHT · ARTS & HUMANITIES ➡',
      mapViewNote: '🧭 Map View: Walking straight in from Gate 2 (Center)',
      gate2Main: 'GATE 2 · MAIN ENTRY',
      gate2Sub: 'Start Here (Middle)',
      roadLabel: '26th of July Mehwar / Wahat Road',
      wCEnt: 'Entrance III',
      wCSub: 'Engineering · CS',
      wDEnt: 'Entrance III',
      wDSub: 'Labs & Halls',
      wEEnt: 'Entrance IV',
      wESub: 'Pharmacy · Biotech · Dentistry',
      wAEnt: 'Entrance I',
      wASub: 'Languages · Arts',
      wBEnt: 'Entrance II',
      wBSub: 'Mgmt · Media',
      wAdmTitle: 'Admission Office',
      wAdmSub: 'Submit Original Papers Here',
      wSsbSub: 'Student Affairs · Cinema',
      romanTitle: 'Roman Theatre',
      gate1: 'Gate 1',
      gate2: 'Gate 2',
      gate3: 'Gate 3',
      gate4: 'Gate 4',
      secBuildings: 'CAMPUS BUILDINGS & WORKSHOPS',
      bGTitle: 'Building G',
      bGSub: 'Opera House · Labs · Arts',
      bHTitle: 'Building H',
      bHSub: 'Research · Dental Clinics',
      bKTitle: 'Building K',
      bKSub: 'CS/Pharm · Bus Room K108',
      bLTitle: 'Building L',
      bLSub: 'Lecture Halls & Labs',
      bMTitle: 'Building M',
      bMSub: 'Physical Therapy · M108',
      bNTitle: 'Building N',
      bNSub: 'Academic & Faculty Bldg',
      bWsTitle: 'Workshops (Bldg 6)',
      bWsSub: 'Engineering & Design Studios',
      bLibTitle: 'Library & Gym (7)',
      bLibSub: 'Main Library · MSA Gym',
      secLife: 'DINING & OUTDOOR SPORTS COURTS',
      foodTitle: 'Food Court & Cafes',
      foodSub: "Qadra · Krispy Kreme · Cinnabon · Cilantro · TBS · Costa · Papa John's · Abu Auf",
      sportsTitle: 'Sports & Padel Courts',
      sportsSub: 'Football Field · Basketball · Volleyball · Padel Courts',
      welcome:
        'Welcome to MSA University! 👋 I am the MSA Chat Bot, your online bilingual campus guide.\n\nAsk me in English, Arabic, or Franco-Arabic (e.g. "fen C111?" or "masaref handasa kam?") about tuition fees, 11 faculties, scholarships, admission papers, bus routes, or campus rooms.',
      openGoogle: 'Google Maps',
      openApple: 'Apple Maps',
      searchMsaWeb: 'Search msa.edu.eg',
      googleMsaWeb: 'Live Google (msa.edu.eg)',
      sourcePrefix: 'Source',
      iosTitle: 'Install on iPhone / iPad (Apple)',
      iosSteps: [
        'Open this page in <strong>Safari</strong> on your iPhone or iPad.',
        'Tap the <strong>Share</strong> button (<strong>↑</strong> inside a square) at the bottom bar.',
        'Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.'
      ],
      iosDone: 'Got it',
    },
    ar: {
      brandTitle: 'شات بوت MSA',
      brandSub: 'دليل الجامعة أونلاين',
      langBtn: 'EN',
      tabChat: 'شات بوت MSA',
      tabTuition: 'المصروفات والمنح',
      tabFaculties: '١١ كلية',
      tabMap: 'القاعات والخريطة',
      tabChatShort: 'اسأل',
      tabTuitionShort: 'المصاريف',
      tabFacultiesShort: 'الكليات',
      tabMapShort: 'الخريطة',
      sendBtn: 'اسأل',
      inputPlaceholder: 'اسأل أي سؤال عن جامعة MSA...',
      tuitionTitle: 'المصروفات الدراسية الرسمية 2026/27',
      tuitionSub: 'الفئات A–D · المصريون (جنيه) والوافدون (دولار) + الاعتماد البريطاني',
      facTitle: '١١ كلية و ٢٧ تخصصاً',
      facSub: 'شهادة مصرية + شهادة بريطانية مزدوجة (جرينتش وبيدفوردشير)',
      mapTitle: 'دليل القاعات وخريطة الحرم الجامعي',
      mapSub: 'اكتب رقم القاعة (مثل C111 أو D116 أو B205) أو اختر مكاناً في الجامعة',
      roomPlaceholder: 'اكتب رقم القاعة: C111، D116، B205، K108، SSB...',
      findRoomBtn: 'ابحث',
      bpHint: '📐 اضغط على أي مبنى أو بوابة أو ملعب · حرّك أو استخدم + / − للتكبير',
      zoneScience: '⬅ يسار · جهة العلوم والتكنولوجيا',
      zoneArts: 'يمين · جهة الآداب والعلوم الإنسانية ➡',
      mapViewNote: '🧭 اتجاه الخريطة: الدخول مباشرة من بوابة 2 (في المنتصف)',
      gate2Main: 'بوابة 2 · المدخل الرئيسي',
      gate2Sub: 'ابدأ من هنا (في المنتصف)',
      roadLabel: 'محور 26 يوليو / طريق الواحات',
      wCEnt: 'مدخل III',
      wCSub: 'الهندسة · علوم الحاسب',
      wDEnt: 'مدخل III',
      wDSub: 'معامل وقاعات',
      wEEnt: 'مدخل IV',
      wESub: 'الصيدلة · التكنولوجيا الحيوية · الأسنان',
      wAEnt: 'مدخل I',
      wASub: 'اللغات · الفنون',
      wBEnt: 'مدخل II',
      wBSub: 'الإدارة · الإعلام',
      wAdmTitle: 'مكتب القبول',
      wAdmSub: 'تسليم الأوراق الأصلية هنا',
      wSsbSub: 'شؤون الطلاب · السينما',
      romanTitle: 'المسرح الروماني',
      gate1: 'بوابة 1',
      gate2: 'بوابة 2',
      gate3: 'بوابة 3',
      gate4: 'بوابة 4',
      secBuildings: 'مباني وورش الحرم الجامعي',
      bGTitle: 'مبنى G',
      bGSub: 'دار الأوبرا · معامل · فنون',
      bHTitle: 'مبنى H',
      bHSub: 'مركز الأبحاث · عيادات الأسنان',
      bKTitle: 'مبنى K',
      bKSub: 'حاسبات/صيدلة · مكتب الأتوبيس K108',
      bLTitle: 'مبنى L',
      bLSub: 'قاعات محاضرات ومعامل',
      bMTitle: 'مبنى M',
      bMSub: 'العلاج الطبيعي · قاعة M108',
      bNTitle: 'مبنى N',
      bNSub: 'مبنى أكاديمي وقاعات',
      bWsTitle: 'الورش (مبنى 6)',
      bWsSub: 'ورش الهندسة والتصميم',
      bLibTitle: 'المكتبة والجيم (مبنى 7)',
      bLibSub: 'المكتبة الرئيسية · جيم الجامعة',
      secLife: 'الفود كورت والملاعب الرياضية',
      foodTitle: 'الفود كورت والكافيهات',
      foodSub: 'قدرة · كريسبي كريم · سينابون · سيلانترو · TBS · كوستا · بابا جونز · أبو عوف',
      sportsTitle: 'الملاعب وملاعب البادل',
      sportsSub: 'ملعب كرة قدم · كرة سلة · كرة طائرة · ملاعب بادل',
      welcome:
        'أهلاً بك في جامعة MSA! 👋 أنا شات بوت جامعة MSA، مساعدك الجامعي أونلاين.\n\nاسألني بالعربي أو الإنجليزي عن أي شيء يخص جامعة MSA — المصروفات الدراسية، ١١ كلية، المنح والخصومات، أوراق التقديم، الأتوبيسات، أخبار الجامعة، أو مكان أي قاعة (مثل C111 أو D116).',
      openGoogle: 'خرائط جوجل',
      openApple: 'خرائط آبل',
      searchMsaWeb: 'بحث في msa.edu.eg',
      googleMsaWeb: 'بحث جوجل الحي (msa.edu.eg)',
      sourcePrefix: 'المصدر',
      iosTitle: 'تثبيت التطبيق على آيفون / آيباد (Apple)',
      iosSteps: [
        'افتح هذا الرابط في متصفح <strong>Safari</strong> على جهاز الآيفون أو الآيباد.',
        'اضغط على زر <strong>المشاركة (Share ↑)</strong> في أسفل الشاشة.',
        'اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong> ثم اضغط <strong>إضافة</strong>.'
      ],
      iosDone: 'فهمت',
    },
  };

  const QUICK_CHIPS = {
    en: [
      'Engineering tuition fees',
      'What are the 11 faculties?',
      'What papers do I need to apply?',
      'Scholarships & discounts',
      'Where is room C111?',
      'University bus prices',
      'Admission office location',
      'MSA official hotline',
    ],
    ar: [
      'مصاريف كلية الهندسة كام؟',
      'ما هي كليات جامعة MSA؟',
      'إيه الأوراق المطلوبة للتقديم؟',
      'المنح والخصومات المتاحة',
      'فين قاعة C111؟',
      'أسعار الأتوبيس كام؟',
      'فين مكتب القبول؟',
      'الخط الساخن لجامعة MSA',
    ],
  };

  const AR_TO_EN_BRIDGE = {
    'مصاريف': 'tuition fees',
    'مصروفات': 'tuition fees',
    'منح': 'scholarships',
    'منحه': 'scholarship',
    'خصم': 'discount',
    'تحويل': 'transfer',
    'قبول': 'admission',
    'تقديم': 'apply admission documents',
    'اوراق': 'documents papers',
    'هندسه': 'engineering',
    'اسنان': 'dentistry',
    'صيدله': 'pharmacy',
    'علاج': 'physical therapy',
    'حاسب': 'computer science',
    'اداره': 'management',
    'اعلام': 'mass communication',
    'لغات': 'languages',
    'فنون': 'arts design',
    'تغذيه': 'nutrition',
    'تكنولوجيا': 'biotechnology',
    'اتوبيس': 'bus transportation',
    'سكن': 'housing dorms',
    'شهاده': 'degree certificate',
    'غياب': 'attendance absence',
    'امتحان': 'exam midterm final',
    'معدل': 'gpa cgpa probation',
  };

  const OTHER_UNI_RE =
    /\b(cairo university|ain shams|auc|guc|american university|german university|british university in egypt|bue|nile university|helwan university|alexandria university|misr university|must|harvard|mit|oxford)\b|جامعه القاهره|عين شمس|الجامعه الامريكيه|الجامعه الالمانيه|الجامعه البريطانيه|جامعه حلوان|جامعه النيل/i;

  const $ = (id) => document.getElementById(id);

  const FRANCO_MAP = [
    // Multi-word Franco phrases first
    [/\b(el\s*)?7ad\s+el\s+adna\b/gi, 'minimum admission score'],
    [/\b(a2al|akal|a3al)\s+(magmo3|magmoo3|nesba)\b/gi, 'minimum admission score'],
    [/\b3elag\s+tabe3[yi]\b|\belag\s+tabee?3[yi]\b/gi, 'physical therapy'],
    [/\b(tab|teb|tebb?)\s+(el\s*)?asnan\b/gi, 'dentistry'],
    [/\b(3olom|oloom)\s+(el\s*)?7aseb\b|\b7asebat\b|\b7asbat\b/gi, 'computer science'],
    [/\b(maktab|makteb)\s+(el\s*)?(2obol|qobol|kobol|ta2deem|ta2dim)\b/gi, 'admission office where'],
    [/\b(sho2on|sh2on|sho3on|shoon)\s+(el\s*)?(tolab|to2lab|talaba)\b/gi, 'student affairs ssb'],
    [/\b(awra2|awrak|wara2|warak|wra2)\s+(el\s*)?(ta2deem|ta2dim|2obol|qobol)\b/gi, 'documents required to apply admission'],
    [/\b(ezay|ezzay|izay|zay)\s+(a2adem|a2dem|aqadem|akadem|a5osh)\b/gi, 'how do i apply admission documents'],
    [/\b(ezay|ezzay|izay)\s+(adfa3|adfa|asaded)\b/gi, 'how do i pay tuition fees'],
    [/\b(ezay|ezzay|izay)\s+(atwasel|akalem)\b/gi, 'hotline contact phone'],
    [/\b(sakan|skan)\s+(tolab[iy]?|gam3[iy]?)\b/gi, 'student housing dorms'],
    [/\b(shahada|shehada)\s+(el\s*)?(beritan[ie]ya|britanya|mozdawaga)\b/gi, 'british dual degree accredited'],
    [/\b(ta7weel|ta7wil|a7awel|7awel)\b/gi, 'transfer'],
    [/\b(nesbet|nesbt)\s+(el\s*)?(gheyab|8eyab|ghyab|7odor|7odoor)\b/gi, 'attendance absence rule'],
    [/\b(maro7t4|maro7tsh|maro7tesh|mro7t4|mro7tsh|ma7dart4|ma7dartsh|ma7drt4|ma7drtsh|ma7adarsh|ma7adartsh|a8eeb|a8eb|agheeb|agheb|8ebt|ghebt|fawat|afawet|7erman|ma7room|ma7rom)\b/gi, 'absent miss attendance'],
    [/\b(msh|m4|mesh)\s+(haro7|ha7dar|ha7dr|raye7|raya7)\b/gi, 'absent miss attendance'],
    [/\b(mo7adra|mo7adrat|m7adra|sekshan|ma3mal)\b/gi, 'lecture class'],
    [/\b(et2a5art|eta5art|at2a5ar|ata5ar|ta25eer|ta25ir|meta5ar|met2a5ar)\b/gi, 'late arrive'],
    [/\b(8esh|ghesh|ghash|a8esh|aghesh)\b/gi, 'cheating plagiarism'],
    [/\b(so2oot|so2ot|as2at|sa2at|raseb|rsoob|resob)\b/gi, 'gpa probation'],
    [/\b(b\s*kam|bkam|kam|be\s*kam)\b/gi, 'how much price cost'],
    [/\b(masaref|masarif|masareef|masroofat|masrofat|flos|folos|felos)\b/gi, 'tuition fees'],
    [/\b(handasa|handsa|mohandes)\b/gi, 'engineering'],
    [/\b(asnan|esnan)\b/gi, 'dentistry'],
    [/\b(saydala|saydla|sydala)\b/gi, 'pharmacy'],
    [/\b(e3lam|i3lam|a3lam)\b/gi, 'mass communication'],
    [/\b(loghat|lo8at|alsson|alson)\b/gi, 'languages'],
    [/\b(edara|idara|tegara)\b/gi, 'management'],
    [/\b(fonon|fonoon|tasmeem|tasmim)\b/gi, 'arts and design'],
    [/\b(3emara|emara|me3mar[iy]?)\b/gi, 'architecture'],
    [/\b(taghzeya|ta8zeya|tagzeya)\b/gi, 'nutrition'],
    [/\b(biotech|bayotech|teknologya\s+7ayaweya)\b/gi, 'biotechnology'],
    [/\b(koliyat|kolyat)\b/gi, 'faculties'],
    [/\b(kolyet|koleyet|kolya|koleya)\b/gi, 'faculty'],
    [/\b(gam3a|game3a|gama3a)\b/gi, 'msa university'],
    [/\b(fen|fein|fain|feen|fyn|wain|wen)\b/gi, 'where location'],
    [/\b(qa3a|ka3a|2a3a|qaa|ghorfa|8orfa|oda)\b/gi, 'room'],
    [/\b(mabna|mabny)\b/gi, 'building'],
    [/\b(bawaba|bawabah|bawab[ea]t)\b/gi, 'gate'],
    [/\b(otobis|otobees|otobes|bas|ba9|mowasalat|mwasalat)\b/gi, 'bus'],
    [/\b(eshtrak|eshterak|eshtrk|a7gez)\b/gi, 'subscribe price'],
    [/\b(men7a|mena7|mana7|5asm|khasm|5osomat|khosomat)\b/gi, 'scholarships discounts'],
    [/\b(tanseek|tansik|tanse2|magmo3|magmoo3)\b/gi, 'minimum admission score'],
    [/\b(mata3em|mat3am|kafehat|kafeeh|kafeteria|akel|akl|akol|akul|nakol|ga3an|ga3aan|ga3ana|2ahwa|ahwa|qahwa|ashrab|fetar|fatar|ghada|8ada|3asha)\b/gi, 'food court restaurants eat'],
    [/\b(gheyab|8eyab|ghyab|7odor|7odoor)\b/gi, 'attendance'],
    [/\b(emte7an|emte7anat|emta7an|midterm|final)\b/gi, 'exam'],
    [/\b(mo3adal|mo3adel|ta2deer|enzar)\b/gi, 'gpa probation'],
    [/\b(awra2|awrak|wara2|warak|mostanadat)\b/gi, 'documents papers'],
    [/\b(ta2deem|ta2dim|2obol|qobol|a2adem|a2dem)\b/gi, 'apply admission'],
    [/\b(rkm|ra2am|rakam|telephon|tilifon|tawasol)\b/gi, 'hotline phone contact'],
    [/\b(maktaba|maktba)\b/gi, 'library'],
    [/\b(warsha|werash|warsh)\b/gi, 'workshop'],
    [/\b(masra7\s+romany?|romany?)\b/gi, 'roman theatre'],
    [/\b(masged|masgid|game3|asali|asaly|salah|sala)\b/gi, 'mosque'],
    [/\b(kora|korat\s+qadam|mala3eb|mal3ab|al3ab)\b/gi, 'football sports courts'],
    [/\b(gem|el\s*gem|geem)\b/gi, 'gym library'],
    [/\b(ne2aba|neqaba|nekaba)\b/gi, 'syndicate'],
    [/\b(tagamo3|el\s*tagamo3|5th\s+settlement)\b/gi, 'new cairo'],
    [/\b(ma3adi|el\s*ma3adi)\b/gi, 'maadi'],
    [/\b(madinet\s+nasr)\b/gi, 'nasr city'],
    [/\b(masr\s+el\s+gedida)\b/gi, 'heliopolis'],
    [/\b(el\s*sheikh\s+zayed|zayed)\b/gi, 'zayed'],
    [/\b(6\s*october|setta\s*october)\b/gi, 'october'],
    [/\b(7adayek|7ada2ek)\b/gi, 'hadayek'],
    [/\b(haram|el\s*haram|faysal)\b/gi, 'haram'],
    [/\b(el\s*re7ab|re7ab)\b/gi, 'rehab'],
    [/\b(el\s*shobra|shobra)\b/gi, 'shubra'],
    [/\b(sa3at\s+mo3tamada|sa3at)\b/gi, 'credit hours'],
    [/\b(sefy|seify|saify)\b/gi, 'summer'],
    [/\b(an4eta|ansheta|nawady)\b/gi, 'student activities clubs'],
    [/\b(eh|eih|eyh|aeh|ana|enta|enty|e7na|lw|law|3ady|3adi|3ad[iy]|bta3ty|bta3y|bta3tk|bta3|bta3t|m4|msh|mesh|keda|kda|ya|tab|tayeb|3ayz|3ayez|3ayza|3awz|3awez|3aiz|me7tag|mo7tag|momken|law\s+sama7t|aro7|aroo7|fy|fee|fi|fel|fl|el|al|3ala|3an|men|mn|lel|ll)\b/gi, ' '],
  ];

  const FRANCO_DETECT_RE =
    /\b(fen|fein|fain|feen|fyn|masaref|masarif|masareef|bkam|handasa|handsa|asnan|saydala|3elag|7asebat|e3lam|loghat|lo8at|edara|fonon|3emara|koliyat|kolyat|kolyet|gam3a|qa3a|ka3a|2a3a|mabna|bawaba|otobis|otobees|eshtrak|men7a|mena7|5asm|5osomat|tanseek|tansik|magmo3|mata3em|kafehat|akol|akul|akel|akl|nakol|ga3an|ga3aan|ga3ana|2ahwa|ahwa|ashrab|fetar|ghada|8ada|3asha|gheyab|8eyab|maro7t4|maro7tsh|maro7tesh|mro7t4|mro7tsh|ma7dart4|ma7dartsh|ma7drt4|ma7drtsh|a8eeb|agheeb|8ebt|ghebt|7erman|ma7room|mo7adra|mo7adrat|emte7an|mo3adal|awra2|awrak|wara2|ta2deem|ta2dim|a2adem|ezay|ezzay|rkm|ra2am|sho2on|sh2on|sakan|ta7weel|shahada|warsha|werash|maktaba|masged|asali|asaly|al3ab|kora|tagamo3|ma3adi|re7ab|7adayek|ne2aba|sa3at|ansheta|3ayz|3ayez|3ayza|3awz|3awez|3aiz|me7tag|aro7|aroo7|et2a5art|eta5art|8esh|ghesh|bta3ty|bta3y|3ady|3adi|m4)\b/i;

  function translateFrancoToEnglish(text) {
    if (!text || isArabicText(text)) return { text, isFranco: false };
    const isFranco = FRANCO_DETECT_RE.test(text);
    if (!isFranco) return { text, isFranco: false };
    let out = text;
    // Normalize Franco spoken rooms like "c 111", "see 111", "d 116"
    out = out.replace(/\b(see|si)\s*([0-9]{3})\b/gi, 'C$2');
    for (const [rx, rep] of FRANCO_MAP) {
      out = out.replace(rx, ` ${rep} `);
    }
    out = out.replace(/\s+/g, ' ').trim();
    return { text: out, isFranco: true };
  }

  const FOOD_COURT_MENUS = [
    {
      name_en: 'Abu Auf',
      name_ar: 'أبو عوف',
      aliases: ['abu auf', 'abo auf', 'abo 3of', 'abu 3of', 'ابو عوف', 'أبو عوف'],
      loc_en: 'MSA Food Court',
      loc_ar: 'فود كورت الجامعة',
      menu_en: ['Turkish, French & Specialty Coffee (Hot / Iced)', 'Fresh Fruit Juices & Smoothies', 'Healthy Snacks, Protein Bars & Granola', 'Roasted Nuts, Dates & Oriental Sweets'],
      menu_ar: ['قهوة تركي وفرنساوي وقهوة مختصة (سخن وبارد)', 'عصائر طبيعية وسموزي', 'سناكس صحية وبروتين بار وجرانولا', 'مكسرات محمصة وتمور وحلويات شرقية'],
    },
    {
      name_en: 'Batates & Zalabya',
      name_ar: 'بطاطس وزلابيا',
      aliases: ['batates', 'zalabya', 'بطاطس', 'زلابيا'],
      loc_en: 'MSA Food Court',
      loc_ar: 'فود كورت الجامعة',
      menu_en: ['Classic & Spiced French Fries Cones', 'Loaded Cheese, Ranch & Jalapeño Fries', 'Crispy Zalabya (Nutella, Lotus, White Chocolate, Sugar or Honey)', 'Hot Dog & Crispy Chicken Loaded Fries'],
      menu_ar: ['بطاطس مقلية كلاسيك ومتبلة', 'بطاطس بالجبنة والرانش والهالبينو', 'زلابيا مقرمشة (نوتيلا، لوتس، شوكولاتة بيضاء، سكر أو عسل)', 'بطاطس بالهوت دوج أو قطع الدجاج المقرمش'],
    },
    {
      name_en: "Beano's Café",
      name_ar: 'بينوز كافيه',
      aliases: ['beanos', "beano's", 'بينوز'],
      loc_en: 'Building G (Arts & Design)',
      loc_ar: 'مبنى G (الفنون والتصميم)',
      menu_en: ['Espresso, Cappuccino, Latte & Spanish Latte', 'Iced Frappes, Smoothies & Fresh Mojitos', 'Croissants, Sandwiches & Wraps', 'Cheesecake, Brownies & Cookies'],
      menu_ar: ['إسبريسو، كابتشينو، لاتيه، وسبانيش لاتيه', 'فرابيه بارد، سموزي، وموهيتو', 'كرواسون، ساندوتشات، وراب', 'تشيز كيك، براونيز، وكوكيز'],
    },
    {
      name_en: 'ChickoChick',
      name_ar: 'تشيكو تشيك',
      aliases: ['chickochick', 'chiko', 'تشيكو'],
      loc_en: 'MSA Food Court',
      loc_ar: 'فود كورت الجامعة',
      menu_en: ['Crispy Fried Chicken Sandwiches (Classic & Spicy)', 'Chicken Strips & Tenders Combo Meals', 'Fries, Coleslaw & Signature Dipping Sauces', 'Soft Drinks & Meal Combos'],
      menu_ar: ['ساندوتشات دجاج مقرمش (عادي وسبايسي)', 'وجبات تشيكن ستربس وتندرز', 'بطاطس، كول سلو، وصوصات متنوعة', 'مشروبات غازية ووجبات كومبو'],
    },
    {
      name_en: 'Cilantro',
      name_ar: 'سيلانترو',
      aliases: ['cilantro', 'سيلانترو'],
      loc_en: 'MSA Food Court',
      loc_ar: 'فود كورت الجامعة',
      menu_en: ['Specialty Espresso, Americano & Iced Lattes', 'Fresh Paninis & Ciabatta Sandwiches (Turkey, Tuna, Grilled Chicken)', 'Fresh Salads (Caesar, Greek) & Wraps', 'Muffins, Cookies, Brownies & Fruit Smoothies'],
      menu_ar: ['قهوة مختصة، أمريكانو، وآيس لاتيه', 'ساندوتشات بانيني وشاباتا (تركي، تونة، دجاج مشوي)', 'سلطات طازجة (سيزار، يوناني) وراب', 'مافن، كوكيز، براونيز، وسموزي'],
    },
    {
      name_en: 'Cinnabon',
      name_ar: 'سينابون',
      aliases: ['cinnabon', 'سينابون'],
      loc_en: 'MSA Food Court',
      loc_ar: 'فود كورت الجامعة',
      menu_en: ['Classic Cinnabon Roll & Minibon', 'Caramel Pecanbon & Chocobon', 'Cinnabon Bites & Center of the Roll', 'Mochalatta Chill, Iced Coffee & Hot Drinks'],
      menu_ar: ['سينابون كلاسيك وميني بون', 'كراميل بيكان بون وتشوكو بون', 'سينابون بايتس وسنتر أوف ذا رول', 'موكالاتا تشيل، قهوة باردة، ومشروبات ساخنة'],
    },
    {
      name_en: 'Costa Coffee',
      name_ar: 'كوستا كوفي',
      aliases: ['costa', 'كوستا'],
      loc_en: 'MSA Food Court',
      loc_ar: 'فود كورت الجامعة',
      menu_en: ['Signature Flat White, Cappuccino & Cortado', 'Iced Lattes, Cold Brew & Frostino Frappes', 'Toasted Sandwiches & Croissants', 'Cakes, Muffins & Biscuits'],
      menu_ar: ['فلات وايت، كابتشينو، وكورتادو', 'آيس لاتيه، كولد برو، وفروستينو', 'ساندوتشات محمصة وكرواسون', 'كيك، مافن، وبسكويت'],
    },
    {
      name_en: 'Krispy Kreme',
      name_ar: 'كريسبي كريم',
      aliases: ['krispy kreme', 'krispy', 'كريسبي'],
      loc_en: 'MSA Food Court',
      loc_ar: 'فود كورت الجامعة',
      menu_en: ['Original Glazed Doughnuts (Single, Half-Dozen & Dozen Boxes)', 'Assorted Filled Doughnuts (Chocolate, Custard, Lotus, Strawberry)', 'Doughnut Bites & Seasonal Specials', 'Hot Coffee, Iced Lattes & Chillers'],
      menu_ar: ['دونتس أوريجينال جليزد (قطعة، نصف دستة، ودستة)', 'دونتس محشية متنوعة (شوكولاتة، كاسترد، لوتس، فراولة)', 'دونتس بايتس وإصدارات موسمية', 'قهوة ساخنة، آيس لاتيه، وتشيلرز'],
    },
    {
      name_en: "Papa John's",
      name_ar: 'بابا جونز',
      aliases: ['papa johns', "papa john's", 'papa', 'بابا جونز'],
      loc_en: 'MSA Food Court',
      loc_ar: 'فود كورت الجامعة',
      menu_en: ["Margherita, Pepperoni & Super Papa's Pizzas (Slices / Whole)", 'Chicken BBQ, Chicken Ranch & Six Cheese Pizzas', 'Garlic Knots, Cheese Sticks & Chicken Poppers', 'Signature Garlic Dipping Sauce & Soft Drinks'],
      menu_ar: ['بيتزا مارجريتا، بيبروني، وسوبر بابا (سلايس أو كاملة)', 'بيتزا تشيكن باربكيو، تشيكن رانش، و6 أنواع جبن', 'جارليك نوتس، تشيز ستيكس، وتشيكن بوبرز', 'صوص الثوم الشهير ومشروبات غازية'],
    },
    {
      name_en: 'Qadra (قدرة)',
      name_ar: 'قدرة',
      aliases: ['qadra', 'kadra', '2adra', 'قدرة', 'قدره'],
      loc_en: 'MSA Food Court (near Xerox Print Zone)',
      loc_ar: 'فود كورت الجامعة (بجوار زيروكس)',
      menu_en: ['Egyptian Breakfast: Foul, Taameya (Falafel), Eggs & Shakshuka', 'Grilled Sandwiches: Shawarma, Shish Tawook, Kofta & Hawawshi', 'Oriental Meals, Rice Plates & Pasta', 'Fresh Salads, Pickles & Soft Drinks'],
      menu_ar: ['فطار مصري: فول، طعمية، بيض، وشكشوكة', 'ساندوتشات مشوية: شاورما، شيش طاووق، كفتة، وحواوشي', 'وجبات شرقية، أطباق أرز، ومكرونة', 'سلطات طازجة ومشروبات'],
    },
    {
      name_en: 'TBS (The Bakery Shop)',
      name_ar: 'تي بي إس (TBS)',
      aliases: ['tbs', 'bakery shop', 'تي بي اس', 'تي بي إس'],
      loc_en: 'MSA Food Court',
      loc_ar: 'فود كورت الجامعة',
      menu_en: ['Fresh Butter, Chocolate, Cheese & Zaatar Croissants', 'Pretzel & Brioche Sandwiches (Turkey, Roast Beef, Cheese)', 'Cinnamon Swirls, Danishes, Brownies & Cookies', 'Freshly Brewed Coffee, Lattes & Smoothies'],
      menu_ar: ['كرواسون طازج (زبدة، شوكولاتة، جبنة، وزعتر)', 'ساندوتشات بريتزل وبريوش (تركي، روست بيف، جبنة)', 'دانش، سينامون رول، براونيز، وكوكيز', 'قهوة طازجة، لاتيه، وسموزي'],
    },
  ];

  function formatRestaurantMenu(item, isAr) {
    const title = isAr ? item.name_ar : item.name_en;
    const loc = isAr ? item.loc_ar : item.loc_en;
    const items = (isAr ? item.menu_ar : item.menu_en).map((m) => `• ${m}`).join('\n');
    const answer = isAr
      ? `🍽️ قائمة ${title} (${loc}):\n${items}`
      : `🍽️ ${title} Menu Highlights (${loc}):\n${items}`;
    return {
      answer,
      source: 'MSA_Food_Court_and_Dining.md',
      links: [
        { label: isAr ? `🔎 منيو ${item.name_ar} أونلاين` : `🔎 Live ${item.name_en} Menu`, url: `https://www.google.com/search?q=${encodeURIComponent(item.name_en + ' Egypt menu')}` },
      ],
    };
  }

  function formatFoodCourtList(isAr) {
    state.pendingList = { type: 'food', isAr };
    const lines = FOOD_COURT_MENUS.map((r, i) => `${i + 1}. ${isAr ? r.name_ar : r.name_en}`).join('\n');
    const answer = isAr
      ? `🍽️ مطاعم وكافيهات جامعة MSA (اختر رقماً أو اضغط على المطعم لعرض قائمته):\n${lines}`
      : `🍽️ MSA Campus Restaurants & Cafes (tap any option or type its number 1–${FOOD_COURT_MENUS.length} to view its menu):\n${lines}`;
    const choices = FOOD_COURT_MENUS.map((r, i) => ({
      label: `${i + 1}. ${isAr ? r.name_ar : r.name_en}`,
      query: `${i + 1}`,
    }));
    return { answer, source: 'MSA_Food_Court_and_Dining.md', choices };
  }

  function formatBulletListAnswer(entryId, isAr, rawText) {
    if (entryId === 'food_court') return formatFoodCourtList(isAr);
    if (entryId === 'admission_docs') {
      return {
        answer: isAr
          ? '📋 الأوراق المطلوبة للتقديم في جامعة MSA:\n• 5 صور شخصية حديثة\n• أصل شهادة الميلاد المميكنة (نسختان)\n• صورة بطاقة الطالب وولي الأمر (وجواز السفر إن وجد)\n• للذكور المصريين: نموذج 2 جند + نموذج 6 أو 7 جند\n• أصل شهادة الثانوية العامة أو ما يعادلها\n• اختبار تحديد مستوى الإنجليزية (ELPT)\n\nقدّم أونلاين أولاً، ثم سلّم الأوراق الأصلية في مكتب القبول (جهة الآداب والعلوم الإنسانية).'
          : '📋 Required Admission Documents at MSA:\n• 5 recent passport photos\n• 2 original computerised birth certificates\n• Copies of student & parent national ID (plus passport copy if available)\n• Egyptian male students: Military Form 2 Gond + Form 6 or 7 Gond\n• Original high school certificate\n• English Language Placement Test (ELPT)\n\nApply online first, then hand in the originals at the Admission Office (Arts & Humanities side).',
      };
    }
    if (entryId === 'scholarships') {
      return {
        answer: isAr
          ? '🎁 المنح والخصومات المتاحة في جامعة MSA:\n• حتى 100% — لأوائل الثانوية العامة على مستوى الجمهورية\n• 10% – 20% — خصم التفوق الأكاديمي\n• ~5% — للتقديم المبكر أو السداد السنوي الكامل\n• 15% — لأبناء خريجي نفس الكلية\n• 20% — لأعضاء الأندية الرياضية المتعاقدة\n• 10% – 75% — منح رياضية لأبطال المنتخبات الوطنية'
          : '🎁 Scholarships & Tuition Discounts at MSA:\n• Up to 100% — National top Thanaweya Amma students\n• 10% – 20% — Academic excellence\n• ~5% — Early application or full-year upfront payment\n• 15% — Parent graduated from the same faculty\n• 20% — Partner sports club members\n• 10% – 75% — Sports scholarships for national team athletes',
      };
    }
    if (entryId === 'greenwich') {
      return {
        answer: isAr
          ? '🎓 الكليات الشريكة مع جامعة جرينتش (6 كليات):\n1. الهندسة\n2. الصيدلة\n3. علوم الحاسب\n4. التكنولوجيا الحيوية\n5. العلوم الإدارية\n6. التغذية وتكنولوجيا الغذاء'
          : '🎓 Faculties partnered with the University of Greenwich (6 faculties):\n1. Biotechnology\n2. Computer Science\n3. Engineering\n4. Management Sciences\n5. Nutrition & Food Technology\n6. Pharmacy',
      };
    }
    if (entryId === 'bedfordshire') {
      return {
        answer: isAr
          ? '🎓 الكليات الشريكة مع جامعة بيدفوردشير (4 كليات):\n1. الإعلام\n2. العلاج الطبيعي\n3. الفنون والتصميم\n4. اللغات\n\n(أما كلية طب الأسنان فتعمل بالاعتماد المصري).'
          : '🎓 Faculties partnered with the University of Bedfordshire (4 faculties):\n1. Arts & Design\n2. Languages\n3. Mass Communication\n4. Physical Therapy\n\n(Dentistry runs under Egyptian Supreme Council accreditation.)',
      };
    }
    return { answer: rawText };
  }

  function normAr(text) {
    return (text || '')
      .toLowerCase()
      .replace(/[ً-ْـ]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  }

  // Fast Damerau-Levenshtein edit distance (handles swapped, missing, extra & wrong letters)
  function editDist(a, b) {
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 2) return 99;
    if (a === b) return 0;
    const d = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
    for (let i = 0; i <= la; i++) d[i][0] = i;
    for (let j = 0; j <= lb; j++) d[0][j] = j;
    for (let i = 1; i <= la; i++) {
      for (let j = 1; j <= lb; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          v = Math.min(v, d[i - 2][j - 2] + 1);
        }
        d[i][j] = v;
      }
    }
    return d[la][lb];
  }

  const SHORT_TYPO_MAP = {
    helo: 'hello', heelo: 'hello', hllo: 'hello', helllo: 'hello', hlo: 'hello', hallo: 'hello',
    hy: 'hey', heyy: 'hey', hii: 'hi', hru: 'how are you', hw: 'how',
    thx: 'thanks', thnx: 'thanks', thnks: 'thanks', tnx: 'thanks', ty: 'thank you',
    fod: 'food', cort: 'court', buss: 'bus', fez: 'fees', fee: 'fees',
    tution: 'tuition', tuetion: 'tuition', tuiton: 'tuition',
    faclty: 'faculty', faculites: 'faculties', facultes: 'faculties',
    scolar: 'scholarship', scolarship: 'scholarship', sholarship: 'scholarship',
    admision: 'admission', admisson: 'admission', paprs: 'papers',
    libary: 'library', librry: 'library', paddel: 'padel', footbal: 'football',
    ezayk: 'ezayak', shokrn: 'shokran', shukrn: 'shokran',
    mrning: 'morning', evning: 'evening', gud: 'good', gd: 'good',
    plz: 'please', pls: 'please', thx: 'thanks',
  };

  const SMART_VOCAB = [
    // Conversational
    'hello', 'morning', 'evening', 'afternoon', 'thanks', 'thank', 'welcome', 'please',
    'goodbye', 'help', 'great', 'awesome', 'amazing', 'perfect', 'bravo', 'sorry',
    'ahlan', 'marhaba', 'salam', 'ezayak', 'shokran', 'teslam', 'hungry', 'lost', 'student', 'parent',
    // Campus & MSA core terms
    'engineering', 'computer', 'science', 'dentistry', 'pharmacy', 'biotechnology',
    'management', 'languages', 'design', 'media', 'therapy', 'physical', 'architecture', 'mechatronics',
    'faculty', 'faculties', 'major', 'majors', 'program', 'programs', 'tuition', 'fees', 'cost', 'price',
    'scholarship', 'scholarships', 'discount', 'admission', 'papers', 'documents', 'apply', 'register',
    'tanseeq', 'score', 'minimum', 'greenwich', 'bedfordshire', 'british', 'degree', 'validation',
    'restaurant', 'restaurants', 'food', 'court', 'coffee', 'cafe', 'menu', 'menus', 'eat', 'drink',
    'qadra', 'cinnabon', 'cilantro', 'costa', 'krispy', 'kreme', 'papa', 'johns', 'batates', 'zalabya', 'chickochick', 'beanos',
    'buses', 'routes', 'schedule', 'location', 'campus', 'library', 'mosque', 'hospital', 'workshop',
    'football', 'basketball', 'volleyball', 'padel', 'roman', 'theatre', 'theater', 'gym', 'opera',
    'attendance', 'absent', 'absence', 'lecture', 'section', 'midterm', 'final', 'exam', 'exams',
    'grade', 'grades', 'cheating', 'late', 'excuse', 'medical', 'calendar', 'semester',
    'housing', 'dorm', 'hotline', 'contact', 'email', 'parking', 'gates', 'office', 'affairs', 'where', 'building', 'wing', 'room',
    'history', 'founder', 'founded', 'established', 'nawal', 'degwi', 'overview', 'story', 'about',
  ];
  const SMART_VOCAB_SET = new Set(SMART_VOCAB);

  function collapseStretched(w) {
    // Collapse 3+ identical consecutive chars (e.g. "heeeelllooo" -> "heello", "ازيككك" -> "ازيك")
    return w.replace(/(.)\1{2,}/g, '$1$1').replace(/([\u0621-\u065F])\1{1,}/g, '$1');
  }

  function correctTypos(raw) {
    if (!raw) return '';
    return raw.replace(/[A-Za-z0-9]+|[\u0621-\u065F]+/g, (tok) => {
      // Preserve room codes like C111, D116, K108 and numbers
      if (/^[A-Za-z]\d{2,4}$/.test(tok) || /^\d+$/.test(tok)) return tok;
      if (/^[\u0621-\u065F]+$/.test(tok)) return collapseStretched(tok);
      const low = collapseStretched(tok.toLowerCase());
      if (SHORT_TYPO_MAP[low]) return SHORT_TYPO_MAP[low];
      // Also try collapsing double letters for stretched greetings like "heello" -> "helo" -> "hello"
      const dedup1 = low.replace(/(.)\1+/g, '$1');
      if (SHORT_TYPO_MAP[dedup1]) return SHORT_TYPO_MAP[dedup1];
      if (SMART_VOCAB_SET.has(low) || low.length < 4) return tok;
      // Skip Franco-Arabic words containing digits (3ayz, maro7t4, 7elw)
      if (/\d/.test(low)) return tok;

      const maxD = low.length >= 6 ? 2 : 1;
      let best = null;
      let bestD = maxD + 1;
      for (let i = 0; i < SMART_VOCAB.length; i++) {
        const cand = SMART_VOCAB[i];
        if (Math.abs(cand.length - low.length) > maxD) continue;
        // Require same starting letter for 4-5 char words to avoid false swaps (e.g. "fine" != "find")
        if (low.length <= 5 && cand[0] !== low[0]) continue;
        const d = editDist(low, cand);
        if (d < bestD) {
          bestD = d;
          best = cand;
          if (d === 1 && low.length <= 5) break;
        }
      }
      return best || tok;
    });
  }

  function isArabicText(text) {
    const ar = (text.match(/[\u0600-\u06FF]/g) || []).length;
    const en = (text.match(/[A-Za-z]/g) || []).length;
    return ar > 0 && ar >= en * 0.4;
  }

  function normalizeSpokenRooms(q) {
    let s = normAr(q);
    return s
      .replace(/\b(سي|سيه|صي)\s*(\d{3})\b/g, 'C$2')
      .replace(/\b(دي|ديه)\s*(\d{3})\b/g, 'D$2')
      .replace(/\b(بي|بيه)\s*(\d{3})\b/g, 'B$2')
      .replace(/\b(ايه)\s*(\d{3})\b/g, 'A$2')
      .replace(/\b(اي)\s*(\d{3})\b/g, 'E$2')
      .replace(/\b(كي|كيه)\s*(\d{3})\b/g, 'K$2')
      .replace(/\bsee[,\s]+(\d{3})\b/gi, 'C$1');
  }

  function buildMapLinks(gpsKey) {
    if (!state.data || !state.data.gps[gpsKey]) return [];
    const g = state.data.gps[gpsKey];
    const t = I18N[state.lang];
    return [
      { label: `📍 ${t.openGoogle}`, url: `https://www.google.com/maps/search/?api=1&query=${g.lat},${g.lng}` },
      { label: `🍎 ${t.openApple}`, url: `https://maps.apple.com/?ll=${g.lat},${g.lng}&q=${encodeURIComponent(g.label)}` },
    ];
  }

  function buildMsaLiveLinks(query) {
    const t = I18N[state.lang];
    const cleanQ = encodeURIComponent(query.trim());
    const siteQ = encodeURIComponent(`site:msa.edu.eg ${query.trim()}`);
    return [
      { label: `🌐 ${t.searchMsaWeb}`, url: `https://msa.edu.eg/?s=${cleanQ}` },
      { label: `🔎 ${t.googleMsaWeb}`, url: `https://www.google.com/search?q=${siteQ}` },
    ];
  }

  const CAMPUS_SPOTS = {
    GATE1: {
      gpsKey: 'campus',
      en: 'Gate 1 — Main campus entrance along 26th of July Mehwar / Wahat Road, closest to the Arts & Humanities side and Admission Office.',
      ar: 'بوابة 1 — المدخل الرئيسي للحرم الجامعي على محور 26 يوليو / طريق الواحات، الأقرب لجهة الآداب ومكتب القبول.',
    },
    GATE2: {
      gpsKey: 'campus',
      en: 'Gate 2 (Main Center Entrance) — Walk straight ahead to the open-air Roman Theatre and Student Services Building (SSB). Science & Tech (Wings C, D, E) are to your left; Arts & Humanities (Wings A, B & Admission Office) are to your right.',
      ar: 'بوابة 2 (المدخل الرئيسي في المنتصف) — امشِ للأمام مباشرة نحو المسرح الروماني ومبنى خدمات الطلاب (SSB). جهة العلوم والتكنولوجيا (أجنحة C و D و E) على يسارك، وجهة الآداب والعلوم الإنسانية (أجنحة A و B ومكتب القبول) على يمينك.',
    },
    GATE3: {
      gpsKey: 'science',
      en: 'Gate 3 — Campus gate nearest to the Science & Technology side (Engineering, CS, Wings C & D) and Student Services Building (SSB).',
      ar: 'بوابة 3 — بوابة الحرم الجامعي الأقرب لجهة كليات العلوم والتكنولوجيا (الهندسة وعلوم الحاسب، أجنحة C و D) ومبنى SSB.',
    },
    GATE4: {
      gpsKey: 'ssb',
      en: 'Gate 4 (Back Entrance — Abd El-Salam Amin St.) — Opposite Gate 2 on the north/back side of campus (shifted slightly right), close to the Food Court, SSB, Arab Bank, and back parking.',
      ar: 'بوابة 4 (المدخل الخلفي — شارع عبد السلام أمين) — مقابلة لبوابة 2 في الجهة الخلفية مع إزاحة بسيطة لليمين، بالقرب من الفود كورت و SSB والبنك العربي وساحة الانتظار الخلفية.',
    },
    ROMAN: {
      gpsKey: 'ssb',
      en: 'Roman Theatre (Open-Air Central Plaza) — The round open-air amphitheatre where the Science & Tech and Arts & Humanities halves of the main building meet, right in front of the SSB.',
      ar: 'المسرح الروماني (الساحة المركزية المفتوحة) — المدرج المفتوح الدائري في قلب الجامعة حيث تلتقي جهة العلوم بجهة الآداب، أمام مبنى خدمات الطلاب SSB مباشرة.',
    },
    G: {
      gpsKey: 'dentistry',
      en: "Building G (Southwest, south of the Sports Courts) — Houses the Faculty of Arts & Design, MSA Opera House (1,150 seats), lecture halls, auditoriums, Beano's Café, and Cascara.",
      ar: 'مبنى G (جنوب غرب الحرم، جنوب الملاعب مباشرة) — يضم كلية الفنون والتصميم، دار الأوبرا بجامعة MSA (1150 مقعداً)، قاعات المحاضرات، وكافيهات Beano\'s و Cascara.',
    },
    H: {
      gpsKey: 'dentistry',
      en: 'Building H (Southwest front along Al Wahat Rd, south of Bldg G) — Houses the Faculty of Biotechnology and Nawal El Degwi Hospital (مستشفى نوال الدجوي).',
      ar: 'مبنى H (الجهة الجنوبية الغربية على طريق الواحات، جنوب مبنى G) — يضم كلية التكنولوجيا الحيوية ومستشفى نوال الدجوي.',
    },
    MOSQUE: {
      gpsKey: 'science',
      en: 'El Degwi Mosque (مسجد الدجوي) & Continuance Learning Center — Located at the northwest corner of campus, just west of MSA Workshops.',
      ar: 'مسجد الدجوي ومركز التعليم المستمر — يقع في الركن الشمالي الغربي للحرم الجامعي، غرب ورش جامعة MSA مباشرة.',
    },
    PADEL: {
      gpsKey: 'ssb',
      en: 'MSA Padel Courts — Two outdoor blue padel courts located inside the upper campus loop, directly north of the Engineering / Science wings and next to the Food Court.',
      ar: 'ملاعب البادل (Padel Courts) — ملعبا بادل باللون الأزرق داخل الطريق الدائري العلوي، شمال أجنحة الهندسة والعلوم وبجوار الفود كورت مباشرة.',
    },
    K: {
      gpsKey: 'campus',
      en: 'Building K (Eastern Campus) — Houses Pharmacy & Computer Science lecture halls and labs, plus Room K108 (Official University Bus Room), K110, and K312.',
      ar: 'مبنى K (التوسع الشرقي) — يضم قاعات ومعامل الصيدلة وعلوم الحاسب، بالإضافة إلى مكتب أتوبيسات الجامعة في غرفة K108 وقاعتي K110 و K312.',
    },
    L: {
      gpsKey: 'science',
      en: 'Building L (West Cluster, right next to the Football Court & Buildings M / N) — Houses the Main University Library (quiet study floors 2–4), MSA Gym (basement), and the Sports & Social Activities Department.',
      ar: 'مبنى L (المجموعة الغربية بجوار ملعب كرة القدم ومبنيي M و N) — يضم المكتبة الرئيسية (الطوابق 2 إلى 4)، جيم جامعة MSA، وإدارة الأنشطة الرياضية والاجتماعية.',
    },
    M: {
      gpsKey: 'science',
      en: 'Building M · Faculty of Physical Therapy (West Cluster, beside the Football & Basketball Courts and Buildings L & N) — Clinical training rooms and workshops including Room M108.',
      ar: 'مبنى M · كلية العلاج الطبيعي (المجموعة الغربية بجوار ملعب كرة القدم والسلة ومبنيي L و N) — قاعات التدريب الإكلينيكي والورش مثل M108.',
    },
    N: {
      gpsKey: 'science',
      en: 'Building N (West Cluster, right next to Buildings L & M beside the Football / Sports Courts) — Academic classrooms and faculty spaces.',
      ar: 'مبنى N (المجموعة الغربية بجوار مبنيي L و M وقرب ملاعب كرة القدم والرياضة) — قاعات دراسية ومساحات أكاديمية.',
    },
    EAST: {
      gpsKey: 'campus',
      en: 'Eastern Campus Extension (Right of East Parking & Building K along Al Wahat Rd) — Main Theater, conference halls, and newer academic courtyard buildings.',
      ar: 'التوسع الشرقي للحرم الجامعي (يمين ساحة السيارات الشرقية ومبنى K على طريق الواحات) — المسرح الرئيسي وقاعات المؤتمرات والمباني الأكاديمية الحديثة.',
    },
    WS: {
      gpsKey: 'science',
      en: 'Engineering & Design Workshops (Building 6) — Technical fabrication workshops, studios, and the MSA Center of Earth.',
      ar: 'الورش الهندسية والتصميم (مبنى 6) — الورش الفنية ومعامل التصنيع الهندسي ومركز الأرض المستدام.',
    },
    LIB: {
      gpsKey: 'campus',
      en: 'Main Library & MSA Gym (Building 7) — Houses the Main University Library, study zones, and the indoor MSA Gymnasium.',
      ar: 'المكتبة الرئيسية وجيم الجامعة (مبنى 7) — يضم المكتبة الرئيسية وقاعات الاستذكار وجيم جامعة MSA.',
    },
    FOOD: {
      gpsKey: 'campus',
      en: "MSA Food Court & Cafeterias — Includes Qadra, Krispy Kreme, Cinnabon, Cilantro, TBS (The Bakery Shop), Batates & Zalabya, Abu Auf, Costa Coffee, and Papa John's.",
      ar: 'الفود كورت والكافيهات — يضم قدرة، كريسبي كريم، سينابون، سيلانترو، تي بي إس (TBS)، بطاطس وزلابيا، أبو عوف، كوستا كوفي، وبابا جونز.',
    },
    SPORTS: {
      gpsKey: 'campus',
      en: 'Outdoor Sports Complex — Full-size Football field, Basketball court, Volleyball court, and Padel courts (plus indoor MSA Gym in Building 7).',
      ar: 'الملاعب الرياضية المفتوحة — ملعب كرة قدم، ملعب كرة سلة، ملعب كرة طائرة، وملاعب بادل (بالإضافة للجيم الداخلي في مبنى 7).',
    },
    ADM: {
      gpsKey: 'arts',
      en: 'MSA Admission Office — Arts & Humanities side (Wings A & B). Hand in your original admission documents here after applying online.',
      ar: 'مكتب القبول (Admission Office) — في جهة الآداب والعلوم الإنسانية (جناحا A و B) لتسليم الأوراق الأصلية بعد التقديم أونلاين.',
    },
  };

  function locateRoom(rawQuery, preferAr) {
    const fr = translateFrancoToEnglish(rawQuery);
    const effectiveRaw = fr.isFranco ? fr.text : rawQuery;
    const q = normalizeSpokenRooms(effectiveRaw);
    const isAr = fr.isFranco ? false : (preferAr ?? isArabicText(rawQuery));
    const data = state.data;

    // Gates 1-4
    const gm = q.match(/(?:\bgate\s*|بوابه\s*)([1-4])\b/i);
    if (gm) {
      const k = `GATE${gm[1]}`;
      return { wing: k, gpsKey: CAMPUS_SPOTS[k].gpsKey, source: 'MSA_Rooms_and_Locations_Guide.md', answer: isAr ? CAMPUS_SPOTS[k].ar : CAMPUS_SPOTS[k].en };
    }
    if (/\broman\s*(theat(re|er))?\b|المسرح الروماني|الساحه المركزيه/.test(q)) {
      return { wing: 'ROMAN', gpsKey: 'ssb', source: 'MSA_Rooms_and_Locations_Guide.md', answer: isAr ? CAMPUS_SPOTS.ROMAN.ar : CAMPUS_SPOTS.ROMAN.en };
    }
    if (/\b(workshop|workshops|building\s*6)\b|ورش|الورش|مبني\s*6\b/.test(q)) {
      return { wing: 'WS', gpsKey: 'science', source: 'MSA_Campus_Buildings_and_Architecture_EN.md', answer: isAr ? CAMPUS_SPOTS.WS.ar : CAMPUS_SPOTS.WS.en };
    }
    if (/\bmosque\b|مسجد|الدجوي/.test(q)) {
      return { wing: 'MOSQUE', gpsKey: 'science', source: 'Google Maps Verified', answer: isAr ? CAMPUS_SPOTS.MOSQUE.ar : CAMPUS_SPOTS.MOSQUE.en };
    }
    if (/\bpadel\b|بادل/.test(q)) {
      return { wing: 'PADEL', gpsKey: 'ssb', source: 'Google Maps Verified', answer: isAr ? CAMPUS_SPOTS.PADEL.ar : CAMPUS_SPOTS.PADEL.en };
    }
    if (/\b(library|gym|gymnasium|building\s*7)\b|مكتبه|المكتبه|جيم|مبني\s*7\b/.test(q)) {
      return { wing: 'L', gpsKey: 'campus', source: 'MSA Official Guide', answer: isAr ? CAMPUS_SPOTS.L.ar : CAMPUS_SPOTS.L.en };
    }
    if (/\b(football|basketball|volleyball|sports?\s*(court|field|ground)s?)\b|كره قدم|سله|طائره|ملاعب/.test(q)) {
      return { wing: 'SPORTS', gpsKey: 'science', source: 'Google Maps Verified', answer: isAr ? CAMPUS_SPOTS.SPORTS.ar : CAMPUS_SPOTS.SPORTS.en };
    }
    if (/\b(food\s*court|cafeteria)\b|فود\s*كورت|كافيتريا/.test(q) && /\b(where|map|location|locate)\b|فين|مكان/.test(q)) {
      return { wing: 'FOOD', gpsKey: 'campus', source: 'MSA_Food_Court_and_Dining.md', answer: isAr ? CAMPUS_SPOTS.FOOD.ar : CAMPUS_SPOTS.FOOD.en };
    }

    if (/\bk\s*[-#.,]?\s*108\b/i.test(q)) {
      return {
        wing: 'K',
        gpsKey: 'campus',
        source: 'MSA_Rooms_and_Locations_Guide.md',
        answer: isAr
          ? 'غرفة K108 في مبنى K هي مكتب أتوبيسات الجامعة (Bus Room) للاشتراك في المواصلات، أو يمكنك إرسال إيميل إلى Bus-payment@msa.edu.eg.'
          : 'Room K108 in Building K is the MSA Bus Room for university transportation subscriptions. You can also email Bus-payment@msa.edu.eg.',
      };
    }

    // Room codes in separate buildings G, H, K, L, M, N (e.g. G101, H202, K110, L105, M108, N201)
    const extRoom = q.match(/(?<![a-z0-9])([ghklmn])\s*[-#.,،]?\s*([0-9]{3})(?![0-9])/i);
    if (extRoom) {
      const b = extRoom[1].toUpperCase();
      const code = `${b}${extRoom[2]}`;
      const sp = CAMPUS_SPOTS[b];
      if (sp) {
        return {
          wing: b,
          gpsKey: sp.gpsKey,
          source: 'MSA_Rooms_and_Locations_Guide.md',
          answer: isAr ? `قاعة ${code} تقع في ${sp.ar}` : `Room ${code} is located in ${sp.en}`,
        };
      }
    }

    // Standalone Building G/H/K/L/M/N query
    const extBldg = q.match(/(?:\b(?:building|bldg|hall|opera)\s+|(?:مبني|مبنى)\s*)([ghklmn])\b/i);
    if (extBldg) {
      const b = extBldg[1].toUpperCase();
      const sp = CAMPUS_SPOTS[b];
      if (sp) return { wing: b, gpsKey: sp.gpsKey, source: 'MSA_Rooms_and_Locations_Guide.md', answer: isAr ? sp.ar : sp.en };
    }

    if (/\bssb\b|student\s+(services|affairs)|\bbuilding\s+2\b|شئون الطلاب|شؤون الطلاب|خدمات الطلاب|مبني\s*2\b/i.test(q)) {
      return {
        wing: 'SSB',
        gpsKey: 'ssb',
        source: 'MSA_Rooms_and_Locations_Guide.md',
        answer: isAr
          ? 'مكتب شؤون الطلاب والسينما وقاعة الاجتماعات موجودين في مبنى خدمات الطلاب SSB (مبنى 2)، وهو مبنى مستقل أمام المسرح الروماني المفتوح.'
          : 'Student Affairs, the Cinema Halls, and the Meeting Hall are in the Student Services Building (SSB, Building 2) facing the open-air Roman Theatre plaza.',
      };
    }

    const m = q.match(/(?<![a-z0-9])([a-e])\s*[-#.,،]?\s*([0-9])([0-4])([0-9])(?![0-9])/i);
    if (m) {
      const wing = m[1].toUpperCase();
      const floor = parseInt(m[2], 10);
      const code = `${wing}${m[2]}${m[3]}${m[4]}`;
      const w = data.wings[wing];
      const side = data.sides[w.side];
      const floorEn = floor === 0 ? 'Ground floor' : `Floor ${floor}`;
      const floorAr = floor === 0 ? 'الدور الأرضي' : `الدور ${floor}`;
      return {
        wing,
        gpsKey: w.side,
        source: 'MSA_Rooms_and_Locations_Guide.md',
        answer: isAr
          ? `قاعة ${code} موجودة في جناح ${wing} (اللون ${w.ar_color}) — ${floorAr}، في ${side.ar} (أقرب مدخل: بوابة ${w.entrance}).`
          : `Room ${code} is in Wing ${wing} (${w.en_color} wing), ${floorEn}, on the ${side.en} (nearest entrance: Entrance ${w.entrance}).`,
      };
    }

    const wm = q.match(/(?:\b(?:wing|building|block)\s+|(?:مبني|جناح)\s*)([a-e])\b/i);
    if (wm) {
      const wing = wm[1].toUpperCase();
      const w = data.wings[wing];
      const side = data.sides[w.side];
      return {
        wing,
        gpsKey: w.side,
        source: 'MSA_Rooms_and_Locations_Guide.md',
        answer: isAr
          ? `جناح ${wing} (${w.ar_color}) يقع في ${side.ar}، أقرب مدخل له بوابة ${w.entrance} (${side.faculties_ar}).`
          : `Wing ${wing} (${w.en_color}) is on the ${side.en}, nearest to Entrance ${w.entrance} (${side.faculties_en}).`,
      };
    }
    return null;
  }

  function matchFacultyKey(qNorm) {
    const facs = state.data.faculties;
    for (const [key, f] of Object.entries(facs)) {
      if (f.aliases && f.aliases.some((a) => qNorm.includes(normAr(a)))) return key;
      if (qNorm.includes(normAr(f.label_en)) || qNorm.includes(normAr(f.label_ar))) return key;
    }
    if (/dent|اسنان/.test(qNorm)) return 'dentistry';
    if (/pharma|صيدل/.test(qNorm)) return 'pharmacy';
    if (/physical therapy|physiother|علاج طبيع/.test(qNorm)) return 'physical_therapy';
    if (/nutrition|تغذي/.test(qNorm)) return 'nutrition';
    if (/mass comm|media|اعلام/.test(qNorm)) return 'mass_communication';
    if (/management|business|ادار/.test(qNorm)) return 'management';
    if (/language|لغات|الس/.test(qNorm)) return 'languages';
    if (/arts|design|فنون|تصميم/.test(qNorm)) return 'arts_and_design';
    return null;
  }

  function formatTuitionAnswer(facKey, isAr) {
    const t = state.data.tuition[facKey];
    if (!t) return null;
    const eg = t.egyptian_egp;
    const us = t.international_usd;
    if (isAr) {
      const uk = t.uk_fee ? `\n• رسوم الاعتماد البريطاني: ${t.uk_fee} (${t.uk_partner_ar})` : `\n• ${t.uk_partner_ar}`;
      return (
        `المصروفات الدراسية الرسمية 2026/27 — ${t.label_ar}:\n` +
        `المصريون (بالجنيه المصري سنوياً):\n` +
        `• فئة A: ${eg.A.total} (ترم أول ${eg.A.sem1} | ترم ثاني ${eg.A.sem2})\n` +
        `• فئة B: ${eg.B.total} | فئة C: ${eg.C.total} | فئة D: ${eg.D.total}${uk}\n` +
        `الوافدون (بالدولار سنوياً): فئة A: ${us.A.total} حتى فئة D: ${us.D.total}.`
      );
    }
    const uk = t.uk_fee ? `\n• British validation fee: ${t.uk_fee} (${t.uk_partner_en})` : `\n• ${t.uk_partner_en}`;
    return (
      `Official 2026/27 Tuition Fees — ${t.label_en}:\n` +
      `Egyptian Students (Annual EGP):\n` +
      `• Category A: ${eg.A.total} (Sem 1: ${eg.A.sem1} | Sem 2: ${eg.A.sem2})\n` +
      `• Category B: ${eg.B.total} | Category C: ${eg.C.total} | Category D: ${eg.D.total}${uk}\n` +
      `International Students (Annual USD): Category A ${us.A.total} up to Category D ${us.D.total}.`
    );
  }

  /* Live Internet Search via Gemini 2.5 Flash/Pro Google Search Grounding (scoped to MSA University) */
  async function queryLiveInternetAi(question, isAr) {
    const key = (state.aiApiKey || '').trim();
    if (!key) return null;

    const sysPrompt =
      `You are MSA Chat Bot, the live online AI assistant for MSA University (October University for Modern Sciences and Arts, 6th of October City, Giza, Egypt — official website https://msa.edu.eg, hotline 16672).\n` +
      `Rules:\n` +
      `1. Always use live Google Search on official MSA University sources (especially msa.edu.eg) to give the most up-to-date, accurate information (latest tuition, academic calendar, announcements, events, faculties, departments, scholarships, admission requirements, student services, contacts).\n` +
      `2. Only answer questions related to MSA University. If the user asks about a different university or an unrelated topic, politely explain you only cover MSA University.\n` +
      `3. Reply in ${isAr ? 'natural, clear Arabic (Egyptian/Modern)' : 'clear, concise English'} formatted cleanly for mobile screens.`;

    try {
      if (state.aiModel.startsWith('gemini')) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(state.aiModel)}:generateContent?key=${encodeURIComponent(key)}`;
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sysPrompt }] },
            contents: [{ role: 'user', parts: [{ text: `MSA University (msa.edu.eg) question: ${question}` }] }],
            tools: [{ google_search: {} }],
            generationConfig: { temperature: 0.2, maxOutputTokens: 650 },
          }),
        });
        if (!resp.ok) throw new Error(`Gemini HTTP ${resp.status}`);
        const data = await resp.json();
        const cand = data?.candidates?.[0];
        const text = cand?.content?.parts?.map((p) => p.text || '').join('\n').trim();
        if (text) {
          const chunks = cand?.groundingMetadata?.groundingChunks || [];
          const links = [];
          const seen = new Set();
          for (const c of chunks) {
            const uri = c?.web?.uri;
            const title = c?.web?.title || 'msa.edu.eg';
            if (uri && !seen.has(uri) && links.length < 3) {
              seen.add(uri);
              links.push({ label: `🌐 ${title.slice(0, 32)}`, url: uri });
            }
          }
          if (!links.length) links.push(...buildMsaLiveLinks(question));
          return { answer: text, source: `${state.aiModel} · Live Google Search`, links };
        }
      } else if (state.aiModel.startsWith('gpt-')) {
        const resp = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
          body: JSON.stringify({
            model: state.aiModel,
            temperature: 0.2,
            max_tokens: 600,
            messages: [
              { role: 'system', content: sysPrompt },
              { role: 'user', content: question },
            ],
          }),
        });
        if (!resp.ok) throw new Error(`OpenAI HTTP ${resp.status}`);
        const data = await resp.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) {
          return { answer: text, source: `${state.aiModel} · Cloud AI`, links: buildMsaLiveLinks(question) };
        }
      }
    } catch (err) {
      console.warn('Live Cloud AI error, falling back:', err);
    }
    return null;
  }

  /* Zero-Key Live Internet Lookup (Wikipedia EN/AR Live REST API for MSA University) */
  async function queryLiveWikiMsa(isAr) {
    const endpoint = isAr
      ? 'https://ar.wikipedia.org/api/rest_v1/page/summary/%D8%AC%D8%A7%D9%85%D8%B9%D8%A9_%D8%A3%D9%83%D8%AA%D9%88%D8%A8%D8%B1_%D9%84%D9%84%D8%B9%D9%84%D9%88%D9%85_%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AB%D8%A9_%D9%88%D8%A7%D9%84%D8%A2%D8%AF%D8%A7%D8%A8'
      : 'https://en.wikipedia.org/api/rest_v1/page/summary/October_University_for_Modern_Sciences_and_Arts';
    try {
      const r = await fetch(endpoint);
      if (!r.ok) return null;
      const d = await r.json();
      if (d?.extract) {
        return {
          answer: d.extract,
          source: isAr ? 'ويكيبيديا المباشرة + msa.edu.eg' : 'Live Wikipedia + msa.edu.eg',
          links: [
            { label: '🌐 msa.edu.eg', url: 'https://msa.edu.eg' },
            ...(d.content_urls?.desktop?.page ? [{ label: '📖 Wikipedia', url: d.content_urls.desktop.page }] : []),
          ],
        };
      }
    } catch (_) {}
    return null;
  }

  function answerFromBuiltIn(raw) {
    const qOrig = (raw || '').trim();
    if (!qOrig) return null;
    const fr = translateFrancoToEnglish(qOrig);
    const q = fr.isFranco ? fr.text : qOrig;
    const isAr = fr.isFranco ? false : isArabicText(qOrig);
    const qNorm = normAr(q);

    // 0a. Numeric pick from the active numbered list (e.g. "1".."11" after food court or faculties list)
    const numMatch = qOrig.match(/^\s*([0-9٠-٩]{1,2})\s*$/);
    if (numMatch && state.pendingList) {
      const idx = parseInt(normAr(numMatch[1]), 10) - 1;
      const listAr = state.pendingList.isAr;
      if (state.pendingList.type === 'food' && idx >= 0 && idx < FOOD_COURT_MENUS.length) {
        return formatRestaurantMenu(FOOD_COURT_MENUS[idx], listAr);
      }
      if (state.pendingList.type === 'faculty') {
        const facEntries = Object.entries(state.data.faculties).sort((a, b) => a[1].label_en.localeCompare(b[1].label_en));
        if (idx >= 0 && idx < facEntries.length) {
          const [fKey, f] = facEntries[idx];
          const majors = (f.majors || []).map((m, mi) => `${mi + 1}. ${listAr ? m.name_ar : m.name_en}`).join('\n');
          const tuition = state.data.tuition[fKey];
          const feeLine = tuition
            ? listAr
              ? `\n\n💳 المصروفات السنوية (المصريون): من ${tuition.egyptian_egp.A.total} (فئة A) حتى ${tuition.egyptian_egp.D.total} (فئة D).`
              : `\n\n💳 Annual Tuition (Egyptian EGP): ${tuition.egyptian_egp.A.total} (Cat A) up to ${tuition.egyptian_egp.D.total} (Cat D).`
            : '';
          return {
            answer: listAr
              ? `🎓 كلية ${f.label_ar} (${f.duration_ar})\n${f.partner_ar}\n\nالتخصصات:\n${majors}${feeLine}`
              : `🎓 Faculty of ${f.label_en} (${f.duration_en})\n${f.partner_en}\n\nMajors:\n${majors}${feeLine}`,
            source: 'MSA_Overview_and_Faculties_EN.md',
          };
        }
      }
    }

    // 0b. Direct restaurant menu lookup by name (e.g., "papa johns menu", "qadra", "cinnabon", "tbs")
    for (const rest of FOOD_COURT_MENUS) {
      if (rest.aliases.some((al) => normAr(qOrig).includes(normAr(al)))) {
        return formatRestaurantMenu(rest, isAr);
      }
    }

    if (OTHER_UNI_RE.test(qNorm)) {
      return {
        answer: isAr
          ? 'أنا مساعد مخصص لجامعة MSA فقط (جامعة أكتوبر للعلوم الحديثة والآداب).'
          : 'I am dedicated exclusively to MSA University (October University for Modern Sciences and Arts).',
        source: 'MSA Scope Guard',
      };
    }

    const roomHit = locateRoom(q, isAr);
    if (roomHit) {
      return { answer: roomHit.answer, source: roomHit.source, links: buildMapLinks(roomHit.gpsKey) };
    }

    // 1b. MSA University History, Founding, Dr. Nawal El Degwi & Overview
    if (/\b(history|founder|founded|established|establish|origin|story|overview|nawal|degwi|el degwi|about msa|about the uni|about uni|about the university|about university|who started|when was msa)\b|تاريخ|تاسيس|مؤسس|اسس|نوال الدجوي|نبذه عن|عن الجامعه|معلومات عن الجامعه/.test(qNorm)) {
      return {
        answer: isAr
          ? '🏛️ تاريخ ونبذة عن جامعة MSA (جامعة أكتوبر للعلوم الحديثة والآداب):\n' +
            '• التأسيس (1996): تأسست بالقرار الجمهوري رقم 244 لسنة 1996 على يد أ.د. نوال الدجوي (رئيس مجلس الأمناء ومؤسسة مدارس دار التربية منذ 1958)، كأول جامعة خاصة تطبق التعليم البريطاني في مصر.\n' +
            '• الشهادة المزدوجة البريطانية: تُعد MSA رائدة الشراكة مع جامعتي Greenwich وBedfordshire البريطانيتين، ليحصل الخريج على شهادتين معتمدتين (مصرية من المجلس الأعلى للجامعات + بريطانية).\n' +
            '• الموقع والتوسع: تقع في قلب مدينة 6 أكتوبر (تقاطع محور 26 يوليو مع طريق الواحات)، ونمت لتضم اليوم 11 كلية و27 تخصصاً.\n' +
            '• أبرز معالم الحرم: مسرح الأوبرا (مبنى G)، مستشفى نوال الدجوي (مبنى H)، المكتبة الرئيسية والجيم (مبنى L)، المسرح الروماني، الفود كورت، وملاعب كرة القدم والبادل.'
          : '🏛️ MSA University History & Overview (October University for Modern Sciences and Arts):\n' +
            '• Founded (1996): Established by Presidential Decree No. 244 of 1996 by Prof. Dr. Nawal El Degwi (Founder & Chair of the Board of Trustees, pioneer of Dar El Tarbiah Schools since 1958).\n' +
            '• Pioneer of British Education in Egypt: First Egyptian university to validate programs with UK partners — University of Greenwich & University of Bedfordshire — awarding graduates a Dual Degree (accredited Egyptian + British UK Honours degree).\n' +
            '• Growth & Campus: Located at the intersection of 26th of July Mehwar & Al Wahat Road in 6th of October City, expanding to 11 Faculties and 27 Majors.\n' +
            '• Iconic Landmarks: MSA Opera House (Bldg G), Nawal El Degwi Hospital (Bldg H), Main Library & Gym (Bldg L), Roman Theatre, SSB Cinema, Food Court, and Sports & Padel Complex.',
        source: isAr ? 'تاريخ جامعة MSA · msa.edu.eg' : 'MSA Official History · msa.edu.eg',
        links: [
          { label: isAr ? '🌐 عن جامعة MSA' : '🌐 About MSA (msa.edu.eg)', url: 'https://msa.edu.eg/msauniversity/about-msa' },
          { label: '📖 Wikipedia (MSA)', url: isAr ? 'https://ar.wikipedia.org/wiki/%D8%AC%D8%A7%D9%85%D8%B9%D8%A9_%D8%A3%D9%83%D8%AA%D9%88%D8%A8%D8%B1_%D9%84%D9%84%D8%B9%D9%84%D9%88%D9%85_%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AB%D8%A9_%D9%88%D8%A7%D9%84%D8%A2%D8%AF%D8%A7%D8%A8' : 'https://en.wikipedia.org/wiki/October_University_for_Modern_Sciences_and_Arts' },
        ],
      };
    }

    let bestFast = null;
    let bestFastScore = 0;
    for (let idx = 0; idx < state.data.fast_answers.length; idx++) {
      const e = state.data.fast_answers[idx];
      if (e.exclude && new RegExp(e.exclude, 'i').test(qNorm)) continue;
      for (const rule of e.rules) {
        if (rule.every((pat) => new RegExp(pat, 'i').test(qNorm))) {
          const score = rule.length * 10 - idx * 0.01;
          if (score > bestFastScore) {
            bestFastScore = score;
            bestFast = e;
          }
          break;
        }
      }
    }

    const asksTuition = /\b(tuition|fees?|cost|price|how much)\b|مصاريف|مصروفات|رسوم|بكام|كام/.test(qNorm) && !/\bbus\b|minimum|score|tanseeq|اتوبيس|باص|مواصلات|pay|ادفع|سداد|زياده|تنسيق|الحد الادني/.test(qNorm);
    if (asksTuition) {
      const fKey = matchFacultyKey(qNorm);
      if (fKey && state.data.tuition[fKey]) {
        return {
          answer: formatTuitionAnswer(fKey, isAr),
          source: 'MSA Official 2026/27',
          links: [{ label: '🌐 msa.edu.eg Tuition', url: 'https://msa.edu.eg/msauniversity/admissions/tuition-fees/' }],
        };
      }
    }

    if (bestFast) {
      if (bestFast.id === 'food_court') {
        return formatFoodCourtList(isAr);
      }
      let text = '';
      if (bestFast.builder === 'bus') {
        const hit = state.data.bus_routes.find((b) => new RegExp(b.pattern, 'i').test(qNorm));
        if (hit) {
          text = isAr
            ? `🚌 اشتراك أتوبيس ${hit.ar}: ${hit.price} جنيه لكل ترم.\n• ${state.data.bus_how_ar}`
            : `🚌 University bus from ${hit.en}: ${hit.price} EGP per semester.\n• ${state.data.bus_how_en}`;
        } else {
          const busLines = [...state.data.bus_routes]
            .reverse()
            .map((b) => `• ${isAr ? b.ar : b.en}: ${b.price} ${isAr ? 'جنيه / ترم' : 'EGP / sem'}`)
            .join('\n');
          text = isAr
            ? `🚌 أسعار أتوبيسات جامعة MSA لكل ترم (تصاعدياً):\n${busLines}\n\n${state.data.bus_how_ar}`
            : `🚌 MSA University Bus Fees per Semester (Ascending):\n${busLines}\n\n${state.data.bus_how_en}`;
        }
      } else if (bestFast.builder === 'min_scores') {
        const hit = state.data.min_scores.find((s) => new RegExp(s.pattern, 'i').test(qNorm));
        if (hit) {
          text = isAr
            ? `الحد الأدنى للقبول في ${hit.ar}:\n• الثانوية العامة المصرية والأزهرية: ${hit.eg}%\n• الشهادات العربية والأجنبية: ${hit.foreign}%`
            : `Minimum admission score for ${hit.en}:\n• Egyptian Thanaweya Amma & Azhar: ${hit.eg}%\n• Arab & Foreign certificates: ${hit.foreign}%`;
        } else {
          text = isAr
            ? '📊 الحد الأدنى للقبول (ثانوية مصرية / أجنبية):\n• طب الأسنان: 77% / 82%\n• العلاج الطبيعي: 75% / 78%\n• الصيدلة: 71% / 73%\n• الهندسة: 68% / 70%\n• علوم الحاسب: 60% / 65%\n• باقي الكليات: 55% / 58%'
            : '📊 Minimum Admission Scores (Egyptian / Foreign):\n• Dentistry: 77% / 82%\n• Physical Therapy: 75% / 78%\n• Pharmacy: 71% / 73%\n• Engineering: 68% / 70%\n• Computer Science: 60% / 65%\n• All other faculties: 55% / 58%';
        }
      } else {
        const formatted = formatBulletListAnswer(bestFast.id, isAr, isAr ? bestFast.ar : bestFast.en);
        text = formatted.answer;
      }
      return {
        answer: text,
        source: bestFast.source,
        links: bestFast.map ? buildMapLinks(bestFast.map) : buildMsaLiveLinks(q),
      };
    }

    if (/\b(faculties|colleges|majors|programs?)\b|كليات|الكليات|تخصصات/.test(qNorm)) {
      const fKey = matchFacultyKey(qNorm);
      if (fKey && state.data.faculties[fKey]) {
        const f = state.data.faculties[fKey];
        const majors = (f.majors || []).map((m, mi) => `${mi + 1}. ${isAr ? m.name_ar : m.name_en}`).join('\n');
        return {
          answer: isAr
            ? `🎓 كلية ${f.label_ar} (${f.duration_ar})\n${f.partner_ar}\n\nالتخصصات:\n${majors}`
            : `🎓 Faculty of ${f.label_en} (${f.duration_en})\n${f.partner_en}\n\nMajors:\n${majors}`,
          source: 'MSA Official Guide',
          links: buildMsaLiveLinks(f.label_en),
        };
      }
      state.pendingList = { type: 'faculty', isAr };
      const sortedFacs = Object.values(state.data.faculties).sort((a, b) => a.label_en.localeCompare(b.label_en));
      const list = sortedFacs.map((f, i) => `${i + 1}. ${isAr ? f.label_ar : f.label_en}`).join('\n');
      const choices = sortedFacs.map((f, i) => ({
        label: `${i + 1}. ${isAr ? f.label_ar : f.label_en}`,
        query: `${i + 1}`,
      }));
      return {
        answer: isAr
          ? `🎓 تضم جامعة MSA إحدى عشرة كلية رسمية (اضغط على أي كلية أو اكتب رقمها 1–11 لعرض التخصصات والمصاريف):\n${list}`
          : `🎓 MSA University has 11 official faculties (tap any faculty or type 1–11 for majors & fees):\n${list}`,
        source: 'MSA Official Guide',
        choices,
      };
    }

    // Lexical fallback across MSA records (whole-word matching so short tokens never match inside unrelated words)
    let expanded = qNorm;
    for (const [arTok, enTok] of Object.entries(AR_TO_EN_BRIDGE)) {
      if (qNorm.includes(arTok)) expanded += ' ' + enTok;
    }
    const stop = new Set([
      'the', 'is', 'are', 'was', 'were', 'in', 'at', 'of', 'to', 'a', 'an', 'for', 'and', 'or', 'on', 'do', 'does', 'did',
      'what', 'where', 'when', 'who', 'why', 'how', 'can', 'could', 'would', 'should', 'will', 'i', 'my', 'me', 'you', 'your',
      'it', 'if', 'ok', 'okay', 'msa', 'uni', 'university', 'college', 'school',
      'want', 'know', 'every', 'everything', 'thing', 'things', 'about', 'tell', 'give', 'show', 'all', 'please', 'need',
      'like', 'info', 'information', 'details', 'more', 'much', 'many', 'some', 'any', 'this', 'that', 'these', 'those',
      'there', 'here', 'with', 'from', 'into', 'have', 'has', 'had', 'been', 'get', 'got', 'just', 'really', 'very',
      'ana', 'lw', 'law', 'el', 'al', 'fy', 'fi', '3ady', '3adi', 'bta3ty', 'bta3y', 'msh', 'm4', 'mesh', '3ayz', '3awez',
      'ما', 'هي', 'هو', 'في', 'عن', 'من', 'على', 'الي', 'ايه', 'هل', 'جامعه', 'الجامعه', 'لو', 'عادي',
      'عايز', 'عاوزه', 'اعرف', 'كل', 'حاجه', 'معلومات', 'قولي', 'ممكن', 'تقولي'
    ]);
    const allow2 = new Set(['cs', 'pt', 'uk', 'ib', 'ol', 'al', 'eg']);
    const tokenize = (s) => (s.match(/[\u0621-\u065F]+|[a-z0-9]{2,}/g) || []).filter((t) => (t.length >= 3 || allow2.has(t)) && !stop.has(t));
    const qTokens = [...new Set(tokenize(expanded))];
    if (!qTokens.length) return null;

    const hasFuzzyTok = (hayArr, haySet, tok) => {
      if (haySet.has(tok)) return true;
      if (tok.length < 5 || /[\u0600-\u06FF]/.test(tok)) return false;
      for (let i = 0; i < hayArr.length; i++) {
        const w = hayArr[i];
        if (w.length >= 5 && Math.abs(w.length - tok.length) <= 1 && w[0] === tok[0] && editDist(tok, w) <= 1) return true;
      }
      return false;
    };

    let bestItem = null;
    let bestScore = 0;
    for (const qa of state.data.qa_pairs) {
      const hayArr = tokenize(normAr(qa.q + ' ' + qa.a));
      const hayWords = new Set(hayArr);
      let hits = 0;
      for (const tok of qTokens) if (hasFuzzyTok(hayArr, hayWords, tok)) hits++;
      const score = hits / qTokens.length + ((isAr && qa.lang === 'ar') || (!isAr && qa.lang === 'en') ? 0.15 : 0) + (hits >= 2 ? 0.15 : 0);
      if (hits >= 2 && score > bestScore) {
        bestScore = score;
        bestItem = { answer: qa.a, source: qa.src, links: buildMsaLiveLinks(q) };
      }
    }
    if (bestScore >= 0.72 && bestItem) return bestItem;

    for (const ch of state.data.chunks) {
      const hayArr = tokenize(normAr(ch.h + ' ' + ch.t));
      const hayWords = new Set(hayArr);
      let hits = 0;
      for (const tok of qTokens) if (hasFuzzyTok(hayArr, hayWords, tok)) hits++;
      const score = hits / qTokens.length + (hits >= 2 ? 0.1 : 0);
      if (hits >= 2 && score > bestScore) {
        bestScore = score;
        const cleanChunk = ch.t.replace(/\*\*/g, '').replace(/^#{1,6}\s*/gm, '').replace(/^\s*[-*]\s+/gm, '• ').trim();
        const snippet = cleanChunk.length > 400 ? cleanChunk.slice(0, 400).trim() + '…' : cleanChunk;
        bestItem = { answer: snippet, source: ch.src, links: buildMsaLiveLinks(q) };
      }
    }
    if (bestScore >= 0.72 && bestItem) return bestItem;

    return null;
  }

  function appendMessage(role, text, meta = {}) {
    const box = $('chatMessages');
    const div = document.createElement('div');
    div.className = `msg ${role}${meta.thinking ? ' thinking' : ''}`;
    div.textContent = text;

    if (meta.choices && meta.choices.length) {
      const choicesWrap = document.createElement('div');
      choicesWrap.className = 'msg-actions';
      meta.choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-pill-btn';
        btn.textContent = ch.label;
        btn.addEventListener('click', () => handleUserQuestion(ch.query));
        choicesWrap.appendChild(btn);
      });
      div.appendChild(choicesWrap);
    }

    if (meta.links && meta.links.length) {
      const actions = document.createElement('div');
      actions.className = 'msg-actions';
      meta.links.forEach((l) => {
        const a = document.createElement('a');
        a.className = 'map-link-btn';
        a.href = sanitizeUrl(l.url);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = l.label;
        actions.appendChild(a);
      });
      div.appendChild(actions);
    }

    if (meta.source) {
      const m = document.createElement('div');
      m.className = 'msg-meta';
      m.textContent = `${I18N[state.lang].sourcePrefix}: ${meta.source}`;
      div.appendChild(m);
    }

    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
    return div;
  }

  function starterChoices(isAr) {
    return isAr
      ? [
          { label: '💳 المصاريف الدراسية', query: 'مصاريف الهندسة كام؟' },
          { label: '🎓 الكليات الـ 11', query: 'ايه هي الكليات ال 11؟' },
          { label: '🍽️ الفود كورت', query: 'ايه المطاعم الموجودة في الفود كورت؟' },
          { label: '🚌 الباصات', query: 'مصاريف وخطوط الباصات' },
          { label: '🗺️ مكان قاعة C111', query: 'فين قاعة C111؟' },
        ]
      : [
          { label: '💳 Tuition Fees', query: 'Engineering tuition fees' },
          { label: '🎓 11 Faculties', query: 'What are the 11 faculties?' },
          { label: '🍽️ Food Court', query: 'What restaurants are in the food court?' },
          { label: '🚌 Bus Routes', query: 'Bus fees and routes' },
          { label: '🗺️ Find a Room', query: 'Where is room C111?' },
        ];
  }

  function handleSmallTalk(raw, isAr) {
    const clean = normAr(raw)
      .replace(/[!?.,،؛؟~'"()\-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return null;

    if (/^(good morning|morning|sabah el ?kheir|sabah el ?nour|صباح الخير|صباح النور|صباح الفل)$/.test(clean)) {
      return {
        answer: isAr
          ? 'صباح النور والفل! ☀️ أهلاً بك في جامعة MSA.\n\nأقدر أساعدك في إيه النهاردة؟ اسألني عن المصاريف، الكليات، الفود كورت، الباصات، أو مكان أي قاعة — أو اختار موضوع جاهز تحت:'
          : 'Good morning! ☀️ Welcome to MSA University!\n\nHow can I help you kick off your day? Ask me anything about tuition fees, faculties, food court, bus routes, or campus rooms — or tap a topic below:',
        source: 'MSA Chat Bot',
        choices: starterChoices(isAr),
      };
    }

    if (/^(good afternoon|good evening|evening|masa2? el ?kheir|masa2? el ?nour|مساء الخير|مساء النور|مساء الفل)$/.test(clean)) {
      return {
        answer: isAr
          ? 'مساء النور! 🌙 أهلاً بك في جامعة MSA.\n\nتحت أمرك — تحب تسألني عن إيه النهاردة؟ المصاريف، الكليات، أوراق التقديم، أو مكان أي مبنى وقاعة؟'
          : 'Good evening! 🌙 Welcome to MSA University!\n\nGlad you stopped by — what can I help you with? Ask about tuition, faculties, admission papers, food, or any room on campus:',
        source: 'MSA Chat Bot',
        choices: starterChoices(isAr),
      };
    }

    if (/^(hi+|hey+|hello+|helo+|hii+|yo+|sup|greetings|hi there|hey there|hello there|ahlan|ahln|marhaba|marhaban|salam|salamo ?3?ale?i?k?o?m|alsalam ?3?ale?i?k?o?m|assalamu ?alaikum|اهلا|اهلا بيك|اهلا بك|مرحبا|مرحباً|السلام عليكم|وعليكم السلام|هاي|هالو|هلو|الو|يا هلا|ازيكم)$/.test(clean)) {
      return {
        answer: isAr
          ? 'أهلاً بك في جامعة MSA! 👋 منوّرنا والله.\n\nأنا هنا عشان أساعدك في أي حاجة تخص الجامعة: المصاريف، الكليات الـ 11، أوراق التقديم، الفود كورت، الباصات، أو مكان أي قاعة ومبنى. تحب نبدأ بإيه؟'
          : 'Hey there! 👋 Welcome to MSA University — really glad you\'re here!\n\nHow can I help you today? You can ask me in English, Arabic, or Franco-Arabic about tuition fees, the 11 faculties, admission papers, the food court, bus routes, or any room on campus. Pick a quick topic below or just ask:',
        source: 'MSA Chat Bot',
        choices: starterChoices(isAr),
      };
    }

    if (/^(how are you|how r u|how are u|hows it going|how is it going|whats up|what is up|how do you do|ezayak|ezayek|ezayko|ezzayak|3amel eh|3amla eh|عامل ايه|عاملة ايه|ازيك|ازيك عامل ايه|اخبارك|اخبارك ايه|ايه الاخبار|كله تمام)$/.test(clean)) {
      return {
        answer: isAr
          ? 'الحمد لله تمام وزي الفل، شكراً لسؤالك! 😊\n\nجاهز أساعدك في أي حاجة داخل جامعة MSA — بتدور على مصاريف، كلية معينة، مطاعم الفود كورت، ولا مكان قاعة؟'
          : 'I\'m doing great, thanks for asking! 😊\n\nReady to help you navigate MSA University. What are you looking for today — fees, a faculty, food court menus, buses, or a room?',
        source: 'MSA Chat Bot',
        choices: starterChoices(isAr),
      };
    }

    if (/^(who are you|who r u|who are u|whos this|who is this|what are you|what r u|what is your name|whats your name|ur name|who made you|who built you|who created you|min enta|enta meen|enta min|esmak eh|انت مين|انت ايه|اسمك ايه|مين عملك|مين صممك|عرفني بنفسك)$/.test(clean)) {
      return {
        answer: isAr
          ? 'أنا MSA Chat Bot — دليلك الذكي الأونلاين لجامعة MSA! 🎓\n\nصمّمني طلاب قسم هندسة الميكاترونكس في جامعة MSA عشان أساعد الطلاب الجدد وأولياء الأمور والطلاب الحاليين يلاقوا إجابات سريعة ودقيقة بالعربي والإنجليزي والفرانكو.\n\nاسألني أي سؤال عن الجامعة وأنا معاك!'
          : 'I\'m the MSA Chat Bot — your friendly online campus guide for MSA University! 🎓\n\nI was built by Mechatronics Engineering students at MSA University to help new students, parents, and current students get fast, accurate answers in English, Arabic, and Franco-Arabic.\n\nAsk me anything about campus!',
        source: 'MSA Chat Bot',
        choices: starterChoices(isAr),
      };
    }

    if (/^(help|help me|what can you do|what do you do|how can you help|options|bt3mel eh|mosa3da|مساعدة|ساعدني|تقدر تعمل ايه|بتعمل ايه|اعمل ايه)$/.test(clean)) {
      return {
        answer: isAr
          ? 'أقدر أساعدك في حاجات كتير في جامعة MSA! 💡\n• 💳 المصاريف الدراسية (فئات A–D بالمصري والدولار) والمنح.\n• 🎓 الـ 11 كلية و27 تخصص ونظام الشهادة المزدوجة البريطانية.\n• 📄 أوراق التقديم والحد الأدنى للقبول (التنسيق).\n• 🍽️ مطاعم الفود كورت ومنيوهاتهم.\n• 🚌 خطوط ومصاريف الباصات.\n• 🗺️ تحديد مكان أي قاعة (زي C111، D116) وخريطة الجامعة.\n\nجرّب أي زرار تحت أو اكتب سؤالك مباشرة!'
          : 'I\'d love to help! Here\'s what you can ask me about MSA University: 💡\n• 💳 2026/27 Tuition Fees (Categories A–D in EGP & USD) & Scholarships\n• 🎓 All 11 Faculties, 27 Majors & UK Dual Degrees\n• 📄 Admission Papers & Minimum Tanseeq Scores\n• 🍽️ Food Court Restaurants & Menus\n• 🚌 Bus Routes, Fees & Room K108\n• 🗺️ Campus Rooms (like C111, D116) & GPS Map\n\nTap any button below or type your question!',
        source: 'MSA Chat Bot',
        choices: starterChoices(isAr),
      };
    }

    if (/^(thanks|thank you|thank u|thx|ty|tysm|appreciate it|much appreciated|shokran|shukran|teslam|teslamly|merci|متشكر|متشكر جدا|شكرا|شكراً|شكرا جزيلا|تسلم|تسلم ايدك|الله يخليك|يعطيك العافية|جزاك الله خيرا)$/.test(clean)) {
      return {
        answer: isAr
          ? 'العفو على إيه! 😊 تحت أمرك في أي وقت. لو احتجت أي معلومة تانية عن جامعة MSA اسألني علطول!'
          : 'You\'re very welcome! 😊 Happy to help anytime. If anything else comes up about MSA University, just ask!',
        source: 'MSA Chat Bot',
      };
    }

    if (/^(nice|great|awesome|cool|amazing|perfect|good job|well done|bravo|love it|love you|ok|okay|alright|got it|sounds good|gamed|7elw|helw|tamam|mashy|mashi|حلو|حلو اوي|جامد|تمام|برافو|ممتاز|عاش|ماشي|فهمت|حاضر|شكلك ذكي)$/.test(clean)) {
      return {
        answer: isAr
          ? 'مبسوط إنها عجبتك! 🙌 لو محتاج تسأل عن أي حاجة تانية في الجامعة أنا موجود دايماً.'
          : 'Glad to hear that! 🙌 Let me know whenever you need anything else around MSA campus.',
        source: 'MSA Chat Bot',
      };
    }

    // 7b. Natural situational intents (new student / parent / lost on campus)
    if (/^(i am|im|i m|ana)?\s*(a )?(new student|freshman|parent|mother|father|dad|mom|طالب جديد|طالبه جديده|ولي امر|اب|ام|عايز اقدم|ازاي اقدم|how do i start|where do i start)$/.test(clean)) {
      return {
        answer: isAr
          ? 'أهلاً بك في عيلة جامعة MSA! 🎓 مبسوطين جداً بوجودك معانا.\n\nأهم الحاجات اللي هتحتاجها كبداية هي أوراق التقديم، الحد الأدنى للقبول، والمصاريف الدراسية — اختار أي حاجة تحت أو اسألني مباشرة:'
          : 'Welcome to the MSA University family! 🎓 We\'re so excited to help you get started.\n\nThe best places to start are admission papers, minimum scores, tuition fees, and exploring the 11 faculties — tap any option below or ask me anything:',
        source: 'MSA Chat Bot',
        choices: isAr
          ? [
              { label: '📄 أوراق التقديم', query: 'ما هي أوراق التقديم المطلوبة؟' },
              { label: '📊 الحد الأدنى للقبول', query: 'تنسيق الكليات والحد الأدنى للقبول' },
              { label: '💳 المصاريف الدراسية', query: 'مصاريف الهندسة كام؟' },
              { label: '🎓 الكليات الـ 11', query: 'ايه هي الكليات ال 11؟' },
              { label: '🎁 المنح والخصومات', query: 'ايه المنح والخصومات المتاحة؟' },
            ]
          : [
              { label: '📄 Admission Papers', query: 'What papers do I need to apply?' },
              { label: '📊 Minimum Scores', query: 'What are the minimum tanseeq scores?' },
              { label: '💳 Tuition Fees', query: 'Engineering tuition fees' },
              { label: '🎓 11 Faculties', query: 'What are the 11 faculties?' },
              { label: '🎁 Scholarships', query: 'Scholarships and discounts' },
            ],
      };
    }

    if (/^(i am|im|i m|ana)?\s*(lost|توهت|تايه|مش لاقي القاعه|مش عارف اوصل)$/.test(clean)) {
      return {
        answer: isAr
          ? 'ولا يهمك خالص! 🗺️ اكتبلي بس رقم القاعة (زي C111 أو D116 أو B205) أو اسم المبنى، وهقولك تمشي إزاي من بوابة 2 مع رابط GPS مباشر!'
          : 'No worries at all — I\'ve got you! 🗺️ Just type the room code (like C111, D116, B205, or K108) or building name, and I\'ll guide you straight from Gate 2 with live GPS directions!',
        source: 'MSA Chat Bot',
        choices: [
          { label: '📍 Wing C (C111)', query: 'Where is room C111?' },
          { label: '📍 Wing D (D116)', query: 'Where is room D116?' },
          { label: '📍 Bus Room K108', query: 'Where is room K108?' },
          { label: '📍 SSB Building', query: 'Where is SSB?' },
        ],
      };
    }

    if (/^(bye|goodbye|bye bye|see you|see ya|cya|take care|good night|goodnight|ma3a el ?salama|باي|مع السلامة|سلام|اشوفك على خير|تصبح على خير)$/.test(clean)) {
      return {
        answer: isAr
          ? 'مع السلامة وبالتوفيق دايماً في جامعة MSA! 👋 ارجعلي في أي وقت لو احتجت أي حاجة.'
          : 'Take care and best of luck at MSA University! 👋 Come back anytime you have a question.',
        source: 'MSA Chat Bot',
      };
    }

    return null;
  }

  async function handleUserQuestion(q) {
    const trimmed = String(q || '').trim().slice(0, MAX_QUERY_LEN);
    if (!trimmed) return;
    const now = Date.now();
    if (now - lastQueryAt < QUERY_COOLDOWN_MS) return;
    lastQueryAt = now;
    const smartQ = correctTypos(trimmed);
    const fr = translateFrancoToEnglish(smartQ);
    const isAr = fr.isFranco ? false : isArabicText(trimmed);
    const qLang = fr.isFranco ? 'franco' : (isAr ? 'ar' : 'en');
    appendMessage('user', trimmed);

    // 0. Warm human-friendly small talk (works even with typos like "heelo", "thnaks", "how r u", "ازيكك")
    const chatHit = handleSmallTalk(smartQ, isAr);
    if (chatHit) {
      trackEvent('question_asked', { lang: qLang, source: 'smalltalk' });
      appendMessage('bot', chatHit.answer, { source: chatHit.source, choices: chatHit.choices });
      return;
    }

    // Strip leading greeting if user combined greeting + real question (e.g. "heelo where is C111?")
    const cleanedQ = smartQ.replace(/^(?:hi+|hey+|hello+|salam|ahlan|ezayak|اهلا|مرحبا|السلام عليكم|ازيك)[,!.\s]+/i, '').trim() || smartQ;

    // 1. Direct campus room lookup is always instant (with GPS links)
    const roomHit = locateRoom(cleanedQ, isAr);
    if (roomHit) {
      trackEvent('question_asked', { lang: qLang, source: 'room' });
      appendMessage('bot', roomHit.answer, { source: roomHit.source, links: buildMapLinks(roomHit.gpsKey) });
      return;
    }

    // 2. Live Internet AI Search (Gemini 2.5 Flash/Pro with Live Google Search on msa.edu.eg)
    if (state.aiApiKey) {
      const thinkingEl = appendMessage(
        'bot',
        isAr ? `جارٍ البحث المباشر على الإنترنت عن جامعة MSA عبر ${state.aiModel}...` : `Searching live internet for MSA University via ${state.aiModel}...`,
        { thinking: true }
      );
      const liveRes = await queryLiveInternetAi(fr.isFranco ? fr.text : cleanedQ, isAr);
      thinkingEl.remove();
      if (liveRes) {
        trackEvent('question_asked', { lang: qLang, source: 'live_ai' });
        appendMessage('bot', liveRes.answer, { source: liveRes.source, links: liveRes.links });
        return;
      }
    }

    // 3. Built-in verified MSA answer + live msa.edu.eg links
    const builtIn = answerFromBuiltIn(cleanedQ);
    if (builtIn) {
      trackEvent('question_asked', { lang: qLang, source: 'builtin' });
      appendMessage('bot', builtIn.answer, { source: builtIn.source, links: builtIn.links, choices: builtIn.choices });
      return;
    }

    // 4. Zero-Key Live Internet Fallback (Live Wikipedia MSA + direct official msa.edu.eg live search)
    const thinkingEl = appendMessage(
      'bot',
      isAr ? 'جارٍ البحث المباشر في مصادر جامعة MSA على الإنترنت...' : 'Checking live MSA University online sources...',
      { thinking: true }
    );
    const wikiRes = /founder|founded|history|president|nawal|el degwi|about msa|تاريخ|تاسيس|نوال الدجوي|رئيس/.test(normAr(cleanedQ))
      ? await queryLiveWikiMsa(isAr)
      : null;
    thinkingEl.remove();

    if (wikiRes) {
      trackEvent('question_asked', { lang: qLang, source: 'wiki' });
      appendMessage('bot', wikiRes.answer, { source: wikiRes.source, links: [...wikiRes.links, ...buildMsaLiveLinks(cleanedQ)] });
      return;
    }

    trackEvent('question_asked', { lang: qLang, source: 'web_links' });

    const fallbackMsg = isAr
      ? 'ممم، المعلومة دي مش متخزنة عندي بالتفصيل لسه — بس تقدر تفتحها مباشرة من موقع جامعة MSA الرسمي تحت، أو تكلم الخط الساخن على 16672. أو اختار من المواضيع السريعة دي:'
      : 'Hmm, I don\'t have that exact detail stored yet — let\'s check MSA\'s official site! Tap a button below to search msa.edu.eg directly, call the MSA Hotline at 16672, or try one of these quick topics:';
    appendMessage('bot', fallbackMsg, {
      source: 'Live Web · msa.edu.eg',
      links: buildMsaLiveLinks(cleanedQ),
      choices: starterChoices(isAr),
    });
  }

  function renderQuickChips() {
    const wrap = $('quickChips');
    wrap.innerHTML = '';
    QUICK_CHIPS[state.lang].forEach((label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = label;
      b.addEventListener('click', () => handleUserQuestion(label));
      wrap.appendChild(b);
    });
  }

  function renderTuitionTab() {
    const sel = $('facultySelect');
    const prev = sel.value;
    sel.innerHTML = '';
    Object.entries(state.data.tuition).forEach(([key, val]) => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = state.lang === 'ar' ? val.label_ar : val.label_en;
      sel.appendChild(opt);
    });
    if (prev && state.data.tuition[prev]) sel.value = prev;
    renderTuitionCard();
  }

  function renderTuitionCard() {
    const key = $('facultySelect').value;
    const t = state.data.tuition[key];
    if (!t) return;
    const isAr = state.lang === 'ar';
    const fees = state.currency === 'egp' ? t.egyptian_egp : t.international_usd;
    const uk = state.currency === 'egp' ? t.uk_fee : t.intl_uk_fee;

    const rows = ['A', 'B', 'C', 'D']
      .map(
        (cat) => `
      <tr>
        <td><span class="cat-badge">${isAr ? 'فئة' : 'Cat'} ${cat}</span></td>
        <td>${fees[cat].sem1}</td>
        <td>${fees[cat].sem2}</td>
        <td><strong>${fees[cat].total}</strong></td>
      </tr>`
      )
      .join('');

    $('tuitionCard').innerHTML = `
      <h3 style="margin:0 0 4px">${isAr ? t.label_ar : t.label_en}</h3>
      <p class="muted" style="margin:0 0 10px">${isAr ? t.uk_partner_ar : t.uk_partner_en}${
        uk ? ` · <strong>${isAr ? 'رسوم الاعتماد البريطاني:' : 'UK Validation Fee:'} ${uk}</strong>` : ''
      }</p>
      <table class="fee-table">
        <thead>
          <tr>
            <th>${isAr ? 'الفئة' : 'Category'}</th>
            <th>${isAr ? 'الترم الأول' : 'Semester 1'}</th>
            <th>${isAr ? 'الترم الثاني' : 'Semester 2'}</th>
            <th>${isAr ? 'الإجمالي السنوي' : 'Annual Total'}</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      ${t.extra_en ? `<p class="muted" style="margin-top:10px">${isAr ? t.extra_ar : t.extra_en}</p>` : ''}
    `;

    $('scholarshipsCard').innerHTML = isAr
      ? `<strong>🎁 المنح والخصومات المتاحة في جامعة MSA</strong><p class="muted" style="margin-top:6px;line-height:1.6">• حتى 100% لأوائل الثانوية العامة على مستوى الجمهورية.<br>• 10%–20% للتفوق الأكاديمي، و~5% للتقديم المبكر أو السداد السنوي الكامل.<br>• 15% لأبناء خريجي نفس الكلية، و20% لأعضاء الأندية المتعاقدة.<br>• 10%–75% منح رياضية لأبطال المنتخبات الوطنية.</p>`
      : `<strong>🎁 Scholarships &amp; Tuition Discounts</strong><p class="muted" style="margin-top:6px;line-height:1.6">• Up to 100% for top national Thanaweya Amma students.<br>• 10–20% academic excellence, ~5% early-bird or full-year upfront payment.<br>• 15% if a parent graduated from the same faculty, 20% partner sports club members.<br>• 10–75% sports scholarships for national team athletes.</p>`;
  }

  function renderFacultiesTab() {
    const grid = $('facultiesGrid');
    grid.innerHTML = '';
    const isAr = state.lang === 'ar';

    Object.entries(state.data.faculties).forEach(([key, f]) => {
      const scoreHit = state.data.min_scores.find((s) => new RegExp(s.pattern, 'i').test(normAr(f.label_en)));
      const scoreTxt = scoreHit
        ? isAr ? `الحد الأدنى: ${scoreHit.eg}%` : `Min: ${scoreHit.eg}%`
        : isAr ? 'الحد الأدنى: 55%' : 'Min: 55%';

      const majorsHtml = (f.majors || [])
        .map((m) => {
          const yrs = (isAr ? m.years_ar : m.years_en) || [];
          return `
            <details class="major-details">
              <summary>${isAr ? m.name_ar : m.name_en}</summary>
              <ul class="major-years">${yrs.map((y) => `<li>${y}</li>`).join('')}</ul>
            </details>`;
        })
        .join('');

      const card = document.createElement('article');
      card.className = 'fac-card';
      card.innerHTML = `
        <div class="fac-head">
          <h3>${isAr ? f.label_ar : f.label_en}</h3>
          <span class="score-pill">${scoreTxt}</span>
        </div>
        <div class="fac-partner">${isAr ? f.duration_ar : f.duration_en} · ${isAr ? f.partner_ar : f.partner_en}</div>
        ${majorsHtml}
      `;
      grid.appendChild(card);
    });
  }

  function renderLandmarks() {
    const grid = $('landmarksGrid');
    const isAr = state.lang === 'ar';
    const spots = [
      {
        key: 'arts',
        wing: 'ADM',
        title: isAr ? 'مكتب القبول (تسليم الأوراق)' : 'MSA Admission Office',
        desc: isAr ? 'جهة كليات الآداب والعلوم الإنسانية (جناحا A و B) · admission@msa.edu.eg' : 'Arts & Humanities side (Wings A & B) · admission@msa.edu.eg',
      },
      {
        key: 'ssb',
        wing: 'SSB',
        title: isAr ? 'شؤون الطلاب ومبنى خدمات الطلاب (SSB)' : 'Student Affairs (SSB · Building 2)',
        desc: isAr ? 'مبنى مستقل أمام المسرح الروماني المفتوح والسينما' : 'Separate building facing the open-air Roman Theatre plaza',
      },
      {
        key: 'science',
        wing: 'C',
        title: isAr ? 'جهة العلوم والتكنولوجيا (الهندسة والحاسب)' : 'Science & Technology Side (Wings C, D, E)',
        desc: isAr ? 'الهندسة، علوم الحاسب، الصيدلة، التكنولوجيا الحيوية · مدخل III و IV' : 'Engineering, CS, Pharmacy, Biotechnology · Entrances III & IV',
      },
      {
        key: 'dentistry',
        wing: 'E',
        title: isAr ? 'كلية طب الأسنان والعيادات' : 'Faculty of Dentistry & Clinics',
        desc: isAr ? 'جهة العلوم والتكنولوجيا بجامعة MSA — 6 أكتوبر' : 'Science & Technology side, 6th of October City',
      },
    ];
    grid.innerHTML = '';
    spots.forEach((sp) => {
      const card = document.createElement('div');
      card.className = 'landmark-card';
      const links = buildMapLinks(sp.key);
      card.innerHTML = `
        <strong>${sp.title}</strong>
        <span>${sp.desc}</span>
        <div class="msg-actions">
          ${links.map((l) => `<a class="map-link-btn" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label}</a>`).join('')}
        </div>
      `;
      card.addEventListener('click', () => highlightWing(sp.wing));
      grid.appendChild(card);
    });
  }

  function highlightWing(wingId) {
    document.querySelectorAll('.bp-node').forEach((el) => el.classList.remove('highlight'));
    const target = document.getElementById(`wing-${wingId}`);
    if (target) target.classList.add('highlight');
  }

  function updateModelBadge() {
    const el = $('activeModelLabel');
    if (!el) return;
    if (state.aiApiKey) {
      el.textContent = state.aiModel.startsWith('gemini') ? 'Gemini Live' : 'GPT Live';
    } else {
      el.textContent = state.lang === 'ar' ? 'الويب الحي' : 'Live AI';
    }
  }

  function syncSystemThemeMeta() {
    const dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const meta = $('themeColorMeta');
    if (meta) meta.setAttribute('content', dark ? '#021B2E' : '#042B49');
  }

  function applyLanguage() {
    const t = I18N[state.lang];
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    $('brandTitle').textContent = t.brandTitle;
    $('brandSub').textContent = t.brandSub;
    $('btnLang').textContent = t.langBtn;
    $('chatInput').placeholder = t.inputPlaceholder;
    $('roomInput').placeholder = t.roomPlaceholder;
    $('iosModalTitle').textContent = t.iosTitle;
    $('iosStepsList').innerHTML = t.iosSteps.map((s) => `<li>${s}</li>`).join('');
    $('btnIosDone').textContent = t.iosDone;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (t[k]) el.textContent = t[k];
    });

    renderQuickChips();
    updateModelBadge();
    if (state.data) {
      renderTuitionTab();
      renderFacultiesTab();
      renderLandmarks();
    }
  }

  function resetWelcome() {
    $('chatMessages').innerHTML = '';
    appendMessage('bot', I18N[state.lang].welcome);
  }

  function setupInstallExperience() {
    const params = new URLSearchParams(window.location.search);
    const forcedPlatform = (params.get('platform') || '').toLowerCase();
    const ua = navigator.userAgent || '';
    const isIOS = forcedPlatform === 'ios' || /iPad|iPhone|iPod/.test(ua);
    const isAndroid = forcedPlatform === 'android' || /Android/i.test(ua);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    const banner = $('installBanner');
    const actionBtn = $('btnInstallAction');
    if (isStandalone) return;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredPrompt = e;
      banner.classList.remove('hidden');
      $('installBadge').textContent = isAndroid ? 'ANDROID' : 'APP';
      $('installHeading').textContent = state.lang === 'ar' ? 'ثبّت تطبيق MSA Chat Bot' : 'Install MSA Chat Bot';
      $('installDesc').textContent = state.lang === 'ar' ? 'تثبيت سريع على الشاشة الرئيسية.' : '1-tap install on your home screen.';
    });

    if (isIOS) {
      banner.classList.remove('hidden');
      $('installBadge').textContent = 'APPLE iOS';
      $('installHeading').textContent = state.lang === 'ar' ? 'تثبيت على آيفون / آيباد' : 'Install on iPhone / iPad';
      $('installDesc').textContent = state.lang === 'ar' ? 'اضغط Share (↑) ثم Add to Home Screen.' : 'Safari → Share (↑) → Add to Home Screen.';
      actionBtn.textContent = state.lang === 'ar' ? 'الخطوات' : 'How to Install';
    } else if (forcedPlatform === 'android' || isAndroid) {
      banner.classList.remove('hidden');
      $('installBadge').textContent = 'ANDROID';
      $('installHeading').textContent = state.lang === 'ar' ? 'تثبيت على أندرويد' : 'Install on Android';
      $('installDesc').textContent = state.lang === 'ar' ? 'اضغط تثبيت أو من قائمة Chrome.' : 'Tap Install or Chrome Menu (⋮) → Install App.';
    }

    actionBtn.addEventListener('click', async () => {
      if (state.deferredPrompt) {
        state.deferredPrompt.prompt();
        await state.deferredPrompt.userChoice;
        state.deferredPrompt = null;
        banner.classList.add('hidden');
      } else if (isIOS) {
        $('iosModal').classList.remove('hidden');
      } else {
        alert(
          state.lang === 'ar'
            ? 'افتح قائمة المتصفح (⋮) واختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".'
            : 'Open your browser menu (⋮) and choose "Install App" or "Add to Home Screen".'
        );
      }
    });

    $('btnDismissInstall').addEventListener('click', () => banner.classList.add('hidden'));
    $('btnCloseIos').addEventListener('click', () => $('iosModal').classList.add('hidden'));
    $('btnIosDone').addEventListener('click', () => $('iosModal').classList.add('hidden'));
  }

  function setupAiSettingsModal() {
    const btn = $('btnAiSettings');
    if (!btn) return;
    const modal = $('aiModal');
    const sel = $('aiModelSelect');
    const keyInput = $('aiApiKey');
    sel.value = state.aiModel;
    keyInput.value = state.aiApiKey;

    btn.addEventListener('click', () => {
      sel.value = state.aiModel;
      keyInput.value = state.aiApiKey;
      modal.classList.remove('hidden');
    });
    $('btnCloseAi').addEventListener('click', () => modal.classList.add('hidden'));
    $('btnSaveAi').addEventListener('click', () => {
      state.aiModel = sel.value;
      state.aiApiKey = keyInput.value.trim();
      localStorage.setItem('msa_ai_model', state.aiModel);
      localStorage.setItem('msa_ai_key', state.aiApiKey);
      updateModelBadge();
      modal.classList.add('hidden');
    });
    updateModelBadge();
  }

  function setupVoiceMic() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const micBtn = $('btnMic');
    if (!SpeechRec) {
      micBtn.style.opacity = '0.45';
      return;
    }
    micBtn.addEventListener('click', () => {
      if (state.isRecording && state.recognition) {
        state.recognition.stop();
        return;
      }
      const rec = new SpeechRec();
      rec.lang = state.lang === 'ar' ? 'ar-EG' : 'en-US';
      rec.interimResults = false;
      state.recognition = rec;
      state.isRecording = true;
      micBtn.classList.add('recording');

      rec.onresult = (ev) => {
        const transcript = ev.results[0][0].transcript;
        $('chatInput').value = '';
        handleUserQuestion(transcript);
      };
      rec.onerror = () => {};
      rec.onend = () => {
        state.isRecording = false;
        micBtn.classList.remove('recording');
      };
      rec.start();
    });
  }

  async function init() {
    syncSystemThemeMeta();
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncSystemThemeMeta);
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    const res = await fetch('./data/msa_knowledge.json');
    state.data = await res.json();

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.getAttribute('data-tab') === target));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${target}`));
        trackEvent('tab_open', { tab: target || 'chat' });
      });
    });

    $('btnLang').addEventListener('click', () => {
      state.lang = state.lang === 'en' ? 'ar' : 'en';
      applyLanguage();
      resetWelcome();
    });

    $('chatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('chatInput');
      const val = input.value;
      input.value = '';
      handleUserQuestion(val);
    });

    $('facultySelect').addEventListener('change', renderTuitionCard);
    document.querySelectorAll('.cur-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.currency = btn.getAttribute('data-cur');
        document.querySelectorAll('.cur-btn').forEach((b) => b.classList.toggle('active', b.getAttribute('data-cur') === state.currency));
        renderTuitionCard();
      });
    });

    $('roomForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('roomInput').value.trim().slice(0, 24);
      if (!val) return;
      const hit = locateRoom(val, state.lang === 'ar');
      if (hit) {
        highlightWing(hit.wing);
        renderRoomResult(hit.answer, buildMapLinks(hit.gpsKey));
      } else {
        const box = $('roomResult');
        box.classList.remove('hidden');
        box.textContent = state.lang === 'ar'
          ? 'لم أجد هذا الرمز. جرّب مثل: C111، D116، B205، K108، SSB.'
          : 'Room code not recognized. Try e.g. C111, D116, B205, K108, or SSB.';
      }
    });

    // Blueprint Zoom Controls (+ / - / Reset)
    let bpZoom = 100;
    const bpStage = $('bpStage');
    const bpResetBtn = $('bpZoomReset');
    function applyBpZoom() {
      if (!bpStage) return;
      bpStage.style.width = `${bpZoom}%`;
      bpStage.style.minWidth = `${Math.round((680 * bpZoom) / 100)}px`;
      if (bpResetBtn) bpResetBtn.textContent = `${bpZoom}%`;
    }
    if ($('bpZoomIn')) $('bpZoomIn').addEventListener('click', () => { bpZoom = Math.min(220, bpZoom + 25); applyBpZoom(); });
    if ($('bpZoomOut')) $('bpZoomOut').addEventListener('click', () => { bpZoom = Math.max(100, bpZoom - 25); applyBpZoom(); });
    if (bpResetBtn) bpResetBtn.addEventListener('click', () => { bpZoom = 100; applyBpZoom(); });

    document.querySelectorAll('.bp-node').forEach((el) => {
      el.addEventListener('click', () => {
        const w = el.getAttribute('data-wing');
        highlightWing(w);
        const isAr = state.lang === 'ar';
        let hit = null;
        if (CAMPUS_SPOTS[w]) {
          hit = { gpsKey: CAMPUS_SPOTS[w].gpsKey, answer: isAr ? CAMPUS_SPOTS[w].ar : CAMPUS_SPOTS[w].en };
        } else {
          const query = w === 'SSB' ? 'SSB' : `wing ${w}`;
          hit = locateRoom(query, isAr);
        }
        if (hit) {
          renderRoomResult(hit.answer, buildMapLinks(hit.gpsKey));
          $('roomResult').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });

    setupVoiceMic();
    setupInstallExperience();
    setupAiSettingsModal();
    applyLanguage();
    resetWelcome();

    // Keep mobile & iOS standalone PWA edge-to-edge full height (eliminates iOS bottom gap + tracks keyboard)
    const isStandalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
    function syncMobileHeight() {
      if (window.innerWidth >= 720) {
        document.documentElement.style.removeProperty('--app-h');
        return;
      }
      const vv = window.visualViewport;
      const kbOpen = vv && (window.innerHeight - vv.height > 100);
      if (kbOpen) {
        document.documentElement.style.setProperty('--app-h', `${Math.round(vv.height)}px`);
      } else if (isStandalone) {
        document.documentElement.style.setProperty('--app-h', '100vh');
      } else {
        document.documentElement.style.setProperty('--app-h', `${Math.round(vv ? vv.height : window.innerHeight)}px`);
      }
    }
    syncMobileHeight();
    window.addEventListener('resize', syncMobileHeight);
    window.addEventListener('orientationchange', () => setTimeout(syncMobileHeight, 120));
    if (window.visualViewport) window.visualViewport.addEventListener('resize', syncMobileHeight);

    // Record anonymous QR entry source (ios / android / direct)
    const entryPlat = new URLSearchParams(window.location.search).get('platform') || 'direct';
    trackEvent('session_start', { platform: entryPlat });
  }

  init().catch((err) => {
    console.error(err);
    const box = $('chatMessages');
    if (box) {
      box.textContent = '';
      const msg = document.createElement('div');
      msg.className = 'msg bot';
      msg.textContent = 'Failed to load MSA app. Please reload.';
      box.appendChild(msg);
    }
  });
})();
