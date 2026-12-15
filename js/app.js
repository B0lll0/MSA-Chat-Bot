/* MSA Jarvis · Online Bilingual Campus Assistant (Students & Parents PWA) */
(() => {
  'use strict';

  const state = {
    data: null,
    lang: 'en',
    role: 'student',
    theme: 'light',
    currency: 'egp',
    ttsEnabled: false,
    deferredPrompt: null,
    recognition: null,
    isRecording: false,
    aiModel: localStorage.getItem('msa_ai_model') || 'gemini-2.5-flash',
    aiApiKey: localStorage.getItem('msa_ai_key') || '',
  };

  const I18N = {
    en: {
      brandTitle: 'MSA Jarvis',
      brandSub: 'Students & Parents Campus Guide',
      langBtn: 'العربية',
      tabChat: 'Ask Jarvis',
      tabTuition: 'Tuition & Fees',
      tabFaculties: '11 Faculties',
      tabMap: 'Rooms & Map',
      tabChatShort: 'Ask',
      tabTuitionShort: 'Fees',
      tabFacultiesShort: 'Faculties',
      tabMapShort: 'Map',
      roleStudent: 'New Student',
      roleParent: 'Parent / Guardian',
      voiceOff: 'Read Off',
      voiceOn: 'Read On',
      clearChat: 'Clear',
      sendBtn: 'Ask',
      inputPlaceholder: 'Ask about rooms (C111), tuition fees, admission papers, bus...',
      tuitionTitle: 'Official 2026/27 Tuition Fees',
      tuitionSub: 'Categories A–D · Egyptian (EGP) & International (USD) + UK Validation',
      facTitle: '11 Faculties & 27 Majors',
      facSub: 'Egyptian + British Dual Degree (University of Greenwich & Bedfordshire)',
      mapTitle: 'Campus Room Finder & GPS Map',
      mapSub: 'Enter any room code (e.g., C111, D116, B205) or tap a campus landmark',
      roomPlaceholder: 'Type room code: C111, D116, B205, K108, SSB...',
      findRoomBtn: 'Locate',
      installTop: 'Install App',
      welcomeStudent:
        'Welcome to MSA University! 👋 I am Jarvis, your bilingual campus assistant.\n\nAsk me in English or Arabic about lecture rooms (like C111 or D116), your faculty study plan, admission papers, bus routes, food court, or academic rules.',
      welcomeParent:
        'Welcome to MSA University! 👋 I am Jarvis, here to help parents and guardians.\n\nAsk me about 2026/27 tuition fees (Categories A–D in EGP/USD), scholarships & discounts, British dual degrees (Greenwich & Bedfordshire), admission documents, campus buses, or official contact details (Hotline 16672).',
      refuse:
        "I don't have verified information on that in my official MSA University records.\nPlease contact MSA Admission / Student Affairs on Hotline 16672 or email info@msa.edu.eg.",
      openGoogle: 'Google Maps',
      openApple: 'Apple Maps',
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
      brandTitle: 'جارفيس · جامعة MSA',
      brandSub: 'دليل الطلاب الجدد وأولياء الأمور',
      langBtn: 'English',
      tabChat: 'اسأل جارفيس',
      tabTuition: 'المصروفات والمنح',
      tabFaculties: '١١ كلية',
      tabMap: 'القاعات والخريطة',
      tabChatShort: 'اسأل',
      tabTuitionShort: 'المصاريف',
      tabFacultiesShort: 'الكليات',
      tabMapShort: 'الخريطة',
      roleStudent: 'طالب جديد',
      roleParent: 'ولي أمر',
      voiceOff: 'القراءة مغلقة',
      voiceOn: 'القراءة مفعّلة',
      clearChat: 'مسح',
      sendBtn: 'اسأل',
      inputPlaceholder: 'اسأل عن القاعات (C111)، المصاريف، أوراق التقديم، الأتوبيس...',
      tuitionTitle: 'المصروفات الدراسية الرسمية 2026/27',
      tuitionSub: 'الفئات A–D · المصريون (جنيه) والوافدون (دولار) + الاعتماد البريطاني',
      facTitle: '١١ كلية و ٢٧ تخصصاً',
      facSub: 'شهادة مصرية + شهادة بريطانية مزدوجة (جرينتش وبيدفوردشير)',
      mapTitle: 'دليل القاعات وخريطة الحرم الجامعي',
      mapSub: 'اكتب رقم القاعة (مثل C111 أو D116 أو B205) أو اختر مكاناً في الجامعة',
      roomPlaceholder: 'اكتب رقم القاعة: C111، D116، B205، K108، SSB...',
      findRoomBtn: 'ابحث',
      installTop: 'تثبيت التطبيق',
      welcomeStudent:
        'أهلاً بك في جامعة MSA! 👋 أنا جارفيس، مساعدك الجامعي الذكي.\n\nاسألني بالعربي أو الإنجليزي عن مكان أي قاعة (مثل C111 أو D116)، خطة كليتك، أوراق التقديم، اشتراك الأتوبيس، الفود كورت، أو اللوائح الدراسية.',
      welcomeParent:
        'أهلاً بحضرتك في جامعة MSA! 👋 أنا جارفيس، لمساعدة أولياء الأمور في كل ما يخص التقديم.\n\nاسألني عن المصروفات الدراسية 2026/27 (الفئات A–D)، المنح والخصومات، الشهادة البريطانية المزدوجة، أوراق التقديم، أسعار الأتوبيسات، أو أرقام التواصل الرسمية (الخط الساخن 16672).',
      refuse:
        'لا تتوفر لديّ هذه المعلومة في السجلات الرسمية لجامعة MSA.\nيمكنكم التواصل مع القبول وشؤون الطلاب عبر الخط الساخن 16672 أو البريد info@msa.edu.eg.',
      openGoogle: 'خرائط جوجل',
      openApple: 'خرائط آبل',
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
    student: {
      en: [
        'Where is room C111?',
        'What are the 11 faculties?',
        'What papers do I need to apply?',
        'Where is the admission office?',
        'How much is the university bus?',
        'What restaurants are in the food court?',
        'What is the attendance rule?',
      ],
      ar: [
        'فين قاعة C111؟',
        'ما هي كليات جامعة MSA؟',
        'إيه الأوراق المطلوبة للتقديم؟',
        'فين مكتب القبول؟',
        'أسعار الأتوبيس كام؟',
        'إيه مطاعم الفود كورت؟',
        'إيه نسبة الغياب المسموحة؟',
      ],
    },
    parent: {
      en: [
        'Engineering tuition fees',
        'What scholarships and discounts are available?',
        'How does the British dual degree work?',
        'What documents are required to apply?',
        'How do we pay tuition fees?',
        'University bus prices per semester',
        'MSA hotline and official contact',
      ],
      ar: [
        'مصاريف كلية الهندسة كام؟',
        'ما هي المنح والخصومات المتاحة؟',
        'إزاي بتشتغل الشهادة البريطانية المزدوجة؟',
        'إيه الأوراق المطلوبة للتقديم؟',
        'إزاي بندفع المصروفات الدراسية؟',
        'أسعار أتوبيسات الجامعة كام؟',
        'الخط الساخن والتواصل مع الجامعة',
      ],
    },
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

  function normAr(text) {
    return (text || '')
      .toLowerCase()
      .replace(/[ً-ْـ]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  }

  function isArabicText(text) {
    const ar = (text.match(/[\u0600-\u06FF]/g) || []).length;
    const en = (text.match(/[A-Za-z]/g) || []).length;
    return ar > 0 && ar >= en * 0.4;
  }

  function normalizeSpokenRooms(q) {
    let s = normAr(q);
    s = s
      .replace(/\b(سي|سيه|صي)\s*(\d{3})\b/g, 'C$2')
      .replace(/\b(دي|ديه)\s*(\d{3})\b/g, 'D$2')
      .replace(/\b(بي|بيه)\s*(\d{3})\b/g, 'B$2')
      .replace(/\b(ايه)\s*(\d{3})\b/g, 'A$2')
      .replace(/\b(اي)\s*(\d{3})\b/g, 'E$2')
      .replace(/\b(كي|كيه)\s*(\d{3})\b/g, 'K$2')
      .replace(/\bsee[,\s]+(\d{3})\b/gi, 'C$1');
    return s;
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

  function locateRoom(rawQuery, preferAr) {
    const q = normalizeSpokenRooms(rawQuery);
    const isAr = preferAr ?? isArabicText(rawQuery);
    const data = state.data;

    // Bus room K108
    if (/\bk\s*[-#.,]?\s*108\b/i.test(q)) {
      return {
        wing: 'SSB',
        gpsKey: 'campus',
        source: 'MSA_Rooms_and_Locations_Guide.md',
        answer: isAr
          ? 'غرفة K108 هي مكتب أتوبيسات الجامعة (Bus Room) للاشتراك في المواصلات، أو يمكنك إرسال إيميل إلى Bus-payment@msa.edu.eg.'
          : 'Room K108 is the MSA Bus Room for university transportation subscriptions. You can also email Bus-payment@msa.edu.eg.',
      };
    }

    // Student Affairs / SSB
    if (/\bssb\b|student\s+(services|affairs)|\bbuilding\s+2\b|شئون الطلاب|شؤون الطلاب|خدمات الطلاب|مبني\s*2\b/i.test(q)) {
      return {
        wing: 'SSB',
        gpsKey: 'ssb',
        source: 'MSA_Rooms_and_Locations_Guide.md',
        answer: isAr
          ? 'مكتب شؤون الطلاب والسينما وقاعة الاجتماعات موجودين في مبنى خدمات الطلاب SSB (مبنى 2)، وهو مبنى مستقل أمام المسرح الروماني المفتوح في منتصف الحرم الجامعي.'
          : 'Student Affairs, the Cinema Halls, and the Meeting Hall are in the Student Services Building (SSB, Building 2) — a separate building facing the open-air Roman Theatre plaza (~30 m from the central hall).',
      };
    }

    // Standard Main Building Room Code: [A-E] + 3 digits (first digit = floor)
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

    // Wing-only mention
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
      if (f.aliases && f.aliases.some((a) => qNorm.includes(normAr(a)))) {
        return key;
      }
      if (qNorm.includes(normAr(f.label_en)) || qNorm.includes(normAr(f.label_ar))) {
        return key;
      }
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

  function answerQuestion(raw) {
    const q = (raw || '').trim();
    if (!q) return null;
    const isAr = isArabicText(q);
    const qNorm = normAr(q);

    // 1. Block other universities
    if (OTHER_UNI_RE.test(qNorm)) {
      return { answer: I18N[isAr ? 'ar' : 'en'].refuse, source: 'Guardrail' };
    }

    // 2. Room / Wing / SSB lookup
    const roomHit = locateRoom(q, isAr);
    if (roomHit) {
      return {
        answer: roomHit.answer,
        source: roomHit.source,
        links: buildMapLinks(roomHit.gpsKey),
      };
    }

    // 3. Fast Answers (ported directly from fast_answers.py)
    let bestFast = null;
    let bestFastScore = 0;
    for (let idx = 0; idx < state.data.fast_answers.length; idx++) {
      const e = state.data.fast_answers[idx];
      if (e.exclude && new RegExp(e.exclude, 'i').test(qNorm)) continue;
      for (const rule of e.rules) {
        const ok = rule.every((pat) => new RegExp(pat, 'i').test(qNorm));
        if (ok) {
          const score = rule.length * 10 - idx * 0.01;
          if (score > bestFastScore) {
            bestFastScore = score;
            bestFast = e;
          }
          break;
        }
      }
    }

    // Check specific tuition query before generic fast answers
    const asksTuition = /\b(tuition|fees?|cost|price|how much)\b|مصاريف|مصروفات|رسوم|بكام|كام/.test(qNorm) && !/\bbus\b|اتوبيس|باص|مواصلات|pay|ادفع|سداد|زياده/.test(qNorm);
    if (asksTuition) {
      const fKey = matchFacultyKey(qNorm);
      if (fKey && state.data.tuition[fKey]) {
        return {
          answer: formatTuitionAnswer(fKey, isAr),
          source: 'MSA_Tuition_Fees_and_Scholarships_Official.md',
        };
      }
      if (!bestFast) {
        return {
          answer: isAr
            ? 'المصروفات الدراسية 2026/27 تختلف حسب الكلية والفئة (A إلى D):\n• طب الأسنان: من 235,000 إلى 350,000 جنيه\n• الصيدلة والعلاج الطبيعي: من 135,000 إلى 230,000 جنيه\n• الهندسة: من 120,000 إلى 200,000 جنيه\n• علوم الحاسب: من 115,000 إلى 190,000 جنيه\n• باقي الكليات: من 95,000 إلى 175,000 جنيه.\nيمكنك فتح تبويب "المصروفات والمنح" بالأعلى لمقارنة كل كلية بالتفصيل.'
            : 'Official 2026/27 Tuition Fees depend on faculty and category (A–D):\n• Dentistry: 235,000–350,000 EGP/yr\n• Pharmacy & Physical Therapy: 135,000–230,000 EGP/yr\n• Engineering: 120,000–200,000 EGP/yr\n• Computer Science: 115,000–190,000 EGP/yr\n• Other Faculties: 95,000–175,000 EGP/yr.\nOpen the "Tuition & Fees" tab for the full interactive Category A–D table (EGP & USD).',
          source: 'MSA_Tuition_Fees_and_Scholarships_Official.md',
        };
      }
    }

    if (bestFast) {
      let text = '';
      if (bestFast.builder === 'bus') {
        const hit = state.data.bus_routes.find((b) => new RegExp(b.pattern, 'i').test(qNorm));
        if (hit) {
          text = isAr
            ? `اشتراك أتوبيس ${hit.ar}: ${hit.price} جنيه لكل ترم. ${state.data.bus_how_ar}`
            : `The university bus from ${hit.en} costs ${hit.price} EGP per semester. ${state.data.bus_how_en}`;
        } else {
          text = isAr
            ? `أسعار أتوبيسات الجامعة لكل ترم تبدأ من 12,000 جنيه (6 أكتوبر والشيخ زايد وحدائق الأهرام) وتصل إلى 25,000 جنيه (مدينتي). ${state.data.bus_how_ar}`
            : `University bus prices per semester range from 12,000 EGP (6th of October & Sheikh Zayed) up to 25,000 EGP (Madinaty). ${state.data.bus_how_en}`;
        }
      } else if (bestFast.builder === 'min_scores') {
        const hit = state.data.min_scores.find((s) => new RegExp(s.pattern, 'i').test(qNorm));
        if (hit) {
          text = isAr
            ? `الحد الأدنى للقبول في ${hit.ar}: ${hit.eg}% للثانوية العامة المصرية والأزهرية، و${hit.foreign}% للشهادات العربية والأجنبية.`
            : `Minimum admission score for ${hit.en}: ${hit.eg}% for Egyptian Thanaweya Amma/Azhar, and ${hit.foreign}% for Arab/foreign certificates.`;
        } else {
          text = isAr
            ? 'الحد الأدنى للقبول (ثانوية مصرية / أزهر): طب الأسنان 77%، العلاج الطبيعي 75%، الصيدلة 71%، الهندسة 68%، علوم الحاسب 60%، وباقي الكليات 55%.'
            : 'Minimum admission scores (Egyptian Thanaweya Amma): Dentistry 77%, Physical Therapy 75%, Pharmacy 71%, Engineering 68%, Computer Science 60%, and 55% for all other faculties.';
        }
      } else {
        text = isAr ? bestFast.ar : bestFast.en;
      }
      return {
        answer: text,
        source: bestFast.source,
        links: bestFast.map ? buildMapLinks(bestFast.map) : [],
      };
    }

    // 4. All 11 Faculties list
    if (/\b(faculties|colleges|majors|programs?)\b|كليات|الكليات|تخصصات/.test(qNorm)) {
      const fKey = matchFacultyKey(qNorm);
      if (fKey && state.data.faculties[fKey]) {
        const f = state.data.faculties[fKey];
        const majors = (f.majors || []).map((m) => `• ${isAr ? m.name_ar : m.name_en}`).join('\n');
        return {
          answer: isAr
            ? `كلية ${f.label_ar} (${f.duration_ar})\n${f.partner_ar}\nالتخصصات:\n${majors}`
            : `Faculty of ${f.label_en} (${f.duration_en})\n${f.partner_en}\nMajors:\n${majors}`,
          source: 'MSA_Overview_and_Faculties_EN.md',
        };
      }
      const list = Object.values(state.data.faculties)
        .map((f, i) => `${i + 1}. ${isAr ? f.label_ar : f.label_en}`)
        .join('\n');
      return {
        answer: isAr
          ? `تضم جامعة MSA إحدى عشرة كلية رسمية:\n${list}\n\nافتح تبويب "١١ كلية" لمشاهدة كل التخصصات وخطط الدراسة بالكامل.`
          : `MSA University has 11 official faculties:\n${list}\n\nOpen the "11 Faculties" tab to explore all 27 majors and full study plans.`,
        source: 'MSA_Overview_and_Faculties_EN.md',
      };
    }

    // 5. Client-side bilingual RAG lexical search across 96 Q&A pairs + 151 chunks
    let expanded = qNorm;
    for (const [arTok, enTok] of Object.entries(AR_TO_EN_BRIDGE)) {
      if (qNorm.includes(arTok)) expanded += ' ' + enTok;
    }
    const stop = new Set(['the', 'is', 'are', 'in', 'at', 'of', 'to', 'a', 'an', 'for', 'and', 'or', 'on', 'do', 'does', 'what', 'where', 'how', 'can', 'i', 'msa', 'university', 'ما', 'هي', 'هو', 'في', 'عن', 'من', 'على', 'الي', 'ايه', 'هل', 'جامعه', 'الجامعه']);
    const qTokens = [...new Set((expanded.match(/[\u0621-\u065F]+|[a-z0-9]{2,}/g) || []).filter((t) => !stop.has(t)))];

    if (qTokens.length === 0) {
      return { answer: I18N[isAr ? 'ar' : 'en'].refuse, source: 'Guardrail' };
    }

    // Sensitive claims check (e.g. dorms/housing)
    if (/\b(dorm|dorms|housing|accommodation|hostel)\b|سكن طلابي|سكن جامعي|مدينه جامعيه/.test(qNorm)) {
      return {
        answer: isAr
          ? 'جامعة MSA لا توفر سكناً طلابياً داخلياً داخل الحرم الجامعي في سجلاتنا الحالية. يمكنك التواصل مع شؤون الطلاب (16672) للاستفسار عن السكن الخارجي القريب في 6 أكتوبر.'
          : 'MSA University does not list on-campus student housing in our official records. Please contact Student Affairs (Hotline 16672) for guidance on nearby 6th of October housing.',
        source: 'Guardrail',
      };
    }

    let bestItem = null;
    let bestScore = 0;

    for (const qa of state.data.qa_pairs) {
      const hay = normAr(qa.q + ' ' + qa.a);
      let hits = 0;
      for (const tok of qTokens) {
        if (hay.includes(tok)) hits++;
      }
      const ratio = hits / Math.max(1, qTokens.length);
      const langBonus = (isAr && qa.lang === 'ar') || (!isAr && qa.lang === 'en') ? 0.15 : 0;
      const score = ratio + langBonus + (hits >= 2 ? 0.15 : 0);
      if (hits >= 2 && score > bestScore) {
        bestScore = score;
        bestItem = { answer: qa.a, source: qa.src };
      }
    }

    if (bestScore >= 0.65 && bestItem) {
      return bestItem;
    }

    for (const ch of state.data.chunks) {
      const hay = normAr(ch.h + ' ' + ch.t);
      let hits = 0;
      for (const tok of qTokens) {
        if (hay.includes(tok)) hits++;
      }
      const ratio = hits / Math.max(1, qTokens.length);
      const score = ratio + (hits >= 2 ? 0.1 : 0);
      if (hits >= 2 && score > bestScore) {
        bestScore = score;
        const snippet = ch.t.length > 420 ? ch.t.slice(0, 420).trim() + '…' : ch.t;
        bestItem = { answer: snippet, source: ch.src };
      }
    }

    if (bestScore >= 0.65 && bestItem) {
      return bestItem;
    }

    return { answer: I18N[isAr ? 'ar' : 'en'].refuse, source: 'Guardrail' };
  }

  function retrieveTopPassages(raw, topK = 5) {
    const isAr = isArabicText(raw);
    const qNorm = normAr(raw);
    let expanded = qNorm;
    for (const [arTok, enTok] of Object.entries(AR_TO_EN_BRIDGE)) {
      if (qNorm.includes(arTok)) expanded += ' ' + enTok;
    }
    const stop = new Set(['the', 'is', 'are', 'in', 'at', 'of', 'to', 'a', 'an', 'for', 'and', 'or', 'on', 'do', 'does', 'what', 'where', 'how', 'can', 'i', 'msa', 'university', 'ما', 'هي', 'هو', 'في', 'عن', 'من', 'على', 'الي', 'ايه', 'هل', 'جامعه', 'الجامعه']);
    const qTokens = [...new Set((expanded.match(/[\u0621-\u065F]+|[a-z0-9]{2,}/g) || []).filter((t) => !stop.has(t)))];
    if (!qTokens.length) return [];

    const scored = [];
    for (const qa of state.data.qa_pairs) {
      const hay = normAr(qa.q + ' ' + qa.a);
      let hits = 0;
      for (const tok of qTokens) if (hay.includes(tok)) hits++;
      if (hits > 0) {
        const langBonus = (isAr && qa.lang === 'ar') || (!isAr && qa.lang === 'en') ? 0.15 : 0;
        scored.push({ score: hits / qTokens.length + langBonus, text: `Q: ${qa.q}\nA: ${qa.a}`, src: qa.src });
      }
    }
    for (const ch of state.data.chunks) {
      const hay = normAr(ch.h + ' ' + ch.t);
      let hits = 0;
      for (const tok of qTokens) if (hay.includes(tok)) hits++;
      if (hits > 0) {
        scored.push({ score: hits / qTokens.length, text: `[${ch.h}] ${ch.t}`, src: ch.src });
      }
    }
    // Also attach matching faculty tuition/study-plan summary if a faculty is mentioned
    const fKey = matchFacultyKey(qNorm);
    if (fKey && state.data.tuition[fKey]) {
      const t = state.data.tuition[fKey];
      scored.push({
        score: 1.4,
        text: `Official 2026/27 Tuition (${t.label_en}): Egyptian EGP A=${t.egyptian_egp.A.total}, B=${t.egyptian_egp.B.total}, C=${t.egyptian_egp.C.total}, D=${t.egyptian_egp.D.total}; Intl USD A=${t.international_usd.A.total}..D=${t.international_usd.D.total}; UK fee=${t.uk_fee || 'N/A'}.`,
        src: 'MSA_Tuition_Fees_and_Scholarships_Official.md',
      });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }

  async function queryCloudLlmWithRag(question, isAr) {
    const key = (state.aiApiKey || '').trim();
    if (!key || state.aiModel === 'instant') return null;

    const passages = retrieveTopPassages(question, 5);
    if (!passages.length || passages[0].score < 0.35) {
      return {
        answer: I18N[isAr ? 'ar' : 'en'].refuse,
        source: `${state.aiModel} · Guardrail`,
      };
    }

    const contextBlock = passages.map((p, i) => `(${i + 1}) [${p.src}] ${p.text}`).join('\n\n');
    const roleNote = state.role === 'parent'
      ? 'The user is a parent/guardian asking about MSA University.'
      : 'The user is a new MSA University student.';
    const sysPrompt =
      `You are Jarvis, the official bilingual campus assistant for MSA University (October University for Modern Sciences and Arts, 6th of October City, Egypt). ${roleNote}\n` +
      `Rules:\n1. Answer ONLY using the verified MSA University context below. Never invent facts, fees, dates, or policies.\n` +
      `2. If the context does not contain the answer, politely say it is not in your official MSA records and refer them to Hotline 16672 or info@msa.edu.eg.\n` +
      `3. Reply in ${isAr ? 'natural, warm Egyptian/Modern Arabic' : 'clear, concise English'}.\n` +
      `4. Keep answers structured, concise, and easy to read on a phone screen.\n\n` +
      `VERIFIED MSA CONTEXT:\n${contextBlock}`;

    try {
      if (state.aiModel.startsWith('gemini')) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(state.aiModel)}:generateContent?key=${encodeURIComponent(key)}`;
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sysPrompt }] },
            contents: [{ role: 'user', parts: [{ text: question }] }],
            generationConfig: { temperature: 0.15, maxOutputTokens: 520 },
          }),
        });
        if (!resp.ok) throw new Error(`Gemini HTTP ${resp.status}`);
        const data = await resp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return { answer: text, source: `${state.aiModel} · Cloud RAG (${passages[0].src})` };
        }
      } else if (state.aiModel.startsWith('gpt-')) {
        const resp = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify({
            model: state.aiModel,
            temperature: 0.15,
            max_tokens: 520,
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
          return { answer: text, source: `${state.aiModel} · Cloud RAG (${passages[0].src})` };
        }
      }
    } catch (err) {
      console.warn('Cloud LLM fallback to Instant MSA Engine:', err);
    }
    return null;
  }

  function pickBestVoice(isAr) {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const targetPrefix = isAr ? 'ar' : 'en';
    const matching = voices.filter((v) => (v.lang || '').toLowerCase().startsWith(targetPrefix));
    // Prefer high-quality neural / enhanced / Google / Apple Siri voices
    const preferred = matching.find((v) => /neural|natural|enhanced|google|siri|maged|tarik|salma|shakir/i.test(v.name));
    return preferred || matching[0] || null;
  }

  function speakText(text, isAr) {
    if (!state.ttsEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[•|]/g, ', ').slice(0, 480));
    u.lang = isAr ? 'ar-EG' : 'en-US';
    const best = pickBestVoice(isAr);
    if (best) u.voice = best;
    u.rate = 1.02;
    window.speechSynthesis.speak(u);
  }

  function appendMessage(role, text, meta = {}) {
    const box = $('chatMessages');
    const div = document.createElement('div');
    div.className = `msg ${role}${meta.thinking ? ' thinking' : ''}`;
    div.textContent = text;

    if (meta.links && meta.links.length) {
      const actions = document.createElement('div');
      actions.className = 'msg-actions';
      meta.links.forEach((l) => {
        const a = document.createElement('a');
        a.className = 'map-link-btn';
        a.href = l.url;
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

  async function handleUserQuestion(q) {
    const trimmed = q.trim();
    if (!trimmed) return;
    const isAr = isArabicText(trimmed);
    appendMessage('user', trimmed);

    // 1. Check fast deterministic verified answers (rooms, exact fees, official rules)
    const fastRes = answerQuestion(trimmed);
    const useCloud = Boolean(state.aiApiKey && state.aiModel !== 'instant');

    // If user enabled a Cloud Flagship LLM and the question isn't a direct room/external-uni block,
    // use Cloud RAG for complex or open-ended questions (keeping instant rooms & fast-path sub-10ms!)
    const isRoomOrGuard = fastRes && (fastRes.links?.length || fastRes.source === 'Guardrail' || fastRes.source === 'MSA_Rooms_and_Locations_Guide.md');
    const isSimpleFast = fastRes && fastRes.source !== 'Guardrail' && trimmed.split(/\s+/).length <= 8;

    if (useCloud && !isRoomOrGuard && !isSimpleFast) {
      const thinkingEl = appendMessage(
        'bot',
        isAr ? `جارٍ التفكير عبر ${state.aiModel}...` : `Thinking with ${state.aiModel}...`,
        { thinking: true }
      );
      const cloudRes = await queryCloudLlmWithRag(trimmed, isAr);
      thinkingEl.remove();
      if (cloudRes) {
        appendMessage('bot', cloudRes.answer, { source: cloudRes.source });
        speakText(cloudRes.answer, isArabicText(cloudRes.answer));
        return;
      }
    }

    if (fastRes) {
      appendMessage('bot', fastRes.answer, { source: fastRes.source, links: fastRes.links });
      speakText(fastRes.answer, isArabicText(fastRes.answer));
    }
  }

  function updateModelBadge() {
    const el = $('activeModelLabel');
    if (!el) return;
    if (state.aiApiKey && state.aiModel !== 'instant') {
      el.textContent = state.aiModel === 'gemini-2.5-flash'
        ? 'Gemini 2.5 Flash'
        : state.aiModel === 'gemini-2.5-pro'
          ? 'Gemini 2.5 Pro'
          : 'GPT-4o mini';
    } else {
      el.textContent = state.lang === 'ar' ? 'محرك MSA الذكي' : 'MSA Smart AI';
    }
  }

  function setupAiSettingsModal() {
    const modal = $('aiModal');
    const sel = $('aiModelSelect');
    const keyInput = $('aiApiKey');
    sel.value = state.aiModel;
    keyInput.value = state.aiApiKey;

    $('btnAiSettings').addEventListener('click', () => {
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

  function renderQuickChips() {
    const wrap = $('quickChips');
    wrap.innerHTML = '';
    const chips = QUICK_CHIPS[state.role][state.lang];
    chips.forEach((label) => {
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
        ? isAr
          ? `الحد الأدنى: ${scoreHit.eg}%`
          : `Min: ${scoreHit.eg}%`
        : isAr
          ? 'الحد الأدنى: 55%'
          : 'Min: 55%';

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
    document.querySelectorAll('.svg-wing').forEach((el) => el.classList.remove('highlight'));
    const target = document.getElementById(`wing-${wingId}`);
    if (target) target.classList.add('highlight');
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
    $('installTopLabel').textContent = t.installTop;
    $('iosModalTitle').textContent = t.iosTitle;
    $('iosStepsList').innerHTML = t.iosSteps.map((s) => `<li>${s}</li>`).join('');
    $('btnIosDone').textContent = t.iosDone;
    $('btnTtsToggle').innerHTML = `${state.ttsEnabled ? '🔊' : '🔇'} <span>${state.ttsEnabled ? t.voiceOn : t.voiceOff}</span>`;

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
    const t = I18N[state.lang];
    appendMessage('bot', state.role === 'parent' ? t.welcomeParent : t.welcomeStudent);
  }

  function setupInstallExperience() {
    const params = new URLSearchParams(window.location.search);
    const forcedPlatform = (params.get('platform') || '').toLowerCase();
    const ua = navigator.userAgent || '';
    const isIOS = forcedPlatform === 'ios' || /iPad|iPhone|iPod/.test(ua);
    const isAndroid = forcedPlatform === 'android' || /Android/i.test(ua);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    const banner = $('installBanner');
    const topBtn = $('btnInstallTop');
    const actionBtn = $('btnInstallAction');

    if (isStandalone) return;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredPrompt = e;
      banner.classList.remove('hidden');
      topBtn.classList.remove('hidden');
      $('installBadge').textContent = isAndroid ? 'ANDROID' : 'APP';
      $('installHeading').textContent = state.lang === 'ar' ? 'ثبّت تطبيق MSA Jarvis على جهازك' : 'Install MSA Jarvis App (1-Tap)';
      $('installDesc').textContent = state.lang === 'ar' ? 'يعمل سريعاً وحتى بدون إنترنت على أندرويد واللاب توب.' : 'Fast home-screen app that works online & offline.';
    });

    if (isIOS) {
      banner.classList.remove('hidden');
      topBtn.classList.remove('hidden');
      $('installBadge').textContent = 'APPLE iOS';
      $('installHeading').textContent = state.lang === 'ar' ? 'إضافة التطبيق لشاشة الآيفون / الآيباد' : 'Install MSA Jarvis on iPhone / iPad';
      $('installDesc').textContent = state.lang === 'ar' ? 'اضغط Share (↑) ثم Add to Home Screen.' : 'Tap Share (↑) → Add to Home Screen in Safari.';
      actionBtn.textContent = state.lang === 'ar' ? 'الخطوات' : 'How to Install';
    } else if (forcedPlatform === 'android' || isAndroid) {
      banner.classList.remove('hidden');
      topBtn.classList.remove('hidden');
      $('installBadge').textContent = 'ANDROID';
      $('installHeading').textContent = state.lang === 'ar' ? 'ثبّت تطبيق MSA Jarvis على أندرويد' : 'Install MSA Jarvis on Android';
      $('installDesc').textContent = state.lang === 'ar' ? 'اضغط تثبيت أو من قائمة Chrome اختر Add to Home screen.' : 'Tap Install, or Chrome Menu (⋮) → Install App.';
    }

    async function triggerInstall() {
      if (state.deferredPrompt) {
        state.deferredPrompt.prompt();
        await state.deferredPrompt.userChoice;
        state.deferredPrompt = null;
        banner.classList.add('hidden');
        topBtn.classList.add('hidden');
      } else if (isIOS) {
        $('iosModal').classList.remove('hidden');
      } else {
        alert(
          state.lang === 'ar'
            ? 'لتثبيت التطبيق: افتح قائمة المتصفح (⋮) واختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".'
            : 'To install the app: open your browser menu (⋮) and choose "Install App" or "Add to Home Screen".'
        );
      }
    }

    actionBtn.addEventListener('click', triggerInstall);
    topBtn.addEventListener('click', triggerInstall);
    $('btnDismissInstall').addEventListener('click', () => banner.classList.add('hidden'));
    $('btnCloseIos').addEventListener('click', () => $('iosModal').classList.add('hidden'));
    $('btnIosDone').addEventListener('click', () => $('iosModal').classList.add('hidden'));
  }

  function setupVoiceMic() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const micBtn = $('btnMic');
    if (!SpeechRec) {
      micBtn.title = 'Voice input not supported in this browser';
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
      rec.maxAlternatives = 1;
      state.recognition = rec;
      state.isRecording = true;
      micBtn.classList.add('recording');

      rec.onresult = (ev) => {
        const transcript = ev.results[0][0].transcript;
        $('chatInput').value = transcript;
        handleUserQuestion(transcript);
        $('chatInput').value = '';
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
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    const res = await fetch('./data/msa_knowledge.json');
    state.data = await res.json();

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.getAttribute('data-tab') === target));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${target}`));
      });
    });

    // Role switch (Student vs Parent)
    document.querySelectorAll('.role-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.role = btn.getAttribute('data-role');
        document.querySelectorAll('.role-pill').forEach((b) => b.classList.toggle('active', b.getAttribute('data-role') === state.role));
        renderQuickChips();
        resetWelcome();
      });
    });

    // Language switch
    $('btnLang').addEventListener('click', () => {
      state.lang = state.lang === 'en' ? 'ar' : 'en';
      applyLanguage();
      resetWelcome();
    });

    // Theme switch
    $('btnTheme').addEventListener('click', () => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', state.theme);
      $('btnTheme').textContent = state.theme === 'light' ? '🌙' : '☀️';
    });

    // TTS Toggle
    $('btnTtsToggle').addEventListener('click', () => {
      state.ttsEnabled = !state.ttsEnabled;
      if (!state.ttsEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
      $('btnTtsToggle').classList.toggle('on', state.ttsEnabled);
      applyLanguage();
    });

    // Clear Chat
    $('btnClearChat').addEventListener('click', resetWelcome);

    // Chat submit
    $('chatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('chatInput');
      handleUserQuestion(input.value);
      input.value = '';
    });

    // Tuition controls
    $('facultySelect').addEventListener('change', renderTuitionCard);
    document.querySelectorAll('.cur-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.currency = btn.getAttribute('data-cur');
        document.querySelectorAll('.cur-btn').forEach((b) => b.classList.toggle('active', b.getAttribute('data-cur') === state.currency));
        renderTuitionCard();
      });
    });

    // Room finder
    $('roomForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('roomInput').value.trim();
      if (!val) return;
      const hit = locateRoom(val, state.lang === 'ar');
      const box = $('roomResult');
      box.classList.remove('hidden');
      if (hit) {
        highlightWing(hit.wing);
        const links = buildMapLinks(hit.gpsKey);
        box.innerHTML = `<strong>${hit.answer}</strong><div class="msg-actions">${links
          .map((l) => `<a class="map-link-btn" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label}</a>`)
          .join('')}</div>`;
      } else {
        box.innerHTML = `<span>${state.lang === 'ar' ? 'لم أجد هذا الرمز. جرّب مثل: C111، D116، B205، K108، SSB.' : 'Room code not recognized. Try e.g. C111, D116, B205, K108, or SSB.'}</span>`;
      }
    });

    // Interactive SVG wing clicks
    document.querySelectorAll('.svg-wing').forEach((el) => {
      el.addEventListener('click', () => {
        const w = el.getAttribute('data-wing');
        highlightWing(w);
        const query = w === 'ADM' ? 'admission office' : w === 'SSB' ? 'SSB' : `wing ${w}`;
        $('roomInput').value = w;
        const hit = w === 'ADM'
          ? {
              gpsKey: 'arts',
              answer: state.lang === 'ar'
                ? 'مكتب القبول (Admission Office) في جهة الآداب والعلوم الإنسانية (جناحا A و B) لتسليم الأوراق الأصلية.'
                : 'MSA Admission Office is on the Arts & Humanities side (Wings A & B) for submitting original admission papers.',
            }
          : locateRoom(query, state.lang === 'ar');
        if (hit) {
          const box = $('roomResult');
          box.classList.remove('hidden');
          const links = buildMapLinks(hit.gpsKey);
          box.innerHTML = `<strong>${hit.answer}</strong><div class="msg-actions">${links
            .map((l) => `<a class="map-link-btn" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label}</a>`)
            .join('')}</div>`;
        }
      });
    });

    setupVoiceMic();
    setupInstallExperience();
    setupAiSettingsModal();
    applyLanguage();
    resetWelcome();
  }

  init().catch((err) => {
    console.error(err);
    $('chatMessages').innerHTML = '<div class="msg bot">Failed to load MSA knowledge base. Please reload.</div>';
  });
})();
