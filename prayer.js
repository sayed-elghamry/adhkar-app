// مواقيت الصلاة + منبّه لكل صلاة + اتجاه القبلة. يعتمد على مكتبة adhan (تُحمَّل في index.html).
(function () {
  'use strict';
  var A = window.adhan;
  var AR = function (n) { return window.I18N ? I18N.digits(n) : String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var NAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  var ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var ALARMABLE = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var METHODS = [
    ['Egyptian', 'الهيئة المصرية العامة للمساحة'],
    ['UmmAlQura', 'أم القرى (مكة المكرمة)'],
    ['MuslimWorldLeague', 'رابطة العالم الإسلامي'],
    ['Karachi', 'جامعة العلوم الإسلامية بكراتشي'],
    ['Dubai', 'دبي'],
    ['Kuwait', 'الكويت'],
    ['Qatar', 'قطر'],
    ['MoonsightingCommittee', 'لجنة رؤية الهلال'],
    ['NorthAmerica', 'أمريكا الشمالية (ISNA)'],
    ['Turkey', 'تركيا'],
    ['Gulf', 'الخليج (البحرين وعُمان)'],
    ['Morocco', 'المملكة المغربية'],
    ['Singapore', 'ماليزيا وإندونيسيا وسنغافورة'],
    ['Tehran', 'طهران']
  ];
  var COUNTRY = { EG: 'مصر', SA: 'السعودية', AE: 'الإمارات', QA: 'قطر', KW: 'الكويت', BH: 'البحرين', OM: 'عُمان', YE: 'اليمن', IQ: 'العراق', JO: 'الأردن', PS: 'فلسطين', LB: 'لبنان', SY: 'سوريا', SD: 'السودان', LY: 'ليبيا', TN: 'تونس', DZ: 'الجزائر', MA: 'المغرب', MR: 'موريتانيا', SO: 'الصومال', DJ: 'جيبوتي', TR: 'تركيا', PK: 'باكستان', IN: 'الهند', BD: 'بنجلاديش', ID: 'إندونيسيا', MY: 'ماليزيا', SG: 'سنغافورة', IR: 'إيران', GB: 'بريطانيا', FR: 'فرنسا', DE: 'ألمانيا', NL: 'هولندا', BE: 'بلجيكا', IT: 'إيطاليا', ES: 'إسبانيا', AT: 'النمسا', SE: 'السويد', GR: 'اليونان', RU: 'روسيا', US: 'أمريكا', CA: 'كندا', AU: 'أستراليا' };
  // الطريقة الرسمية المعتمدة في كل بلد
  var METHOD_CC = { SA: 'UmmAlQura', AE: 'Dubai', KW: 'Kuwait', QA: 'Qatar', BH: 'Gulf', OM: 'Gulf',
    EG: 'Egyptian', SD: 'Egyptian', LY: 'Egyptian', SY: 'Egyptian', LB: 'Egyptian', IQ: 'Egyptian', JO: 'Egyptian', PS: 'Egyptian', YE: 'Egyptian', SO: 'Egyptian', DJ: 'Egyptian',
    TN: 'MuslimWorldLeague', DZ: 'MuslimWorldLeague', MR: 'MuslimWorldLeague', MA: 'Morocco', TR: 'Turkey',
    PK: 'Karachi', IN: 'Karachi', BD: 'Karachi', ID: 'Singapore', MY: 'Singapore', SG: 'Singapore', IR: 'Tehran',
    US: 'NorthAmerica', CA: 'NorthAmerica', GB: 'MoonsightingCommittee', FR: 'MoonsightingCommittee', DE: 'MoonsightingCommittee', NL: 'MoonsightingCommittee',
    BE: 'MoonsightingCommittee', IT: 'MoonsightingCommittee', ES: 'MoonsightingCommittee', AT: 'MoonsightingCommittee', SE: 'MoonsightingCommittee', GR: 'MuslimWorldLeague', RU: 'MuslimWorldLeague', AU: 'MuslimWorldLeague' };
  function dist(a1, o1, a2, o2) {
    var r = Math.PI / 180, x = Math.sin((a2 - a1) * r / 2), y = Math.sin((o2 - o1) * r / 2);
    return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a1 * r) * Math.cos(a2 * r) * y * y));
  }
  function nearest(lat, lng) {
    var best = null, bd = 1e9;
    CITIES.forEach(function (c) { var d = dist(lat, lng, c[1], c[2]); if (d < bd) { bd = d; best = c; } });
    return { c: best, km: bd };
  }
  // يطبّق طريقة البلد تلقائيًا (إلا لو المستخدم اختار طريقة بنفسه)
  function autoMethod(p) {
    if (p.lat == null) return;
    if (!p.cc) { var n = nearest(p.lat, p.lng); if (n.c && n.km < 400) p.cc = n.c[3]; }
    if (p.methodAuto !== false && p.cc && METHOD_CC[p.cc]) p.method = METHOD_CC[p.cc];
  }
  // [الاسم، خط العرض، خط الطول، رمز الدولة]
  var CITIES = [
    // مصر
    ['القاهرة', 30.0444, 31.2357, 'EG'], ['الجيزة', 30.0131, 31.2089, 'EG'], ['الإسكندرية', 31.2001, 29.9187, 'EG'],
    ['المنصورة', 31.0409, 31.3785, 'EG'], ['طنطا', 30.7865, 31.0004, 'EG'], ['الزقازيق', 30.5877, 31.502, 'EG'],
    ['شبين الكوم', 30.5503, 31.0106, 'EG'], ['بنها', 30.4659, 31.1848, 'EG'], ['دمنهور', 31.0341, 30.4682, 'EG'],
    ['كفر الشيخ', 31.1107, 30.9388, 'EG'], ['دمياط', 31.4165, 31.8133, 'EG'], ['بورسعيد', 31.2653, 32.3019, 'EG'],
    ['الإسماعيلية', 30.5965, 32.2715, 'EG'], ['السويس', 29.9668, 32.5498, 'EG'], ['الفيوم', 29.3084, 30.8428, 'EG'],
    ['بني سويف', 29.0661, 31.0994, 'EG'], ['المنيا', 28.0871, 30.7618, 'EG'], ['أسيوط', 27.1783, 31.1859, 'EG'],
    ['سوهاج', 26.5591, 31.6957, 'EG'], ['قنا', 26.1551, 32.716, 'EG'], ['الأقصر', 25.6872, 32.6396, 'EG'],
    ['أسوان', 24.0889, 32.8998, 'EG'], ['الغردقة', 27.2579, 33.8116, 'EG'], ['مرسى مطروح', 31.3543, 27.2373, 'EG'],
    ['العريش', 31.1316, 33.7984, 'EG'], ['شرم الشيخ', 27.9158, 34.33, 'EG'], ['الخارجة', 25.4390, 30.5586, 'EG'],
    ['العاشر من رمضان', 30.2967, 31.7433, 'EG'], ['السادس من أكتوبر', 29.9285, 30.9188, 'EG'], ['المحلة الكبرى', 30.9697, 31.1681, 'EG'],
    // السعودية
    ['مكة المكرمة', 21.3891, 39.8579, 'SA'], ['المدينة المنورة', 24.5247, 39.5692, 'SA'], ['الرياض', 24.7136, 46.6753, 'SA'],
    ['جدة', 21.4858, 39.1925, 'SA'], ['الطائف', 21.2703, 40.4158, 'SA'], ['الدمام', 26.4207, 50.0888, 'SA'],
    ['الخبر', 26.2172, 50.1971, 'SA'], ['الأحساء', 25.3833, 49.5864, 'SA'], ['الجبيل', 27.0046, 49.6460, 'SA'],
    ['القصيم (بريدة)', 26.3260, 43.9750, 'SA'], ['حائل', 27.5114, 41.7208, 'SA'], ['تبوك', 28.3835, 36.5662, 'SA'],
    ['أبها', 18.2164, 42.5053, 'SA'], ['خميس مشيط', 18.3060, 42.7297, 'SA'], ['جازان', 16.8892, 42.5511, 'SA'],
    ['نجران', 17.5656, 44.2289, 'SA'], ['الباحة', 20.0129, 41.4677, 'SA'], ['ينبع', 24.0895, 38.0618, 'SA'],
    ['عرعر', 30.9753, 41.0381, 'SA'], ['سكاكا', 29.9697, 40.2064, 'SA'], ['حفر الباطن', 28.4342, 45.9636, 'SA'],
    // الخليج
    ['دبي', 25.2048, 55.2708, 'AE'], ['أبوظبي', 24.4539, 54.3773, 'AE'], ['الشارقة', 25.3463, 55.4209, 'AE'],
    ['العين', 24.2075, 55.7447, 'AE'], ['رأس الخيمة', 25.8007, 55.9762, 'AE'],
    ['الدوحة', 25.2854, 51.531, 'QA'], ['الكويت', 29.3759, 47.9774, 'KW'], ['الجهراء', 29.3375, 47.6581, 'KW'],
    ['المنامة', 26.2285, 50.586, 'BH'], ['مسقط', 23.588, 58.3829, 'OM'], ['صلالة', 17.0151, 54.0924, 'OM'],
    // اليمن والعراق والشام
    ['صنعاء', 15.3694, 44.191, 'YE'], ['عدن', 12.7855, 45.0187, 'YE'], ['المكلا', 14.5425, 49.1242, 'YE'],
    ['بغداد', 33.3152, 44.3661, 'IQ'], ['البصرة', 30.5085, 47.7804, 'IQ'], ['الموصل', 36.3350, 43.1189, 'IQ'], ['أربيل', 36.1911, 44.0092, 'IQ'],
    ['عمّان', 31.9454, 35.9284, 'JO'], ['إربد', 32.5556, 35.8500, 'JO'], ['العقبة', 29.5320, 35.0063, 'JO'],
    ['القدس', 31.7683, 35.2137, 'PS'], ['غزة', 31.5017, 34.4668, 'PS'], ['نابلس', 32.2211, 35.2544, 'PS'], ['الخليل', 31.5326, 35.0998, 'PS'],
    ['بيروت', 33.8938, 35.5018, 'LB'], ['طرابلس (لبنان)', 34.4367, 35.8497, 'LB'],
    ['دمشق', 33.5138, 36.2765, 'SY'], ['حلب', 36.2021, 37.1343, 'SY'], ['حمص', 34.7324, 36.7137, 'SY'],
    // أفريقيا العربية
    ['الخرطوم', 15.5007, 32.5599, 'SD'], ['بورتسودان', 19.6158, 37.2164, 'SD'],
    ['طرابلس', 32.8872, 13.1913, 'LY'], ['بنغازي', 32.1194, 20.0868, 'LY'],
    ['تونس', 36.8065, 10.1815, 'TN'], ['صفاقس', 34.7406, 10.7603, 'TN'],
    ['الجزائر', 36.7538, 3.0588, 'DZ'], ['وهران', 35.6971, -0.6308, 'DZ'], ['قسنطينة', 36.3650, 6.6147, 'DZ'],
    ['الرباط', 34.0209, -6.8416, 'MA'], ['الدار البيضاء', 33.5731, -7.5898, 'MA'], ['مراكش', 31.6295, -7.9811, 'MA'], ['فاس', 34.0181, -5.0078, 'MA'], ['طنجة', 35.7595, -5.8340, 'MA'],
    ['نواكشوط', 18.0735, -15.9582, 'MR'], ['مقديشو', 2.0469, 45.3182, 'SO'], ['جيبوتي', 11.5721, 43.1456, 'DJ'],
    // تركيا وآسيا
    ['إسطنبول', 41.0082, 28.9784, 'TR'], ['أنقرة', 39.9334, 32.8597, 'TR'],
    ['كراتشي', 24.8607, 67.0011, 'PK'], ['لاهور', 31.5204, 74.3587, 'PK'], ['إسلام آباد', 33.6844, 73.0479, 'PK'],
    ['دلهي', 28.6139, 77.209, 'IN'], ['مومباي', 19.076, 72.8777, 'IN'], ['دكا', 23.8103, 90.4125, 'BD'],
    ['جاكرتا', -6.2088, 106.8456, 'ID'], ['كوالالمبور', 3.139, 101.6869, 'MY'], ['سنغافورة', 1.3521, 103.8198, 'SG'],
    ['طهران', 35.6892, 51.389, 'IR'],
    // أوروبا وأمريكا
    ['لندن', 51.5074, -0.1278, 'GB'], ['مانشستر', 53.4808, -2.2426, 'GB'], ['باريس', 48.8566, 2.3522, 'FR'],
    ['برلين', 52.52, 13.405, 'DE'], ['فرانكفورت', 50.1109, 8.6821, 'DE'], ['أمستردام', 52.3676, 4.9041, 'NL'],
    ['بروكسل', 50.8503, 4.3517, 'BE'], ['روما', 41.9028, 12.4964, 'IT'], ['ميلانو', 45.4642, 9.19, 'IT'],
    ['مدريد', 40.4168, -3.7038, 'ES'], ['فيينا', 48.2082, 16.3738, 'AT'], ['ستوكهولم', 59.3293, 18.0686, 'SE'],
    ['أثينا', 37.9838, 23.7275, 'GR'], ['موسكو', 55.7558, 37.6173, 'RU'],
    ['نيويورك', 40.7128, -74.006, 'US'], ['شيكاغو', 41.8781, -87.6298, 'US'], ['لوس أنجلوس', 34.0522, -118.2437, 'US'],
    ['هيوستن', 29.7604, -95.3698, 'US'], ['ديترويت', 42.3314, -83.0458, 'US'], ['تورونتو', 43.6532, -79.3832, 'CA'],
    ['مونتريال', 45.5017, -73.5673, 'CA'], ['سيدني', -33.8688, 151.2093, 'AU']
  ];

  // نص إشعار دخول الوقت لكل صلاة
  var ADHAN_TXT = {
    fajr: 'ابدأ يومك بين يدي الله. «ركعتا الفجر خيرٌ من الدنيا وما فيها» (رواه مسلم)',
    dhuhr: 'استرح من عناء يومك بالصلاة. «أرِحنا بها يا بلال» (رواه أبو داود)',
    asr: 'حافظ على الصلاة الوسطى. «من صلى البردين دخل الجنة» (متفق عليه)',
    maghrib: 'بادر بصلاة المغرب. «لا تزال أمتي بخير ما لم يؤخروا المغرب حتى تشتبك النجوم» (رواه أبو داود)',
    isha: 'اجعل ختام يومك بين يدي الرحمن. «من صلى العشاء في جماعة فكأنما قام نصف الليل» (رواه مسلم)'
  };
  var IFTAR_TXT = 'حان وقت الإفطار 🌙 «ذهب الظمأ، وابتلّت العروق، وثبت الأجر إن شاء الله» (رواه أبو داود)';
  var ctx = null;
  function P() {
    var S = ctx.S;
    S.prayer = S.prayer || { lat: null, lng: null, place: '', method: 'Egyptian', madhab: 'shafi', alarms: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true }, on: false };
    return S.prayer;
  }

  function params(p) {
    var m;
    if (p.method === 'Gulf') { m = A.CalculationMethod.Other(); m.fajrAngle = 19.5; m.ishaInterval = 90; }
    else if (p.method === 'Morocco') { m = A.CalculationMethod.Other(); m.fajrAngle = 19; m.ishaAngle = 17; }
    else m = (A.CalculationMethod[p.method] || A.CalculationMethod.Egyptian)();
    m.madhab = p.madhab === 'hanafi' ? A.Madhab.Hanafi : A.Madhab.Shafi;
    return m;
  }
  function timesFor(p, date) {
    var t = new A.PrayerTimes(new A.Coordinates(p.lat, p.lng), date, params(p));
    // أم القرى: العشاء بعد المغرب بساعتين في رمضان بدل ساعة ونص
    if (p.method === 'UmmAlQura' && hijriMD(date)[0] === 9) t.isha = new Date(t.maghrib.getTime() + 120 * 60000);
    return t;
  }
  function fmt(d) {
    var h = d.getHours(), m = d.getMinutes();
    return AR((h % 12 || 12) + ':' + String(m).padStart(2, '0')) + ' ' + (h >= 12 ? 'م' : 'ص');
  }
  // تعديل يدوي للتاريخ الهجري (±٢ يوم) ليوافق رؤية الهلال في بلد المستخدم
  var UQ = null;
  function uq(d) { // [الشهر، اليوم] بتقويم أم القرى من غير أي تعديل
    try {
      if (!UQ) UQ = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { month: 'numeric', day: 'numeric' });
      var m = 0, dd = 0;
      UQ.formatToParts(d).forEach(function (x) { if (x.type === 'month') m = +x.value; if (x.type === 'day') dd = +x.value; });
      return [m, dd];
    } catch (e) { return [0, 0]; }
  }
  function sets() { return (ctx && ctx.S && ctx.S.settings) || {}; }
  function noon(d, k) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + (k || 0), 12); }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parseD(s) { var a = String(s).split('-'); return new Date(+a[0], a[1] - 1, +a[2], 12); }
  function dayDiff(a, b) { return Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5); }
  function adjD(d) {
    var a = sets().hijriAdj | 0;
    return a ? new Date(d.getTime() + a * 864e5) : d;
  }
  // رمضان بعد ثبوت الرؤية: {start:'2027-02-08', len:29|30, ok} يثبّت بداية الشهر ونهايته، ويمشي على كل التواريخ من شعبان لشوال
  function fixMD(d) {
    var f = sets().ramFix; if (!f || !f.start) return null;
    var n = dayDiff(d, parseD(f.start));
    var late = f.base ? dayDiff(parseD(f.start), parseD(f.base)) : 0; // تأخرت البداية عن الحساب بكام يوم
    if (n < (late > 0 ? -29 : -3) || n > f.len + 27) return null;
    if (n >= 0 && n < f.len) return [9, n + 1];
    if (n >= f.len) return [10, n - f.len + 1];
    var m = uq(adjD(late > 0 ? noon(d, -late) : d)); // الأيام اللي قبل البداية تفضل شعبان
    return m[0] === 9 ? [8, 30] : m;
  }
  function hijriMD(d) { return fixMD(d) || uq(adjD(d)); }
  function hijriDay(d) { return hijriMD(d)[1]; }
  // نص التاريخ الهجري كامل، متوافق مع hijriMD
  function hijriStr(loc, d) {
    try {
      var f = new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long', year: 'numeric' });
      var w = fixMD(d); if (!w) return f.format(adjD(d));
      var near = null;
      for (var k = 0; k <= 4; k++) for (var g = -1; g <= 1; g += 2) {
        var x = new Date(d.getTime() + k * g * 864e5), m = uq(x);
        if (m[0] === w[0]) { if (m[1] === w[1]) return f.format(x); near = near || x; }
      }
      if (!near) return f.format(adjD(d));
      // يوم ٣٠ في شهر حسابه ٢٩: نفس الشهر والسنة ونبدّل رقم اليوم
      var nf = new Intl.NumberFormat(/nu-latn/.test(loc) || /^en/.test(loc) ? 'en' : 'ar-EG');
      return f.formatToParts(near).map(function (p) { return p.type === 'day' ? nf.format(w[1]) : p.value; }).join('');
    } catch (e) { return ''; }
  }
  /** رمضان الحالي أو القادم: {start, len, eid, ok}. يفضل يرجّع رمضان اللي خلص لحد ٣ شوال */
  function ramadan(now) {
    now = noon(now || new Date());
    var md = hijriMD(now), s;
    if (md[0] === 9) s = noon(now, 1 - md[1]);
    else if (md[0] === 10 && md[1] <= 3) { s = noon(now, -md[1]); s = noon(s, 1 - hijriMD(s)[1]); }
    else {
      var ahead = (9 - md[0] + 12) % 12 || 12;
      var g = noon(now, Math.round(ahead * 29.53) - md[1] + 1);
      for (var k = -6; k <= 6 && !s; k++) { var x = noon(g, k), m = hijriMD(x); if (m[0] === 9 && m[1] === 1) s = x; }
      if (!s) return null;
    }
    var len = 29; if (hijriMD(noon(s, 29))[0] === 9) len = 30;
    var f = sets().ramFix;
    return { start: s, len: len, eid: noon(s, len), ok: !!(f && f.ok && f.start === ymd(s)) };
  }
  // أيام يحرم صيامها: العيدان وأيام التشريق
  function noFast(md) { return (md[0] === 10 && md[1] === 1) || (md[0] === 12 && md[1] >= 10 && md[1] <= 13); }
  function hijri(d) { return hijriStr(window.LANG === 'en' ? 'en-u-ca-islamic-umalqura' : 'ar-EG-u-ca-islamic-umalqura', d); }

  /** الصلاة القادمة: {key, name, at} */
  function nextPrayer(p) {
    if (p.lat == null) return null;
    var now = new Date();
    var t = timesFor(p, now);
    for (var i = 0; i < ORDER.length; i++) {
      var k = ORDER[i];
      if (k !== 'sunrise' && t[k] > now) return { key: k, name: NAMES[k], at: t[k] };
    }
    var tm = new Date(now); tm.setDate(tm.getDate() + 1);
    var t2 = timesFor(p, tm);
    return { key: 'fajr', name: NAMES.fajr, at: t2.fajr };
  }

  /** أرسل مواقيت ٦٠ يومًا لمنبّه أندرويد */
  // الجرس في ودجت المواقيت يغيّر صوت الأذان: نقرأه أولاً حتى لا نلغيه
  function syncAlarms() {
    var R = ctx.R;
    if (!R || !R.setPrayerAlarms) return Promise.resolve();
    if (!R.adhanState) return syncAlarms0();
    return R.adhanState().then(function (r) {
      if (r && r.changed) { ctx.S.settings = ctx.S.settings || {}; ctx.S.settings.adhan = !!r.adhan; ctx.persist(); }
    }).catch(function () {}).then(syncAlarms0);
  }
  // متى ينتهي وقت كل تذكير (النوع أو رقم الملاحظة) ← أول موعد من المذكورين بعده
  var UNTIL = {
    morning: ['dhuhr'], evening: ['isha'], prefajr: ['fajr'],
    1: ['dhuhr'], 2: ['maghrib'], 3: ['fajr'], 4: ['fajr'], 5: ['maghrib'], 8: ['fajr'], 9: ['maghrib'], 11: ['fajr'], 12: ['maghrib'], 13: ['sunrise']
  };
  /** x لكل تنبيه = الوقت الذي يختفي عنده الإشعار. الأذان (وما ليس في الجدول) ينتهي بدخول الموعد التالي. */
  function setExpiry(list, loc, from) {
    var marks = [];
    for (var i = 0; i < 62; i++) {
      var t = timesFor(loc, new Date(from.getFullYear(), from.getMonth(), from.getDate() + i, 12));
      ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(function (k) { marks.push({ k: k, t: t[k].getTime() }); });
    }
    list.forEach(function (e) {
      var keys = UNTIL[e.kind === 'note' ? e.id : e.kind];
      // المناسبات: تذكير المساء حتى الفجر، وتذكير الصباح حتى المغرب
      if (e.kind === 'note' && e.id === 6) keys = new Date(e.t).getHours() >= 18 ? ['fajr'] : ['maghrib'];
      var m = marks.find(function (b) { return b.t > e.t && (!keys || keys.indexOf(b.k) >= 0); });
      if (m) e.x = m.t;
      // وقت الصباح ممكن يختاره المستخدم بعد الظهر: ساعة واحدة
      if (e.kind === 'morning' && m && m.t - e.t > 12 * 36e5) e.x = e.t + 36e5;
    });
  }
  function syncAlarms0() {
    var p = P(), R = ctx.R;
    var st = ctx.S.settings || {};
    var mOn = st.mAlarm !== false, eOn = st.eAlarm !== false, mAt = st.mAt == null ? 360 : st.mAt;
    // بدون موقع: نحسب المغرب على القاهرة حتى يعمل تنبيه أذكار المساء
    var loc = p.lat == null ? { lat: 30.0444, lng: 31.2357, method: p.method, madhab: p.madhab } : p;
    var list = [], d = new Date(), now = Date.now();
    var hasLoc = p.lat != null, imsakMin = st.imsakMin == null ? 10 : st.imsakMin, ram = ramadan();
    for (var i = 0; i < 60; i++) {
      var day = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12);
      var t = timesFor(loc, day), inRam = hijriMD(day)[0] === 9;
      if (p.on && p.lat != null) ALARMABLE.forEach(function (k) {
        if (p.alarms[k] && t[k].getTime() > now) list.push({ t: t[k].getTime(), name: NAMES[k], text: inRam && k === 'maghrib' && st.iftar !== false ? IFTAR_TXT : ADHAN_TXT[k], voice: window.Muezzin ? Muezzin.voiceFor(st, k) : '', silent: window.Muezzin ? Muezzin.silent(st, k) : false });
        // تنبيه قبل الصلاة بدقائق (افتراضي ٥)
        var pre = st.prePrayer == null ? 5 : st.prePrayer, pt = t[k].getTime() - pre * 60000;
        // في رمضان: تنبيه الإمساك ودعاء ما قبل المغرب يغنيان عن التنبيه لو نفس الدقيقة
        if (inRam && ((k === 'fajr' && st.imsak !== false && pre === imsakMin) || (k === 'maghrib' && st.iftarDua !== false && pre === 10))) pre = 0;
        if (pre && p.alarms[k] && pt > now) list.push({ t: pt, kind: 'note', id: 7, name: NAMES[k] + ' ⏳', text: 'أقل من ' + AR(pre) + ' دقائق تفصل عن موعد صلاة ' + NAMES[k], open: 'times' });
      });
      var mt = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, Math.floor(mAt / 60), mAt % 60).getTime();
      if (mOn && mt > now) list.push({ t: mt, name: 'أذكار الصباح', kind: 'morning' });
      var et = t.maghrib.getTime() - 15 * 60000;
      if (eOn && et > now) list.push({ t: et, name: 'أذكار المساء', kind: 'evening' });
      // صلاة الضحى: بعد الشروق بعدد دقائق يختاره المستخدم
      var dt = t.sunrise.getTime() + (st.duhaMin == null ? 20 : st.duhaMin) * 60000;
      if (st.duha !== false && dt > now) list.push({ t: dt, kind: 'note', id: 1, name: 'صلاة الضحى ☀', text: 'دخل وقت صلاة الضحى. «ويُجزئ من ذلك ركعتان يركعهما من الضحى» (رواه مسلم)' });
      // منبّه قبل الفجر (اختياري): ٥ أو ١٠ أو ١٥ دقيقة
      if (st.preFajr) { var pf = t.fajr.getTime() - st.preFajr * 60000; if (pf > now) list.push({ t: pf, kind: 'prefajr', name: 'استيقظ لصلاة الفجر', text: 'باقي ' + AR(st.preFajr) + ' دقائق على أذان الفجر. «الصلاة خير من النوم»' }); }
      var dow = day.getDay();
      // الجمعة: سورة الكهف والصلاة على النبي
      var ft = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 9, 0).getTime();
      var HADITH = 'قال رسول الله ﷺ: «أكثروا الصلاة عليَّ يوم الجمعة وليلة الجمعة، فمن صلى عليَّ صلاةً صلى الله عليه بها عشرًا» (رواه البيهقي، وحسّنه الألباني)';
      if (st.friday !== false && dow === 5 && ft > now) list.push({ t: ft, kind: 'note', id: 2, name: 'يوم الجمعة 🕌', text: 'لا تنسَ قراءة سورة الكهف، وأكثِر من الصلاة على النبي ﷺ. ' + HADITH, open: 'kahf' });
      // ليلة الجمعة: بعد مغرب الخميس بنصف ساعة
      var lt = t.maghrib.getTime() + 30 * 60000;
      if (st.friday !== false && dow === 4 && lt > now) list.push({ t: lt, kind: 'note', id: 4, name: 'ليلة الجمعة 🌙 أكثِر من الصلاة على النبي ﷺ', text: HADITH });
      // يوم الجمعة: تذكير ثانٍ بعد العصر (ساعة الإجابة) بالصلاة على النبي والدعاء
      var at2 = t.asr.getTime() + 30 * 60000;
      if (st.friday !== false && dow === 5 && at2 > now) list.push({ t: at2, kind: 'note', id: 5, name: 'آخر ساعة من يوم الجمعة 🤲', text: 'أكثِر من الصلاة على النبي ﷺ والدعاء، ففي الجمعة ساعة لا يوافقها عبد مسلم يسأل الله شيئًا إلا أعطاه إياه (متفق عليه)، وأرجى ما قيل فيها آخر ساعة بعد العصر.' });
      // الصيام: ليلة الاثنين والخميس، وليلة الأيام البيض (١٣ و١٤ و١٥ هجري)
      if (st.fast !== false) {
        var tom = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1, 12);
        var hd = hijriDay(tom), tmd = hijriMD(tom), why = [];
        // لا تذكير بالتطوع في رمضان ولا في أيام العيد والتشريق
        if (tmd[0] !== 9 && !noFast(tmd)) {
          if (tom.getDay() === 1) why.push('صيام يوم الاثنين');
          if (tom.getDay() === 4) why.push('صيام يوم الخميس');
          if (hd >= 13 && hd <= 15) why.push('صيام الأيام البيض (' + AR(hd) + ' من الشهر الهجري)');
        }
        var nt = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 21, 0).getTime();
        if (why.length && nt > now) list.push({ t: nt, kind: 'note', id: 3, name: 'تذكير بالصيام غدًا', text: 'غدًا: ' + why.join('، و') + '. لا تنسَ نية الصيام والسحور، فإن في السحور بركة.' });
      }
    }
    // رمضان: الإمساك والإفطار والدعاء والعشر الأواخر وزكاة الفطر وتكبيرات العيد
    if (ram) {
      var rn = function (t, id, name, text) { if (t > now && t < now + 60 * 864e5) list.push({ t: t, kind: 'note', id: id, name: name, text: text, open: 'ramadan' }); };
      for (var ri = 0; ri < ram.len; ri++) {
        var rd = noon(ram.start, ri), rt = timesFor(loc, rd), at = function (h, m) { return new Date(rd.getFullYear(), rd.getMonth(), rd.getDate(), h, m).getTime(); };
        // مواعيد الفطر والإمساك لا تُرسل إلا لو المدينة محددة، حتى لا يفطر أحد على توقيت مدينة أخرى
        if (st.suhoor !== false) { var sh = rt.fajr.getTime() - 45 * 60000; if (sh > now && sh < now + 60 * 864e5) list.push({ t: sh, kind: 'prefajr', name: 'وقت السحور 🌙', text: 'باقي ٤٥ دقيقة على أذان الفجر. «تسحّروا فإن في السحور بركة» (متفق عليه)' }); }
        if (hasLoc) {
          if (st.imsak !== false) rn(rt.fajr.getTime() - imsakMin * 60000, 8, 'وقت الإمساك ⏳', 'باقي ' + AR(imsakMin) + (imsakMin > 10 ? ' دقيقة' : ' دقائق') + ' على أذان الفجر. الإمساك احتياط، والصيام يبدأ من أذان الفجر.');
          if (st.iftarDua !== false) rn(rt.maghrib.getTime() - 10 * 60000, 9, 'ادعُ قبل الإفطار 🤲', 'باقي ١٠ دقائق على المغرب. قال ﷺ: «ثلاث دعوات مستجابات: دعوة الصائم، ودعوة المظلوم، ودعوة المسافر» (صحيح الجامع).');
          if (st.iftar !== false && !(p.on && p.alarms.maghrib)) rn(rt.maghrib.getTime(), 10, 'حان وقت الإفطار 🌙', IFTAR_TXT.replace('حان وقت الإفطار 🌙 ', ''));
        }
        // ليلة وترية: مساء اليوم السابق (ليلة ٢١ لها تذكير «العشر الأواخر» في المناسبات)
        var nx = ri + 2;
        if (st.witr10 !== false && nx >= 21 && nx <= ram.len && nx % 2 === 1 && !(nx === 21 && st.occ !== false)) rn(at(20, 30), 11, 'الليلة ليلة ' + AR(nx) + ' من رمضان ✨', 'ليلة وترية من العشر الأواخر. «تحرّوا ليلة القدر في الوتر من العشر الأواخر من رمضان» (متفق عليه). وأكثِر من: «اللهم إنك عفو تحب العفو فاعفُ عني».');
        if (st.fitr !== false && (ri === 26 || ri === 28)) rn(at(11, 0), 12, 'زكاة الفطر 🌾', 'لو لسه ما أخرجتهاش، أخرجها قبل صلاة العيد. «من أدّاها قبل الصلاة فهي زكاة مقبولة، ومن أدّاها بعد الصلاة فهي صدقة من الصدقات» (رواه أبو داود).');
        if (ri === ram.len - 1) {
          var sure = ram.ok || ram.len === 30, TK = '«الله أكبر الله أكبر، لا إله إلا الله، والله أكبر الله أكبر، ولله الحمد».';
          if (st.takbir !== false) rn(rt.maghrib.getTime() + 20 * 60000, 13, sure ? 'ليلة العيد 🌙 كبّروا الله' : 'الليلة تحرّي هلال شوال 🌙',
            sure ? TK + ' من غروب شمس آخر رمضان إلى صلاة العيد.' : 'لو ثبت أن بكرة العيد، ابدأ التكبير: ' + TK + ' ولو رمضان ٣٠ يوم، المس هنا واختار «٣٠ يوم» عشان السحور والإفطار يفضلوا شغالين.');
        }
      }
    }
    // المناسبات الهجرية ورمضان
    if (st.occ !== false) {
      for (var oi = 0; oi < 60; oi++) {
        var od = new Date(d.getFullYear(), d.getMonth(), d.getDate() + oi, 12), ot = timesFor(loc, od);
        var omd = hijriMD(od), nmd = hijriMD(new Date(od.getFullYear(), od.getMonth(), od.getDate() + 1, 12));
        var eve = new Date(od.getFullYear(), od.getMonth(), od.getDate(), 20, 30).getTime();
        var morn = new Date(od.getFullYear(), od.getMonth(), od.getDate(), 8, 0).getTime();
        var add = function (t, name, text) { if (t > now) list.push({ t: t, kind: 'note', id: 6, name: name, text: text }); };
        // ليلة اليوم المذكور (تذكير مساء اليوم السابق)
        if (nmd[0] === 1 && nmd[1] === 9) add(eve, 'غدًا تاسوعاء 🌙', 'يُستحب صيام التاسع مع العاشر من المحرم، قال ﷺ: «لئن بقيت إلى قابل لأصومن التاسع» (رواه مسلم).');
        if (nmd[0] === 1 && nmd[1] === 10) add(eve, 'غدًا يوم عاشوراء 🌙', 'قال ﷺ عن صيام يوم عاشوراء: «أحتسب على الله أن يكفّر السنة التي قبله» (رواه مسلم).');
        if (nmd[0] === 12 && nmd[1] === 9) add(eve, 'غدًا يوم عرفة 🕋', 'قال ﷺ عن صيام يوم عرفة: «أحتسب على الله أن يكفّر السنة التي قبله والسنة التي بعده» (رواه مسلم). وأكثِر من الدعاء: «خير الدعاء دعاء يوم عرفة».');
        if (nmd[0] === 9 && nmd[1] === 1) add(eve, 'غدًا أول أيام رمضان 🌙', 'اللهم أهلّه علينا بالأمن والإيمان، والسلامة والإسلام. لا تنسَ نية الصيام والسحور، «تسحّروا فإن في السحور بركة» (متفق عليه).' + (ram && ram.ok ? '' : ' لو الرؤية عندك اختلفت، عدّل البداية من «رمضان» في التطبيق.'));
        if (nmd[0] === 9 && nmd[1] === 21) add(eve, 'العشر الأواخر من رمضان ✨', 'الليلة أول ليالي العشر الأواخر. قال ﷺ: «تحرّوا ليلة القدر في الوتر من العشر الأواخر» (رواه البخاري). وأكثِر من: «اللهم إنك عفو تحب العفو فاعفُ عني».');
        // صباح اليوم نفسه
        if (omd[0] === 1 && omd[1] === 1) add(morn, 'عام هجري جديد 🌙', 'كل عام وأنتم بخير. اللهم أهلّه علينا بالأمن والإيمان، والسلامة والإسلام.');
        if (omd[0] === 12 && omd[1] === 1) add(morn, 'العشر الأوائل من ذي الحجة 🕋', 'قال ﷺ: «ما من أيام العمل الصالح فيهن أحب إلى الله من هذه الأيام» يعني العشر (رواه البخاري). أكثِر من التكبير والتهليل والتحميد والصيام.');
        if (omd[0] === 12 && omd[1] === 10) add(morn, 'عيد الأضحى المبارك 🐑', 'تقبّل الله منا ومنكم. الله أكبر الله أكبر، لا إله إلا الله، والله أكبر الله أكبر، ولله الحمد.');
        if (omd[0] === 10 && omd[1] === 1) add(morn, 'عيد الفطر المبارك 🌙', (ram && !ram.ok && ram.len === 29 ? 'لو ثبت العيد عندكم اليوم: ' : '') + 'تقبّل الله منا ومنكم. ولا تنسَ: «من صام رمضان ثم أتبعه ستًّا من شوال كان كصيام الدهر» (رواه مسلم).');
        if (omd[0] === 10 && omd[1] === 2) add(eve, 'صيام ست من شوال', 'تقدر تبدأ صيام الست من شوال من بكرة، متتابعة أو متفرقة خلال الشهر. «كان كصيام الدهر» (رواه مسلم).');
      }
    }
    // منبّه واحد لكل لحظة: لو تطابق موعدان نؤخر الثاني دقيقة حتى لا يضيع
    list.sort(function (a, b) { return a.t - b.t; });
    for (var li = 1; li < list.length; li++) if (list[li].t <= list[li - 1].t) list[li].t = list[li - 1].t + 60000;
    setExpiry(list, loc, d);
    // بيانات ودجت المواقيت على الشاشة الرئيسية (٤٠ يومًا)
    if (R.setWidgetTimes) {
      var wd = [];
      for (var j = -1; j < 40; j++) {
        var dd = new Date(d.getFullYear(), d.getMonth(), d.getDate() + j, 12), tt = timesFor(loc, dd), hs = '';
        hs = hijriStr('ar-EG-u-ca-islamic-umalqura-nu-latn', dd).replace(/\s*هـ$/, '');
        wd.push({ d: dd.getFullYear() + '-' + String(dd.getMonth() + 1).padStart(2, '0') + '-' + String(dd.getDate()).padStart(2, '0'), h: hs,
          t: [tt.fajr.getTime(), tt.dhuhr.getTime(), tt.asr.getTime(), tt.maghrib.getTime(), tt.isha.getTime()] });
      }
      R.setWidgetTimes({ place: p.lat == null ? 'القاهرة' : (p.place === 'موقعي الحالي' ? 'موقعي' : (p.place || '')), days: wd }).catch(function () {});
    }
    return R.setPrayerAlarms({ enabled: list.length > 0, times: list, adhan: st.adhan !== false }).catch(function () {});
  }

  function setPlace(p) {
    var n = nearest(p.lat, p.lng);
    p.cc = n.c && n.km < 400 ? n.c[3] : null;
    p.place = !n.c ? 'موقعي الحالي' : n.km < 15 ? n.c[0] : 'موقعي (قرب ' + n.c[0] + ' · ' + AR(Math.round(n.km)) + ' كم)';
    autoMethod(p);
  }
  // لو الموقع بالـGPS: نحدّثه بهدوء كل ما التطبيق يتفتح، عشان المواقيت تمشي معاك في السفر
  var lastAuto = 0;
  function autoLocate() {
    var p = P();
    if (!p.gps || p.lat == null || Date.now() - lastAuto < 10 * 60000) return;
    lastAuto = Date.now();
    locate().then(function (moved) { if (moved) { syncAlarms(); if (document.getElementById('pCount')) render(); } }).catch(function () {});
  }
  function locate() {
    var p = P();
    return new Promise(function (res, rej) {
      if (!navigator.geolocation) { rej(new Error('no geo')); return; }
      navigator.geolocation.getCurrentPosition(function (pos) {
        var la = +pos.coords.latitude.toFixed(4), lo = +pos.coords.longitude.toFixed(4);
        var moved = p.lat == null || dist(p.lat, p.lng, la, lo) > 3;
        p.lat = la; p.lng = lo; p.gps = true; setPlace(p);
        ctx.persist(); res(moved);
      }, function (e) { rej(e); }, { enableHighAccuracy: false, timeout: 20000, maximumAge: 3600e3 });
    });
  }

  /* ---------- البوصلة ---------- */
  var heading = null, compassOn = false;
  function onOrient(e) {
    var h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (e.absolute && typeof e.alpha === 'number') h = 360 - e.alpha;
    if (h == null) return;
    // تصحيح دوران الشاشة
    var so = (screen.orientation && screen.orientation.angle) || 0;
    heading = (h + so + 360) % 360;
    var arrow = document.getElementById('qbArrow'), dial = document.getElementById('qbDial'), txt = document.getElementById('qbTxt');
    if (!arrow) return;
    var q = A.Qibla(new A.Coordinates(P().lat, P().lng));
    dial.style.transform = 'rotate(' + (-heading) + 'deg)';
    var diff = ((q - heading) % 360 + 540) % 360 - 180;
    arrow.style.transform = 'rotate(' + (q - heading) + 'deg)';
    var ok = Math.abs(diff) < 4;
    arrow.style.color = ok ? 'var(--ok)' : 'var(--gold)';
    txt.textContent = ok ? '✓ أنت في اتجاه القبلة' : ('أدر الهاتف ' + (diff > 0 ? 'يمينًا' : 'يسارًا') + ' ' + AR(Math.round(Math.abs(diff))) + '°');
  }
  function startCompass() {
    if (compassOn) return;
    compassOn = true;
    if ('ondeviceorientationabsolute' in window) window.addEventListener('deviceorientationabsolute', onOrient);
    else window.addEventListener('deviceorientation', onOrient);
  }
  function stopCompass() {
    compassOn = false;
    window.removeEventListener('deviceorientationabsolute', onOrient);
    window.removeEventListener('deviceorientation', onOrient);
  }

  /* ---------- الشاشة ---------- */
  var tick = null;
  function render() { render0(); if (ctx.after) ctx.after(); }
  function render0() {
    var p = P(), v = ctx.view;
    clearInterval(tick);
    if (p.lat == null) {
      v.innerHTML =
        '<div class="card"><b style="font-size:18px">مواقيت الصلاة والقبلة</b>' +
        '<div class="sub" style="line-height:1.9;margin:8px 0">حدّد موقعك مرة واحدة لحساب المواقيت واتجاه القبلة. الحساب يتم على الهاتف بلا إنترنت.</div>' +
        '<button class="pri" id="pLoc">📍 استخدم موقعي الحالي</button>' +
        '<div class="sub" id="pErr" style="margin-top:8px;color:var(--warn)"></div>' +
        '<div class="sw" style="margin-top:8px"><span>أو اختر مدينتك</span><select id="pCity"><option value="">—</option>' + cityOpts() + '</select></div></div>';
      bindLoc();
      return;
    }
    var now = new Date(), t = timesFor(p, now), np = nextPrayer(p);
    var q = A.Qibla(new A.Coordinates(p.lat, p.lng));
    var MZ = !!(ctx.R && ctx.R.adhanVoices && window.Muezzin && Muezzin.ready());
    if (ctx.R && ctx.R.adhanVoices && window.Muezzin && !Muezzin.ready()) Muezzin.refresh(ctx.R).then(function () { if (document.getElementById('pCount')) render(); });
    var rows = ORDER.map(function (k) {
      var isNext = np && np.key === k && t[k] > now;
      var sub = MZ && ALARMABLE.indexOf(k) >= 0 && p.alarms[k];
      return '<div class="sw" style="' + (isNext ? 'background:rgba(31,107,79,.08);border-radius:10px;padding-inline:8px;' : '') + (sub ? 'border-bottom:none' : '') + '"><span>' + (isNext ? '<b>' : '') + NAMES[k] + (isNext ? '</b>' : '') + '</span>' +
        '<span style="display:flex;gap:12px;align-items:center"><b>' + fmt(t[k]) + '</b>' +
        (ALARMABLE.indexOf(k) >= 0 ? '<input type="checkbox" class="pAl" data-k="' + k + '" ' + (p.alarms[k] ? 'checked' : '') + ' aria-label="منبّه">' : '<span style="width:22px"></span>') +
        '</span></div>' +
        // جنب كل صلاة: المؤذن + صامت/صوت (في تطبيق أندرويد)
        (sub ? '<div class="sw" style="padding-top:0"><span class="sub">🎙 المؤذن</span>' + Muezzin.ctl(ctx.S.settings || {}, k) + '</div>' : '');
    }).join('');
    v.innerHTML =
      '<div class="card" style="text-align:center"><div class="sub">' + esc(hijri(now)) + '</div>' +
        '<div style="font:700 15px Tajawal;margin-top:6px">الصلاة القادمة: ' + (np ? np.name : '') + '</div>' +
        '<div id="pCount" style="font:700 34px Tajawal;color:var(--green);margin:4px 0"></div>' +
        '<div class="sub">📍 ' + esc(p.place || '') + ' · <a href="#" id="pChange" style="color:var(--green)">تغيير</a></div></div>' +
      '<div class="card"><div class="row"><b style="font-size:17px">مواقيت اليوم</b><span class="sub">المنبّه</span></div>' + rows +
        '<div class="sw"><span>تشغيل منبّه الصلوات</span><input type="checkbox" id="pOn" ' + (p.on ? 'checked' : '') + '></div>' +
        '<div class="sub" style="line-height:1.8">' + (MZ ? '🔔 = بصوت الأذان · 🔕 = إشعار بس من غير صوت. لتحميل مشايخ تانية أو إضافة أذان من موبايلك: الإعدادات ← «مؤذن كل صلاة».<br>' : '') + 'يعمل المنبّه والهاتف مقفل لمدة شهرين من آخر فتح للتطبيق، ويتجدد تلقائيًا كلما فتحته.</div></div>' +
      '<div class="card" style="text-align:center"><b style="font-size:17px">اتجاه القبلة</b>' +
        '<div class="sub" style="margin:4px 0">' + AR(Math.round(q)) + '° من الشمال</div>' +
        '<div style="position:relative;width:240px;height:240px;margin:10px auto">' +
          '<div id="qbDial" style="position:absolute;inset:0;border-radius:50%;border:2px solid var(--line);transition:transform .15s linear">' +
            '<span style="position:absolute;top:6px;left:50%;transform:translateX(-50%);font:700 14px Tajawal;color:var(--warn)">ش</span>' +
            '<span style="position:absolute;bottom:6px;left:50%;transform:translateX(-50%);font:500 13px Tajawal;color:var(--muted)">ج</span>' +
            '<span style="position:absolute;right:8px;top:50%;transform:translateY(-50%);font:500 13px Tajawal;color:var(--muted)">ق</span>' +
            '<span style="position:absolute;left:8px;top:50%;transform:translateY(-50%);font:500 13px Tajawal;color:var(--muted)">غ</span>' +
          '</div>' +
          '<div id="qbArrow" style="position:absolute;inset:0;display:flex;justify-content:center;color:var(--gold);transition:transform .15s linear;transform:rotate(' + q + 'deg)">' +
            '<div style="display:flex;flex-direction:column;align-items:center;margin-top:18px"><span style="font-size:30px;line-height:1">🕋</span><span style="width:4px;height:78px;background:currentColor;border-radius:2px"></span></div>' +
          '</div>' +
        '</div>' +
        '<div id="qbTxt" class="sub">ضع الهاتف أفقيًا بعيدًا عن المعادن. إن لم يتحرك السهم فاعتمد على الزاوية المكتوبة أعلاه.</div></div>' +
      '<div class="card"><b>إعدادات الحساب</b>' +
        '<div class="sw"><span>طريقة الحساب</span><select id="pMethod"><option value="auto"' + (p.methodAuto !== false ? ' selected' : '') + '>تلقائي حسب البلد' + (p.methodAuto !== false ? ' (' + mName(p.method) + ')' : '') + '</option>' + METHODS.map(function (m) { return '<option value="' + m[0] + '"' + (p.methodAuto === false && p.method === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="sub" style="line-height:1.8">' + (p.method === 'UmmAlQura' ? 'أم القرى: العشاء بعد المغرب بساعة ونص، وفي رمضان بساعتين.' : '') + (p.gps ? ' الموقع بيتحدث لوحده من الـGPS كل ما تفتح التطبيق.' : '') + '</div>' +
        '<div class="sw"><span>وقت العصر</span><select id="pMadhab"><option value="shafi"' + (p.madhab !== 'hanafi' ? ' selected' : '') + '>الجمهور</option><option value="hanafi"' + (p.madhab === 'hanafi' ? ' selected' : '') + '>الحنفي</option></select></div></div>';

    var cd = document.getElementById('pCount');
    var upd = function () {
      var n = nextPrayer(p); if (!n) return;
      var s = Math.max(0, Math.floor((n.at - new Date()) / 1000));
      cd.textContent = AR(String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'));
      if (s === 0) setTimeout(render, 1500);
    };
    upd(); tick = setInterval(function () { if (!document.getElementById('pCount')) { clearInterval(tick); stopCompass(); return; } upd(); }, 1000);
    startCompass();

    document.getElementById('pChange').onclick = function (e) { e.preventDefault(); p.lat = null; ctx.persist(); render(); };
    document.getElementById('pOn').onchange = function () {
      p.on = this.checked; ctx.persist(); syncAlarms();
      if (p.on && ctx.R && ctx.R.requestNotifications) ctx.R.requestNotifications().catch(function () {});
    };
    Array.prototype.forEach.call(v.querySelectorAll('.pAl'), function (b) {
      b.onchange = function () { p.alarms[b.dataset.k] = b.checked; ctx.persist(); syncAlarms(); render(); };
    });
    if (MZ) { ctx.S.settings = ctx.S.settings || {}; Muezzin.bindCtl(ctx, v, function () { var y = window.scrollY; render(); window.scrollTo(0, y); }); }
    document.getElementById('pMethod').onchange = function () {
      if (this.value === 'auto') { p.methodAuto = true; autoMethod(p); } else { p.methodAuto = false; p.method = this.value; }
      ctx.persist(); syncAlarms(); render();
    };
    document.getElementById('pMadhab').onchange = function () { p.madhab = this.value; ctx.persist(); syncAlarms(); render(); };
  }

  function cityOpts() {
    var g = {}, order = [];
    CITIES.forEach(function (c, i) { if (!g[c[3]]) { g[c[3]] = []; order.push(c[3]); } g[c[3]].push('<option value="' + i + '">' + c[0] + '</option>'); });
    return order.map(function (cc) { return '<optgroup label="' + (COUNTRY[cc] || cc) + '">' + g[cc].join('') + '</optgroup>'; }).join('');
  }
  function mName(k) { for (var i = 0; i < METHODS.length; i++) if (METHODS[i][0] === k) return METHODS[i][1]; return k; }
  function bindLoc() {
    var p = P();
    document.getElementById('pLoc').onclick = function () {
      var err = document.getElementById('pErr'); err.textContent = 'جارٍ تحديد الموقع…';
      locate().then(function () { p.on = true; ctx.persist(); syncAlarms(); render(); })
        .catch(function () { err.textContent = 'تعذّر تحديد الموقع. اسمح للتطبيق بالوصول للموقع، أو اختر مدينتك من القائمة.'; });
    };
    document.getElementById('pCity').onchange = function () {
      var c = CITIES[+this.value]; if (!c) return;
      p.lat = c[1]; p.lng = c[2]; p.place = c[0]; p.cc = c[3]; p.gps = false; autoMethod(p); p.on = true; ctx.persist(); syncAlarms(); render();
    };
  }

  window.Prayer = {
    show: function (c) { ctx = c; autoMethod(P()); render(); autoLocate(); },
    init: function (c) { ctx = c; var p = P(), m0 = p.method; if (p.gps == null && p.place === 'موقعي الحالي') p.gps = true; autoMethod(p); if (p.method !== m0) ctx.persist(); syncAlarms(); autoLocate(); },
    sync: function (c) { ctx = c; return syncAlarms(); },
    // لشاشة رمضان
    ramadan: function (c, d) { ctx = c; return ramadan(d); },
    md: function (c, d) { ctx = c; return hijriMD(d); },
    day: function (c, d) { ctx = c; var p = P(); return timesFor(p.lat == null ? { lat: 30.0444, lng: 31.2357, method: p.method, madhab: p.madhab } : p, noon(d)); },
    place: function (c) { ctx = c; var p = P(); return p.lat == null ? null : (p.place || 'موقعي'); },
    noon: noon, ymd: ymd, dayDiff: dayDiff,
    hijri: function (c, d) { if (c) ctx = c; return hijri(d || new Date()); },
    eveningAt: function (c) { ctx = c; var p = P(); var loc = p.lat == null ? { lat: 30.0444, lng: 31.2357, method: p.method, madhab: p.madhab } : p; var now = new Date(); var t = timesFor(loc, now); var e = new Date(t.maghrib.getTime() - 15 * 60000); if (e < now) { var tm = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12); e = new Date(timesFor(loc, tm).maghrib.getTime() - 15 * 60000); } return fmt(e) + (p.lat == null ? ' (حسب توقيت القاهرة، اختر مدينتك من «المواقيت»)' : ''); },   // عند بدء التطبيق: جدّد المواقيت للمنبّه
    // آخر صلاة دخل وقتها: fajr/dhuhr/asr/maghrib/isha (قبل الفجر = عشاء أمس)
    last: function (c) {
      ctx = c; var p = P(); if (p.lat == null) return null;
      var now = new Date(), t = timesFor(p, now), ks = ['isha', 'maghrib', 'asr', 'dhuhr', 'fajr'];
      for (var i = 0; i < ks.length; i++) if (t[ks[i]] <= now) return ks[i];
      return 'isha';
    },
    next: function (c) { ctx = c; var p = P(); var n = nextPrayer(p); return n ? { name: n.name, time: fmt(n.at) } : null; },
    leave: function () { stopCompass(); clearInterval(tick); }
  };
})();
