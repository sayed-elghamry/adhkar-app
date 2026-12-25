// «المزيد»: دليل العمرة والحج، عدّاد الأشواط (يدوي + تلقائي بالـGPS)، متابعة الصلوات، أسماء الله الحسنى، الرقية الشرعية، حاسبة الزكاة.
// كل الأدعية هنا من القرآن والسنة فقط، ومكتوب تحت كل واحد مصدره.
(function () {
  'use strict';
  var ctx = null, view = null, sub = null, rqAudio = null;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { return window.I18N ? I18N.digits(n) : String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function S() { return ctx.S; }
  function tabNow() { return ctx.tab ? ctx.tab() : 'more'; }
  function save() { ctx.persist(); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function z(t, m, c) { return '<div class="card" style="padding:12px 14px"><div class="ayah" style="font-size:19px;line-height:2.1;margin:0">' + esc(t) + '</div>' + (c ? '<div style="text-align:center;color:var(--gold);font-weight:700">' + (c === 1 ? 'مرة واحدة' : ar(c) + ' مرات') + '</div>' : '') + (m ? '<div class="sub" style="line-height:1.8;margin-top:4px">' + esc(m) + '</div>' : '') + '</div>'; }
  function head(title, back) {
    return '<div class="card" style="padding:10px 14px"><div class="row"><b style="font-size:18px">' + title + '</b>' + (back !== false ? '<button class="ghost" id="exBack">رجوع</button>' : '') + '</div></div>';
  }
  function bindBack() { var b = $('exBack'); if (b) b.onclick = function () { open(null); }; }

  var TOOLS = [
    ['ramadan', '🌙', 'رمضان', 'الإمساكية والأدعية والختمة ومتابعة الصيام والقضاء'],
    ['umrah', '🕋', 'دليل العمرة والحج', 'خطوة بخطوة مع الأدعية الواردة'],
    ['count', '🔄', 'عدّاد الأشواط', 'للطواف والسعي — يدوي أو تلقائي بالموقع'],
    ['salah', '✅', 'متابعة الصلوات', 'صليت؟ في جماعة؟ والصلوات الفايتة'],
    ['asma', '✨', 'أسماء الله الحسنى', 'التسعة والتسعون اسمًا ومعانيها'],
    ['ruqyah', '🤲', 'الرقية الشرعية', 'من القرآن والسنة، مع التلاوة'],
    ['zakat', '💰', 'حاسبة الزكاة', 'النصاب ومقدار الزكاة']
  ];

  /* ---------------- دليل العمرة والحج ---------------- */
  var TALBIYAH = 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ';
  var SAFA = 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ';
  var UMRAH = [
    { h: '١. الإحرام من الميقات', d: 'اغتسل وتطيّب في بدنك (لا في ثياب الإحرام)، والبس الإزار والرداء الأبيضين، والمرأة تلبس ما شاءت من الثياب الساترة بلا نقاب ولا قفازين. ثم انوِ العمرة بقلبك.', z: [
      ['لَبَّيْكَ عُمْرَةً', 'يقولها عند نية الإحرام. وفي صحيح مسلم (١٢٥١) أن النبي ﷺ قال: «لبيك عمرةً وحجًّا»'],
      [TALBIYAH, 'التلبية — رواه البخاري (١٥٤٩) ومسلم (١١٨٤). يكثر منها ويرفع بها الرجل صوته، ويقطعها المعتمر إذا بدأ الطواف'],
    ], n: 'بعد الإحرام تجنّب المحظورات: قص الشعر والأظافر، والطيب، وتغطية الرأس ولبس المخيط للرجل، والصيد، وعقد النكاح، والجماع ومقدماته.' },
    { h: '٢. دخول المسجد الحرام', d: 'قدّم رجلك اليمنى.', z: [
      ['اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', 'رواه مسلم (٧١٣)، ويسلّم على النبي ﷺ قبلها كما عند أبي داود (٤٦٥)'],
    ] },
    { h: '٣. الطواف (٧ أشواط)', d: 'ابدأ من الحجر الأسود والكعبة عن يسارك. استلم الحجر أو أشر إليه إن لم تستطع. يُسن للرجل الاضطباع (كشف الكتف الأيمن) في هذا الطواف، والرَّمَل (الإسراع مع تقارب الخطى) في الأشواط الثلاثة الأولى.', z: [
      ['اللَّهُ أَكْبَرُ', 'كلما حاذى الحجر الأسود — رواه البخاري (١٦١٣): «كلما أتى على الركن أشار إليه وكبّر»'],
      ['رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', 'بين الركن اليماني والحجر الأسود — رواه أبو داود (١٨٩٢) وحسّنه الألباني'],
    ], n: 'لا يثبت دعاء مخصوص لكل شوط، فادعُ بما شئت، واذكر الله، واقرأ القرآن. استخدم «عدّاد الأشواط» من «المزيد» عشان ما تتلخبطش.' },
    { h: '٤. ركعتا الطواف وزمزم', d: 'صلِّ ركعتين خلف مقام إبراهيم إن تيسر، وإلا ففي أي مكان من المسجد. اقرأ في الأولى «قل يا أيها الكافرون» وفي الثانية «قل هو الله أحد» (صحيح مسلم ١٢١٨). ثم اشرب من ماء زمزم.', z: [
      ['وَاتَّخِذُوا مِنْ مَقَامِ إِبْرَاهِيمَ مُصَلًّى', 'تلاها النبي ﷺ لما تقدّم إلى المقام — رواه مسلم (١٢١٨)'],
      ['مَاءُ زَمْزَمَ لِمَا شُرِبَ لَهُ', 'من قول النبي ﷺ — رواه ابن ماجه (٣٠٦٢) وصححه الألباني. فاشرب وادعُ بما تحب'],
    ] },
    { h: '٥. السعي بين الصفا والمروة (٧ أشواط)', d: 'من الصفا إلى المروة شوط، ومن المروة إلى الصفا شوط، وتنتهي عند المروة. يسرع الرجل بين العلمين الأخضرين.', z: [
      ['إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ، أَبْدَأُ بِمَا بَدَأَ اللَّهُ بِهِ', 'عند الاقتراب من الصفا في أول السعي فقط — رواه مسلم (١٢١٨)'],
      [SAFA, 'على الصفا مستقبل القبلة: يكبّر الله ويقولها ثلاث مرات ويدعو بينها، ويفعل على المروة مثل ذلك — رواه مسلم (١٢١٨)'],
    ] },
    { h: '٦. الحلق أو التقصير', d: 'يحلق الرجل رأسه أو يقصّر من جميع شعره، والحلق أفضل. والمرأة تقصّ من أطراف شعرها قدر أنملة. وبهذا تمت عمرتك.', z: [
      ['اللَّهُمَّ ارْحَمِ الْمُحَلِّقِينَ… وَالْمُقَصِّرِينَ', 'دعاء النبي ﷺ للمحلقين ثلاثًا ثم للمقصرين — رواه البخاري (١٧٢٧) ومسلم (١٣٠١)'],
    ] }
  ];
  var HAJJ = [
    { h: '٨ ذو الحجة: يوم التروية', d: 'يُحرم الحاج من مكانه بمكة ضحى، ثم يتوجه إلى منى، فيصلي بها الظهر والعصر والمغرب والعشاء والفجر، كل صلاة في وقتها، والرباعية ركعتين (صحيح مسلم ١٢١٨).', z: [[TALBIYAH, 'يكثر من التلبية — البخاري (١٥٤٩) ومسلم (١١٨٤)']] },
    { h: '٩ ذو الحجة: يوم عرفة', d: 'بعد طلوع الشمس يسير إلى عرفة، ويصلي الظهر والعصر جمعًا وقصرًا، ثم يتفرغ للذكر والدعاء مستقبل القبلة حتى غروب الشمس. وعرفة كلها موقف.', z: [
      ['لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', '«خير الدعاء دعاء يوم عرفة، وخير ما قلت أنا والنبيون من قبلي…» — رواه الترمذي (٣٥٨٥) وحسّنه الألباني'],
      ['الْحَجُّ عَرَفَةُ', 'من قول النبي ﷺ — رواه الترمذي (٨٨٩) وأبو داود (١٩٤٩) وصححه الألباني'],
    ] },
    { h: 'ليلة ١٠: مزدلفة', d: 'بعد الغروب يدفع إلى مزدلفة بسكينة، فيصلي بها المغرب والعشاء جمعًا، ويبيت بها، ويصلي الفجر، ثم يقف عند المشعر الحرام مستقبل القبلة يدعو ويكبّر ويهلّل حتى يُسفر جدًّا (صحيح مسلم ١٢١٨). ويجوز للضعفة الدفع بعد منتصف الليل.', z: [] },
    { h: '١٠ ذو الحجة: يوم النحر', d: 'يرمي جمرة العقبة بسبع حصيات، ثم ينحر هديه، ثم يحلق أو يقصّر، ثم يطوف طواف الإفاضة ويسعى. ولا حرج في تقديم بعضها على بعض (البخاري ٨٣ ومسلم ١٣٠٦).', z: [
      ['اللَّهُ أَكْبَرُ', 'مع كل حصاة — رواه مسلم (١٢١٨)'],
      ['بِسْمِ اللَّهِ وَاللَّهُ أَكْبَرُ', 'عند الذبح — رواه مسلم (١٩٦٦)'],
    ] },
    { h: '١١ و١٢ و١٣: أيام التشريق', d: 'يبيت بمنى، ويرمي الجمرات الثلاث كل يوم بعد الزوال: الصغرى ثم الوسطى ثم العقبة، بسبع حصيات لكل جمرة يكبّر مع كل حصاة، ويقف بعد الصغرى والوسطى مستقبل القبلة يدعو طويلًا، ولا يقف بعد العقبة (البخاري ١٧٥١). ومن تعجّل في يومين فلا إثم عليه.', z: [] },
    { h: 'طواف الوداع', d: 'آخر ما يفعله قبل السفر من مكة: «لا ينفرنّ أحد حتى يكون آخر عهده بالبيت» (مسلم ١٣٢٧)، ويسقط عن الحائض والنفساء.', z: [] }
  ];
  function renderUmrah() {
    var mode = sub === 'hajj' ? 'hajj' : 'umrah', L = mode === 'hajj' ? HAJJ : UMRAH;
    view.innerHTML = head('🕋 دليل العمرة والحج') +
      '<div class="card" style="padding:10px"><div class="chips"><button class="chip ' + (mode === 'umrah' ? 'on' : '') + '" data-m="umrah">العمرة</button><button class="chip ' + (mode === 'hajj' ? 'on' : '') + '" data-m="hajj">أيام الحج</button><button class="chip" data-m="count">🔄 عدّاد الأشواط</button></div></div>' +
      L.map(function (s) {
        return '<div class="card"><b style="font-size:17px;color:var(--green)">' + s.h + '</b><div style="line-height:1.9;margin-top:6px">' + esc(s.d) + '</div></div>' +
          s.z.map(function (x) { return z(x[0], x[1]); }).join('') + (s.n ? '<div class="card sub" style="line-height:1.9">💡 ' + esc(s.n) + '</div>' : '');
      }).join('') +
      '<div class="card sub" style="line-height:1.9">الخطوات مختصرة من صفة حج النبي ﷺ في حديث جابر (صحيح مسلم ١٢١٨). ولو عندك سؤال في حالة معيّنة اسأل أهل العلم.</div>';
    bindBack();
    Array.prototype.forEach.call(view.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { var m = b.getAttribute('data-m'); if (m === 'count') open('count'); else { sub = m; renderUmrah(); window.scrollTo(0, 0); } }; });
  }

  /* ---------------- محرّك العدّ التلقائي للأشواط (بالـGPS) ----------------
     الطواف: نحسب مكانك حوالين الكعبة ونجمع اللفّ عكس عقارب الساعة (الكعبة على يسارك)؛ كل ٣٦٠° = شوط.
     السعي: نقيس المسافة من نقطة آخر رجوع؛ كل ما تمشي ٣٠٠ متر تقريبًا في اتجاه واحد = شوط، ولما ترجع ٤٠ متر نعرف إنك لفّيت.
     الدوال هنا بحتة (من غير شاشة) عشان تتجرّب على مسارات وهمية. */
  var AutoLap = (function () {
    var KAABA = { lat: 21.422487, lng: 39.826206 }, MASAA = { lat: 21.42361, lng: 39.82722 };
    // ركن الحجر الأسود هو الركن الشرقي للكعبة تقريبًا (زاوية رياضية: ٠ = الشرق، وعكس عقارب الساعة موجب)
    var BLACK_STONE = 0;
    function xy(o, lat, lng) { return { x: (lng - o.lng) * Math.cos(o.lat * Math.PI / 180) * 111320, y: (lat - o.lat) * 110574 }; }
    function wrap(d) { d = ((d + 180) % 360 + 360) % 360 - 180; return d; }
    function tawaf(opt) {
      opt = opt || {};
      var e = { kind: 'tawaf', armed: false, started: false, laps: 0, cum: 0, last: null, sx: null, sy: null, lastLapT: 0, status: 'wait', r: null, acc: null };
      e.start = function (t) { e.started = true; e.cum = e.laps * 360; e.lastLapT = t || 0; };
      e.feed = function (lat, lng, acc, t) {
        e.acc = acc;
        var p = xy(KAABA, lat, lng);
        if (e.sx == null || acc > 25) { e.sx = p.x; e.sy = p.y; } else { e.sx += 0.6 * (p.x - e.sx); e.sy += 0.6 * (p.y - e.sy); }
        var r = Math.hypot(e.sx, e.sy); e.r = r;
        if (acc > 40) return (e.status = 'weak');
        if (r > 450) return (e.status = 'far');
        if (r < 6 || acc > r * 0.8) return (e.status = 'weak');
        var a = Math.atan2(e.sy, e.sx) * 180 / Math.PI, prev = e.last;
        e.last = a; e.status = 'ok';
        if (prev == null) return e.status;
        var d = wrap(a - prev);
        if (Math.abs(d) > 75) return e.status; // قفزة في الـGPS: نتجاهلها
        if (!e.started) {
          // بدء تلقائي: لما تعدّي خط الحجر الأسود وأنت ماشي والكعبة على يسارك
          var b1 = wrap(a - BLACK_STONE);
          if (e.armed && d > 0 && b1 >= 0 && b1 - d < 0) { e.start(t); e.cum += b1; return (e.status = 'start'); }
          return e.status;
        }
        e.cum += d; // موجب = عكس عقارب الساعة
        if (e.laps < 7 && e.cum >= (e.laps + 1) * 360 - 12 && (t - e.lastLapT) >= (opt.minLap || 40000)) { e.laps++; e.lastLapT = t; e.status = 'lap'; }
        return e.status;
      };
      e.frac = function () { return Math.max(0, Math.min(1, (e.cum - e.laps * 360) / 360)); };
      e.ang = function () { return e.last; };
      e.bump = function (k) { e.laps = Math.max(0, Math.min(7, e.laps + k)); e.cum = Math.min(Math.max(e.cum, e.laps * 360), e.laps * 360 + 300); };
      return e;
    }
    function sai(opt) {
      opt = opt || {};
      // المسعى ممتد تقريبًا شمال-جنوب (الصفا جنوب، المروة شمال)، فنقيس التقدّم على المحور ده بس عشان نقلّل تشويش الـGPS
      var LEG = opt.leg || 320, TURN = opt.turn || 50;
      var e = { kind: 'sai', armed: false, started: false, laps: 0, s0: null, s: null, ext: null, counted: false, dir: 0, status: 'wait', d: 0, acc: null, far: null };
      e.start = function () { e.started = true; e.s0 = null; e.counted = false; e.d = 0; };
      e.feed = function (lat, lng, acc, t) {
        e.acc = acc;
        var m = xy(MASAA, lat, lng); e.far = Math.hypot(m.x, m.y);
        if (acc > 35) return (e.status = 'weak');
        e.s = e.s == null ? m.y : e.s + 0.4 * (m.y - e.s);
        if (e.far > 700) return (e.status = 'far');
        e.status = 'ok';
        if (!e.started) { if (e.armed) { e.start(); e.status = 'start'; } else return e.status; }
        if (e.s0 == null) { e.s0 = e.s; return e.status; }
        var d = Math.abs(e.s - e.s0); e.d = d;
        if (!e.counted) {
          if (d >= LEG && e.laps < 7) { e.laps++; e.counted = true; e.dir = e.s > e.s0 ? 1 : -1; e.ext = e.s; e.status = 'lap'; }
        } else {
          if ((e.s - e.ext) * e.dir > 0) e.ext = e.s; // لسه ماشي لقدّام
          else if ((e.ext - e.s) * e.dir >= TURN) { e.s0 = e.ext; e.counted = false; e.d = Math.abs(e.s - e.s0); } // رجع: بداية شوط جديد من نقطة اللفّة
        }
        return e.status;
      };
      e.frac = function () { return e.counted ? 1 : Math.max(0, Math.min(1, e.d / LEG)); };
      e.bump = function (k) { e.laps = Math.max(0, Math.min(7, e.laps + k)); };
      return e;
    }
    return { tawaf: tawaf, sai: sai, KAABA: KAABA, BLACK_STONE: BLACK_STONE };
  })();

  /* ---------------- عدّاد الأشواط (يدوي + تلقائي بالموقع) ---------------- */
  var al = null; // { eng, watch, kind }
  function beep(n) {
    try {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      var a = beep.ctx = beep.ctx || new A(), t = a.currentTime;
      for (var i = 0; i < n; i++) { var o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.25, t + i * 0.3); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.3 + 0.25); o.connect(g); g.connect(a.destination); o.start(t + i * 0.3); o.stop(t + i * 0.3 + 0.26); }
    } catch (e) {}
  }
  function awake(on) { try { if (ctx && ctx.R && ctx.R.keepAwake) ctx.R.keepAwake({ on: on }).catch(function () {}); } catch (e) {} }
  function autoStop() {
    if (!al) return;
    try { navigator.geolocation.clearWatch(al.watch); } catch (e) {}
    al = null; awake(false);
  }
  function autoBegin(kind) {
    autoStop();
    var c = S().rounds;
    if (!navigator.geolocation) { alert('الموبايل ده مش بيدعم تحديد الموقع'); return; }
    var eng = AutoLap[kind](); eng.laps = c.n; eng.armed = true;
    al = { eng: eng, kind: kind, err: null };
    al.watch = navigator.geolocation.watchPosition(function (p) {
      if (!al || al.eng !== eng) return;
      al.err = null;
      var st = eng.feed(p.coords.latitude, p.coords.longitude, p.coords.accuracy || 99, Date.now());
      if (st === 'start') { try { navigator.vibrate && navigator.vibrate([60, 60, 60]); } catch (e) {} beep(1); }
      if (st === 'lap') {
        c.n = eng.laps; save();
        try { navigator.vibrate && navigator.vibrate(c.n === 7 ? [300, 100, 300, 100, 300] : [400]); } catch (e) {}
        beep(c.n === 7 ? 3 : 2);
        if (c.n >= 7) { autoStop(); if ($('rnAdd')) renderCount(); return; }
        if ($('rnAdd')) renderCount(); return;
      }
      autoPaint();
    }, function (e) { if (!al) return; al.err = e.code === 1 ? 'perm' : 'gps'; autoPaint(); }, { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
    awake(true);
  }
  function autoMsg() {
    var e = al.eng, m = function (x) { return ar(Math.round(x)); };
    if (al.err === 'perm') return '⚠ التطبيق محتاج إذن الموقع. افتح إعدادات التطبيق ← الأذونات ← الموقع ← «السماح أثناء الاستخدام».';
    if (al.err || e.acc == null) return '🛰️ بندوّر على إشارة الـGPS… خليك في مكان مكشوف شوية.';
    if (e.status === 'far') return '📍 إنت بعيد عن ' + (e.kind === 'sai' ? 'المسعى' : 'المطاف') + ' (حوالي ' + m(e.kind === 'sai' ? e.far : e.r) + ' متر). العدّ هيشتغل لما توصل.';
    if (e.status === 'weak') return '⚠ إشارة الـGPS ضعيفة دلوقتي (دقتها ±' + m(e.acc) + ' م). كمّل عادي، ولو شوط ما اتحسبش زوّده بالزرار.';
    if (!e.started) return e.kind === 'sai' ? 'قف على الصفا…' : '🕋 توجّه إلى بداية الطواف بمحاذاة الحجر الأسود (اللمبة الخضرا)، وامشِ والكعبة على يسارك. العدّ هيبدأ لوحده لما تعدّي الخط.';
    return '✓ شغّال — دقة الموقع ±' + m(e.acc) + ' م' + (e.kind === 'tawaf' && e.r ? ' · بُعدك عن الكعبة ' + m(e.r) + ' م' : '');
  }
  function ringSvg() {
    var e = al && al.kind === 'tawaf' ? al.eng : null, R = 100, C = 120; // C = المركز
    var pt = function (deg, r) { var a = deg * Math.PI / 180; return (C + r * Math.cos(a)).toFixed(1) + ',' + (C - r * Math.sin(a)).toFixed(1); };
    var arc = '';
    if (e && e.started && e.frac() > 0.005) {
      var end = e.ang(), span = e.frac() * 360, st = end - span;
      arc = '<path d="M' + pt(st, R) + ' A' + R + ',' + R + ' 0 ' + (span > 180 ? 1 : 0) + ',0 ' + pt(end, R) + '" fill="none" stroke="var(--green)" stroke-width="7" stroke-linecap="round"/>';
    }
    var me = e && e.last != null && (e.status === 'ok' || e.status === 'lap' || e.status === 'start') ? '<circle cx="' + pt(e.ang(), R).split(',')[0] + '" cy="' + pt(e.ang(), R).split(',')[1] + '" r="11" fill="var(--gold)" stroke="#fff" stroke-width="3"/>' : '';
    return '<svg viewBox="0 0 240 240" style="width:220px;height:220px;display:block;margin:0 auto">' +
      '<circle cx="120" cy="120" r="' + R + '" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="6 6"/>' + arc +
      '<line x1="' + pt(0, 30).split(',')[0] + '" y1="120" x2="' + pt(0, 114).split(',')[0] + '" y2="120" stroke="var(--gold)" stroke-width="2" stroke-dasharray="3 4"/>' +
      '<rect x="96" y="96" width="48" height="48" rx="3" fill="#1d1d1d" transform="rotate(45 120 120)"/>' +
      '<circle cx="' + pt(0, 34).split(',')[0] + '" cy="120" r="5" fill="var(--gold)"/>' + me +
      '<text x="232" y="14" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">↑ الشمال</text></svg>';
  }
  function autoPaint() {
    var s = $('alStat'); if (!s || !al) return;
    s.textContent = autoMsg();
    var r = $('alRing'); if (r) r.innerHTML = ringSvg();
    var b = $('alBar'); if (b) b.style.width = Math.round(al.eng.frac() * 100) + '%';
    var go = $('alGo'); if (go && al.kind === 'tawaf') go.style.display = al.eng.started ? 'none' : '';
  }
  function renderCount() {
    var c = S().rounds = S().rounds || { kind: 'tawaf', n: 0 };
    var saI = c.kind === 'sai', done = c.n >= 7, on = al && al.kind === c.kind;
    if (al && !on) autoStop();
    var where = saI ? (c.n % 2 === 0 ? 'من الصفا ← إلى المروة' : 'من المروة ← إلى الصفا') : 'ابدأ من الحجر الأسود والكعبة عن يسارك';
    var dots = ''; for (var i = 1; i <= 7; i++) dots += '<span style="display:inline-block;width:30px;height:30px;line-height:30px;border-radius:50%;margin:3px;font-weight:700;' + (i <= c.n ? 'background:var(--green);color:#fff' : 'border:1px solid var(--line)') + '">' + ar(i) + '</span>';
    var autoCard = done ? '' : on
      ? '<div class="card" style="text-align:center"><div class="row"><b>🛰️ العدّ التلقائي شغّال</b><button class="ghost" id="alOff">إيقاف</button></div>' +
        (saI ? '<div class="sub" style="margin-top:8px">' + where + '</div><div style="height:12px;border-radius:6px;background:var(--line);margin:8px 0;overflow:hidden"><div id="alBar" style="height:100%;width:0;background:var(--green);transition:width .5s"></div></div>'
             : '<div id="alRing"></div>') +
        '<div class="sub" id="alStat" style="line-height:1.8;margin-top:6px"></div>' +
        '<button class="ghost" id="alGo" style="margin-top:8px">' + (saI ? '' : 'أنا على خط الحجر الأسود، ابدأ العدّ دلوقتي') + '</button>' +
        '<div class="sub" style="font-size:12px;line-height:1.7;margin-top:8px">خلّي الشاشة مفتوحة والتطبيق قدّامك. الموبايل هيهزّ ويرنّ مع كل شوط.</div></div>'
      : '<div class="card" style="text-align:center"><button class="pri" id="alOn" style="width:100%;padding:12px;font-size:17px">🛰️ ابدأ ' + (saI ? 'السعي' : 'الطواف') + ' بالعدّ التلقائي</button>' +
        '<div class="sub" style="line-height:1.8;margin-top:8px">' + (saI ? 'دوس الزرار وإنت واقف على الصفا، وابدأ امشِ. التطبيق يعدّ الشوط لما تقرّب من المروة، ويعرف إنك رجعت.' : 'دوس الزرار، وروح لخط بداية الطواف بمحاذاة الحجر الأسود، وامشِ والكعبة على يسارك: العدّ هيبدأ لوحده.') +
        '<br>⚠ بيعتمد على الـGPS، ودقته جوّه الحرم بتقلّ (خصوصًا قريب من الكعبة وفي الأدوار المقفولة). الزرار الكبير تحت موجود دايمًا لو حبيت تعدّ بإيدك أو تصلّح العدد.</div></div>';
    view.innerHTML = head('🔄 عدّاد الأشواط') +
      '<div class="card" style="padding:10px"><div class="chips"><button class="chip ' + (!saI ? 'on' : '') + '" data-k="tawaf">الطواف</button><button class="chip ' + (saI ? 'on' : '') + '" data-k="sai">السعي</button></div></div>' +
      autoCard +
      '<div class="card" style="text-align:center"><div>' + dots + '</div>' +
      '<button id="rnAdd" style="width:' + (on ? 140 : 200) + 'px;height:' + (on ? 140 : 200) + 'px;border-radius:50%;border:0;margin:16px auto;display:block;background:' + (done ? 'var(--gold)' : 'var(--green)') + ';color:#fff;font:700 ' + (on ? 17 : 22) + 'px Tajawal">' +
      (done ? '✓ تمّ ' + (saI ? 'السعي' : 'الطواف') : (c.n ? '<span style="font-size:' + (on ? 40 : 54) + 'px;display:block">' + ar(c.n) + '</span>' : '') + (on ? '+ شوط بإيدك' : c.n ? 'دوس بعد ما تخلص الشوط' : 'دوس بعد أول شوط')) + '</button>' +
      '<div class="sub" style="line-height:1.8">' + (done ? (saI ? 'انتهى السعي عند المروة. الحلق أو التقصير.' : 'صلِّ ركعتي الطواف، ثم اشرب من زمزم.') : 'الشوط ' + ar(c.n + 1) + ': ' + where) + '</div>' +
      '<div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="ghost" id="rnUndo">↩ رجّع شوط</button><button class="ghost" id="rnReset">ابدأ من الأول</button></div></div>';
    bindBack();
    Array.prototype.forEach.call(view.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { if (c.kind !== b.getAttribute('data-k')) { autoStop(); c.kind = b.getAttribute('data-k'); c.n = 0; save(); renderCount(); } }; });
    $('rnAdd').onclick = function () { if (c.n < 7) { c.n++; if (al) al.eng.bump(1); save(); try { navigator.vibrate && navigator.vibrate(c.n === 7 ? [80, 40, 160] : 40); } catch (e) {} if (c.n >= 7) autoStop(); renderCount(); } };
    $('rnUndo').onclick = function () { if (c.n > 0) { c.n--; if (al) al.eng.bump(-1); save(); renderCount(); } };
    $('rnReset').onclick = function () { autoStop(); c.n = 0; save(); renderCount(); };
    if ($('alOn')) $('alOn').onclick = function () { autoBegin(c.kind); renderCount(); };
    if ($('alOff')) $('alOff').onclick = function () { autoStop(); renderCount(); };
    if ($('alGo')) { if (saI) $('alGo').style.display = 'none'; $('alGo').onclick = function () { if (al) { al.eng.start(Date.now()); beep(1); autoPaint(); } }; }
    if (on) autoPaint();
  }

  /* ---------------- متابعة الصلوات ---------------- */
  var PR = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
  var ST = ['لسه', 'صليت ✓', 'في جماعة ✓✓'];
  function renderSalah() {
    var log = S().salah = S().salah || {}, qd = S().qada = S().qada || {};
    var d = today(), day = log[d] = log[d] || {};
    var keys = Object.keys(log).sort(); while (keys.length > 60) delete log[keys.shift()];
    var week = '';
    for (var i = 6; i >= 0; i--) {
      var dt = new Date(); dt.setDate(dt.getDate() - i);
      var k = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'), x = log[k] || {};
      week += '<div style="text-align:center;flex:1"><div class="sub" style="font-size:11px">' + esc(dt.toLocaleDateString(window.LANG === 'en' ? 'en-GB' : 'ar-EG', { weekday: 'short' })) + '</div>' +
        PR.map(function (p) { var v = x[p[0]] || 0; return '<div style="width:18px;height:18px;margin:3px auto;border-radius:5px;' + (v === 2 ? 'background:var(--green)' : v === 1 ? 'background:var(--gold)' : 'border:1px solid var(--line)') + '"></div>'; }).join('') + '</div>';
    }
    var tq = 0; PR.forEach(function (p) { tq += qd[p[0]] || 0; });
    view.innerHTML = head('✅ متابعة الصلوات') +
      '<div class="card"><b>صلوات النهارده</b><div class="sub" style="margin:4px 0">المس الصلاة: لسه ← صليت ← في جماعة</div>' +
      PR.map(function (p) { var v = day[p[0]] || 0; return '<div class="sw"><span>' + p[1] + '</span><button class="' + (v ? 'pri' : 'ghost') + '" data-p="' + p[0] + '" style="min-width:120px">' + ST[v] + '</button></div>'; }).join('') + '</div>' +
      '<div class="card"><b>آخر ٧ أيام</b><div style="display:flex;gap:2px;margin-top:8px">' + week + '</div>' +
      '<div class="sub" style="margin-top:6px">🟩 في جماعة · 🟨 صليت · ⬜ ما اتسجلتش</div></div>' +
      '<div class="card"><div class="row"><b>الصلوات الفايتة (القضاء)</b><span class="sub">الإجمالي: ' + ar(tq) + '</span></div>' +
      '<div class="sub" style="margin:4px 0">زوّد العدد بالصلوات اللي عليك، ودوس − كل ما تقضي صلاة.</div>' +
      PR.map(function (p) { return '<div class="sw"><span>' + p[1] + '</span><span style="display:flex;gap:10px;align-items:center"><button class="ghost" data-q="' + p[0] + '" data-v="-1" style="width:44px">−</button><b style="min-width:30px;text-align:center">' + ar(qd[p[0]] || 0) + '</b><button class="ghost" data-q="' + p[0] + '" data-v="1" style="width:44px">+</button></span></div>'; }).join('') +
      '<div class="sub" style="line-height:1.8;margin-top:6px">«من نسي صلاة فليصلّها إذا ذكرها، لا كفارة لها إلا ذلك» — البخاري (٥٩٧) ومسلم (٦٨٤)</div></div>';
    bindBack();
    Array.prototype.forEach.call(view.querySelectorAll('[data-p]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-p'); day[k] = ((day[k] || 0) + 1) % 3; save(); renderSalah(); }; });
    Array.prototype.forEach.call(view.querySelectorAll('[data-q]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-q'); qd[k] = Math.max(0, (qd[k] || 0) + (+b.getAttribute('data-v'))); save(); var y = window.scrollY; renderSalah(); window.scrollTo(0, y); }; });
  }

  /* ---------------- أسماء الله الحسنى ---------------- */
  var ASMA = [
    ['الرَّحْمَنُ', 'ذو الرحمة الواسعة التي وسعت كل شيء'], ['الرَّحِيمُ', 'الموصل رحمته لعباده المؤمنين'], ['الْمَلِكُ', 'المالك لكل شيء، المتصرف فيه بلا مانع'],
    ['الْقُدُّوسُ', 'المنزّه عن كل نقص وعيب'], ['السَّلَامُ', 'السالم من كل نقص، ومنه السلامة'], ['الْمُؤْمِنُ', 'المصدّق لرسله، الذي يؤمّن عباده من ظلمه'],
    ['الْمُهَيْمِنُ', 'الرقيب الشاهد على خلقه'], ['الْعَزِيزُ', 'الغالب الذي لا يُغلب'], ['الْجَبَّارُ', 'الذي يجبر كسر عباده، والقاهر فوقهم'],
    ['الْمُتَكَبِّرُ', 'المتعالي عن صفات الخلق، صاحب الكبرياء'], ['الْخَالِقُ', 'الموجد للأشياء من العدم'], ['الْبَارِئُ', 'المبدع للخلق على غير مثال'],
    ['الْمُصَوِّرُ', 'الذي صوّر كل مخلوق على صورته'], ['الْغَفَّارُ', 'كثير المغفرة لذنوب عباده'], ['الْقَهَّارُ', 'الذي قهر كل شيء وخضع له'],
    ['الْوَهَّابُ', 'كثير العطاء بلا مقابل'], ['الرَّزَّاقُ', 'المتكفل بأرزاق الخلق جميعًا'], ['الْفَتَّاحُ', 'الذي يفتح أبواب الرحمة والرزق، ويحكم بين عباده'],
    ['الْعَلِيمُ', 'المحيط علمه بكل شيء'], ['الْقَابِضُ', 'الذي يقبض الرزق والأرواح بحكمته'], ['الْبَاسِطُ', 'الذي يبسط الرزق لمن يشاء'],
    ['الْخَافِضُ', 'الذي يخفض من يشاء بعدله'], ['الرَّافِعُ', 'الذي يرفع من يشاء بفضله'], ['الْمُعِزُّ', 'الذي يعز من يشاء'],
    ['الْمُذِلُّ', 'الذي يذل من يشاء بعدله'], ['السَّمِيعُ', 'الذي يسمع كل صوت'], ['الْبَصِيرُ', 'الذي يرى كل شيء'],
    ['الْحَكَمُ', 'الحاكم بين عباده بالحق'], ['الْعَدْلُ', 'الذي لا يظلم مثقال ذرة'], ['اللَّطِيفُ', 'العالم بدقائق الأمور، الرفيق بعباده'],
    ['الْخَبِيرُ', 'العالم ببواطن الأمور'], ['الْحَلِيمُ', 'الذي لا يعاجل بالعقوبة'], ['الْعَظِيمُ', 'ذو العظمة والجلال في ذاته وصفاته'],
    ['الْغَفُورُ', 'الساتر للذنوب، المتجاوز عنها'], ['الشَّكُورُ', 'الذي يجزي بالقليل من العمل كثيرًا'], ['الْعَلِيُّ', 'العالي فوق خلقه ذاتًا وقدرًا'],
    ['الْكَبِيرُ', 'الذي كل شيء دونه'], ['الْحَفِيظُ', 'الحافظ لكل شيء، ولأعمال عباده'], ['الْمُقِيتُ', 'المعطي القوت، والمقتدر على كل شيء'],
    ['الْحَسِيبُ', 'الكافي لعباده، والمحاسب لهم'], ['الْجَلِيلُ', 'ذو الجلال والعظمة'], ['الْكَرِيمُ', 'كثير الخير والعطاء'],
    ['الرَّقِيبُ', 'المطّلع على كل شيء، لا يغيب عنه شيء'], ['الْمُجِيبُ', 'الذي يجيب دعاء من دعاه'], ['الْوَاسِعُ', 'الذي وسع كل شيء رحمة وعلمًا'],
    ['الْحَكِيمُ', 'الذي يضع الأشياء في مواضعها'], ['الْوَدُودُ', 'المحب لعباده الصالحين، المحبوب لهم'], ['الْمَجِيدُ', 'ذو المجد والشرف الكامل'],
    ['الْبَاعِثُ', 'الذي يبعث الخلق بعد الموت'], ['الشَّهِيدُ', 'الحاضر الذي لا يغيب عنه شيء'], ['الْحَقُّ', 'الثابت الذي لا شك فيه'],
    ['الْوَكِيلُ', 'الكفيل بأمور خلقه، المتوكَّل عليه'], ['الْقَوِيُّ', 'صاحب القوة الكاملة'], ['الْمَتِينُ', 'الشديد القوة الذي لا يلحقه تعب'],
    ['الْوَلِيُّ', 'الناصر والمتولي أمور عباده المؤمنين'], ['الْحَمِيدُ', 'المحمود في ذاته وأفعاله'], ['الْمُحْصِي', 'الذي أحصى كل شيء عددًا'],
    ['الْمُبْدِئُ', 'الذي بدأ الخلق'], ['الْمُعِيدُ', 'الذي يعيد الخلق بعد فنائهم'], ['الْمُحْيِي', 'الذي يهب الحياة'],
    ['الْمُمِيتُ', 'الذي كتب الموت على خلقه'], ['الْحَيُّ', 'الدائم الحياة بلا بداية ولا نهاية'], ['الْقَيُّومُ', 'القائم بنفسه، المقيم لغيره'],
    ['الْوَاجِدُ', 'الغني الذي لا يعوزه شيء'], ['الْمَاجِدُ', 'ذو المجد والكرم'], ['الْوَاحِدُ', 'المتفرد في ذاته وصفاته'],
    ['الصَّمَدُ', 'السيد الذي يُقصد في الحوائج'], ['الْقَادِرُ', 'الذي لا يعجزه شيء'], ['الْمُقْتَدِرُ', 'التام القدرة'],
    ['الْمُقَدِّمُ', 'الذي يقدّم من يشاء بحكمته'], ['الْمُؤَخِّرُ', 'الذي يؤخر من يشاء بحكمته'], ['الْأَوَّلُ', 'الذي ليس قبله شيء'],
    ['الْآخِرُ', 'الذي ليس بعده شيء'], ['الظَّاهِرُ', 'الذي ليس فوقه شيء'], ['الْبَاطِنُ', 'الذي ليس دونه شيء'],
    ['الْوَالِي', 'المالك المتصرف في الأشياء'], ['الْمُتَعَالِي', 'المتنزّه عن صفات الخلق، العالي فوقهم'], ['الْبَرُّ', 'المحسن إلى عباده، كثير الخير'],
    ['التَّوَّابُ', 'الذي يوفّق للتوبة ويقبلها'], ['الْمُنْتَقِمُ', 'الذي ينتقم من المجرمين بعدله'], ['الْعَفُوُّ', 'الذي يمحو الذنوب ويتجاوز عنها'],
    ['الرَّءُوفُ', 'شديد الرحمة بعباده'], ['مَالِكُ الْمُلْكِ', 'المتصرف في ملكه كيف يشاء'], ['ذُو الْجَلَالِ وَالْإِكْرَامِ', 'صاحب العظمة والإنعام على خلقه'],
    ['الْمُقْسِطُ', 'العادل في حكمه'], ['الْجَامِعُ', 'الذي يجمع الخلائق ليوم القيامة'], ['الْغَنِيُّ', 'الذي لا يحتاج إلى أحد'],
    ['الْمُغْنِي', 'الذي يغني من يشاء من عباده'], ['الْمَانِعُ', 'الذي يمنع العطاء عمن يشاء بحكمته'], ['الضَّارُّ', 'الذي يقدّر الضر على من يشاء بحكمته'],
    ['النَّافِعُ', 'الذي يقدّر النفع لمن يشاء'], ['النُّورُ', 'نور السماوات والأرض، الهادي لخلقه'], ['الْهَادِي', 'الذي يهدي من يشاء إلى الحق'],
    ['الْبَدِيعُ', 'المبدع للخلق على غير مثال سابق'], ['الْبَاقِي', 'الدائم الذي لا يفنى'], ['الْوَارِثُ', 'الباقي بعد فناء الخلق'],
    ['الرَّشِيدُ', 'الذي يرشد الخلق إلى مصالحهم'], ['الصَّبُورُ', 'الذي لا يعاجل العصاة بالعقوبة']
  ];
  function renderAsma() {
    view.innerHTML = head('✨ أسماء الله الحسنى') +
      '<div class="card sub" style="line-height:1.9">قال النبي ﷺ: «إن لله تسعة وتسعين اسمًا، مائة إلا واحدًا، من أحصاها دخل الجنة» — البخاري (٢٧٣٦) ومسلم (٢٦٧٧). وسرد الأسماء بهذا الترتيب جاء في رواية الترمذي (٣٥٠٧)، ويرى كثير من العلماء أن هذا السرد من اجتهاد بعض الرواة، والأسماء نفسها ثابتة في القرآن والسنة إلا بعضها.</div>' +
      '<div class="card" style="padding:10px"><div class="sub" style="text-align:center;font-size:11px">' + ar(1) + '</div><div style="text-align:center;font:700 30px Amiri,serif;color:var(--green)" class="ayah">اللَّهُ</div><div class="sub" style="text-align:center">الاسم الجامع لكل صفات الكمال، المعبود بحق</div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">' +
      ASMA.map(function (a, i) { return '<div class="card" style="margin:0;padding:10px;text-align:center"><div class="sub" style="font-size:11px">' + ar(i + 2) + '</div><div class="ayah" style="font-size:22px;margin:2px 0;color:var(--green)">' + esc(a[0]) + '</div><div class="ayah" style="font:400 13px/1.7 Tajawal,sans-serif;color:var(--muted)">' + esc(a[1]) + '</div></div>'; }).join('') + '</div>';
    bindBack();
  }

  /* ---------------- الرقية الشرعية ---------------- */
  var RQ_Q = [
    ['الفاتحة', ['1:1', '1:2', '1:3', '1:4', '1:5', '1:6', '1:7'], 'رقى بها الصحابي فشُفي اللديغ، وقال النبي ﷺ: «وما يدريك أنها رقية» — البخاري (٥٧٤٩)'],
    ['آية الكرسي', ['2:255'], '«لن يزال عليك من الله حافظ، ولا يقربك شيطان حتى تصبح» — البخاري (٢٣١١)'],
    ['خواتيم سورة البقرة', ['2:285', '2:286'], '«من قرأ بالآيتين من آخر سورة البقرة في ليلة كفتاه» — البخاري (٥٠٠٩) ومسلم (٨٠٧)'],
    ['الإخلاص', ['112:1', '112:2', '112:3', '112:4'], 'يقرأ المعوذات وينفث في كفيه ويمسح بهما جسده — البخاري (٥٧٤٨) و(٥٠١٧)'],
    ['الفلق', ['113:1', '113:2', '113:3', '113:4', '113:5'], '«ما تعوّذ متعوّذ بمثلهما» — مسلم (٨١٤) وأبو داود (١٤٦٣)'],
    ['الناس', ['114:1', '114:2', '114:3', '114:4', '114:5', '114:6'], '']
  ];
  var RQ_S = [
    ['اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَأْسَ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا', 'البخاري (٥٧٤٣) ومسلم (٢١٩١)', 0],
    ['بِسْمِ اللَّهِ أَرْقِيكَ، مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ، مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ، اللَّهُ يَشْفِيكَ، بِسْمِ اللَّهِ أَرْقِيكَ', 'رقية جبريل للنبي ﷺ — مسلم (٢١٨٦)', 0],
    ['بِسْمِ اللَّهِ', 'ضع يدك على موضع الألم وقل: «بسم الله» ثلاثًا، ثم الدعاء التالي سبعًا — مسلم (٢٢٠٢)', 3],
    ['أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ', 'مسلم (٢٢٠٢)', 7],
    ['أَسْأَلُ اللَّهَ الْعَظِيمَ، رَبَّ الْعَرْشِ الْعَظِيمِ، أَنْ يَشْفِيَكَ', 'عند المريض سبع مرات — أبو داود (٣١٠٦) والترمذي (٢٠٨٣) وصححه الألباني', 7],
    ['أُعِيذُكُمَا بِكَلِمَاتِ اللَّهِ التَّامَّةِ، مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ', 'كان النبي ﷺ يعوّذ بها الحسن والحسين — البخاري (٣٣٧١)', 0],
    ['بِسْمِ اللَّهِ، تُرْبَةُ أَرْضِنَا، بِرِيقَةِ بَعْضِنَا، يُشْفَى سَقِيمُنَا، بِإِذْنِ رَبِّنَا', 'البخاري (٥٧٤٥) ومسلم (٢١٩٤)', 0]
  ];
  function stopRq() { if (rqAudio) { try { rqAudio.pause(); } catch (e) {} } rqAudio = null; }
  function playKeys(urls, btn) {
    stopRq();
    var a = new Audio(), i = 0; rqAudio = a;
    Array.prototype.forEach.call(view.querySelectorAll('.rqPlay'), function (b) { b.textContent = '🔊 استماع'; });
    btn.textContent = '⏸ إيقاف';
    a.onended = function () { if (rqAudio !== a) return; i++; if (i < urls.length) { a.src = urls[i]; a.play().catch(function () {}); } else { btn.textContent = '🔊 استماع'; rqAudio = null; } };
    a.onerror = function () { if (rqAudio === a) { btn.textContent = '⚠ تأكد من الإنترنت'; rqAudio = null; } };
    a.src = urls[0]; a.play().catch(function () {});
  }
  function renderRuqyah() {
    view.innerHTML = head('🤲 الرقية الشرعية') + '<div class="card sub" style="text-align:center;padding:24px">جارٍ التحميل…</div>';
    bindBack();
    var c = { S: ctx.S, persist: ctx.persist, view: ctx.view, R: ctx.R, go: ctx.go };
    var keys = []; RQ_Q.forEach(function (g) { keys = keys.concat(g[1]); });
    import('./quran.js').then(function (mod) {
      return mod.verses(c, keys).then(function (vs) {
        var byKey = {}; vs.forEach(function (v) { byKey[v.key] = v; });
        if (cur !== 'ruqyah' || tabNow() !== 'more') return;
        view.innerHTML = head('🤲 الرقية الشرعية') +
          '<div class="card sub" style="line-height:1.9">اقرأ على نفسك أو على المريض، وانفث في كفيك وامسح بهما موضع الألم أو الجسد. «كان النبي ﷺ إذا اشتكى يقرأ على نفسه بالمعوذات وينفث» — البخاري (٥٠١٦). التلاوة بصوت ' + esc(mod.reciterName(c)) + '، وتقدر تغيّر القارئ من المصحف.</div>' +
          '<div class="card" style="padding:10px 14px"><b style="color:var(--green)">من القرآن الكريم</b></div>' +
          RQ_Q.map(function (g, gi) {
            return '<div class="card"><div class="row"><b>' + g[0] + '</b><button class="ghost rqPlay" data-g="' + gi + '">🔊 استماع</button></div>' +
              '<div class="ayah" style="font-family:\'KFGQPC HAFS Uthmanic Script\',serif;font-size:22px;line-height:2.2;text-align:justify;margin-top:6px">' + g[1].map(function (k) { return esc(byKey[k] ? byKey[k].text : ''); }).join(' ') + '</div>' +
              (g[2] ? '<div class="sub" style="line-height:1.8">' + esc(g[2]) + '</div>' : '') + '</div>';
          }).join('') +
          '<div class="card" style="padding:10px 14px"><b style="color:var(--green)">من السنة النبوية</b></div>' +
          RQ_S.map(function (x) { return z(x[0], x[1], x[2]); }).join('');
        bindBack();
        Array.prototype.forEach.call(view.querySelectorAll('.rqPlay'), function (b) {
          b.onclick = function () {
            if (b.textContent.indexOf('⏸') === 0) { stopRq(); b.textContent = '🔊 استماع'; return; }
            var g = RQ_Q[+b.getAttribute('data-g')], urls = g[1].map(function (k) { return byKey[k].url; });
            // البسملة قبل السور (غير الفاتحة، فالبسملة آيتها الأولى)
            if (g[1][0].split(':')[1] === '1' && g[1][0] !== '1:1') urls.unshift(byKey['1:1'].url);
            playKeys(urls, b);
          };
        });
      });
    }).catch(function (e) { view.innerHTML = head('🤲 الرقية الشرعية') + '<div class="card sub">تعذّر التحميل: ' + esc(e && e.message || e) + '</div>'; bindBack(); });
  }

  /* ---------------- حاسبة الزكاة ---------------- */
  function renderZakat() {
    var z0 = S().zakat = S().zakat || {};
    function f(id, label, hint) { return '<div class="sw"><span>' + label + (hint ? '<small class="sub" style="display:block">' + hint + '</small>' : '') + '</span><input id="' + id + '" type="number" inputmode="decimal" min="0" value="' + (z0[id] != null ? esc(z0[id]) : '') + '" style="width:120px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:8px;font:500 15px Tajawal;text-align:center"></div>'; }
    view.innerHTML = head('💰 حاسبة الزكاة') +
      '<div class="card"><b>سعر الذهب النهارده</b>' + f('g24', 'سعر جرام الذهب عيار ٢٤', 'اكتبه من محل الذهب أو الإنترنت') + '</div>' +
      '<div class="card"><b>أموالك اللي عدّى عليها سنة هجرية</b>' +
      f('cash', 'فلوس سايلة وفي البنك') + f('gold24', 'ذهب عيار ٢٤ (جرام)') + f('gold21', 'ذهب عيار ٢١ (جرام)') + f('gold18', 'ذهب عيار ١٨ (جرام)') +
      f('silver', 'قيمة الفضة') + f('trade', 'قيمة بضاعة التجارة') + f('owed', 'ديون لك عند ناس هترجع') + f('debt', 'ديون عليك مستحقة', 'بتتخصم من المال') + '</div>' +
      '<div class="card" id="zRes"></div>' +
      '<div class="card sub" style="line-height:1.9">• النصاب: ما يساوي ٨٥ جرامًا من الذهب الخالص (عشرون دينارًا — أبو داود ١٥٧٣).<br>• المقدار: ربع العشر (٢٫٥٪) — «وفي الرِّقة ربع العشر» البخاري (١٤٥٤).<br>• يُشترط مرور حول هجري كامل على بلوغ النصاب.<br>• ذهب الزينة الذي تلبسه المرأة فيه خلاف بين العلماء، فاسأل من تثق في علمه.</div>';
    bindBack();
    function num(id) { var v = parseFloat(($(id).value || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })); return isFinite(v) && v > 0 ? v : 0; }
    function fmt(n) { return ar(Math.round(n).toLocaleString('en-US')); }
    function calc() {
      ['g24', 'cash', 'gold24', 'gold21', 'gold18', 'silver', 'trade', 'owed', 'debt'].forEach(function (id) { z0[id] = $(id).value; });
      save();
      var p = num('g24'), r = $('zRes');
      if (!p) { r.innerHTML = '<div class="sub">اكتب سعر جرام الذهب عيار ٢٤ الأول عشان نحسب النصاب.</div>'; return; }
      var goldV = (num('gold24') + num('gold21') * 21 / 24 + num('gold18') * 18 / 24) * p;
      var total = num('cash') + goldV + num('silver') + num('trade') + num('owed') - num('debt'), nisab = 85 * p;
      r.innerHTML = '<div class="sw"><span>إجمالي المال الزكوي</span><b>' + fmt(Math.max(0, total)) + '</b></div><div class="sw"><span>النصاب (٨٥ جرام ذهب)</span><b>' + fmt(nisab) + '</b></div>' +
        (total >= nisab ? '<div style="text-align:center;margin-top:10px"><div class="sub">الزكاة الواجبة (٢٫٥٪)</div><div style="font:700 30px Tajawal;color:var(--green)">' + fmt(total * 0.025) + '</div></div>'
          : '<div style="text-align:center;margin-top:10px;color:var(--muted)">المال أقل من النصاب، فلا زكاة فيه.</div>');
    }
    Array.prototype.forEach.call(view.querySelectorAll('input'), function (i) { i.oninput = calc; });
    calc();
  }

  /* ---------------- القائمة ---------------- */
  function renderMenu() {
    view.innerHTML = head('🧰 المزيد', false) + TOOLS.map(function (t) {
      return '<div class="card exTool" data-t="' + t[0] + '" style="cursor:pointer;display:flex;gap:12px;align-items:center"><span style="font-size:30px">' + t[1] + '</span><span style="flex:1"><b style="font-size:17px">' + t[2] + '</b><div class="sub">' + t[3] + '</div></span><span class="sub">‹</span></div>';
    }).join('');
    Array.prototype.forEach.call(view.querySelectorAll('.exTool'), function (el) { el.onclick = function () { open(el.getAttribute('data-t')); }; });
  }
  var cur = null;
  function open(t) {
    stopRq();
    cur = t; sub = null; window.scrollTo(0, 0);
    if (t === 'ramadan' && window.Ramadan) Ramadan.show(ctx, function () { open(null); });
    else if (t === 'umrah') renderUmrah(); else if (t === 'count') renderCount(); else if (t === 'salah') renderSalah();
    else if (t === 'asma') renderAsma(); else if (t === 'ruqyah') { sub = 'rq'; renderRuqyah(); } else if (t === 'zakat') renderZakat(); else renderMenu();
  }
  window.Extras = {
    show: function (c, t) { ctx = c; view = c.view; open(t || null); },
    back: function () { if (cur) { open(null); return true; } stopRq(); return false; },
    leave: stopRq
  };
  window.AutoLap = AutoLap;
})();
