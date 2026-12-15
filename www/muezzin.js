// اختيار المؤذن: صوت كل مؤذن يتحمّل من النت مرة واحدة (أول ما تختاره) ويتحفظ في التطبيق،
// وبعدها الأذان يشتغل منه من غير نت. التسجيلات من أرشيف الإنترنت (archive.org) كما هي بدون تعديل.
(function () {
  var IA = 'https://archive.org/download/';
  // fajr: true = أذان فجر (فيه «الصلاة خير من النوم») فيشتغل للفجر بس
  var VOICES = [
    { id: 'builtin', name: 'الشيخ نصر الدين طوبار', sub: 'موجود في التطبيق' },
    { id: 'qatami', name: 'الشيخ ناصر القطامي', url: IA + 'KuranDosyalarm/NasirKatemi-kurdiMakami.mp3', mb: 1.1 },
    { id: 'dossari', name: 'الشيخ ياسر الدوسري', url: IA + 'KuranDosyalarm/YasirDusari-sabaMakami.mp3', mb: 1.4 },
    { id: 'mustafa', name: 'الشيخ مصطفى إسماعيل', url: IA + 'KuranDosyalarm/6-mustafaIsmail.mp3', mb: 0.8 },
    { id: 'banna', name: 'الشيخ محمود علي البنا', url: IA + 'KuranDosyalarm/MahmudAliBenna.mp3', mb: 0.7 },
    { id: 'husary', name: 'الشيخ محمود خليل الحصري', url: IA + 'KuranDosyalarm/MahmudHalilHusari-rastMakami.mp3', mb: 0.4 },
    { id: 'abdulbasit', name: 'الشيخ عبد الباسط عبد الصمد', url: IA + 'KuranDosyalarm/AbdulbasitAbdussamed.mp3', mb: 1.9 },
    { id: 'minshawi', name: 'الشيخ محمد صديق المنشاوي', url: IA + 'KuranDosyalarm/MuhammedSiddikMinshevi-3.mp3', mb: 0.8 },
    { id: 'afasy', name: 'الشيخ مشاري راشد العفاسي', sub: 'أذان الفجر بس', url: IA + 'KuranDosyalarm/MeariRaidAfasi.mp3', mb: 0.5, fajr: true },
    { id: 'khoja', name: 'الشيخ يونس خوجة', sub: 'مؤذن الحرم المكي', url: IA + '2913MakkahMaghribAdhanSheikhKhoja/2-9-13%20Makkah%20Maghrib%20Adhan%20Sheikh%20Khoja.mp3', mb: 2.5 },
    { id: 'hadrawi', name: 'الشيخ فاروق حضراوي', sub: 'مؤذن الحرم المكي', url: IA + 'MakkahAsrAdhan26813SheikhHadrawi/Makkah%20Asr%20Adhan%2026-8-13%20Sheikh%20Hadrawi.mp3', mb: 4.1 },
    { id: 'nayf', name: 'الشيخ نايف فيدة', sub: 'مؤذن الحرم المكي', url: IA + '3913MakkahIshaAdhanSheikhNayf/3-9-13%20Makkah%20Isha%20Adhan%20Sheikh%20Nayf.mp3', mb: 2.7 },
    { id: 'surayhi', name: 'الشيخ عبد المجيد السريحي', sub: 'مؤذن المسجد النبوي', url: IA + 'MadinahAsrAdhan2913SheikhSurayhi/Madinah%20Asr%20Adhan%202-9-13%20Sheikh%20Surayhi.mp3', mb: 2.5 },
    { id: 'mullah', name: 'الشيخ علي أحمد ملا', sub: 'مؤذن الحرم المكي · أذان الفجر بس', url: IA + 'MakkahFajrAdhan6913SheikhAliMullah/Makkah%20Fajr%20Adhan%206-9-13%20Sheikh%20Ali%20Mullah.mp3', mb: 2.9, fajr: true }
  ];
  var KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var PNAME = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  var st = { have: ['builtin'], running: false, id: '', got: 0, size: 0, error: '' };
  var poll = null, loaded = false;

  // أصوات من موبايل المستخدم (بيختار ملف أذان من عنده): s.myVoices = [{id, name}]
  function mine(s) { return (s && s.myVoices) || []; }
  var S0 = null;
  function V(id) {
    for (var i = 0; i < VOICES.length; i++) if (VOICES[i].id === id) return VOICES[i];
    var m = mine(S0).filter(function (x) { return x.id === id; })[0];
    return m ? { id: m.id, name: m.name, sub: 'من موبايلك', mine: true } : null;
  }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function has(id) { return id === 'builtin' || st.have.indexOf(id) >= 0; }
  function short(id) { var v = V(id); return v ? v.name.replace('الشيخ ', '') : ''; }
  // الأصوات المتاحة لصلاة: المتحمّلة بس (وأذان الفجر للفجر بس)
  function avail(s, key) {
    S0 = s;
    var out = VOICES.filter(function (v) { return has(v.id) && (key === 'fajr' || !v.fajr); }).map(function (v) { return v.id; });
    mine(s).forEach(function (m) { if (has(m.id)) out.push(m.id); });
    return out;
  }

  // النسخة الأولى كانت «بالتناوب»: نحوّل اختيار المستخدم القديم لمؤذن ثابت لكل صلاة مرة واحدة
  function legacy(s, key, day) {
    var c = (s.muezzins || ['builtin']).filter(function (id) { return V(id) && has(id); });
    var gen = c.filter(function (id) { return !V(id).fajr; }), fj = c.filter(function (id) { return V(id).fajr; });
    var pool = key === 'fajr' && fj.length ? fj : gen;
    if (!pool.length) return 'builtin';
    var dn = Math.floor((day.getTime() - day.getTimezoneOffset() * 60000) / 864e5);
    return pool[(dn * 5 + KEYS.indexOf(key)) % pool.length];
  }
  function migrate(s) {
    if (s.muezzinPer && s.muezzinV2) return false;
    var per = {};
    KEYS.forEach(function (k) { per[k] = (s.muezzinPer || {})[k] || legacy(s, k, new Date()); });
    s.muezzinPer = per; s.muezzinV2 = true;
    return true;
  }

  /** مؤذن الصلاة (المستخدم بيختاره لكل صلاة؛ لو مش متاح يرجع للشيخ طوبار) */
  function pick(s, key) {
    S0 = s;
    var x = (s.muezzinPer || {})[key];
    if (!s.muezzinV2) x = legacy(s, key, new Date());
    return x && avail(s, key).indexOf(x) >= 0 ? x : 'builtin';
  }
  function voiceFor(s, key) { var id = pick(s, key); return id === 'builtin' ? '' : id; }
  function silent(s, key) { return !!(s.adhanMute || {})[key]; }

  function refresh(R) {
    if (!R || !R.adhanVoices) return Promise.resolve(st);
    return R.adhanVoices().then(function (r) { loaded = true; st = r || st; st.have = (st.have || []).concat(['builtin']); return st; }).catch(function () { return st; });
  }

  /** اختيار المؤذن + زرار 🔔/🔕 لصلاة واحدة (في الإعدادات وفي صفحة المواقيت) */
  function ctl(s, k) {
    S0 = s;
    var mute = silent(s, k), cur = pick(s, k);
    return '<span style="display:flex;gap:6px;align-items:center">' +
      '<select data-mzk="' + k + '"' + (mute ? ' disabled style="opacity:.45"' : '') + '>' +
      avail(s, k).map(function (id) { return '<option value="' + id + '"' + (id === cur ? ' selected' : '') + '>' + short(id) + '</option>'; }).join('') +
      '</select><button class="ghost" data-mzm="' + k + '" aria-label="صامت أو صوت" style="min-width:44px">' + (mute ? '🔕' : '🔔') + '</button></span>';
  }
  function bindCtl(ctx, root, after) {
    var s = ctx.S.settings;
    if (!loaded && ctx.R) { refresh(ctx.R).then(after); return; }
    S0 = s;
    if (migrate(s)) ctx.persist();
    function changed() { ctx.persist(); if (window.Prayer && window.adhan) Prayer.sync(ctx); after(); }
    Array.prototype.forEach.call(root.querySelectorAll('[data-mzk]'), function (el) {
      el.onchange = function () { s.muezzinPer = s.muezzinPer || {}; s.muezzinPer[el.dataset.mzk] = this.value; s.muezzinV2 = true; changed(); };
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-mzm]'), function (b) {
      b.onclick = function () { s.adhanMute = s.adhanMute || {}; var k = b.dataset.mzm; s.adhanMute[k] = !s.adhanMute[k]; changed(); };
    });
  }

  function html(s) {
    S0 = s;
    var rows = KEYS.map(function (k) {
      return '<div class="sw"><span><b>' + PNAME[k] + '</b></span>' + ctl(s, k) + '</div>';
    }).join('');
    var list = VOICES.concat(mine(s).map(function (m) { return V(m.id); })).filter(Boolean).map(function (v) {
      var h = has(v.id), busy = st.running && st.id === v.id;
      var pct = busy && st.size ? ' ' + ar(Math.floor(st.got * 100 / st.size)) + '٪' : '';
      var right = h
        ? '<button class="ghost" data-mzp="' + v.id + '" aria-label="تجربة">▶</button>' +
          (v.id !== 'builtin' ? '<button class="ghost" data-mzd="' + v.id + '" aria-label="حذف">🗑</button>' : '<span style="color:var(--ok)">✓</span>')
        : busy ? '<button class="ghost" data-mzx="1">جارٍ التحميل' + pct + ' ✕</button>'
        : '<button class="ghost" data-mzg="' + v.id + '"' + (st.running ? ' disabled' : '') + '>⬇ تحميل</button>';
      var sub = [v.sub, !h && v.mb ? ar(v.mb).replace('.', '٫') + ' ميجا' : ''].filter(Boolean).join(' · ');
      return '<div class="sw"><span>' + v.name + (sub ? '<small class="sub" style="display:block">' + sub + '</small>' : '') + '</span>' +
        '<span style="display:flex;gap:6px;align-items:center">' + right + '</span></div>';
    }).join('');
    var err = st.error ? '<div class="sub" style="color:var(--warn)">ما قدرناش نحمّل الصوت. اتأكد إن النت شغال وجرّب تاني.</div>' : '';
    return '<div class="card" id="mzCard"><b style="font-size:18px">🎙 مؤذن كل صلاة</b>' +
      '<div class="sub" style="line-height:1.8;margin:4px 0">اختار المؤذن جنب كل صلاة. 🔔 = بصوت الأذان · 🔕 = إشعار بس من غير صوت.</div>' +
      rows +
      '<b style="display:block;margin-top:14px">⬇ أصوات المشايخ</b>' +
      '<div class="sub" style="line-height:1.8;margin:2px 0">حمّل الشيخ اللي عاوزه مرة واحدة بس (من النت)، وبعدها يظهر في اختيارات الصلوات ويشتغل من غير نت.</div>' +
      list + err +
      '<div class="row" style="margin-top:10px;justify-content:flex-start"><button class="ghost" id="mzAdd">📁 أضف أذان من موبايلك</button>' +
      '<input type="file" id="mzFile" accept="audio/*" style="display:none"></div>' +
      '<div class="sub" id="mzAddMsg" style="line-height:1.8"></div>' +
      '<div class="sub" style="line-height:1.8;margin-top:6px">تسجيلات المشايخ من أرشيف الإنترنت (archive.org)، ومحفوظة كما هي بدون أي تعديل.</div></div>';
  }

  function bind(ctx, rerender) {
    var s = ctx.S.settings, R = ctx.R, card = document.getElementById('mzCard');
    if (!card) return;
    if (!loaded && R) { refresh(R).then(function () { if (document.getElementById('mzCard')) rerender(); }); return; }
    S0 = s;
    if (migrate(s)) ctx.persist();
    function changed() { ctx.persist(); if (window.Prayer && window.adhan) Prayer.sync(ctx); rerender(); }
    function watch() {
      clearInterval(poll);
      poll = setInterval(function () {
        refresh(R).then(function () {
          if (!document.getElementById('mzCard')) { clearInterval(poll); return; }
          if (!st.running) { clearInterval(poll); changed(); }
          else {
            var b = card.querySelector('[data-mzx]');
            if (b && st.size) b.textContent = 'جارٍ التحميل ' + ar(Math.floor(st.got * 100 / st.size)) + '٪ ✕';
          }
        });
      }, 700);
    }
    function each(sel, f) { Array.prototype.forEach.call(card.querySelectorAll(sel), f); }
    bindCtl(ctx, card, rerender);
    each('[data-mzg]', function (b) {
      b.onclick = function () {
        var v = V(b.dataset.mzg); if (!v || !R) return;
        b.disabled = true; b.textContent = 'جارٍ التحميل…';
        R.adhanVoiceDownload({ id: v.id, url: v.url }).then(function (r) { st = r; st.have = (st.have || []).concat(['builtin']); watch(); }).catch(function () {});
      };
    });
    var x = card.querySelector('[data-mzx]');
    if (x) { x.onclick = function () { R.adhanVoiceStop().then(function () { setTimeout(function () { refresh(R).then(rerender); }, 600); }); }; watch(); }
    each('[data-mzp]', function (b) {
      b.onclick = function () {
        var id = b.dataset.mzp;
        if (R) R.test({ kind: 5, voice: id === 'builtin' ? '' : id, who: 'بصوت ' + V(id).name }).catch(function () {});
      };
    });
    each('[data-mzd]', function (b) {
      b.onclick = function () {
        var id = b.dataset.mzd;
        if (!confirm('تمسح صوت ' + V(id).name + ' من الموبايل؟')) return;
        R.adhanVoiceDelete({ id: id }).then(function (r) {
          st = r; st.have = (st.have || []).concat(['builtin']);
          s.myVoices = mine(s).filter(function (m) { return m.id !== id; });
          changed();
        });
      };
    });
    // أذان من ملف على الموبايل
    var add = document.getElementById('mzAdd'), file = document.getElementById('mzFile'), msg = document.getElementById('mzAddMsg');
    if (add && file) {
      add.onclick = function () { file.click(); };
      file.onchange = function () {
        var f = file.files && file.files[0]; if (!f || !R || !R.adhanVoiceImport) return;
        if (f.size > 15 * 1024 * 1024) { msg.textContent = 'الملف كبير أوي (أكتر من ١٥ ميجا). اختار ملف أصغر.'; return; }
        if (f.size < 20000) { msg.textContent = 'الملف ده صغير أوي، اتأكد إنه ملف الأذان.'; return; }
        msg.textContent = 'جارٍ الإضافة…';
        var rd = new FileReader();
        rd.onload = function () {
          var data = String(rd.result).split(',')[1] || '';
          var id = 'mine' + Date.now().toString(36);
          var name = (f.name || 'أذان من موبايلي').replace(/\.[^.]+$/, '').slice(0, 40);
          R.adhanVoiceImport({ id: id, data: data }).then(function (r) {
            st = r; st.have = (st.have || []).concat(['builtin']);
            if (st.have.indexOf(id) < 0) { msg.textContent = 'ما قدرناش نضيف الملف ده.'; return; }
            s.myVoices = mine(s).concat([{ id: id, name: name }]);
            changed();
          }).catch(function () { msg.textContent = 'ما قدرناش نضيف الملف ده.'; });
        };
        rd.onerror = function () { msg.textContent = 'ما قدرناش نقرا الملف.'; };
        rd.readAsDataURL(f);
      };
    }
  }

  window.Muezzin = { VOICES: VOICES, html: html, bind: bind, ctl: ctl, bindCtl: bindCtl, ready: function () { return loaded; }, refresh: refresh, voiceFor: voiceFor, pick: pick, silent: silent,
    who: function (s, key) { S0 = s; return V(pick(s, key)).name; },
    name: function (s) {
      S0 = s;
      var ids = KEYS.map(function (k) { return pick(s, k); }).filter(function (v, i, a) { return a.indexOf(v) === i; });
      return ids.length > 1 ? ar(ids.length) + ' مؤذنين (حسب كل صلاة)' : V(ids[0]).name;
    } };
})();
