// رمضان: الإمساكية، عدّاد الإفطار والإمساك، الأدعية بمصادرها، متابعة العبادة، خطة الختمة، القضاء، والتنبيهات.
// الحسابات كلها من prayer.js (نفس مواقيت التطبيق ونفس التاريخ الهجري المعدَّل بالرؤية).
(function () {
  'use strict';
  var ctx = null, view = null, back = null, tab = 'table', timer = null, cardTimer = null;
  function $(id) { return document.getElementById(id); }
  function all(q, f) { Array.prototype.forEach.call(view.querySelectorAll(q), f); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { return window.I18N ? I18N.digits(n) : String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function P() { return window.Prayer; }
  function st() { return ctx.S.settings = ctx.S.settings || {}; }
  function loc() { return window.LANG === 'en' ? 'en-GB' : 'ar-EG'; }
  function hm(d) { return ar((d.getHours() % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0')); }
  function dayName(d, w) { return d.toLocaleDateString(loc(), { weekday: w || 'long' }); }
  function dateTxt(d, y) { return d.toLocaleDateString(loc(), y ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long' }); }
  function imsakMin() { return st().imsakMin == null ? 10 : st().imsakMin; }
  function imsakOf(t) { return new Date(t.fajr.getTime() - imsakMin() * 60000); }
  function days(n) { return n === 1 ? 'يوم واحد' : n === 2 ? 'يومين' : ar(n) + (n <= 10 ? ' أيام' : ' يوم'); }
  function pages(n) { return n === 1 ? 'صفحة واحدة' : n === 2 ? 'صفحتين' : ar(n) + (n <= 10 && n > 0 ? ' صفحات' : ' صفحة'); }
  function R() { var r = ctx.S.ram = ctx.S.ram || {}; r.log = r.log || {}; r.old = r.old || 0; r.kh = r.kh || { n: 1, extra: {} }; return r; }

  /* ---------------- أين نحن الآن من رمضان؟ ---------------- */
  // phase: far | soon | ramadan | eid ، وn = رقم اليوم (الليلة تتبع اليوم اللي بعدها)
  function now0(now) {
    now = now || new Date();
    var r = P().ramadan(ctx, now); if (!r) return null;
    var i = P().dayDiff(now, r.start), t = P().day(ctx, now), night = now >= t.maghrib;
    var o = { r: r, i: i, t: t, night: night, now: now };
    if (i < -1 || (i === -1 && !night)) { o.left = -i; o.phase = -i <= 14 ? 'soon' : 'far'; return o; }
    if (i > r.len - 1 || (i === r.len - 1 && night)) { o.phase = 'eid'; return o; }
    o.phase = 'ramadan'; o.n = i + 1 + (night ? 1 : 0);
    // العدّاد
    if (night) { var tm = P().day(ctx, P().noon(now, 1)); o.to = imsakOf(tm); o.lbl = 'باقي على الإمساك'; if (now >= o.to) { o.to = tm.fajr; o.lbl = 'باقي على أذان الفجر'; } }
    else if (now < imsakOf(t)) { o.to = imsakOf(t); o.lbl = 'باقي على الإمساك'; }
    else if (now < t.fajr) { o.to = t.fajr; o.lbl = 'باقي على أذان الفجر'; }
    else { o.to = t.maghrib; o.lbl = 'باقي على الإفطار'; }
    o.ten = o.n >= 21;
    return o;
  }
  function clock(to) {
    var s = Math.max(0, Math.ceil((to - new Date()) / 1000));
    return ar(String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'));
  }

  /* ---------------- كارت الرئيسية ---------------- */
  var BOX = 'background:linear-gradient(135deg,#14503a,#1f6b4f);color:#fff;border:none;text-align:center';
  var GH = 'background:rgba(255,255,255,.16);color:#fff;border:none;border-radius:12px;padding:9px 14px;font:700 14px Tajawal';
  function card(c) {
    ctx = c;
    try {
      var o = now0(); if (!o || o.phase === 'far') return '';
      var place = P().place(ctx), h = '';
      if (o.phase === 'soon') h = '<div style="font:700 17px Tajawal">🌙 باقي على رمضان</div><div style="font:700 34px Tajawal;margin:4px 0">' + days(o.left) + '</div><div style="opacity:.85;font-size:13px">' + (moved(o.r) ? esc(dayName(o.r.start) + ' ' + dateTxt(o.r.start)) : 'فلكيًا: ' + esc(dayName(o.r.start) + ' ' + dateTxt(o.r.start)) + '، والتأكيد بثبوت رؤية الهلال') + '</div>' + (o.left === 1 || (o.left === 2 && o.night) ? shiftBtn(-1, o) : '');
      else if (o.phase === 'eid') {
        var d1 = o.i <= o.r.len, ask = !o.r.ok && o.r.len === 29 && d1; // d1: ليلة العيد ويومه
        var b30 = '<button id="ram30" style="' + GH + '">رمضان عندنا ٣٠ يوم</button>';
        if (ask && o.i < o.r.len) h = '<div style="font:700 20px Tajawal">🌙 الليلة تحرّي هلال شوال</div><div style="margin:10px 0;line-height:1.8">إيه اللي اتعلن عندكم؟</div><button id="ram29" style="' + GH + '">بكرة العيد</button> ' + b30;
        else h = '<div style="font:700 20px Tajawal">🌙 عيد فطر مبارك</div>' + (d1 ? '<div class="ayah" style="font-size:19px;margin:8px 0">' + esc(TAKBIR) + '</div>' : '') +
          '<div style="font-size:13px;opacity:.9">' + (d1 ? 'تقبّل الله منا ومنكم. ولا تنسَ زكاة الفطر قبل صلاة العيد.' : 'تقبّل الله منا ومنكم') + '</div>' + (ask ? '<div style="margin-top:10px">' + b30 + '</div>' : '');
      } else {
        h = '<div class="row"><b>🌙 ' + (o.night ? 'ليلة ' : '') + ar(o.n) + ' رمضان</b><span style="font-size:13px;opacity:.85">' + esc(place || '') + '</span></div>';
        if (!place) h += '<div style="margin:12px 0;line-height:1.8">اختر مدينتك عشان يظهر عدّاد الإفطار والإمساك صح.</div><button id="ramCity" style="' + GH + '">📍 اختر مدينتك</button> ';
        else h += '<div style="margin-top:8px;font:500 15px Tajawal" id="ramLbl">' + o.lbl + '</div><div id="ramClk" dir="ltr" style="font:700 40px Tajawal;letter-spacing:1px">' + clock(o.to) + '</div>' +
          '<div class="row" style="font-size:13px;opacity:.95;margin-top:4px"><span>الإمساك ' + hm(imsakOf(tt(o))) + '</span><span>الفجر ' + hm(tt(o).fajr) + '</span><span>المغرب ' + hm(tt(o).maghrib) + '</span></div>';
        if (o.i <= 0) h += shiftBtn(1, o);
        if (o.ten) h += '<div class="ayah" style="font-size:18px;margin:10px 0 0">' + esc(AFUW) + '</div>';
      }
      return '<div class="card" id="ramCard" style="' + BOX + '">' + h + '<div style="margin-top:12px"><button id="ramOpen" style="' + GH + '">' + (o.phase === 'eid' ? 'متابعة الأيام والقضاء' : 'الإمساكية والأدعية') + '</button></div></div>';
    } catch (e) { return ''; }
  }
  function moved(r) { var f = st().ramFix, s = P().ymd(r.start); return !!(f && f.start === s && f.base && f.base !== s); }
  // تعديل البداية بضغطة لو الرؤية اختلفت يوم (قبل الموعد المحسوب أو بعده)
  function shiftBtn(k, o) {
    if (moved(o.r)) return '';
    var d = P().noon(o.r.start, k);
    return '<div style="margin-top:10px"><button id="ramShift" data-to="' + P().ymd(d) + '" style="' + GH + '">رمضان عندنا أوله ' + esc(dayName(d)) + '؟ عدّل</button></div>';
  }
  // مواعيد اليوم المعروض: بعد المغرب نعرض بكرة
  function tt(o) { return o.night ? P().day(ctx, P().noon(o.now, 1)) : o.t; }
  function bindCard(c, go, redraw) {
    ctx = c; clearInterval(cardTimer);
    if ($('ramOpen')) $('ramOpen').onclick = function () { tab = now0().phase === 'eid' ? 'track' : 'table'; go('more', 'ramadan'); };
    if ($('ramCity')) $('ramCity').onclick = function () { go('times'); };
    if ($('ram30')) $('ram30').onclick = function () { setFix(null, 30, true); redraw(); };
    if ($('ram29')) $('ram29').onclick = function () { setFix(null, 29, true); redraw(); };
    if ($('ramShift')) $('ramShift').onclick = function () { setFix(this.getAttribute('data-to'), null, null); redraw(); };
    var o = now0(); if (!$('ramClk') || !o || !o.to) return;
    cardTimer = setInterval(function () {
      var e = $('ramClk'); if (!e) { clearInterval(cardTimer); return; }
      if (new Date() >= o.to) { clearInterval(cardTimer); redraw(); return; }
      e.textContent = clock(o.to);
    }, 1000);
  }

  /* ---------------- ثبوت الرؤية ---------------- */
  // start: تاريخ البداية أو null (كما هي)، len: طول الشهر أو null
  function setFix(start, len, ok) {
    var r = P().ramadan(ctx), f = st().ramFix, same = f && f.start === P().ymd(r.start) ? f : null;
    var base = same && same.base || P().ymd(r.start);
    st().ramFix = { base: base, start: start || P().ymd(r.start), len: len || r.len, ok: ok == null ? !!(same && same.ok) : ok };
    ctx.persist(); P().sync(ctx);
  }

  /* ---------------- الأدعية ---------------- */
  var AFUW = 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي';
  var TAKBIR = 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ، لَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ، وَلِلَّهِ الْحَمْدُ';
  var DUAS = [
    ['ten', '✨ ليلة القدر والعشر الأواخر', [
      [AFUW, 'علّمه النبي ﷺ لعائشة رضي الله عنها لما سألته: ماذا أقول إن وافقت ليلة القدر؟ رواه الترمذي (٣٥١٣) وابن ماجه (٣٨٥٠)، وصححه الألباني'],
      ['تَحَرَّوْا لَيْلَةَ الْقَدْرِ فِي الْوِتْرِ مِنَ الْعَشْرِ الْأَوَاخِرِ مِنْ رَمَضَانَ', 'حديث شريف — رواه البخاري (٢٠١٧) ومسلم (١١٦٩)'],
      ['مَنْ قَامَ لَيْلَةَ الْقَدْرِ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ', 'حديث شريف — متفق عليه']
    ]],
    ['iftar', '🌇 عند الإفطار', [
      ['ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ', 'كان النبي ﷺ يقوله إذا أفطر — رواه أبو داود (٢٣٥٧) وحسّنه الألباني'],
      ['أَفْطَرَ عِنْدَكُمُ الصَّائِمُونَ، وَأَكَلَ طَعَامَكُمُ الْأَبْرَارُ، وَصَلَّتْ عَلَيْكُمُ الْمَلَائِكَةُ', 'دعاء من أفطر عند قوم — رواه أبو داود (٣٨٥٤) وصححه الألباني'],
      ['لَا يَزَالُ النَّاسُ بِخَيْرٍ مَا عَجَّلُوا الْفِطْرَ', 'حديث شريف — رواه البخاري (١٩٥٧) ومسلم (١٠٩٨)'],
      ['ثَلَاثُ دَعَوَاتٍ مُسْتَجَابَاتٌ: دَعْوَةُ الصَّائِمِ، وَدَعْوَةُ الْمَظْلُومِ، وَدَعْوَةُ الْمُسَافِرِ', 'حديث شريف — صححه الألباني في صحيح الجامع (٣٠٣٠). فادعُ وأنت صائم بما تحب من خير الدنيا والآخرة']
    ]],
    ['day', '☀ أثناء الصيام', [
      ['إِنِّي صَائِمٌ', 'يقولها إن سابّه أحد أو قاتله: «فليقل: إني امرؤ صائم» — رواه البخاري (١٩٠٤) ومسلم (١١٥١)']
    ]],
    ['witr', '🕌 قنوت الوتر وبعده', [
      ['اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ، إِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ', 'علّمه النبي ﷺ للحسن بن علي رضي الله عنهما — رواه أبو داود (١٤٢٥) والترمذي (٤٦٤) وصححه الألباني. وزاد البيهقي: «وَلَا يَعِزُّ مَنْ عَادَيْتَ»'],
      ['سُبْحَانَ الْمَلِكِ الْقُدُّوسِ', 'ثلاث مرات بعد السلام من الوتر، ويرفع صوته في الثالثة — رواه أبو داود (١٤٣٠) والنسائي (١٦٩٩، ١٧٣٢) وصححه الألباني']
    ]],
    ['moon', '🌙 عند رؤية الهلال', [
      ['اللَّهُمَّ أَهْلِلْهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ، رَبِّي وَرَبُّكَ اللَّهُ', 'رواه الترمذي (٣٤٥١). صححه الألباني، وضعّف إسناده بعض أهل العلم']
    ]],
    ['eid', '🎉 زكاة الفطر والعيد', [
      [TAKBIR, 'ثابت عن ابن مسعود رضي الله عنه — مصنف ابن أبي شيبة. ويبدأ عند جمهور من أهل العلم من غروب شمس آخر رمضان إلى صلاة العيد'],
      ['زَكَاةُ الْفِطْرِ طُهْرَةٌ لِلصَّائِمِ مِنَ اللَّغْوِ وَالرَّفَثِ، وَطُعْمَةٌ لِلْمَسَاكِينِ', 'من حديث ابن عباس رضي الله عنهما: «من أدّاها قبل الصلاة فهي زكاة مقبولة، ومن أدّاها بعد الصلاة فهي صدقة من الصدقات» — رواه أبو داود (١٦٠٩) وابن ماجه (١٨٢٧) وحسّنه الألباني']
    ]]
  ];
  function duasHtml(o) {
    // الأنسب للوقت الحالي يظهر أولاً
    var first = o.phase === 'eid' ? 'eid' : o.phase !== 'ramadan' ? 'moon' : o.ten ? 'ten' : 'iftar';
    var L = DUAS.slice().sort(function (a, b) { return (b[0] === first) - (a[0] === first); });
    return L.map(function (g) {
      return '<div style="font:700 16px Tajawal;margin:18px 4px 4px;color:var(--green)">' + g[1] + '</div>' + g[2].map(function (x) {
        return '<div class="card" style="padding:12px 14px"><div class="ayah" style="font-size:calc(20px * var(--fs,1));line-height:2.1;margin:0">' + esc(x[0]) + '</div><div class="sub meta" style="line-height:1.8;margin-top:6px">' + esc(x[1]) + '</div></div>';
      }).join('');
    }).join('');
  }

  /* ---------------- الإمساكية ---------------- */
  var COLS = [['fajr', 'الفجر'], ['sunrise', 'الشروق'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
  function rowsData(r) {
    var a = [];
    for (var i = 0; i < r.len; i++) { var d = P().noon(r.start, i), t = P().day(ctx, d); a.push({ n: i + 1, d: d, c: [imsakOf(t)].concat(COLS.map(function (c) { return t[c[0]]; })) }); }
    return a;
  }
  function tableHtml(o) {
    var r = o.r, place = P().place(ctx), f = st().ramFix, base = f && f.start === P().ymd(r.start) && f.base || P().ymd(r.start);
    var bp = base.split('-'), b0 = new Date(+bp[0], bp[1] - 1, +bp[2], 12), h = '';
    if (!place) h += '<div class="card banner"><div class="row"><span>المواعيد دي بتوقيت القاهرة. اختر مدينتك عشان تبقى مظبوطة عندك.</span><button id="rCity">اختر مدينتك</button></div></div>';
    h += '<div class="card" style="padding:12px 6px"><div style="text-align:center"><b style="font-size:18px">إمساكية رمضان</b><div class="sub">📍 ' + esc(place || 'القاهرة') + ' · ' + esc(dateTxt(r.start) + ' – ' + dateTxt(P().noon(r.start, r.len - 1), 1)) + '</div></div>' +
      '<table style="width:100%;border-collapse:collapse;margin-top:10px;font:500 12px Tajawal;text-align:center;table-layout:fixed"><thead><tr style="color:var(--green);font-size:10px;letter-spacing:-.2px"><th style="padding:6px 0;width:15%">رمضان</th><th>الإمساك</th>' + COLS.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rowsData(r).map(function (x) {
        var on = o.phase === 'ramadan' && x.n === o.n;
        return '<tr' + (on ? ' id="rToday"' : '') + ' style="border-top:1px solid var(--line);' + (on ? 'background:var(--green);color:#fff;font-weight:700' : x.d.getDay() === 5 ? 'background:rgba(184,137,43,.10)' : '') + '"><td style="padding:6px 0;line-height:1.4"><b>' + ar(x.n) + '</b><div style="font-size:10px;opacity:.8">' + esc(dayName(x.d, window.LANG === 'en' ? 'short' : 'long')) + '<br>' + ar(x.d.getDate() + '/' + (x.d.getMonth() + 1)) + '</div></td>' +
          x.c.map(function (t, i) { return '<td' + (i === 5 || i === 0 ? ' style="font-weight:700"' : '') + '>' + hm(t) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>' +
      '<div class="sub" style="line-height:1.8;margin:10px 8px 0">الإمساك احتياط قبل الفجر، والصيام نفسه يبدأ من أذان الفجر. المواعيد محسوبة فلكيًا وممكن تفرق دقيقة عن أذان مسجدك.</div></div>' +
      '<button class="pri" id="rShare" style="width:100%;padding:13px">📤 شارك الإمساكية كصورة</button><div class="sub" id="rMsg" style="text-align:center;margin-top:6px"></div>' +
      '<div class="card"><b>ضبط الشهر حسب الرؤية</b>' +
        '<div class="sw"><span>أول يوم رمضان</span><select id="rStart">' + [-1, 0, 1].map(function (k) { var d = P().noon(b0, k), v = P().ymd(d); return '<option value="' + v + '"' + (v === P().ymd(r.start) ? ' selected' : '') + '>' + esc(dayName(d) + ' ' + dateTxt(d)) + '</option>'; }).join('') + '</select></div>' +
        '<div class="sw"><span>عدد أيام الشهر</span><select id="rLen"><option value="0"' + (r.ok ? '' : ' selected') + '>لسه ما اتأكدش (' + ar(r.len) + ' فلكيًا)</option>' + [29, 30].map(function (n) { return '<option value="' + n + '"' + (r.ok && r.len === n ? ' selected' : '') + '>' + ar(n) + ' يوم</option>'; }).join('') + '</select></div>' +
        '<div class="sw"><span>الإمساك قبل الفجر بـ</span><select id="rIm">' + [5, 10, 15, 20].map(function (n) { return '<option value="' + n + '"' + (imsakMin() === n ? ' selected' : '') + '>' + ar(n) + (n > 10 ? ' دقيقة' : ' دقائق') + '</option>'; }).join('') + '</select></div></div>';
    return h;
  }
  function bindTable(o) {
    if ($('rCity')) $('rCity').onclick = function () { ctx.go('times'); };
    $('rShare').onclick = function () { share(o.r); };
    $('rStart').onchange = function () { setFix(this.value, null, null); redraw(); };
    $('rLen').onchange = function () { var v = +this.value; setFix(null, v || null, !!v); redraw(); };
    $('rIm').onchange = function () { st().imsakMin = +this.value; ctx.persist(); P().sync(ctx); redraw(); };
  }

  /* ---------------- صورة للمشاركة ---------------- */
  function draw(r) {
    var W = 1080, top = 270, rh = 47, H = top + 60 + r.len * rh + 130, c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), en = window.LANG === 'en', tr = function (s) { return window.I18N ? I18N.t(s) : s; };
    g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#14503a'; g.fillRect(0, 0, W, top);
    g.direction = en ? 'ltr' : 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
    var hy = (P().hijri(ctx, r.start).match(/[٠-٩\d]{4}/) || [''])[0];
    g.fillStyle = '#f0cf7a'; g.font = '700 68px Amiri, serif'; g.fillText(tr('إمساكية رمضان') + ' ' + hy, W / 2, 85);
    g.fillStyle = '#fff'; g.font = '700 36px Tajawal, sans-serif'; g.fillText(tr(P().place(ctx) || 'القاهرة'), W / 2, 165);
    g.font = '500 27px Tajawal, sans-serif'; g.fillText(dateTxt(r.start) + ' – ' + dateTxt(P().noon(r.start, r.len - 1), 1), W / 2, 218);
    var heads = ['رمضان', 'اليوم', 'التاريخ', 'الإمساك'].concat(COLS.map(function (x) { return x[1]; })), w = [90, 125, 95, 110, 110, 110, 110, 110, 110, 110];
    var X = [], x = en ? 0 : W; w.forEach(function (k) { X.push(en ? x + k / 2 : x - k / 2); x += en ? k : -k; });
    g.fillStyle = '#efe6cc'; g.fillRect(0, top, W, 60);
    g.fillStyle = '#14503a'; g.font = '700 26px Tajawal, sans-serif'; heads.forEach(function (t, i) { g.fillText(tr(t), X[i], top + 32); });
    rowsData(r).forEach(function (d, i) {
      var y = top + 60 + i * rh;
      if (d.d.getDay() === 5) { g.fillStyle = '#f6eed6'; g.fillRect(0, y, W, rh); } else if (i % 2) { g.fillStyle = '#f7f5ec'; g.fillRect(0, y, W, rh); }
      [ar(d.n), dayName(d.d, en ? 'short' : 'long'), ar(d.d.getDate() + '/' + (d.d.getMonth() + 1))].concat(d.c.map(hm)).forEach(function (t, k) {
        var b = k === 0 || k === 3 || k === 8; g.fillStyle = k === 8 ? '#9c6f16' : b ? '#14503a' : '#1f2a24';
        g.font = (b ? '700' : '500') + ' 25px Tajawal, sans-serif'; g.fillText(t, X[k], y + rh / 2 + 2);
      });
    });
    g.fillStyle = '#6b756e'; g.font = '500 24px Tajawal, sans-serif';
    g.fillText(tr('بداية الشهر ونهايته بثبوت رؤية الهلال، والصيام يبدأ من أذان الفجر'), W / 2, H - 92);
    g.fillStyle = '#14503a'; g.font = '700 30px Tajawal, sans-serif'; g.fillText(tr('تطبيق أذكار المؤمن'), W / 2, H - 44);
    return c;
  }
  function share(r) {
    var msg = $('rMsg'), say = function (t) { if ($('rMsg')) $('rMsg').textContent = t; }; if (msg) msg.textContent = 'جارٍ تجهيز الصورة…';
    var fs = document.fonts && document.fonts.load ? Promise.all(['700 68px Amiri', '700 30px Tajawal', '500 30px Tajawal'].map(function (f) { return document.fonts.load(f, 'رمضان ٣٠ 30'); })).catch(function () {}) : Promise.resolve();
    return fs.then(function () {
      var c = draw(r), text = 'إمساكية رمضان من تطبيق «أذكار المؤمن» 🌙', data = c.toDataURL('image/png');
      if (ctx.R && ctx.R.shareImage) return ctx.R.shareImage({ data: data.split(',')[1], title: 'إمساكية رمضان', text: text }).then(function () { say(''); });
      return new Promise(function (ok) { c.toBlob(ok, 'image/png'); }).then(function (b) {
        var f = null; try { f = new File([b], 'imsakiya.png', { type: 'image/png' }); } catch (e) {}
        if (f && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], text: text }).then(function () { say(''); }, function (e) { say(''); if (e && e.name !== 'AbortError') throw e; });
        var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'imsakiya.png'; a.click(); say('اتحفظت الصورة في التنزيلات');
      });
    }).catch(function () { say('تعذّرت مشاركة الصورة، جرّب تاني'); });
  }

  /* ---------------- متابعة العبادة والقضاء ---------------- */
  var FST = ['لسه', 'صمت ✓', 'أفطرت (قضاء)'], sel = null;
  function owed() { var l = R().log, n = 0; for (var k in l) if (l[k].f === 2 && !l[k].paid) n++; return n + R().old; }
  function trackHtml(o) {
    var r = o.r, ti = Math.min(r.len - 1, o.i), h = '';
    if (ti >= 0) {
      if (sel == null || sel > ti) sel = ti;
      var d = P().noon(r.start, sel), k = P().ymd(d), x = R().log[k] || {}, rd = ((ctx.S.wird && ctx.S.wird.days && ctx.S.wird.days[k]) || []).length;
      h += '<div class="card"><div class="row"><button class="ghost" id="tPrev"' + (sel <= 0 ? ' disabled style="opacity:.3"' : '') + '>السابق</button><b>' + ar(sel + 1) + ' رمضان · ' + esc(dayName(d)) + '</b><button class="ghost" id="tNext"' + (sel >= ti ? ' disabled style="opacity:.3"' : '') + '>التالي</button></div>' +
        '<div class="sw"><span>🌙 الصيام</span><button class="' + (x.f ? 'pri' : 'ghost') + '" data-w="f" style="min-width:120px;' + (x.f === 2 ? 'background:var(--warn)' : '') + '">' + FST[x.f || 0] + '</button></div>' +
        [['t', '🕌 التراويح', ''], ['q', '📖 ورد القرآن', rd ? 'قرأت في التطبيق ' + pages(rd) : ''], ['s', '🤲 الصدقة', '']].map(function (y) {
          return '<div class="sw"><span>' + y[1] + (y[2] ? '<small class="sub" style="display:block">' + y[2] + '</small>' : '') + '</span><button class="' + (x[y[0]] ? 'pri' : 'ghost') + '" data-w="' + y[0] + '" style="min-width:120px">' + (x[y[0]] ? 'تم ✓' : 'لسه') + '</button></div>';
        }).join('') + '</div>';
      var sum = { f: 0, t: 0, q: 0, s: 0 }, grid = '';
      for (var i = 0; i < r.len; i++) {
        var e = R().log[P().ymd(P().noon(r.start, i))] || {}, n = (e.t ? 1 : 0) + (e.q ? 1 : 0) + (e.s ? 1 : 0);
        if (e.f === 1) sum.f++; if (e.t) sum.t++; if (e.q) sum.q++; if (e.s) sum.s++;
        grid += '<button data-d="' + i + '"' + (i > ti ? ' disabled' : '') + ' style="border:' + (i === sel ? '2px solid var(--gold)' : '1px solid var(--line)') + ';border-radius:10px;padding:6px 0;font:700 13px Tajawal;opacity:' + (i > ti ? '.4' : '1') + ';' + (e.f === 1 ? 'background:var(--green);color:#fff' : e.f === 2 ? 'background:var(--warn);color:#fff' : 'background:transparent;color:var(--ink)') + '">' + ar(i + 1) + '<div style="font-size:9px;line-height:1;height:9px">' + '•'.repeat(n) + '</div></button>';
      }
      h += '<div class="card"><b>الشهر كله</b><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:10px 0">' + grid + '</div><div class="stats" style="grid-template-columns:repeat(4,1fr)">' + [['f', 'صيام'], ['t', 'تراويح'], ['q', 'قرآن'], ['s', 'صدقة']].map(function (y) { return '<div><b>' + ar(sum[y[0]]) + '</b><span>' + y[1] + '</span></div>'; }).join('') + '</div></div>';
    } else h += '<div class="card" style="text-align:center;line-height:1.9">📅 جدول المتابعة هيبدأ مع أول يوم رمضان بإذن الله.<div class="sub">باقي ' + days(o.left) + '</div></div>';
    var w = owed();
    h += '<div class="card"><div class="row"><b>أيام القضاء</b><b style="font-size:22px;color:' + (w ? 'var(--warn)' : 'var(--green)') + '">' + ar(w) + '</b></div>' +
      '<div class="sub" style="line-height:1.8;margin:4px 0 10px">أي يوم تسجّله «أفطرت» يتضاف هنا لوحده. ولو عليك أيام من قبل كده زوّدها بنفسك، وبعد رمضان دوس «قضيت يوم».</div>' +
      '<div class="row"><button class="pri" id="qPay"' + (w ? '' : ' disabled style="opacity:.4"') + '>قضيت يوم ✓</button><button class="ghost" id="qAdd">+ يوم قديم</button></div>' +
      '<div class="ayah" style="font-size:18px">﴿ فَمَن كَانَ مِنكُم مَّرِيضًا أَوْ عَلَىٰ سَفَرٍ فَعِدَّةٌ مِّنْ أَيَّامٍ أُخَرَ ﴾</div><div class="sub" style="text-align:center">البقرة: ١٨٤</div></div>';
    return h;
  }
  function bindTrack(o) {
    var ti = Math.min(o.r.len - 1, o.i);
    if ($('tPrev')) { $('tPrev').onclick = function () { if (sel > 0) { sel--; redraw(); } }; $('tNext').onclick = function () { if (sel < ti) { sel++; redraw(); } }; }
    all('[data-d]', function (b) { b.onclick = function () { sel = +b.getAttribute('data-d'); redraw(); }; });
    all('[data-w]', function (b) {
      b.onclick = function () {
        var k = P().ymd(P().noon(o.r.start, sel)), L = R().log, x = L[k] = L[k] || {}, w = b.getAttribute('data-w');
        if (w === 'f') { x.f = ((x.f || 0) + 1) % 3; delete x.paid; } else x[w] = x[w] ? 0 : 1;
        // نحتفظ بسنتين تقريبًا، ولا نحذف أبدًا يومًا عليه قضاء
        var ks = Object.keys(L).sort(); for (var i = 0; ks.length - i > 65; i++) if (!(L[ks[i]].f === 2 && !L[ks[i]].paid)) delete L[ks[i]];
        ctx.persist(); redraw();
      };
    });
    $('qPay').onclick = function () {
      var L = R().log, k = Object.keys(L).sort().filter(function (z) { return L[z].f === 2 && !L[z].paid; })[0];
      if (R().old > 0) R().old--; else if (k) L[k].paid = P().ymd(new Date()); else return;
      ctx.persist(); redraw();
    };
    $('qAdd').onclick = function () { R().old++; ctx.persist(); redraw(); };
  }

  /* ---------------- خطة الختمة ---------------- */
  function plan(o) {
    var r = o.r, k = R().kh, sham = !!(ctx.S.quran && ctx.S.quran.ed === 'sham'), tot = (sham ? 522 : 604) * k.n;
    var wd = (ctx.S.wird && ctx.S.wird.days) || {}, i = Math.max(0, Math.min(r.len - 1, o.i)), before = 0, today = 0;
    if (o.i >= 0) for (var j = 0; j <= i; j++) { var y = P().ymd(P().noon(r.start, j)), n = (wd[y] || []).length + (k.extra[y] || 0); if (j < i) before += n; else today = n; }
    var left = r.len - i, need = Math.max(0, tot - before), per = Math.ceil(need / left);
    return { sham: sham, tot: tot, before: before, today: today, done: before + today, left: left, per: per, pray: Math.ceil(per / 5), started: o.i >= 0, over: o.i >= r.len };
  }
  function khatmaHtml(o) {
    var p = plan(o), n = R().kh.n, fin = p.done >= p.tot, pc = Math.min(100, Math.round(p.done / p.tot * 100));
    return '<div class="card"><b style="font-size:17px">خطة الختمة في رمضان</b><div class="sub" style="margin:6px 0">نفسك تختم كام مرة؟</div><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">' + [1, 2, 3, 4, 5].map(function (x) { return '<button class="' + (x === n ? 'pri' : 'ghost') + '" data-n="' + x + '">' + ar(x) + '</button>'; }).join('') + '</div></div>' +
      (fin ? '<div class="card tqbl">تقبّل الله، أتممت خطة الختمة 🤲</div>' : p.over ? '' :
      '<div class="card" style="text-align:center"><div class="sub">بعد كل صلاة</div><div style="font:700 34px Tajawal;color:var(--green)">' + pages(p.pray) + '</div><div class="sub">يعني ' + pages(p.per) + ' في اليوم' + (p.started ? '، وباقي ' + days(p.left) : ' من أول يوم رمضان') + '</div></div>') +
      (p.started ? '<div class="card"><div class="row"><b>النهارده</b><span>' + ar(p.today) + ' من ' + ar(p.per) + '</span></div><div class="prog"><i style="width:' + Math.min(100, p.per ? Math.round(p.today / p.per * 100) : 100) + '%"></i></div>' +
        '<div class="row" style="margin-top:12px"><b>الشهر كله</b><span>' + ar(p.done) + ' من ' + ar(p.tot) + ' صفحة (' + ar(pc) + '٪)</span></div><div class="prog"><i style="width:' + pc + '%"></i></div>' +
        (p.over ? '' : '<div class="sub" style="line-height:1.8;margin:10px 0 6px">الصفحات اللي تقراها في التطبيق بتتحسب لوحدها. ولو قريت من مصحف ورق زوّدها من هنا:</div><div class="row" style="justify-content:flex-start"><button class="ghost" data-x="1">+ ' + ar(1) + '</button><button class="ghost" data-x="4">+ ' + ar(4) + '</button><button class="ghost" data-x="20">+ ' + ar(20) + '</button><button class="ghost" data-x="-1">− ' + ar(1) + '</button></div>') + '</div>' : '') +
      '<div class="row"><button class="pri" id="kRead" style="flex:1;padding:12px">📖 افتح المصحف</button></div><div class="sub" style="text-align:center;margin-top:8px">محسوبة على ' + (p.sham ? 'مصحف الشمرلي (٥٢٢ صفحة)' : 'مصحف المدينة (٦٠٤ صفحة)') + '</div>';
  }
  function bindKhatma(o) {
    all('[data-n]', function (b) { b.onclick = function () { R().kh.n = +b.getAttribute('data-n'); ctx.persist(); redraw(); }; });
    all('[data-x]', function (b) { b.onclick = function () { var y = P().ymd(new Date()), e = R().kh.extra; e[y] = Math.max(0, (e[y] || 0) + (+b.getAttribute('data-x'))); var ks = Object.keys(e).sort(); while (ks.length > 35) delete e[ks.shift()]; ctx.persist(); redraw(); }; });
    $('kRead').onclick = function () { ctx.go('quran'); };
  }

  /* ---------------- التنبيهات ---------------- */
  var AL = [
    ['suhoor', '🥣 السحور', 'قبل أذان الفجر بـ٤٥ دقيقة، بنغمة المنبّه'],
    ['imsak', '⏳ الإمساك', ''],
    ['iftarDua', '🤲 الدعاء قبل المغرب', 'قبل المغرب بـ١٠ دقائق'],
    ['iftar', '🌇 الإفطار', 'دعاء الإفطار يظهر مع أذان المغرب'],
    ['witr10', '✨ الليالي الوترية', 'ليالي ٢١ و٢٣ و٢٥ و٢٧ و٢٩، الساعة ٨:٣٠ مساءً'],
    ['fitr', '🌾 زكاة الفطر', 'يوم ٢٧ ويوم ٢٩ رمضان، الساعة ١١ صباحًا'],
    ['takbir', '🎉 تكبيرات العيد', 'ليلة العيد بعد المغرب']
  ];
  function alertsHtml() {
    var s = st();
    return (P().place(ctx) ? '' : '<div class="card banner"><div class="row"><span>تنبيهات الإمساك والإفطار مش هتشتغل غير لما تختار مدينتك.</span><button id="rCity">اختر مدينتك</button></div></div>') +
      '<div class="card"><b style="font-size:17px">تنبيهات رمضان</b>' + AL.map(function (a) {
        return '<label class="sw"><span>' + a[1] + '<small class="sub" style="display:block">' + (a[0] === 'imsak' ? 'قبل الفجر بـ' + ar(imsakMin()) + (imsakMin() > 10 ? ' دقيقة' : ' دقائق') : a[2]) + '</small></span><input type="checkbox" data-a="' + a[0] + '"' + (s[a[0]] !== false ? ' checked' : '') + '></label>';
      }).join('') + '</div><div class="card sub" style="line-height:1.9">التنبيهات بتتجهز لشهرين قدام وتتجدد كل ما تفتح التطبيق، فافتحه مرة على الأقل قبل رمضان بأسبوع.' + (ctx.R ? '' : '<br>التنبيهات والهاتف مقفل متاحة في تطبيق أندرويد فقط.') + '</div>';
  }
  function bindAlerts() {
    if ($('rCity')) $('rCity').onclick = function () { ctx.go('times'); };
    all('[data-a]', function (b) { b.onchange = function () { st()[b.getAttribute('data-a')] = b.checked; ctx.persist(); P().sync(ctx); }; });
  }

  /* ---------------- الشاشة ---------------- */
  var TABS = [['table', '📅 الإمساكية'], ['duas', '🤲 الأدعية'], ['track', '✅ متابعتي'], ['khatma', '📖 الختمة'], ['alerts', '🔔 التنبيهات']];
  function redraw() { var y = window.scrollY; render(); window.scrollTo(0, y); }
  function render() {
    clearInterval(timer);
    var o = now0();
    if (!o) { view.innerHTML = '<div class="card sub">تعذّر حساب التاريخ الهجري على هذا الهاتف</div>'; return; }
    var top = '';
    if (o.phase === 'ramadan' && P().place(ctx)) top = '<div class="card row" style="' + BOX + '"><span id="rLbl">' + o.lbl + '</span><b id="rClk" dir="ltr" style="font-size:24px">' + clock(o.to) + '</b></div>';
    else if (o.left > 0) top = '<div class="card row" style="' + BOX + '"><span>باقي على رمضان</span><b style="font-size:20px">' + days(o.left) + '</b></div>';
    view.innerHTML = '<div class="card" style="padding:10px 14px"><div class="row"><b style="font-size:18px">🌙 رمضان</b><button class="ghost" id="rBack">رجوع</button></div></div>' + top +
      '<div class="chips" id="rTabs">' + TABS.map(function (t) { return '<button class="chip ' + (t[0] === tab ? 'on' : '') + '" data-tb="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      (tab === 'duas' ? duasHtml(o) : tab === 'track' ? trackHtml(o) : tab === 'khatma' ? khatmaHtml(o) : tab === 'alerts' ? alertsHtml() : tableHtml(o));
    $('rBack').onclick = function () { clearInterval(timer); back(); };
    all('[data-tb]', function (b) { b.onclick = function () { tab = b.getAttribute('data-tb'); window.scrollTo(0, 0); render(); }; });
    var on = view.querySelector('#rTabs .on'); if (on && on.scrollIntoView) try { on.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {}
    if (tab === 'track') bindTrack(o); else if (tab === 'khatma') bindKhatma(o); else if (tab === 'alerts') bindAlerts(); else if (tab !== 'duas') bindTable(o);
    if ($('rClk')) timer = setInterval(function () {
      var e = $('rClk'); if (!e) { clearInterval(timer); return; }
      if (new Date() >= o.to) redraw(); else e.textContent = clock(o.to);
    }, 1000);
  }
  window.Ramadan = {
    card: card, bindCard: bindCard,
    show: function (c, b) { ctx = c; view = c.view; back = b; sel = null; render(); },
    _draw: function () { return draw(P().ramadan(ctx)); }
  };
})();
