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

  function V(id) { for (var i = 0; i < VOICES.length; i++) if (VOICES[i].id === id) return VOICES[i]; return null; }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function has(id) { return id === 'builtin' || st.have.indexOf(id) >= 0; }
  // المختارين فعلاً (ومتحمّلين)
  function chosen(s) {
    var c = (s.muezzins || ['builtin']).filter(function (id) { return V(id) && has(id); });
    return c.length ? c : ['builtin'];
  }

  /** المؤذن لصلاة معيّنة في يوم معيّن (بيتحسب هنا ويتبعت مع مواعيد المنبّه) */
  function pick(s, key, day) {
    var c = chosen(s);
    var mode = s.muezzinMode || 'rotate';
    if (mode === 'per') {
      var x = (s.muezzinPer || {})[key];
      if (x && c.indexOf(x) >= 0 && (key === 'fajr' || !V(x).fajr)) return x;
    }
    var gen = c.filter(function (id) { return !V(id).fajr; });
    var fj = c.filter(function (id) { return V(id).fajr; });
    var pool = key === 'fajr' && fj.length ? fj : gen;
    if (!pool.length) return 'builtin';
    var dn = Math.floor((day.getTime() - day.getTimezoneOffset() * 60000) / 864e5);
    var i = KEYS.indexOf(key); if (i < 0) i = 0;
    var n = mode === 'random' ? (dn * 7919 + i * 104729) % 1000003 : dn * 5 + i;
    return pool[n % pool.length];
  }
  function voiceFor(s, key, day) { var id = pick(s, key, day); return id === 'builtin' ? '' : id; }

  function refresh(R) {
    if (!R || !R.adhanVoices) return Promise.resolve(st);
    return R.adhanVoices().then(function (r) { loaded = true; st = r || st; st.have = (st.have || []).concat(['builtin']); return st; }).catch(function () { return st; });
  }

  function html(s) {
    var c = chosen(s), mode = s.muezzinMode || 'rotate';
    var rows = VOICES.map(function (v) {
      var h = has(v.id), sel = c.indexOf(v.id) >= 0 && (s.muezzins || ['builtin']).indexOf(v.id) >= 0;
      var busy = st.running && st.id === v.id;
      var pct = busy && st.size ? ' ' + ar(Math.floor(st.got * 100 / st.size)) + '٪' : '';
      var right = h
        ? '<button class="ghost" data-mzp="' + v.id + '" aria-label="تجربة">▶</button>' +
          (v.id !== 'builtin' ? '<button class="ghost" data-mzd="' + v.id + '" aria-label="حذف">🗑</button>' : '') +
          '<input type="checkbox" data-mzs="' + v.id + '"' + (sel ? ' checked' : '') + '>'
        : busy ? '<button class="ghost" data-mzx="1">جارٍ التحميل' + pct + ' ✕</button>'
        : '<button class="ghost" data-mzg="' + v.id + '"' + (st.running ? ' disabled' : '') + '>⬇ تحميل</button>';
      var sub = [v.sub, !h && v.mb ? ar(v.mb).replace('.', '٫') + ' ميجا' : ''].filter(Boolean).join(' · ');
      return '<div class="sw"><span>' + v.name + (sub ? '<small class="sub" style="display:block">' + sub + '</small>' : '') + '</span>' +
        '<span style="display:flex;gap:6px;align-items:center">' + right + '</span></div>';
    }).join('');
    var err = st.error ? '<div class="sub" style="color:var(--warn)">ما قدرناش نحمّل الصوت. اتأكد إن النت شغال وجرّب تاني.</div>' : '';
    var dist = '';
    if (c.length > 1) {
      dist = '<div class="sw"><span>لو اخترت أكتر من مؤذن</span><select id="mzMode">' +
        [['rotate', 'بالتناوب: كل صلاة بصوت'], ['random', 'عشوائي كل صلاة'], ['per', 'أحدد مؤذن لكل صلاة']].map(function (o) {
          return '<option value="' + o[0] + '"' + (mode === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join('') + '</select></div>';
      if (mode === 'per') dist += KEYS.map(function (k) {
        var cur = pick(s, k, new Date());
        return '<div class="sw"><span>' + PNAME[k] + '</span><select data-mzk="' + k + '">' +
          c.filter(function (id) { return k === 'fajr' || !V(id).fajr; }).map(function (id) {
            return '<option value="' + id + '"' + (id === cur ? ' selected' : '') + '>' + V(id).name.replace('الشيخ ', '') + '</option>';
          }).join('') + '</select></div>';
      }).join('');
    }
    var today = KEYS.map(function (k) { return PNAME[k] + ': ' + V(pick(s, k, new Date())).name.replace('الشيخ ', ''); }).join(' · ');
    return '<div class="card" id="mzCard"><b style="font-size:18px">🎙 اختيار المؤذن</b>' +
      '<div class="sub" style="line-height:1.8;margin:4px 0">اختار مؤذن أو أكتر (علّم ✓). صوت كل شيخ بيتحمّل من النت <b>مرة واحدة بس</b>، وبعد كده الأذان يشتغل من غير نت.</div>' +
      rows + err + dist +
      '<div class="sub" style="line-height:1.8;margin-top:6px">أذان النهارده ← ' + today + '</div>' +
      '<div class="sub" style="line-height:1.8">التسجيلات من أرشيف الإنترنت (archive.org)، ومحفوظة كما هي بدون أي تعديل.</div></div>';
  }

  function bind(ctx, rerender) {
    var s = ctx.S.settings, R = ctx.R, card = document.getElementById('mzCard');
    if (!card) return;
    if (!loaded && R) { refresh(R).then(function () { if (document.getElementById('mzCard')) rerender(); }); return; }
    function changed() { ctx.persist(); if (window.Prayer && window.adhan) Prayer.sync(ctx); rerender(); }
    function watch() {
      clearInterval(poll);
      poll = setInterval(function () {
        refresh(R).then(function () {
          if (!document.getElementById('mzCard')) { clearInterval(poll); return; }
          if (!st.running) {
            clearInterval(poll);
            // بعد ما التحميل يخلص: نختاره تلقائي
            var last = card.getAttribute('data-want');
            if (last && has(last)) { s.muezzins = (s.muezzins || ['builtin']).filter(function (x) { return x !== last; }).concat([last]); }
            changed();
          } else {
            var b = card.querySelector('[data-mzx]');
            if (b && st.size) b.textContent = 'جارٍ التحميل ' + ar(Math.floor(st.got * 100 / st.size)) + '٪ ✕';
          }
        });
      }, 700);
    }
    Array.prototype.forEach.call(card.querySelectorAll('[data-mzg]'), function (b) {
      b.onclick = function () {
        var v = V(b.dataset.mzg); if (!v || !R) return;
        card.setAttribute('data-want', v.id);
        b.disabled = true; b.textContent = 'جارٍ التحميل…';
        R.adhanVoiceDownload({ id: v.id, url: v.url }).then(function (r) { st = r; st.have = (st.have || []).concat(['builtin']); watch(); }).catch(function () {});
      };
    });
    var x = card.querySelector('[data-mzx]');
    if (x) { x.onclick = function () { R.adhanVoiceStop().then(function () { setTimeout(function () { refresh(R).then(rerender); }, 600); }); }; watch(); }
    Array.prototype.forEach.call(card.querySelectorAll('[data-mzs]'), function (b) {
      b.onchange = function () {
        var cur = (s.muezzins || ['builtin']).filter(function (id) { return id !== b.dataset.mzs; });
        if (b.checked) cur.push(b.dataset.mzs);
        s.muezzins = cur.length ? cur : ['builtin'];
        changed();
      };
    });
    Array.prototype.forEach.call(card.querySelectorAll('[data-mzp]'), function (b) {
      b.onclick = function () {
        var id = b.dataset.mzp;
        if (R) R.test({ kind: 5, voice: id === 'builtin' ? '' : id, who: 'بصوت ' + V(id).name }).catch(function () {});
      };
    });
    Array.prototype.forEach.call(card.querySelectorAll('[data-mzd]'), function (b) {
      b.onclick = function () {
        var id = b.dataset.mzd;
        if (!confirm('تمسح صوت ' + V(id).name + ' من الموبايل؟ (تقدر تحمّله تاني بعدين)')) return;
        R.adhanVoiceDelete({ id: id }).then(function (r) {
          st = r; st.have = (st.have || []).concat(['builtin']);
          s.muezzins = (s.muezzins || []).filter(function (x) { return x !== id; });
          changed();
        });
      };
    });
    var m = document.getElementById('mzMode');
    if (m) m.onchange = function () {
      if (this.value === 'per') { s.muezzinPer = {}; KEYS.forEach(function (k) { s.muezzinPer[k] = pick(s, k, new Date()); }); }
      s.muezzinMode = this.value; changed();
    };
    Array.prototype.forEach.call(card.querySelectorAll('[data-mzk]'), function (sel) {
      sel.onchange = function () { s.muezzinPer = s.muezzinPer || {}; s.muezzinPer[sel.dataset.mzk] = this.value; changed(); };
    });
  }

  window.Muezzin = { VOICES: VOICES, html: html, bind: bind, refresh: refresh, voiceFor: voiceFor, pick: pick,
    name: function (s) { var c = chosen(s); return c.length > 1 ? ar(c.length) + ' مؤذنين' : V(c[0]).name; } };
})();
