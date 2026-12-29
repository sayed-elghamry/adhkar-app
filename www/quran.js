// المصحف الشريف: نص مجمع الملك فهد (رواية حفص، ترقيم صفحات مصحف المدينة ٦٠٤ صفحة)
// يُحمَّل عند فتح تبويب المصحف فقط.
import { Mushaf, Span } from './quran/quran-text.js';
import * as Recite from './recite.js';

const AR = (n) => (window.I18N ? window.I18N.digits(n) : String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const BASMALAH = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';

let M = null;
let loading = null;
function mushaf() {
  if (M) return Promise.resolve(M);
  if (!loading) {
    loading = Mushaf.hafs().then((m) => {
      M = m;
      const st = document.createElement('style');
      st.textContent = m.fontFace(m.font.url).replace('}', '; font-display: block; }');
      document.head.appendChild(st);
      return m;
    });
  }
  return loading;
}

const CSS = `
.sh-head{display:flex;justify-content:space-between;align-items:center;padding:calc(env(safe-area-inset-top) + 8px) 16px 8px;font:500 16px 'Tajawal';color:#fff;background:linear-gradient(#1d3a2c,#3d5a48)}
.sh-head span{flex:1;text-align:center}.sh-head span:first-child{text-align:right}.sh-head span:last-child{text-align:left}
.sh-ctl{position:fixed;inset:auto 0 0 0;z-index:6;background:var(--card);border-top:1px solid var(--line);padding:10px 12px calc(env(safe-area-inset-bottom) + 10px);box-shadow:0 -4px 16px rgba(0,0,0,.15);transform:translateY(110%);transition:transform .2s}
.sh-ctl.on{transform:none}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) #shImg.qa{filter:invert(.9) hue-rotate(180deg)}}
:root[data-theme=dark] #shImg.qa{filter:invert(.9) hue-rotate(180deg)}
body.reading{padding:0;background:var(--shbg,var(--bg))}
body.reading .wrap{max-width:none}
body.reading header,body.reading nav{display:none}
.q-top{position:sticky;top:0;z-index:3;background:var(--bg);padding:6px 0}
.q-bar{display:flex;align-items:center;justify-content:space-between;gap:8px}
.q-bar .ttl{font:700 15px 'Tajawal';text-align:center;flex:1;line-height:1.3}
.q-bar .ttl small{display:block;color:var(--muted);font-weight:400;font-size:12px}
.q-btn{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:8px 12px;font:500 14px 'Tajawal';cursor:pointer;min-width:44px}
.q-btn.on{background:var(--gold);color:#fff;border-color:var(--gold)}
.q-page{background:#fffbef;color:#1b1b1b;border:1px solid #e6d9b5;border-radius:10px;padding:14px 10px 10px;margin:6px 0;box-shadow:0 2px 10px rgba(0,0,0,.06);touch-action:pan-y}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .q-page{background:#16130c;color:#efe7d2;border-color:#3a311d}}
:root[data-theme=dark] .q-page{background:#16130c;color:#efe7d2;border-color:#3a311d}
.q-line{font-family:'KFGQPC HAFS Uthmanic Script',serif;font-size:var(--qfs,22px);line-height:1.95;text-align:justify;text-align-last:justify;white-space:nowrap;direction:rtl}
.q-line.c{text-align:center;text-align-last:center}
.q-page.qflow{text-align:justify;text-align-last:start;line-height:2.1}
.q-page.qflow .q-line{display:inline;white-space:normal;line-height:2.1}
.q-page.qflow .q-line::after{content:' '}
.q-page.qflow .q-sura,.q-page.qflow .q-bsm{text-align-last:center}
.q-zm{display:flex;gap:6px;align-items:center;justify-content:center;margin:4px 0 0}
.q-zm .q-btn{padding:6px 14px;font-weight:700}
.q-zm span{font-size:13px;color:var(--muted);min-width:64px;text-align:center}
.q-sura{margin:8px 0 4px;border:2px solid var(--gold);border-radius:10px;padding:4px;text-align:center;font:700 17px 'Amiri',serif;color:var(--green);background:linear-gradient(90deg,transparent,rgba(184,137,43,.12),transparent)}
.q-bsm{font-family:'KFGQPC HAFS Uthmanic Script',serif;font-size:var(--qfs,22px);text-align:center;line-height:1.9}
.q-foot{display:flex;justify-content:space-between;color:var(--muted);font-size:12px;padding:6px 4px 0}
.q-list .it{display:flex;align-items:center;gap:12px;padding:11px 4px;border-bottom:1px solid var(--line);cursor:pointer}
.q-list .it:last-child{border:none}
.q-list .num{width:36px;height:36px;border-radius:50%;border:1.5px solid var(--gold);display:flex;align-items:center;justify-content:center;font:700 14px 'Tajawal';color:var(--green);flex:0 0 auto}
.q-list .nm{flex:1;font:700 18px 'Amiri',serif}
.q-list .nm small{display:block;font:400 12px 'Tajawal';color:var(--muted)}
.q-list .pg{color:var(--muted);font-size:13px}
.q-search{display:flex;gap:8px}
.q-search input{flex:1;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:10px 12px;font:500 15px 'Tajawal'}
.q-res .r{padding:10px 4px;border-bottom:1px solid var(--line);cursor:pointer}
.q-res .r .t{font-family:'KFGQPC HAFS Uthmanic Script',serif;font-size:20px;line-height:1.9}
.q-res .r .m{font-size:12px;color:var(--muted)}
.q-tabs{display:flex;gap:5px;margin:6px 0;flex-wrap:wrap}
.q-tabs button{flex:1;padding:8px 4px;font-size:13px}
.q-juz{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.q-juz button{padding:10px 0}
.q-credit{font-size:11px;color:var(--muted);text-align:center;margin-top:10px;line-height:1.7}
.sh-sheet{position:fixed;inset:0;z-index:30;background:rgba(0,0,0,.45);display:flex;align-items:flex-end}
.sh-sheet>div{background:var(--card);color:var(--ink);width:100%;max-height:85vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px 14px calc(env(safe-area-inset-bottom) + 16px)}
.sh-sheet h3{margin:0 0 4px;font:700 17px 'Tajawal';text-align:center}
.bm-h{text-align:center;margin:4px 0 10px}.bm-h b{font:700 18px 'Tajawal';display:block}.bm-h small{color:var(--muted);font-size:12.5px;line-height:1.7;display:block}
.bm-sec{font:700 14px 'Tajawal';color:var(--gold);margin:4px 2px 8px}
.bm{display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--line);border-right:6px solid var(--c);border-radius:14px;padding:12px;margin-bottom:10px;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.bm .dot{width:14px;height:14px;border-radius:50%;background:var(--c);flex:0 0 auto}
.bm .bi{flex:1;min-width:0}.bm .bi b{display:block;font:700 16px 'Tajawal';color:var(--c)}
.bm .bi span{display:block;font-size:13px;margin-top:3px}.bm .bi small{display:block;color:var(--muted);font-size:12px;margin-top:2px}
.bm .go{background:var(--c);color:#fff;border:0;border-radius:10px;padding:8px 10px;font:600 13px 'Tajawal';white-space:nowrap}
.bm.empty .bi span{color:var(--muted)}
.th{border:1px solid var(--line);border-radius:14px;margin-bottom:10px;overflow:hidden;background:var(--card)}
.th.on{border:2px solid var(--gold)}
.th .pv{padding:16px 10px;text-align:center;font:400 24px 'Amiri',serif}
.th .ft{display:flex;align-items:center;gap:8px;padding:10px 12px}
.th .ft div{flex:1}.th .ft b{display:block;font:700 15px 'Tajawal'}.th .ft small{color:var(--muted);font-size:12px}
.q-page.dk .q-sura{color:inherit;border-color:#8a7440}.q-page.dk .q-foot{color:inherit;opacity:.7}
.hifz .ay:not(.rev):not(.cur){filter:blur(7px);opacity:.55}.hifz .ay.cur:not(.rev){filter:blur(4px)}
.ay.cur{background:rgba(233,178,60,.35);border-radius:6px}
.rc-bar{position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom) + 74px);z-index:25;background:var(--card);border:1px solid var(--gold);border-radius:16px;padding:10px 12px;box-shadow:0 6px 20px rgba(0,0,0,.25)}
body.reading .rc-bar{bottom:calc(env(safe-area-inset-bottom) + 10px)}
body.reading .sh-ctl.on ~ .rc-bar{bottom:calc(env(safe-area-inset-bottom) + 150px)}
.rc-bar .r1{display:flex;align-items:center;gap:8px}
.rc-bar select{flex:1;min-width:0;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:10px;padding:7px;font:500 14px Tajawal}
.rc-bar .pb{width:44px;height:44px;border-radius:50%;border:0;background:var(--green);color:#fff;font-size:18px}
.rc-bar .lb{font-size:13px;color:var(--muted);margin-top:6px;display:flex;justify-content:space-between;align-items:center;gap:6px}
.rc-bar .lb button{border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:10px;padding:5px 8px;font:500 12px Tajawal}
.th .ft button{border:0;border-radius:10px;padding:8px 12px;font:600 13px 'Tajawal';background:var(--green);color:#fff}
.th.on .ft button{background:transparent;color:var(--ok);font-weight:700}
`;
let cssDone = false;
function ensureCss() {
  if (cssDone) return;
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  cssDone = true;
}

/* ---------------- الحالة ---------------- */
// ctx = { S, persist, view, render }  — من الصفحة الرئيسية
let ctx = null;
let mode = 'index';      // index | page
let idxTab = 'surah';    // surah | juz | search | marks
let lastQuery = '';
// الورد اليومي والختمة: تُحسب الصفحة مقروءة إذا بقيت معروضة ٨ ثوانٍ
let readTimer = null;
function trackRead(key) {
  clearTimeout(readTimer);
  readTimer = setTimeout(() => {
    const S = ctx.S;
    const w = S.wird = S.wird || { target: 20, days: {}, kh: { pages: {}, n: 0 } };
    const d0 = new Date(), d = d0.getFullYear() + '-' + String(d0.getMonth() + 1).padStart(2, '0') + '-' + String(d0.getDate()).padStart(2, '0');
    w.days[d] = w.days[d] || [];
    if (w.days[d].indexOf(key) < 0) w.days[d].push(key);
    w.kh.pages[key] = 1;
    const ks = Object.keys(w.days).sort(); while (ks.length > 45) delete w.days[ks.shift()];
    ctx.persist();
  }, 8000);
}
function Q() {
  ctx.S.quran = ctx.S.quran || { page: 1, marks: [], last: 0 };
  return ctx.S.quran;
}

const MZ = [1, 1.25, 1.5, 1.75, 2, 2.5];   // درجات تكبير خط مصحف المدينة
function mz() { const z = +Q().mz; return MZ.indexOf(z) >= 0 ? z : 1; }
function zLabel() { const z = mz(); return z === 1 ? 'حجم الصفحة' : 'الخط ' + AR(Math.round(z * 100)) + '٪'; }
function fitFont(el) {
  // قِس أطول سطر ثم صغّر الخط حتى يتسع كل سطر لعرض الصفحة
  el.classList.remove('qflow');
  const avail = el.clientWidth - 22;
  let fs = 30;
  el.style.setProperty('--qfs', fs + 'px');
  let widest = 1;
  el.querySelectorAll('.q-line > span').forEach((sp) => { widest = Math.max(widest, sp.getBoundingClientRect().width); });
  fs = Math.max(12, Math.min(34, fs * avail / widest * 0.985));
  // عند التكبير: يزيد الخط وتنساب الأسطر لتملأ عرض الشاشة (بدل أسطر الصفحة الثابتة)
  const z = mz();
  if (z > 1) { el.classList.add('qflow'); fs *= z; }
  el.style.setProperty('--qfs', fs.toFixed(2) + 'px');
}

/* ---------------- رسم صفحة ---------------- */
function pageHtml(m, n) {
  const page = m.page(n);
  const lines = page.lines;
  const surahStarts = new Map(m.surahs.map((s) => [s.start, s]));
  const center = n <= 2;
  let h = '';
  for (const ln of lines) {
    const s = surahStarts.get(ln.start);
    if (s) {
      h += '<div class="q-sura">سُورَةُ ' + esc(s.nameAr) + '</div>';
      if (s.number !== 1 && s.number !== 9) h += '<div class="q-bsm">' + BASMALAH + '</div>';
    }
    // كل آية داخل السطر في span مستقل حتى تتلوّن أثناء التلاوة وتُلمس
    const runs = []; let a0 = ln.start, k0 = null;
    for (let p = ln.start; p <= ln.end; p++) {
      const ay = p < ln.end ? m.ayahAt(p) : null, k = ay ? ay.key : '';
      if (p === ln.start) { k0 = k; continue; }
      if (p === ln.end || k !== k0) { runs.push([a0, p, k0]); a0 = p; k0 = k; }
    }
    const inner = runs.map(([x, y, k]) => '<span class="ay"' + (k ? ' data-k="' + k + '"' : '') + '>' + esc(new Span(m, x, y).render({ marks: true, ayahMarks: true })) + '</span>').join(' ');
    const short = ln.length < 4;
    h += '<div class="q-line' + (center || short ? ' c' : '') + '"><span>' + inner + '</span></div>';
  }
  return h;
}

function surahOfPage(m, n) {
  const p = m.page(n);
  const ss = p.surahs;
  return ss.map((s) => s.nameAr).join(' · ');
}

function renderPage(m) {
  const q = Q();
  const n = Math.max(1, Math.min(m.pageCount, q.page | 0 || 1));
  q.page = n; q.last = Date.now(); ctx.persist(); trackRead('m' + n);
  readWidget('madina', n, m.page(n).surahs.map((x) => x.nameAr).join('، '));
  const bmi = BM('madina').findIndex((b) => b.leaf === n);
  const th = shTheme(), dk = th[0] === 'dark' || th[0] === 'amoled';
  const juz = m.page(n).juz;
  ctx.view.innerHTML =
    '<div class="q-top"><div class="q-bar">' +
      '<button class="q-btn" id="qBack">☰</button>' +
      '<div class="ttl">' + esc(surahOfPage(m, n)) + '<small>الصفحة ' + AR(n) + ' · الجزء ' + AR(juz ? juz.number : '') + '</small></div>' +
      '<button class="q-btn" id="qMark" aria-label="علامة"' + (bmi >= 0 ? ' style="background:' + BM_DEF[bmi][1] + ';color:#fff;border-color:' + BM_DEF[bmi][1] + '"' : '') + '>🔖</button>' +
    '</div>' +
    '<div class="q-zm"><button class="q-btn" id="qZin" aria-label="تكبير الخط">أ+</button><span id="qZv">' + zLabel() + '</span><button class="q-btn" id="qZout" aria-label="تصغير الخط">أ−</button></div>' +
    '</div>' +
    '<div class="q-page' + (dk ? ' dk' : '') + '" id="qPage" style="background:' + th[3] + ';color:' + th[4] + (th[0] === 'orig' ? '' : ';border-color:' + th[3]) + (th[0] === 'bright' ? ';font-weight:600' : '') + '">' + pageHtml(m, n) + '</div>' +
    '<div class="q-bar" style="margin-top:6px">' +
      '<button class="q-btn" id="qNext">→ التالية</button>' +
      '<button class="q-btn" id="qLook">🎨</button>' +
      '<button class="q-btn" id="qTaf">📖 تفسير</button>' +
      '<button class="q-btn" id="qListen">🔊</button>' +
      '<button class="q-btn" id="qGo">انتقال</button>' +
      '<button class="q-btn" id="qPrev">السابقة ←</button>' +
    '</div>' +
    '<button class="pri" id="qTasm" style="width:100%;margin-top:8px;padding:13px;font-size:16px">🎤 سمّع الصفحة بصوتك</button>';
  document.getElementById('qTasm').onclick = () => tasmi('madina');
  const pg = document.getElementById('qPage');
  fitFont(pg);
  window.onresize = () => { const e = document.getElementById('qPage'); if (e) fitFont(e); };
  const zoom = (d) => {
    const i = Math.max(0, Math.min(MZ.length - 1, MZ.indexOf(mz()) + d));
    q.mz = MZ[i]; ctx.persist(); fitFont(pg);
    document.getElementById('qZv').textContent = zLabel();
  };
  document.getElementById('qZin').onclick = () => zoom(1);
  document.getElementById('qZout').onclick = () => zoom(-1);
  const go = (d) => { const t = n + d; if (t >= 1 && t <= m.pageCount) { q.page = t; renderPage(m); window.scrollTo(0, 0); } };
  document.getElementById('qNext').onclick = () => go(1);
  document.getElementById('qPrev').onclick = () => go(-1);
  document.getElementById('qBack').onclick = () => { mode = 'index'; render(); };
  document.getElementById('qMark').onclick = () => {
    const el = sheet('<h3>حفظ ص ' + AR(n) + ' في علامة</h3><div class="sub" style="text-align:center;margin-bottom:10px">اختر لون العلامة، أو اضغط مطولاً لتسميتها أو مسحها</div>' + BM('madina').map((_, i) => bmCard(i, false, 'madina')).join(''));
    bindBm(el, (i) => { const b = BM('madina')[i]; b.leaf = n; b.at = Date.now(); ctx.persist(); el.remove(); renderPage(m); }, () => { el.remove(); renderPage(m); document.getElementById('qMark').click(); }, 'madina');
  };
  document.getElementById('qLook').onclick = () => {
    const el = sheet('<h3>مظهر القراءة</h3>' + themeCards());
    bindThemes(el, () => { el.remove(); renderPage(m); });
  };
  document.getElementById('qTaf').onclick = () => showTafsir(m.page(n).ayahs, 'ص ' + AR(n));
  const mAy = () => m.page(n).ayahs, mNext = () => { if (n < m.pageCount) { q.page = n + 1; renderPage(m); window.scrollTo(0, 0); } else stopAudio(); };
  document.getElementById('qListen').onclick = () => startListening(mAy, mNext);
  mountPlayer(mAy, mNext);
  if (PL.on && PL.list[PL.i] && !PL.list[PL.i].bsm) hl(PL.list[PL.i].a.key);
  // لمس آية: استمع من هنا أو تفسيرها
  if (Q().hide) pg.classList.add('hifz');
  pg.querySelectorAll('.ay[data-k]').forEach((sp) => sp.onclick = () => {
    if (Q().hide && !sp.classList.contains('rev')) { pg.querySelectorAll('.ay[data-k="' + sp.dataset.k + '"]').forEach((e) => e.classList.add('rev')); return; }
    const k = sp.dataset.k, a = mAy().find((x) => x.key === k); if (!a) return;
    if (!PL.playing) hl(k);
    const el = sheet('<h3>سورة ' + esc(a.surah.nameAr) + ' · آية ' + AR(a.number) + '</h3><div class="row" style="justify-content:center;gap:8px;margin-top:8px"><button class="pri" id="ayPlay">🔊 استمع من هنا</button><button class="ghost" id="ayTaf">📖 تفسيرها</button></div>');
    el.addEventListener('click', (e) => { if (e.target === el && !PL.playing) hl(null); });
    el.querySelector('#ayPlay').onclick = () => { el.remove(); if (PL.on && PL.playAt && document.getElementById('rcBar')) { const j = PL.list.findIndex((x) => !x.bsm && x.a.key === k); if (j >= 0) PL.playAt(j); } else startListening(mAy, mNext, k); };
    el.querySelector('#ayTaf').onclick = () => { el.remove(); if (!PL.playing) hl(null); showTafsir([a], 'آية ' + AR(a.number)); };
  });
  document.getElementById('qGo').onclick = () => {
    const v = prompt('رقم الصفحة (١ – ٦٠٤)', String(n));
    if (!v) return;
    const t = parseInt(String(v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), 10);
    if (t >= 1 && t <= m.pageCount) { q.page = t; renderPage(m); window.scrollTo(0, 0); }
  };
  // السحب: من اليسار إلى اليمين = الصفحة التالية (كما في المصحف الورقي)
  let x0 = null, y0 = null;
  pg.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  pg.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx > 0 ? 1 : -1);
  });
}

/* ---------------- الفهرس ---------------- */
function edSwitch(ed) {
  return '<div class="q-tabs" style="margin:0 0 4px">' +
    '<button class="q-btn' + (ed === 'madina' ? ' on' : '') + '" data-ed="madina">مصحف المدينة</button>' +
    '<button class="q-btn' + (ed === 'sham' ? ' on' : '') + '" data-ed="sham">مصحف الشمرلي</button></div>';
}
function bindEd() {
  ctx.view.querySelectorAll('[data-ed]').forEach((b) => b.onclick = () => { Q().ed = b.dataset.ed; idxTab = 'surah'; render(); });
}
function renderIndex(m) {
  const q = Q();
  if (q.ed === 'sham') { renderShamIndex(m); return; }
  let body = '';
  if (idxTab === 'surah') {
    body = '<div class="card q-list">' + m.surahs.map((s) =>
      '<div class="it" data-p="' + s.page.number + '"><span class="num">' + AR(s.number) + '</span>' +
      '<span class="nm">' + esc(s.nameAr) + '<small>' + (s.revelation === 'makki' ? 'مكية' : 'مدنية') + ' · ' + AR(s.ayahCount) + ' آية</small></span>' +
      '<span class="pg">ص ' + AR(s.page.number) + '</span></div>').join('') + '</div>';
  } else if (idxTab === 'juz') {
    let b = '';
    for (let j = 1; j <= m.juzCount; j++) b += '<button class="q-btn" data-p="' + m.juz(j).page.number + '">' + AR(j) + '</button>';
    body = '<div class="card"><div class="sub" style="margin-bottom:8px">اختر الجزء</div><div class="q-juz">' + b + '</div></div>';
  } else if (idxTab === 'marks') {
    body = '<div class="card"><div class="bm-h"><b>متابعة القراءة والعلامات المرجعية</b><small>اختر علامة للانتقال إليها أو اضغط مطولاً لتسميتها أو مسحها</small></div>' +
      '<div class="bm-sec">الفواصل والعلامات الملونة الخمس</div>' + BM('madina').map((_, i) => bmCard(i, true, 'madina')).join('') + '</div>';
  } else if (idxTab === 'look') {
    body = '<div class="card"><div class="bm-h"><b>مظهر القراءة والوضع الليلي</b><small>ألوان مريحة للعين تنطبق على المصحفين</small></div>' + themeCards() + '</div>';
  } else if (idxTab === 'marks_old') {
    body = '<div class="card q-list">' + (q.marks.length ? q.marks.map((p) =>
      '<div class="it" data-p="' + p + '"><span class="num">🔖</span><span class="nm">' + esc(surahOfPage(m, p)) + '<small>الجزء ' + AR(m.page(p).juz.number) + '</small></span><span class="pg">ص ' + AR(p) + '</span></div>').join('')
      : '<div class="sub">لا توجد علامات بعد. اضغط 🔖 أثناء القراءة لحفظ الصفحة.</div>') + '</div>';
  } else {
    body = '<div class="card"><div class="q-search"><input id="qQ" placeholder="ابحث بكلمات من الآية…" value="' + esc(lastQuery) + '"><button class="q-btn" id="qS">بحث</button></div><div class="q-res" id="qRes"></div></div>';
  }
  ctx.view.innerHTML =
    '<div class="card">' + edSwitch('madina') + '<div class="row"><b style="font-size:18px">المصحف الشريف</b>' +
      '<button class="pri" id="qCont">متابعة القراءة · ص ' + AR(q.page || 1) + '</button></div>' +
    '<div class="q-tabs">' +
      [['surah', 'السور'], ['juz', 'الأجزاء'], ['search', 'بحث'], ['marks', 'العلامات'], ['look', 'المظهر']].map(([k, t]) =>
        '<button class="q-btn' + (idxTab === k ? ' on' : '') + '" data-t="' + k + '">' + t + '</button>').join('') +
    '</div></div>' + body +
    '<div class="q-credit">نص المصحف برواية حفص عن عاصم من إصدار مجمع الملك فهد لطباعة المصحف الشريف (الخط العثماني، ترقيم مصحف المدينة)، عبر مكتبة quran-text (CC BY 4.0).</div>';
  ctx.view.querySelectorAll('.q-tabs button').forEach((b) => b.onclick = () => { idxTab = b.dataset.t; render(); });
  ctx.view.querySelectorAll('[data-p]').forEach((el) => el.onclick = () => { Q().page = +el.dataset.p; mode = 'page'; render(); window.scrollTo(0, 0); });
  bindBm(ctx.view, (i) => { const b = BM('madina')[i]; if (b.leaf == null) { bmEdit(i, render, 'madina'); return; } Q().page = b.leaf; mode = 'page'; render(); window.scrollTo(0, 0); }, render, 'madina');
  bindThemes(ctx.view, render);
  bindEd();
  document.getElementById('qCont').onclick = () => { mode = 'page'; render(); window.scrollTo(0, 0); };
  if (idxTab === 'search') {
    const inp = document.getElementById('qQ');
    const run = () => {
      lastQuery = inp.value.trim();
      const out = document.getElementById('qRes');
      if (lastQuery.length < 2) { out.innerHTML = ''; return; }
      const hits = m.search(lastQuery).slice(0, 60);
      out.innerHTML = hits.length ? '<div class="sub" style="margin:8px 0">' + AR(hits.length) + (hits.length === 60 ? '+' : '') + ' نتيجة</div>' + hits.map((sp) => {
        const a = m.ayahAt(sp.start);
        const s = m.surahAt(sp.start);
        const p = m.pageAt(sp.start).number;
        const txt = a ? a.render({ marks: true }) : sp.text;
        return '<div class="r" data-p="' + p + '"><div class="t">' + esc(txt.length > 220 ? txt.slice(0, 220) + '…' : txt) + '</div><div class="m">' + esc(s.nameAr) + (a ? ' · الآية ' + AR(a.number) : '') + ' · ص ' + AR(p) + '</div></div>';
      }).join('') : '<div class="sub" style="margin-top:8px">لا نتائج</div>';
      out.querySelectorAll('[data-p]').forEach((el) => el.onclick = () => { Q().page = +el.dataset.p; mode = 'page'; render(); window.scrollTo(0, 0); });
    };
    document.getElementById('qS').onclick = run;
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
    if (lastQuery) run();
  }
}

/* ---------------- مصحف الشمرلي (صور من archive.org) ---------------- */
const SH_ID = '20191116_20191116_1655';
const SH_LEAVES = 522;
function SH() {
  const q = Q();
  // الترقيم: الصورة n1 = الفاتحة (ص ٢ المطبوعة)، فرقم الصفحة = رقم الصورة + ١
  q.sham = q.sham || { leaf: 1, off: -1, marks: [] };
  if (!q.sham.v2) { q.sham.off = -1; q.sham.v2 = 1; }
  return q.sham;
}
// بداية كل سورة وكل جزء في مصحف الشمرلي (٥٢١ صفحة)، من بيانات مشروع Quran for Android (GPL-3)
const SH_SURA = [1, 2, 41, 63, 86, 104, 122, 144, 152, 168, 180, 192, 204, 209, 215, 220, 232, 242, 252, 259, 267, 275, 283, 290, 299, 305, 314, 322, 331, 337, 343, 346, 349, 357, 363, 368, 373, 379, 384, 391, 399, 404, 410, 416, 418, 422, 426, 429, 433, 436, 438, 441, 443, 446, 448, 451, 454, 458, 461, 464, 467, 468, 470, 471, 473, 475, 477, 479, 481, 483, 485, 487, 489, 490, 492, 494, 496, 497, 499, 500, 501, 502, 503, 504, 505, 506, 507, 508, 509, 510, 511, 511, 512, 513, 513, 513, 514, 515, 515, 516, 516, 517, 517, 518, 518, 519, 519, 519, 520, 520, 520, 521, 521, 521];
const SH_JUZ = [1, 19, 35, 51, 67, 83, 98, 115, 131, 147, 163, 180, 198, 215, 232, 249, 267, 283, 301, 319, 335, 352, 369, 387, 404, 422, 439, 458, 477, 497];
// الصورة رقم n في archive.org = الصفحة n بهذا الترقيم، والرقم المطبوع أسفل الصفحة = n + ١
const shPrinted = (leaf) => leaf + 1;
function shSurahOf(leaf) { let i = 0; while (i + 1 < SH_SURA.length && SH_SURA[i + 1] <= leaf) i++; return i + 1; }
// بداية كل ربع حزب (٢٤٠ ربعًا) في طبعة الشمرلي، من مشروع quran_android (GPL-3)
const SH_Q = [1,5,7,9,11,13,15,17,19,21,23,25,27,29,31,33,35,37,38,40,43,45,47,49,51,53,55,57,59,61,63,65,67,69,71,73,75,77,79,81,83,84,86,89,91,92,94,96,98,100,102,105,107,109,111,114,115,117,119,120,122,125,127,129,131,134,136,138,140,142,144,146,147,150,152,154,156,157,159,161,163,165,167,169,171,174,176,178,180,182,184,186,188,190,193,195,198,200,202,204,206,208,210,212,215,217,220,222,224,226,228,230,232,234,236,238,241,243,246,247,249,251,254,256,259,261,263,265,267,269,271,273,275,277,279,281,283,286,288,290,292,294,296,299,301,303,305,307,309,312,314,316,319,320,323,324,327,329,331,333,335,337,340,342,344,347,349,350,352,354,356,358,360,362,365,367,369,371,373,376,378,380,382,385,387,389,391,393,395,397,400,401,403,405,407,409,411,414,416,419,422,424,426,429,431,433,435,437,439,442,444,446,448,451,454,456,458,460,463,465,468,470,473,475,477,479,481,484,487,490,492,495,497,500,502,504,507,510,513,516];
// بداية كل صفحة في الشمرلي (سورة، آية) من مشروع quran_android (GPL-3)، لعرض تفسير الصفحة
const SH_PS = [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,8,8,8,8,8,8,8,8,8,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,10,10,10,10,10,10,10,10,10,10,10,10,11,11,11,11,11,11,11,11,11,11,11,11,12,12,12,12,12,12,12,12,12,12,12,13,13,13,13,13,13,14,14,14,14,14,14,15,15,15,15,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,17,17,17,17,17,17,17,17,18,18,18,18,18,18,18,18,18,18,19,19,19,19,19,19,19,20,20,20,20,20,20,20,20,21,21,21,21,21,21,21,21,22,22,22,22,22,22,22,22,23,23,23,23,23,23,23,24,24,24,24,24,24,24,24,24,25,25,25,25,25,25,26,26,26,26,26,26,26,26,26,27,27,27,27,27,27,27,28,28,28,28,28,28,28,28,28,29,29,29,29,29,29,29,30,30,30,30,30,31,31,31,31,32,32,33,33,33,33,33,33,33,33,33,34,34,34,34,34,35,35,35,35,35,36,36,36,36,36,37,37,37,37,37,37,37,38,38,38,38,38,39,39,39,39,39,39,39,40,40,40,40,40,40,40,40,41,41,41,41,41,42,42,42,42,42,42,43,43,43,43,43,44,44,44,45,45,45,46,46,46,46,47,47,47,47,48,48,48,48,49,49,49,50,50,51,51,51,52,52,53,53,53,54,54,55,55,55,56,56,56,57,57,57,57,58,58,58,59,59,59,60,60,61,61,62,63,63,64,64,65,65,66,67,67,67,68,68,69,69,70,70,71,71,72,73,73,74,74,75,76,76,77,77,78,79,79,80,81,82,83,84,85,86,87,89,89,91,92,94,96,98,99,101,104,106,109,112];
const SH_PA = [1,1,5,16,24,30,39,50,60,65,75,83,90,98,105,113,122,130,139,145,154,164,173,179,187,193,199,210,217,221,229,233,238,247,251,257,262,267,275,282,285,7,14,23,31,41,50,61,72,80,89,99,109,117,126,139,149,154,163,172,181,189,198,4,11,16,23,27,35,43,51,60,69,77,84,91,95,102,111,120,129,137,145,154,163,172,2,5,11,16,23,32,41,46,52,60,67,75,83,92,99,106,113,1,9,20,31,40,51,59,70,78,89,94,103,113,122,130,139,145,152,159,3,18,28,37,43,52,60,71,81,89,101,117,131,140,146,155,160,167,176,186,195,1,11,21,32,41,48,59,67,75,7,17,24,32,38,46,55,64,71,79,87,95,103,111,118,125,3,12,20,26,35,45,58,68,76,88,98,108,7,17,26,36,45,56,65,77,87,96,109,120,6,18,26,36,43,52,64,73,82,93,103,1,7,16,23,31,39,4,10,21,28,39,51,14,32,54,77,1,12,25,34,44,58,68,76,85,93,104,115,126,7,17,28,40,52,61,71,83,96,106,6,17,24,32,44,53,62,77,88,102,4,20,35,49,63,76,98,17,40,58,72,86,97,114,128,2,17,31,44,59,75,87,102,2,11,20,30,40,51,62,73,5,22,34,51,71,88,106,2,12,22,31,35,43,53,59,63,6,18,32,45,59,72,12,34,56,83,112,139,165,190,217,7,18,32,42,55,65,82,1,10,19,29,38,47,58,70,79,1,11,22,32,42,52,64,8,20,29,40,50,1,14,22,33,8,20,1,9,19,27,35,43,51,57,69,3,13,22,33,43,1,8,14,28,39,1,15,34,49,67,1,22,51,81,110,141,172,9,24,38,59,79,5,13,23,37,46,58,71,4,13,25,34,45,57,67,81,6,16,28,39,47,3,13,20,29,42,51,12,25,39,55,71,1,20,45,5,17,27,1,11,18,27,1,10,18,31,2,11,18,27,2,11,17,14,24,7,33,54,17,37,6,30,56,14,37,5,33,61,9,47,75,3,12,19,26,3,9,19,2,10,19,1,9,1,10,3,1,9,7,17,4,12,6,1,12,26,16,41,6,31,4,37,7,28,13,1,19,13,43,12,1,19,1,36,14,1,35,18,9,8,15,4,4,4,16,1,25,1,10,1,3,1,6,5,1,1,1,1];
function shAyahs(leaf) {
  if (!M || leaf < 1 || leaf > SH_PS.length) return [];
  const out = [];
  let a = M.surah(SH_PS[leaf - 1]).ayah(SH_PA[leaf - 1]);
  const endKey = leaf < SH_PS.length ? SH_PS[leaf] + ':' + SH_PA[leaf] : null;
  while (a && a.key !== endKey && out.length < 60) { out.push(a); a = a.next(); }
  return out;
}
function shHizbOf(leaf) { let i = 0; while (i + 1 < SH_Q.length && SH_Q[i + 1] <= leaf) i++; return Math.floor(i / 4) + 1; }
function shJuzOf(leaf) { let i = 0; while (i + 1 < SH_JUZ.length && SH_JUZ[i + 1] <= leaf) i++; return i + 1; }
// العلامات الخمس الملونة
const BM_DEF = [['الورد اليومي', '#d64545'], ['الحفظ والمراجعة', '#2e9b57'], ['قراءة التدبر', '#2f6fd6'], ['قيام الليل', '#c29b1f'], ['علامة مرجعية ٥', '#8a4fd0']];
function BM(ed) {
  if (ed === 'madina') {
    const q = Q();
    if (!q.bm) { const old = q.marks || []; q.bm = BM_DEF.map(([n], i) => ({ name: n, leaf: old[i] != null ? old[i] : null, at: old[i] != null ? Date.now() : 0 })); }
    return q.bm;
  }
  const sh = SH();
  if (!sh.bm) {
    const old = sh.marks || [];
    sh.bm = BM_DEF.map(([n], i) => ({ name: n, leaf: old[i] != null ? old[i] : null, at: old[i] != null ? Date.now() : 0 }));
  }
  return sh.bm;
}
const p2 = (n) => String(n).padStart(2, '0');
function bmDate(t) {
  const d = new Date(t); let h = d.getHours(); const pm = h >= 12; h = h % 12 || 12;
  return d.getFullYear() + '/' + p2(d.getMonth() + 1) + '/' + p2(d.getDate()) + ' - ' + p2(h) + ':' + p2(d.getMinutes()) + (pm ? ' م' : ' ص');
}
// صفحة العلامة: في الشمرلي leaf، وفي المدينة رقم الصفحة نفسه
function bmInfo(ed, l) {
  if (ed === 'madina') return { nm: surahOfPage(M, l), pg: l, juz: M.page(l).juz ? M.page(l).juz.number : '' };
  return { nm: M ? M.surahs[shSurahOf(l) - 1].nameAr : '', pg: shPrinted(l), juz: shJuzOf(l) };
}
function bmCard(i, withGo, ed) {
  const b = BM(ed)[i], c = BM_DEF[i][1], has = b.leaf != null;
  const inf = has && M ? bmInfo(ed, b.leaf) : null;
  return '<div class="bm' + (has ? '' : ' empty') + '" data-bm="' + i + '" style="--c:' + c + '"><span class="dot"></span><div class="bi"><b>' + esc(b.name) + '</b>' +
    (inf ? '<span>سورة ' + esc(inf.nm) + ' • صفحة ' + AR(inf.pg) + ' • الجزء ' + AR(inf.juz) + '</span><small>' + bmDate(b.at) + '</small>'
      : '<span>فارغة، احفظ فيها صفحة من زر 🔖 أثناء القراءة</span>') + '</div>' +
    (inf && withGo ? '<button class="go" data-go="' + i + '">انتقال ص ' + AR(inf.pg) + '</button>' : '') + '</div>';
}
// التفسير الميسر (مجمع الملك فهد) محفوظ داخل التطبيق ويعمل بلا إنترنت
let TAF = null;
function loadTafsir() {
  if (TAF) return Promise.resolve(TAF);
  return fetch('muyassar.json').then((r) => r.json()).then((j) => (TAF = j));
}
// التفسير الميسر يشرح أحيانًا عدة آيات معًا: نجمعها تحت شرح واحد
function groupTaf(ayahs, T) {
  const out = [];
  ayahs.forEach((a) => {
    const t = ((T[a.surah.number - 1] || [])[a.number - 1]) || '';
    const last = out[out.length - 1];
    if (last && last.t === t && last.a[0].surah.number === a.surah.number) last.a.push(a); else out.push({ a: [a], t });
  });
  return out;
}
function showTafsir(ayahs, title) {
  const el = sheet('<h3>📖 التفسير الميسر · ' + esc(title) + '</h3><div class="sub" style="text-align:center">جارٍ التحميل…</div>');
  loadTafsir().then((T) => {
    el.firstChild.innerHTML = '<h3>📖 التفسير الميسر · ' + esc(title) + '</h3>' +
      (ayahs.length ? groupTaf(ayahs, T).map((g) => '<div style="border-bottom:1px solid var(--line);padding:10px 2px">' +
        '<div style="font-family:\'KFGQPC HAFS Uthmanic Script\',serif;font-size:21px;line-height:1.9;color:var(--green)">' + g.a.map((a) => esc(a.render({ marks: true })) + ' ﴿' + AR(a.number) + '﴾').join(' ') + '</div>' +
        '<div style="font-size:12px;color:var(--gold);margin:2px 0">سورة ' + esc(g.a[0].surah.nameAr) + ' · ' + (g.a.length > 1 ? 'الآيات ' + AR(g.a[0].number) + '–' + AR(g.a[g.a.length - 1].number) : 'آية ' + AR(g.a[0].number)) + '</div>' +
        '<div style="line-height:1.9;font-size:16px">' + esc(g.t) + '</div></div>').join('')
        : '<div class="sub">لا توجد آيات في هذه الصفحة.</div>') +
      '<div class="q-credit">التفسير الميسر، إعداد نخبة من العلماء، مجمع الملك فهد لطباعة المصحف الشريف.</div>' +
      '<div class="row" style="justify-content:center;margin-top:10px"><button class="pri" id="tafX">إغلاق</button></div>';
    el.querySelector('#tafX').onclick = () => el.remove();
  }).catch(() => { el.firstChild.innerHTML = '<div class="sub">تعذّر تحميل التفسير.</div>'; });
}
/* ---------------- التلاوة ---------------- */
// القراء من everyayah.com (ملف لكل آية). الاستماع من النت، والحفظ على الهاتف عند «تنزيل» فقط.
const RECITERS = [
  ['husary', 'الحصري (مرتّل)', 'Husary_64kbps'],
  ['husary_m', 'الحصري (مجوّد)', 'Husary_Mujawwad_64kbps'],
  ['minshawi', 'المنشاوي (مرتّل)', 'Minshawy_Murattal_128kbps'],
  ['minshawi_m', 'المنشاوي (مجوّد)', 'Minshawy_Mujawwad_64kbps'],
  ['basit', 'عبد الباسط (مرتّل)', 'Abdul_Basit_Murattal_64kbps'],
  ['basit_m', 'عبد الباسط (مجوّد)', 'Abdul_Basit_Mujawwad_128kbps'],
  ['mustafa', 'مصطفى إسماعيل', 'Mustafa_Ismail_48kbps'],
  ['banna', 'محمود علي البنا', 'mahmoud_ali_al_banna_32kbps']
];
const pad3 = (n) => String(n).padStart(3, '0');
const ayName = (s, a) => pad3(s) + pad3(a);
function rec() { return RECITERS.find((r) => r[0] === Q().rec) || RECITERS[0]; }
const recFiles = {};   // folder → {dir, set}
let recSt = null;
function refreshRec() {
  const f = rec()[2];
  if (!R() || !R().audioStatus) return Promise.resolve();
  return R().audioStatus({ folder: f }).then((st) => {
    recSt = st; recPubOk = !!st.pubOk;
    const iset = new Set(st.files || []), pset = new Set(st.pfiles || []);
    recFiles[f] = { dir: st.dir, pdir: st.pdir, iset, pset, set: new Set([...iset, ...pset]) };
  }).catch(() => {});
}
let recPubOk = false;
const recPub = () => !!(Q().recPub && recPubOk);
function ayLocal(name) {
  const f = rec()[2], loc = recFiles[f], fn = name + '.mp3';
  if (!loc || !(window.Capacitor && window.Capacitor.convertFileSrc)) return null;
  const d = loc.pset.has(fn) ? loc.pdir : loc.iset.has(fn) ? loc.dir : null;
  return d ? window.Capacitor.convertFileSrc(d + '/' + fn) : null;
}
function ayUrl(name) { return ayLocal(name) || ayStream(name); }
function ayStream(name) { return 'https://everyayah.com/data/' + rec()[2] + '/' + name + '.mp3'; }
// قائمة التشغيل لصفحة: البسملة قبل أول كل سورة (عدا الفاتحة والتوبة)
function playlist(ayahs) {
  const out = [];
  ayahs.forEach((a) => {
    if (a.number === 1 && a.surah.number !== 1 && a.surah.number !== 9) out.push({ n: '001001', a, bsm: true });
    out.push({ n: ayName(a.surah.number, a.number), a });
  });
  return out;
}
const PL = { on: false, list: [], i: 0, audio: null, playing: false, cont: false };
let recPoll = null;
/** شريط الاستماع؛ getAyahs: آيات الصفحة الحالية، nextPage: ينتقل للصفحة التالية ويعيد الرسم */
function mountPlayer(getAyahs, nextPage) {
  const old = document.getElementById('rcBar'); if (old) old.remove();
  if (!PL.on) return;
  const bar = document.createElement('div'); bar.className = 'rc-bar'; bar.id = 'rcBar';
  ctx.view.appendChild(bar);
  const sp = document.createElement('div'); sp.style.height = '120px'; ctx.view.appendChild(sp);
  PL.list = playlist(getAyahs());
  if (PL.cont) {
    PL.cont = false;
    let i0 = 0;
    if (PL.startKey) { const j = PL.list.findIndex((x) => !x.bsm && x.a.key === PL.startKey); if (j >= 0) i0 = j > 0 && PL.list[j - 1].bsm ? j - 1 : j; PL.startKey = null; }
    PL.i = i0; setTimeout(() => playAt(i0), 50);
  }
  const draw = () => {
    const it = PL.list[PL.i], f = rec()[2], loc = recFiles[f];
    const sn = it ? it.a.surah : null;
    const names = sn ? surahNames(sn) : [];
    const have = loc ? names.filter((n) => loc.set.has(n + '.mp3')).length : 0;
    const dl = recSt && recSt.running && recSt.folder === f;
    bar.innerHTML = '<div class="r1"><button class="pb" id="rcPlay">' + (PL.playing ? '⏸' : '▶') + '</button>' +
      '<select id="rcSel">' + RECITERS.map((r) => '<option value="' + r[0] + '"' + (r[0] === rec()[0] ? ' selected' : '') + '>' + r[1] + '</option>').join('') + '</select>' +
      '<button class="q-btn" id="rcHifz" title="الحفظ">🔁' + ((Q().rep || 1) > 1 ? AR(Q().rep) : '') + '</button><button class="q-btn" id="rcFrom">من آية</button><button class="q-btn" id="rcX">✕</button></div>' +
      '<div class="lb"><span>' + (it ? (it.bsm ? 'البسملة' : 'سورة ' + esc(sn.nameAr) + ' · آية ' + AR(it.a.number)) : '') + '</span>' +
      (R() && R().audioDownload && sn ? (dl ? '<span>جارٍ التنزيل ' + AR(recSt.done) + '/' + AR(recSt.total) + ' <button id="rcStop">إيقاف</button></span>'
        : (recSt && recSt.failed > 0 && recSt.folder === f ? '<span style="color:#c0392b">⚠ تعذّر تنزيل ' + AR(recSt.failed) + '</span> ' : '') + '<button id="rcDl">' + (have >= names.length ? '✓ السورة محفوظة' : loc && it && loc.set.has(it.n + '.mp3') ? '✓ محفوظة · ⬇ تنزيل' : '⬇ تنزيل') + '</button>') : '') + '</div>';
    bar.querySelector('#rcPlay').onclick = () => { if (PL.playing) { PL.audio.pause(); PL.playing = false; draw(); } else playAt(PL.i); };
    bar.querySelector('#rcX').onclick = () => { stopAudio(); bar.remove(); hl(null); };
    bar.querySelector('#rcHifz').onclick = () => hifzSheet(draw);
    bar.querySelector('#rcFrom').onclick = () => {
      const el = sheet('<h3>ابدأ التلاوة من آية</h3>' + PL.list.filter((x) => !x.bsm).map((x) => '<div data-pk="' + x.a.key + '" style="padding:10px 4px;border-bottom:1px solid var(--line);cursor:pointer"><b style="color:var(--gold)">' + AR(x.a.number) + '</b> · <span style="font-family:\'KFGQPC HAFS Uthmanic Script\',serif;font-size:18px">' + esc(x.a.render({ marks: false }).split(' ').slice(0, 6).join(' ')) + '…</span></div>').join(''));
      el.querySelectorAll('[data-pk]').forEach((d) => d.onclick = () => { el.remove(); const j = PL.list.findIndex((x) => !x.bsm && x.a.key === d.dataset.pk); if (j >= 0) playAt(j); });
    };
    bar.querySelector('#rcSel').onchange = (e) => { Q().rec = e.target.value; ctx.persist(); const was = PL.playing; refreshRec().then(() => { if (was) playAt(PL.i); else draw(); }); };
    const b1 = bar.querySelector('#rcDl'); if (b1) b1.onclick = () => dlSheet(it, sn, names, f, draw, poll);
    const b3 = bar.querySelector('#rcStop'); if (b3) b3.onclick = () => R().audioStop().then((st) => { recSt = st; draw(); }).catch(() => {});
  };
  const poll = () => {
    clearInterval(recPoll);
    recPoll = setInterval(() => {
      if (!document.getElementById('rcBar')) { clearInterval(recPoll); return; }
      refreshRec().then(() => { draw(); if (!(recSt && recSt.running)) clearInterval(recPoll); });
    }, 1500);
  };
  const playAt = (i) => {
    if (!PL.audio) {
      PL.audio = new Audio();
      PL.audio.onended = () => {
        if (!document.getElementById('rcBar')) { PL.playing = false; return; }
        // وضع الحفظ: تكرار الآية، ثم تكرار الصفحة لو مختار
        const cur = PL.list[PL.i];
        if (cur && !cur.bsm && PL.repLeft > 0) { PL.repLeft--; PL.audio.currentTime = 0; PL.audio.play().catch(() => {}); draw(); return; }
        if (PL.i + 1 < PL.list.length) playAt(PL.i + 1);
        else if (Q().loopPage) playAt(0);
        else { PL.playing = false; PL.cont = true; nextPage(); }
      };
      PL.audio.onerror = () => {
        // لو الملف المحفوظ اتمسح أو مش متاح، نشغّل من النت
        const it0 = PL.list[PL.i];
        if (it0 && PL.audio.src.indexOf('everyayah.com') < 0) { PL.audio.src = ayStream(it0.n); PL.audio.play().then(() => { PL.playing = true; PL.draw && PL.draw(); }).catch(() => {}); return; }
        PL.playing = false; const b = document.getElementById('rcBar'); if (b) { const l = b.querySelector('.lb span'); if (l) l.textContent = 'تعذّر التشغيل، تأكد من الإنترنت'; b.querySelector('#rcPlay').textContent = '▶'; } };
    }
    PL.i = i; const it = PL.list[i]; if (!it) return;
    PL.repLeft = it.bsm ? 0 : Math.max(0, (Q().rep || 1) - 1);
    hl(it.bsm ? null : it.a.key);
    PL.audio.src = ayUrl(it.n); PL.audio.play().then(() => { PL.playing = true; draw(); }).catch(() => { PL.playing = false; draw(); });
    draw();
  };
  PL.draw = draw; PL.playAt = playAt;
  refreshRec().then(() => { draw(); if (recSt && recSt.running) poll(); });
  draw();
}
// تنزيل للاستماع بدون إنترنت: آية / الصفحة / السورة، مع الحذف
function dlSheet(it, sn, names, f, draw, poll) {
  const loc = recFiles[f], has = (n) => !!(loc && loc.set.has(n + '.mp3'));
  const pageN = [...new Set(PL.list.map((x) => x.n))];
  const ayN = it ? (it.bsm ? ['001001'] : [it.n]) : [];
  const opts = [
    ['ay', '📌 الآية الحالية' + (it && !it.bsm ? ' (' + AR(it.a.number) + ')' : ''), ayN],
    ['pg', '📄 آيات الصفحة دي (' + AR(PL.list.filter((x) => !x.bsm).length) + ' آية)', pageN],
    ['sr', '📖 سورة ' + esc(sn.nameAr) + ' كاملة (' + AR(sn.ayahCount) + ' آية)', names]
  ];
  const cnt = (l) => l.filter(has).length;
  const where = recPubOk ? '<div class="sub" style="margin:4px 0 2px">مكان الحفظ:</div><div class="row" style="gap:6px;justify-content:flex-start;flex-wrap:wrap;margin-bottom:6px">' +
      '<button class="' + (recPub() ? 'ghost' : 'pri') + '" data-loc="0">📱 جوه التطبيق</button><button class="' + (recPub() ? 'pri' : 'ghost') + '" data-loc="1">📂 فولدر على الموبايل</button></div>' +
      '<div class="sub" style="margin-bottom:8px">' + (recPub() ? 'بتتحفظ في فولدر Music/Quran/' + esc(f) + '، تقدر تشغّلها من أي برنامج صوت، وتفضل موجودة لو مسحت التطبيق.' : 'بتتحفظ جوه التطبيق بس، ومش بتظهر في الملفات، وبتتمسح لو مسحت التطبيق.') + '</div>' : '';
  const el = sheet('<h3>تنزيل التلاوة على الموبايل</h3><div class="sub" style="margin-bottom:8px">' + esc(rec()[1]) + ' · بعد التنزيل تشتغل من غير إنترنت</div>' + where +
    opts.map((o) => { const c = cnt(o[2]), all = o[2].length && c >= o[2].length;
      return '<div style="display:flex;align-items:center;gap:8px;padding:10px 4px;border-bottom:1px solid var(--line)"><span style="flex:1">' + o[1] + (all ? ' <b style="color:var(--gold)">✓ محفوظة</b>' : '') + '</span>' +
        (all ? '' : '<button class="pri" data-dl="' + o[0] + '">⬇ تنزيل</button>') + (c ? '<button class="ghost" data-del="' + o[0] + '">حذف</button>' : '') + '</div>'; }).join('') +
    '<div class="row" style="margin-top:12px"><button class="ghost" id="dlX">إغلاق</button></div>');
  const get = (k) => opts.find((o) => o[0] === k)[2];
  el.querySelectorAll('[data-loc]').forEach((b) => b.onclick = () => { Q().recPub = b.dataset.loc === '1'; ctx.persist(); el.remove(); dlSheet(it, sn, names, f, draw, poll); });
  el.querySelectorAll('[data-dl]').forEach((b) => b.onclick = () => { el.remove(); const L = get(b.dataset.dl).filter((n) => !has(n)); if (!L.length) return; R().audioDownload({ folder: f, names: L, pub: recPub() }).then((st) => { recSt = st; draw(); poll(); }).catch(() => {}); });
  el.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => { if (!confirm('حذف التلاوة المحفوظة دي من الهاتف؟')) return; el.remove(); const L = get(b.dataset.del).filter((n) => n !== '001001' && has(n)); if (!L.length) return;
    const Li = L.filter((n) => loc.iset.has(n + '.mp3')), Lp = L.filter((n) => loc.pset.has(n + '.mp3'));
    Promise.all([Li.length ? R().audioDelete({ folder: f, names: Li, pub: false }) : 0, Lp.length ? R().audioDelete({ folder: f, names: Lp, pub: true }) : 0]).then(() => refreshRec()).then(draw).catch(() => {}); });
  el.querySelector('#dlX').onclick = () => el.remove();
}
// وضع الحفظ: تكرار كل آية، تكرار الصفحة، وإخفاء النص للتسميع (عرض فقط، النص نفسه لا يتغير)
function hifzSheet(draw) {
  const q = Q(), rep = q.rep || 1;
  const el = sheet('<h3>🔁 وضع الحفظ</h3>' +
    '<div class="sub" style="margin:6px 0">كرر كل آية:</div><div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">' +
    [1, 3, 5, 7, 10, 20].map((n) => '<button class="' + (n === rep ? 'pri' : 'ghost') + '" data-rep="' + n + '">' + (n === 1 ? 'مرة واحدة' : AR(n) + ' مرات') + '</button>').join('') + '</div>' +
    '<label class="sw" style="cursor:pointer"><span>كرر الصفحة كلها بدل ما ينتقل للي بعدها</span><input type="checkbox" id="hzLoop" ' + (q.loopPage ? 'checked' : '') + '></label>' +
    '<label class="sw" style="cursor:pointer"><span>إخفاء الآيات للتسميع (مصحف المدينة)<small class="sub" style="display:block">المس الآية عشان تكشفها</small></span><input type="checkbox" id="hzHide" ' + (q.hide ? 'checked' : '') + '></label>' +
    '<div class="sub" style="margin-top:8px">عايز التطبيق يسمعك هو ويصحح لك؟ اقفل الاستماع واضغط «🎤 سمّع الصفحة بصوتك» تحت الصفحة.</div>' +
    '<div class="row" style="margin-top:10px"><button class="ghost" id="hzX">تمام</button></div>');
  el.querySelectorAll('[data-rep]').forEach((b) => b.onclick = () => { q.rep = +b.dataset.rep; PL.repLeft = Math.min(PL.repLeft || 0, q.rep - 1); ctx.persist(); el.remove(); draw(); hifzSheet(draw); });
  el.querySelector('#hzLoop').onchange = (e) => { q.loopPage = e.target.checked; ctx.persist(); };
  el.querySelector('#hzHide').onchange = (e) => {
    q.hide = e.target.checked; ctx.persist();
    document.querySelectorAll('.q-page').forEach((p) => { p.classList.toggle('hifz', q.hide); if (!q.hide) p.querySelectorAll('.ay.rev').forEach((x) => x.classList.remove('rev')); });
  };
  el.querySelector('#hzX').onclick = () => el.remove();
}
// تلوين الآية الجارية في مصحف المدينة (الشمرلي صور لا نرسم عليها)
function hl(key) {
  document.querySelectorAll('.ay.cur').forEach((e) => e.classList.remove('cur'));
  if (!key) return;
  const els = document.querySelectorAll('.ay[data-k="' + key + '"]');
  els.forEach((e) => e.classList.add('cur'));
  if (els[0] && els[0].scrollIntoView) try { els[0].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* */ }
}
function surahNames(sn) {
  const out = sn.number !== 1 && sn.number !== 9 ? ['001001'] : [];
  for (let k = 1; k <= sn.ayahCount; k++) out.push(ayName(sn.number, k));
  return out;
}
window.__quranPlaying = () => !!PL.playing;
function stopAudio() { PL.on = false; PL.cont = false; if (PL.audio) { PL.audio.pause(); } PL.playing = false; }
function startListening(getAyahs, nextPage, key) { PL.on = true; PL.cont = true; PL.startKey = key || null; mountPlayer(getAyahs, nextPage); }

function sheet(html) {
  const el = document.createElement('div'); el.className = 'sh-sheet';
  el.innerHTML = '<div>' + html + '</div>';
  el.onclick = (e) => { if (e.target === el) el.remove(); };
  document.body.appendChild(el);
  return el;
}
function bmEdit(i, after, ed) {
  const b = BM(ed)[i];
  const el = sheet('<h3 style="color:' + BM_DEF[i][1] + '">' + esc(b.name) + '</h3>' +
    '<div class="sub" style="margin:8px 0 4px">اسم العلامة</div><input id="bmName" value="' + esc(b.name) + '" style="width:100%;box-sizing:border-box;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:12px;padding:10px;font:500 15px Tajawal">' +
    '<div class="row" style="margin-top:12px;gap:8px;justify-content:flex-start;flex-wrap:wrap"><button class="pri" id="bmSave">حفظ الاسم</button>' +
    (b.leaf != null ? '<button class="ghost" id="bmClr">مسح العلامة</button>' : '') +
    '<button class="ghost" id="bmDef">الاسم الأصلي</button><button class="ghost" id="bmX">إلغاء</button></div>');
  const done = () => { ctx.persist(); el.remove(); after(); };
  el.querySelector('#bmSave').onclick = () => { const v = el.querySelector('#bmName').value.trim(); if (v) b.name = v.slice(0, 30); done(); };
  el.querySelector('#bmDef').onclick = () => { b.name = BM_DEF[i][0]; done(); };
  el.querySelector('#bmX').onclick = () => el.remove();
  const clr = el.querySelector('#bmClr'); if (clr) clr.onclick = () => { b.leaf = null; b.at = 0; done(); };
}
// ضغط مطوّل على العلامة = تسمية أو مسح
function bindBm(root, onTap, after, ed) {
  root.querySelectorAll('.bm').forEach((el) => {
    const i = +el.dataset.bm; let t = null, long = false, sx = 0, sy = 0;
    const cancel = () => { clearTimeout(t); t = null; };
    el.addEventListener('touchstart', (e) => { long = false; sx = e.touches[0].clientX; sy = e.touches[0].clientY; cancel(); t = setTimeout(() => { long = true; t = null; bmEdit(i, after, ed); }, 550); }, { passive: true });
    el.addEventListener('touchmove', (e) => { if (Math.abs(e.touches[0].clientX - sx) > 10 || Math.abs(e.touches[0].clientY - sy) > 10) cancel(); }, { passive: true });
    el.addEventListener('touchend', cancel);
    el.addEventListener('contextmenu', (e) => { e.preventDefault(); if (!long) { cancel(); long = true; bmEdit(i, after, ed); } });
    el.onclick = (e) => { if (long) { long = false; return; } onTap(i, e); };
  });
}
// مظهر القراءة: فلاتر عرض فقط، صور المصحف نفسها لا تتغير أبدًا
const SH_TH = [
  ['orig', '📜 المظهر الأصلي (كريمي الشمرلي)', 'ألوان المصحف الأصلية', '#fffbef', '#1b1b1b', 'none', '', 'linear-gradient(#1d3a2c,#3d5a48)'],
  ['warm', '☀️ ورقي دافئ (حماية للعين)', 'تقليل الأشعة الزرقاء للقراءة الطويلة', '#f4e3c1', '#3b2a14', 'sepia(.35) saturate(1.1)', 'multiply', 'linear-gradient(#5a3e1c,#7a5a30)'],
  ['green', '🌿 أخضر هادئ', 'خلفية خضراء لطيفة ومريحة', '#dcebd3', '#1c2b1a', 'none', 'multiply', 'linear-gradient(#2f5a3a,#4a7a55)'],
  ['bright', '💡 نهاري ساطع (عالي التباين)', 'تباين عالٍ للإضاءة النهارية', '#ffffff', '#000000', 'contrast(1.5) brightness(1.02)', '', 'linear-gradient(#0f2a1e,#1d3a2c)'],
  ['dark', '🌙 وضع ليلي مريح (داكن)', 'خط كريمي على خلفية داكنة للظلام', '#1f1c17', '#eadfc4', 'invert(.92) hue-rotate(180deg) sepia(.35)', '', 'linear-gradient(#141210,#24201a)'],
  ['amoled', '🖤 وضع ليلي أسود (AMOLED)', 'توفير أقصى للبطارية في الإضاءة المنخفضة', '#000000', '#cfcfcf', 'invert(1) hue-rotate(180deg) brightness(.82)', '', '#000']
];
function appDark() {
  const t = document.documentElement.dataset.theme;
  return t === 'dark' || (t !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
}
function shTheme() { const k = Q().shTheme || (appDark() ? 'dark' : 'orig'); return SH_TH.find((t) => t[0] === k) || SH_TH[0]; }
function themeCards() {
  const cur = shTheme()[0];
  return SH_TH.map((t) => '<div class="th' + (t[0] === cur ? ' on' : '') + '" data-th="' + t[0] + '"><div class="pv" style="background:' + t[3] + ';color:' + t[4] + '">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>' +
    '<div class="ft"><div><b>' + t[1] + '</b><small>' + t[2] + '</small></div><button>' + (t[0] === cur ? 'مفعل حالياً ✓' : 'اختيار') + '</button></div></div>').join('');
}
function bindThemes(root, after) {
  root.querySelectorAll('.th[data-th]').forEach((el) => el.onclick = () => { Q().shTheme = el.dataset.th; ctx.persist(); after(); });
}
let shSt = null;   // حالة التحميل من الجهاز
function R() { return ctx && ctx.R; }
function refreshShStatus() {
  if (!R() || !R().shamarlyStatus) return Promise.resolve(null);
  return R().shamarlyStatus({ src: shSrc() }).then((st) => {
    shSt = st; shFiles = {};
    (st.files || []).forEach((n) => { const l = parseInt(n, 10); if (!isNaN(l) && (!shFiles[l] || /webp$/.test(n))) shFiles[l] = n; });
    return st;
  }).catch(() => null);
}
// من حمّل المصحف بالنسخة المصوّرة قبل إضافة النسخة الأخف: نبقيه عليها حتى لا يحمّل من جديد
function keepOldDownload() {
  if (Q().shSrc || !R() || !R().shamarlyStatus) return Promise.resolve();
  return R().shamarlyStatus({ src: 'archive' }).then((st) => {
    if (st && st.done >= 50) { Q().shSrc = 'archive'; ctx.persist(); }
  }).catch(() => {});
}
let shFiles = {};   // الصفحات المحفوظة على الهاتف: رقم ← اسم الملف
// حفظ الصفحة على الهاتف بعد قراءتها (مرة واحدة) حتى تفتح بعد ذلك بلا إنترنت
function cachePage(leaf) {
  if (leaf < 0 || leaf >= SH_LEAVES || shFiles[leaf] || !R() || !R().shamarlyCache) return;
  shFiles[leaf] = leaf + '.jpg';   // يُفترض النجاح؛ إن فشل يعود العرض للإنترنت تلقائيًا
  R().shamarlyCache({ leaf, src: shSrc() }).catch(() => {});
}
// صفحات مدمجة داخل التطبيق (تُضاف وقت البناء)؛ إن لم توجد نعود للمحفوظ أو للإنترنت
let shBundled = null;
function loadBundled() {
  if (shBundled) return Promise.resolve();
  return fetch('shamarly/index.json').then((r) => r.ok ? r.json() : null).then((j) => {
    shBundled = new Set(j && j.leaves ? j.leaves : []);
  }).catch(() => { shBundled = new Set(); });
}
function localSrc(leaf) {
  if (shBundled && shBundled.has(leaf)) return 'shamarly/' + leaf + '.webp';
  if (!shSt || !shFiles[leaf] || !window.Capacitor || !window.Capacitor.convertFileSrc) return null;
  return window.Capacitor.convertFileSrc(shSt.dir + '/' + shFiles[leaf]);
}
let shPoll = null;
function renderShamIndex(m) {
  const sh = SH();
  let body = '';
  if (idxTab === 'juz') {
    body = '<div class="card"><div class="sub" style="margin-bottom:8px">اختر الجزء</div><div class="q-juz">' +
      SH_JUZ.map((p, i) => '<button class="q-btn" data-l="' + p + '">' + AR(i + 1) + '</button>').join('') + '</div></div>';
  } else if (idxTab === 'marks') {
    body = '<div class="card"><div class="bm-h"><b>متابعة القراءة والعلامات المرجعية</b><small>اختر علامة للانتقال إليها أو اضغط مطولاً لتسميتها أو مسحها</small></div>' +
      '<div class="bm-sec">الفواصل والعلامات الملونة الخمس</div>' + BM().map((_, i) => bmCard(i, true)).join('') + '</div>';
  } else if (idxTab === 'look') {
    body = '<div class="card"><div class="bm-h"><b>مظهر القراءة والوضع الليلي</b><small>فلاتر لونية متقدمة تحافظ على دقة خط مصحف الشمرلي وتريح العين (وتنطبق على مصحف المدينة أيضًا)</small></div>' + themeCards() +
      '<div class="sub" style="text-align:center;line-height:1.8">الألوان تتغير على الشاشة فقط، وصفحات المصحف نفسها محفوظة كما هي بدون أي تعديل.</div></div>';
  } else if (idxTab === 'dl') {
    const st = shSt || { done: 0, total: SH_LEAVES, running: false };
    const pct = Math.round(st.done / st.total * 100);
    body = '<div class="card"><b>نسخة الصفحات</b>' +
      '<div class="q-tabs" style="margin-top:8px">' +
        '<button class="q-btn' + (shSrc() === 'qa' ? ' on' : '') + '" data-src="qa">الأخف (نص فقط)</button>' +
        '<button class="q-btn' + (shSrc() !== 'qa' ? ' on' : '') + '" data-src="archive">بالإطار والزخارف</button>' +
      '</div><div class="sub" style="margin-top:6px">النص واحد في النسختين. الأخف حجمها حوالي ١٢٠ ميجا كاملة، والتي بالإطار حوالي ١٨٠ ميجا.</div></div>' +
      '<div class="card"><b>تحميل المصحف للقراءة بلا إنترنت</b>' +
      '<div class="sub" style="line-height:1.9;margin:6px 0">كل صفحة تقرأها تُحفظ تلقائيًا على الهاتف كما هي من المصدر بدون أي ضغط. ولتحميل المصحف كله مرة واحدة (حوالي ' + (shSrc() === 'qa' ? '١٢٠' : '١٨٠') + ' ميجا) اضغط الزر. اترك التطبيق مفتوحًا على شبكة واي فاي حتى يكتمل، وإن توقف يكمل من حيث انتهى.</div>' +
      '<div class="prog"><i style="width:' + pct + '%"></i></div><div class="sub" id="shDlTxt">' + AR(st.done) + ' / ' + AR(st.total) + ' صفحة' + (st.running ? ' · جارٍ التحميل…' : '') + (st.error ? ' · توقف بسبب الاتصال' : '') + '</div>' +
      '<div class="row" style="margin-top:10px;justify-content:flex-start;gap:8px">' +
        (st.running ? '<button class="ghost" id="shStop">إيقاف</button>' : (st.done < st.total ? '<button class="pri" id="shDl">' + (st.done ? 'استكمال التحميل' : 'تحميل الآن') + '</button>' : '<span style="color:var(--ok)">✓ المصحف محفوظ في الهاتف</span>')) +
        (st.done && !st.running ? '<button class="ghost" id="shDel">حذف من الهاتف</button>' : '') +
      '</div>' + (R() ? '' : '<div class="sub" style="margin-top:8px">التحميل متاح في تطبيق أندرويد فقط.</div>') + '</div>';
  } else {
    body = '<div class="card q-list">' + m.surahs.map((s) =>
      '<div class="it" data-l="' + SH_SURA[s.number - 1] + '"><span class="num">' + AR(s.number) + '</span>' +
      '<span class="nm">' + esc(s.nameAr) + '<small>' + (s.revelation === 'makki' ? 'مكية' : 'مدنية') + ' · ' + AR(s.ayahCount) + ' آية</small></span>' +
      '<span class="pg">ص ' + AR(shPrinted(SH_SURA[s.number - 1])) + '</span></div>').join('') + '</div>';
  }
  ctx.view.innerHTML =
    '<div class="card">' + edSwitch('sham') + '<div class="row"><b style="font-size:18px">مصحف الشمرلي</b>' +
      '<button class="pri" id="shOpen">متابعة القراءة · ص ' + AR(shPrinted(sh.leaf || 1)) + '</button></div>' +
    '<div class="q-tabs">' +
      [['surah', 'السور'], ['juz', 'الأجزاء'], ['marks', 'العلامات'], ['look', 'المظهر'], ['dl', 'بلا إنترنت']].filter(([k]) => k !== 'dl' || !(shBundled && shBundled.size >= 500) || (shSt && shSt.done > 0)).map(([k, t]) =>
        '<button class="q-btn' + (idxTab === k ? ' on' : '') + '" data-t="' + k + '">' + t + '</button>').join('') +
    '</div></div>' + body +
    '<div class="q-credit">مصحف الشمرلي بخط محمد سعد إبراهيم «حداد»، نسخة مجانية يجوز نسخها وتداولها لغير الأغراض التجارية. النسخة المصوّرة بالإطار من archive.org، والنسخة الأخف من مشروع Quran Android (files.quran.app).</div>';
  bindEd();
  ctx.view.querySelectorAll('.q-tabs button[data-t]').forEach((b) => b.onclick = () => { idxTab = b.dataset.t; render(); });
  ctx.view.querySelectorAll('[data-l]').forEach((el) => el.onclick = () => { SH().leaf = +el.dataset.l; mode = 'sham'; render(); window.scrollTo(0, 0); });
  bindBm(ctx.view, (i) => { const b = BM()[i]; if (b.leaf == null) { bmEdit(i, render); return; } SH().leaf = b.leaf; mode = 'sham'; render(); window.scrollTo(0, 0); }, render);
  bindThemes(ctx.view, render);
  document.getElementById('shOpen').onclick = () => { mode = 'sham'; render(); window.scrollTo(0, 0); };
  ctx.view.querySelectorAll('[data-src]').forEach((b) => b.onclick = () => {
    if (shSrc() === b.dataset.src) return;
    if (R() && R().shamarlyStop) R().shamarlyStop({ src: shSrc() }).catch(() => {});
    Q().shSrc = b.dataset.src; ctx.persist(); shFiles = {}; shSt = null;
    Object.keys(shLoaded).forEach((k) => delete shLoaded[k]); Object.keys(shCrop).forEach((k) => delete shCrop[k]); shLastCrop = null;
    refreshShStatus().then(render);
  });
  const act = (fn) => () => { if (!R()) return; R()[fn]({ src: shSrc() }).then((st) => { shSt = st; refreshShStatus().then(render); }).catch(() => {}); };
  if (document.getElementById('shDl')) document.getElementById('shDl').onclick = act('shamarlyDownload');
  if (document.getElementById('shStop')) document.getElementById('shStop').onclick = act('shamarlyStop');
  if (document.getElementById('shDel')) document.getElementById('shDel').onclick = () => { if (confirm('حذف صفحات المصحف المحفوظة؟')) act('shamarlyDelete')(); };
  clearInterval(shPoll);
  if (idxTab === 'dl' && shSt && shSt.running) {
    shPoll = setInterval(() => {
      if (mode !== 'index' || idxTab !== 'dl' || Q().ed !== 'sham') { clearInterval(shPoll); return; }
      refreshShStatus().then(() => render());
    }, 1500);
  }
}
const shLoaded = {};
let shZoom = 1;
let shCtl = false;
let shHinted = false;   // أول دخول: تظهر الأزرار ثانيتين ثم تختفي
const shCrop = {};
let shLastCrop = null;
// مصدر الصور: 'qa' = نسخة Quran Android (أخف، نص فقط بخلفية شفافة)، 'archive' = النسخة المصوّرة بالإطار
function shSrc() { return Q().shSrc || 'qa'; }
function useQa(leaf) { return shSrc() === 'qa' && leaf >= 1; }
const QA_URL = 'https://files.quran.app/hafs/shemerly/width_1200/page';
function archUrl(leaf, w) { return 'https://archive.org/download/' + SH_ID + '/page/n' + leaf + (w ? '_w' + w : '') + '.jpg'; }
function shUrl(leaf, w) { return useQa(leaf) ? QA_URL + String(leaf).padStart(3, '0') + '.png' : archUrl(leaf, w); }
const isRemote = (u) => u.indexOf('archive.org') >= 0 || u.indexOf('quran.app') >= 0;
function renderSham() {
  const sh = SH();
  if (!sh.leaf) sh.leaf = 1;
  const leaf = Math.max(0, Math.min(SH_LEAVES - 1, sh.leaf));
  sh.leaf = leaf; ctx.persist(); trackRead('s' + leaf);
  if (M) readWidget('sham', shPrinted(leaf), M.surahs[shSurahOf(leaf) - 1].nameAr);
  const pageNo = shPrinted(leaf);
  const surahName = M ? M.surahs[shSurahOf(leaf) - 1].nameAr : '';
  const bmi = BM().findIndex((b) => b.leaf === leaf);
  const th = shTheme();
  const w = 900;   // دقة كافية للقراءة وأسرع في التحميل
  const wLow = 360;
  document.body.classList.add('reading');
  document.body.style.setProperty('--shbg', th[3]);
  ctx.view.innerHTML =
    '<div class="sh-head" style="background:' + th[7] + '"><span>سورة ' + esc(surahName) + '</span><span>ص ' + AR(pageNo) + '</span><span>جزء ' + AR(shJuzOf(leaf)) + ' | حزب ' + AR(shHizbOf(leaf)) + '</span></div>' +
    '<div class="q-page" id="qPage" style="background:' + th[3] + ';border-color:' + th[3] + ';position:relative;padding:0;margin:0;border-radius:0;border-left:0;border-right:0;min-height:60vh;display:flex;align-items:flex-start;justify-content:center;overflow:hidden;touch-action:pan-y">' +
      '<div id="shBox" style="position:relative;width:100%;overflow:hidden;transform-origin:center center;will-change:transform">' +
      '<img id="shImg" class="' + (useQa(leaf) ? 'qa' : '') + '" alt="" draggable="false" style="width:100%;height:auto;display:block;filter:' + th[5] + (th[6] ? ';mix-blend-mode:' + th[6] : '') + '" src="' + (localSrc(leaf) || (shLoaded[leaf] ? shUrl(leaf, w) : shUrl(leaf, wLow))) + '">' +
      '</div>' +
      '<div id="shMsg" class="sub" style="position:absolute;top:40%">جارٍ تحميل الصفحة…</div>' +
    '</div>' +
    '<div class="sh-ctl' + (shCtl ? ' on' : '') + '" id="shCtl">' +
      '<div class="q-bar">' +
        '<button class="q-btn" id="qBack">☰ الفهرس</button>' +
        '<button class="q-btn" id="qHome">⌂ الرئيسية</button>' +
        '<button class="q-btn" id="qLook">🎨</button>' +
        '<button class="q-btn" id="qTaf">📖 التفسير</button>' +
        '<button class="q-btn" id="qListen">🔊 استماع</button>' +
        '<button class="q-btn" id="qMark"' + (bmi >= 0 ? ' style="background:' + BM_DEF[bmi][1] + ';color:#fff;border-color:' + BM_DEF[bmi][1] + '"' : '') + '>🔖</button>' +
      '</div>' +
      '<div class="q-bar" style="margin-top:8px">' +
        '<button class="q-btn" id="qNext">→ التالية</button>' +
        '<button class="q-btn" id="qZout" aria-label="تصغير">－</button>' +
        '<button class="q-btn" id="qGo">انتقال</button>' +
        '<button class="q-btn" id="qZin" aria-label="تكبير">＋</button>' +
        '<button class="q-btn" id="qPrev">السابقة ←</button>' +
      '</div>' +
      (leaf >= 1 ? '<button class="pri" id="qTasm" style="width:100%;margin-top:8px;padding:12px">🎤 سمّع الصفحة بصوتك</button>' : '') +
      '<div class="sub" style="text-align:center;margin-top:6px">المس الصفحة مرة لإظهار/إخفاء الأزرار، ومرتين للتكبير، واسحب يمينًا أو يسارًا للتقليب</div>' +
    '</div>';
  const img = document.getElementById('shImg'), msg = document.getElementById('shMsg');
  const box = document.getElementById('shBox');
  // قص الهوامش البيضاء حتى تملأ الصفحة عرض الشاشة مثل مصحف المدينة
  const applyCrop = (cr) => {
    if (!cr || !img.naturalWidth) return;
    box.style.width = '100%';
    let W = box.clientWidth || 360;
    let dw = W / cr.w, dh = dw * img.naturalHeight / img.naturalWidth;   // مقاس الصورة كاملة بعد التكبير
    // لو الصفحة أطول من الشاشة: صغّرها لتظهر كاملة بدون تمرير
    const head = document.querySelector('.sh-head');
    const avail = window.innerHeight - (head ? head.getBoundingClientRect().bottom : 0) - 4;
    if (cr.h * dh > avail && avail > 300) { const f = avail / (cr.h * dh); W = W * f; dw *= f; dh *= f; box.style.width = Math.round(W) + 'px'; }
    box.style.height = Math.round(cr.h * dh) + 'px';
    img.style.position = 'absolute';
    img.style.width = Math.round(dw) + 'px';
    img.style.maxWidth = 'none';
    img.style.left = Math.round(-cr.x * dw) + 'px';
    img.style.top = Math.round(-cr.y * dh) + 'px';
  };
  const detectCrop = (src) => {
    if (shCrop[leaf]) return;
    const t = new Image();
    t.crossOrigin = 'anonymous';
    t.onload = () => {
      try {
        const cw = 240, ch = Math.round(cw * t.naturalHeight / t.naturalWidth);
        const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
        const g = cv.getContext('2d'); g.drawImage(t, 0, 0, cw, ch);
        const d = g.getImageData(0, 0, cw, ch).data;
        const lum = (i) => (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10;
        let bg = 0, al = 0; [0, cw - 1, (ch - 1) * cw, ch * cw - 1].forEach((p) => { bg += lum(p * 4); al += d[p * 4 + 3]; }); bg /= 4;
        const clear = al < 40;   // خلفية شفافة (نسخة Quran Android): الحبر = ما ليس شفافًا
        const ink = clear ? (x, y) => d[(y * cw + x) * 4 + 3] > 60 : (x, y) => Math.abs(lum((y * cw + x) * 4) - bg) > 45;
        const rowHas = (y) => { let n = 0; for (let x = 0; x < cw; x++) if (ink(x, y)) n++; return n > cw * 0.02; };
        const colHas = (x) => { let n = 0; for (let y = 0; y < ch; y++) if (ink(x, y)) n++; return n > ch * 0.02; };
        let y0 = 0, y1 = ch - 1, x0 = 0, x1 = cw - 1;
        while (y0 < ch / 3 && !rowHas(y0)) y0++;
        while (y1 > ch * 2 / 3 && !rowHas(y1)) y1--;
        while (x0 < cw / 3 && !colHas(x0)) x0++;
        while (x1 > cw * 2 / 3 && !colHas(x1)) x1--;
        const pad = 0.012;
        const cr = { x: Math.max(0, x0 / cw - pad), y: Math.max(0, y0 / ch - pad) };
        cr.w = Math.min(1, x1 / cw + pad) - cr.x; cr.h = Math.min(1, y1 / ch + pad) - cr.y;
        if (cr.w > 0.5 && cr.h > 0.5) { shCrop[leaf] = cr; shLastCrop = cr; if (SH().leaf === leaf) applyCrop(cr); }
      } catch (e) { /* الصورة لا تسمح بالقراءة: نعرضها كما هي */ }
    };
    t.src = src;
  };
  img.onload = () => {
    if (msg.parentNode) msg.remove();
    if (isRemote(img.src)) { cachePage(leaf); cachePage(leaf + 1); }
    applyCrop(shCrop[leaf] || shLastCrop);
    detectCrop(img.src);
    // بعد ظهور النسخة السريعة، حمّل النسخة الواضحة واستبدلها
    if (img.src.indexOf('_w' + wLow) > 0) {
      const hi = new Image();
      hi.onload = () => { shLoaded[leaf] = 1; if (SH().leaf === leaf) img.src = hi.src; };
      hi.src = shUrl(leaf, w);
    }
  };
  img.onerror = () => {
    const stage = +(img.dataset.stage || 0);
    img.dataset.stage = stage + 1;
    if (stage === 0 && !isRemote(img.src)) { img.src = shUrl(leaf, wLow); return; }   // الصفحة غير محفوظة بعد
    if (stage <= 1) { img.src = shUrl(leaf, 0); return; }
    if (stage === 2 && useQa(leaf)) { img.src = archUrl(leaf, 900); return; }   // احتياطي: النسخة الأخرى
    if (!msg.isConnected) return;
    msg.innerHTML = 'تعذّر تحميل الصفحة. تأكد من الاتصال بالإنترنت.<br><button class="q-btn" id="shRetry" style="margin-top:8px">إعادة المحاولة</button> <button class="q-btn" id="shWeb" style="margin-top:8px">فتح في المتصفح</button>';
    document.getElementById('shRetry').onclick = () => renderSham();
    document.getElementById('shWeb').onclick = () => {
      const u = 'https://archive.org/details/' + SH_ID + '/page/n' + leaf + '/mode/1up';
      const R = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Reminder;
      if (R && R.openUrl) R.openUrl({ url: u }); else window.open(u, '_blank');
    };
  };
  // تحميل مسبق للصفحات المجاورة حتى يكون التقليب فوريًا
  [1, 2, 3, -1].forEach((d) => {
    const t = leaf + d;
    if (t >= 0 && t < SH_LEAVES && !shLoaded[t] && !(shSt && shSt.done >= shSt.total) && !(shBundled && shBundled.has(t)) && !shFiles[t]) { const p = new Image(); p.onload = () => { shLoaded[t] = 1; }; p.src = shUrl(t, w); }
  });
  const go = (d) => { const t = leaf + d; if (t >= 0 && t < SH_LEAVES) { sh.leaf = t; renderSham(); window.scrollTo(0, 0); } };
  document.getElementById('qNext').onclick = () => go(1);
  document.getElementById('qPrev').onclick = () => go(-1);
  document.getElementById('qBack').onclick = () => { mode = 'index'; Q().ed = 'sham'; render(); };
  if (!shHinted) {
    shHinted = true;
    const el = document.getElementById('shCtl'); el.classList.add('on');
    setTimeout(() => { if (!shCtl) { const e2 = document.getElementById('shCtl'); if (e2) e2.classList.remove('on'); } }, 2500);
  }
  document.getElementById('qHome').onclick = () => { stopAudio(); document.body.classList.remove('reading'); mode = 'index'; if (ctx.go) ctx.go('home'); };
  document.getElementById('qMark').onclick = () => {
    const el = sheet('<h3>حفظ ص ' + AR(pageNo) + ' في علامة</h3><div class="sub" style="text-align:center;margin-bottom:10px">اختر لون العلامة، أو اضغط مطولاً لتسميتها أو مسحها</div>' + BM().map((_, i) => bmCard(i, false)).join(''));
    bindBm(el, (i) => { const b = BM()[i]; b.leaf = leaf; b.at = Date.now(); ctx.persist(); el.remove(); renderSham(); }, () => { el.remove(); renderSham(); document.getElementById('qMark').click(); });
  };
  document.getElementById('qLook').onclick = () => {
    const el = sheet('<h3>مظهر القراءة</h3><div class="sub" style="text-align:center;margin-bottom:10px">الألوان على الشاشة فقط، وصفحات المصحف كما هي</div>' + themeCards());
    bindThemes(el, () => { el.remove(); renderSham(); });
  };
  document.getElementById('qTaf').onclick = () => showTafsir(shAyahs(leaf), 'ص ' + AR(pageNo));
  if (leaf >= 1) document.getElementById('qTasm').onclick = () => tasmi('sham');
  const sAy = () => shAyahs(leaf), sNext = () => { if (leaf + 1 < SH_LEAVES) { sh.leaf = leaf + 1; renderSham(); window.scrollTo(0, 0); } else stopAudio(); };
  document.getElementById('qListen').onclick = () => { shCtl = false; const e = document.getElementById('shCtl'); if (e) e.classList.remove('on'); startListening(sAy, sNext); };
  mountPlayer(sAy, sNext);
  // أول مرة: اعرض تحميل المصحف كله ليعمل بلا إنترنت
  if (R() && R().shamarlyDownload && !Q().shAsked && shSt && shSt.done < shSt.total && !shSt.running) {
    Q().shAsked = 1; ctx.persist();
    const el = sheet('<h3>تحميل المصحف للقراءة بلا إنترنت</h3><div class="sub" style="line-height:1.9;margin:8px 0 12px;text-align:center">تحب تحمّل مصحف الشمرلي كامل مرة واحدة (حوالي ' + (shSrc() === 'qa' ? '١٢٠' : '١٨٠') + ' ميجا) عشان يشتغل بعد كده من غير نت؟<br>يفضل تكون على واي فاي. ولو اخترت «بعدين» الصفحات اللي تقراها هتتحفظ لوحدها، وتقدر تحمّل الكل من الفهرس ← بلا إنترنت.</div>' +
      '<div class="row" style="gap:8px;justify-content:center"><button class="pri" id="shAskY">تحميل الآن</button><button class="ghost" id="shAskN">بعدين</button></div>');
    el.querySelector('#shAskN').onclick = () => el.remove();
    el.querySelector('#shAskY').onclick = () => {
      R().shamarlyDownload({ src: shSrc() }).then((st) => { shSt = st; }).catch(() => {});
      el.firstChild.innerHTML = '<h3>✓ بدأ التحميل</h3><div class="sub" style="text-align:center;line-height:1.9;margin:8px 0">سيب التطبيق مفتوح لحد ما يخلص. تقدر تتابع التقدم من الفهرس ← بلا إنترنت.</div><div class="row" style="justify-content:center"><button class="pri" id="shAskOk">تمام</button></div>';
      el.querySelector('#shAskOk').onclick = () => el.remove();
    };
  }
  const num = (v) => parseInt(String(v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), 10);
  document.getElementById('qGo').onclick = () => {
    const t = num(prompt('رقم الصفحة', String(pageNo)) || '');
    if (t >= 1 && t - 1 < SH_LEAVES) { sh.leaf = t - 1; renderSham(); window.scrollTo(0, 0); }
  };
  const pg = document.getElementById('qPage');
  // ---- التكبير والتحريك ----
  let tx = 0, ty = 0, hiReq = false;
  const lim = () => ({ x: (shZoom - 1) * box.clientWidth / 2, y: (shZoom - 1) * box.clientHeight / 2 });
  const apply = () => {
    const L = lim();
    tx = Math.max(-L.x, Math.min(L.x, tx)); ty = Math.max(-L.y, Math.min(L.y, ty));
    box.style.transform = shZoom > 1 ? 'translate(' + tx + 'px,' + ty + 'px) scale(' + shZoom + ')' : '';
    pg.style.touchAction = shZoom > 1 ? 'none' : 'pan-y';
    // عند التكبير حمّل النسخة الأصلية الأوضح (إن توفر الإنترنت)
    if (shZoom > 1.4 && !hiReq) {
      hiReq = true;
      const full = new Image();
      full.onload = () => { if (SH().leaf === leaf) img.src = full.src; };
      full.src = shUrl(leaf, 0);
    }
  };
  const setZoom = (z, top) => {
    shZoom = Math.max(1, Math.min(4, z));
    if (top) { const L = lim(); tx = L.x; ty = L.y; }   // ابدأ من أعلى يمين الصفحة
    apply();
  };
  if (shZoom > 1) { if (img.complete && img.clientWidth) setZoom(shZoom, true); else img.addEventListener('load', () => setZoom(shZoom, true), { once: true }); }
  document.getElementById('qZin').onclick = () => setZoom(shZoom + 0.5, shZoom === 1);
  document.getElementById('qZout').onclick = () => setZoom(shZoom - 0.5);
  let x0 = null, y0 = null, px = 0, py = 0, d0 = 0, z0 = 1, pinch = false, lastTap = 0, tapT = null;
  const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  pg.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) { pinch = true; d0 = dist(e.touches) || 1; z0 = shZoom; x0 = null; return; }
    x0 = px = e.touches[0].clientX; y0 = py = e.touches[0].clientY;
  }, { passive: true });
  pg.addEventListener('touchmove', (e) => {
    if (pinch && e.touches.length === 2) { e.preventDefault(); shZoom = Math.max(1, Math.min(4, z0 * dist(e.touches) / d0)); apply(); return; }
    if (shZoom > 1 && e.touches.length === 1 && x0 !== null) {
      e.preventDefault();
      const x = e.touches[0].clientX, y = e.touches[0].clientY;
      tx += x - px; ty += y - py; px = x; py = y; apply();
    }
  }, { passive: false });
  pg.addEventListener('touchend', (e) => {
    if (pinch) { if (e.touches.length === 0) pinch = false; x0 = null; return; }
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {   // لمستان سريعتان = تكبير/تصغير
      const now = Date.now();
      if (now - lastTap < 320) { lastTap = 0; clearTimeout(tapT); setZoom(shZoom > 1 ? 1 : 2.2, true); }
      else { lastTap = now; clearTimeout(tapT); tapT = setTimeout(() => { shCtl = !shCtl; const el = document.getElementById('shCtl'); if (el) el.classList.toggle('on', shCtl); }, 330); }
      return;
    }
    if (shZoom === 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx > 0 ? 1 : -1);
  });
}

// التسميع بصوت المستخدم. الشمرلي صور لا نكتب عليها: نفس آيات الصفحة تظهر نصًا، وبعدها صفحة الشمرلي كما هي
let tasmEd = 'madina', tasmAudio = null;
function tasmi(ed) {
  const sham = ed === 'sham', leaf = SH().leaf, n = Q().page;
  const ayahs = sham ? shAyahs(leaf) : M.page(n).ayahs; if (!ayahs.length) return;
  stopAudio(); clearTimeout(readTimer); tasmEd = ed; mode = 'tasmi';
  document.body.classList.remove('reading'); window.onresize = null;
  const back = () => { mode = sham ? 'sham' : 'page'; render(); window.scrollTo(0, 0); };
  const last = sham ? SH_PS.length : M.pageCount;
  Recite.open({
    ctx, M, ayahs, lines: sham ? null : M.page(n).lines, center: !sham && n <= 2, zoom: mz(), theme: shTheme(),
    title: sham ? 'صفحة الشمرلي' : 'الصفحة', key: (sham ? 's' : 'm') + (sham ? leaf : n),
    sub: 'ص ' + AR(sham ? shPrinted(leaf) : n) + ' · ' + [...new Set(ayahs.map((a) => a.surah.nameAr))].join(' · '),
    onExit: back, onSee: sham ? back : null,
    onNext: (sham ? leaf : n) < last ? () => { if (sham) SH().leaf = leaf + 1; else Q().page = n + 1; ctx.persist(); tasmi(ed); } : null,
    h: { AR, esc, sheet, fitFont, BASMALAH,
      quiet: () => { if (tasmAudio) tasmAudio.pause(); },
      listen: (a) => { if (!tasmAudio) tasmAudio = new Audio(); const nm = ayName(a.surah.number, a.number); tasmAudio.src = ayUrl(nm); tasmAudio.play().catch(() => {}); } }
  });
}
function closeSheets() { document.querySelectorAll('.sh-sheet').forEach((e) => (e._close ? e._close() : e.remove())); }

function render() {
  if (!M) return;
  Recite.close(); if (tasmAudio) tasmAudio.pause();
  if (mode === 'index') stopAudio();
  if (mode === 'tasmi') mode = tasmEd === 'sham' ? 'sham' : 'page';
  if (mode !== 'sham') document.body.classList.remove('reading');
  closeSheets();
  if (mode === 'page') renderPage(M);
  else if (mode === 'sham') renderSham();
  else renderIndex(M);
}

export function show(c) {
  ctx = c;
  ensureCss();
  if (!M) ctx.view.innerHTML = '<div class="card sub" style="text-align:center;padding:30px">جارٍ تحميل المصحف…</div>';
  return Promise.all([mushaf(), keepOldDownload().then(refreshShStatus), loadBundled()]).then(() => {
    if (document.fonts && document.fonts.load) return document.fonts.load('22px "KFGQPC HAFS Uthmanic Script"').catch(() => {});
  }).then(render).catch((e) => {
    ctx.view.innerHTML = '<div class="card sub">تعذّر تحميل المصحف: ' + esc(e && e.message || e) + '</div>';
  });
}

/** زر الرجوع في الهاتف: من صفحة القراءة إلى الفهرس. يرجع true إن تعامل معه. */
export function back() {
  const sh = document.querySelector('.sh-sheet');
  if (sh) { if (sh._close) sh._close(); else sh.remove(); return true; }
  if (mode === 'tasmi') { render(); window.scrollTo(0, 0); return true; }
  if (mode !== 'index') { stopAudio(); document.body.classList.remove('reading'); mode = 'index'; render(); window.scrollTo(0, 0); return true; }
  return false;
}

/** من ودجت «متابعة القراءة»: افتح آخر صفحة مباشرة */
export function openLast(c) {
  ctx = c; ensureCss();
  return mushaf().then(() => { mode = Q().ed === 'sham' ? 'sham' : 'page'; return show(c); });
}
// تحديث ودجت «متابعة القراءة» على الشاشة الرئيسية
let rwLast = '';
function readWidget(ed, page, surahName) {
  if (!R() || !R().setReadWidget) return;
  const sub = 'مصحف ' + (ed === 'sham' ? 'الشمرلي' : 'المدينة') + ' · ص ' + AR(page) + ' · سورة ' + surahName;
  if (sub === rwLast) return; rwLast = sub;
  R().setReadWidget({ title: '📖 متابعة القراءة', sub }).catch(() => {});
}

/** فتح سورة مباشرة (مثل الكهف يوم الجمعة) في الطبعة المختارة. */
export function openSurah(c, n) {
  ctx = c;
  ensureCss();
  return mushaf().then(() => {
    if (Q().ed === 'sham') { SH().leaf = SH_SURA[n - 1]; mode = 'sham'; }
    else { Q().page = M.surahs[n - 1].page.number; mode = 'page'; }
    ctx.persist();
    return show(c);
  });
}

// للرقية: نص الآيات من المصحف نفسه ورابط تلاوتها بالقارئ المختار
export async function verses(c, keys) {
  if (!ctx) ctx = c;
  const m = await mushaf();
  await refreshRec();
  return keys.map((k) => { const [s0, a0] = k.split(':').map(Number); const a = m.ayah(s0, a0); return { key: k, text: a.render({ marks: true }), url: ayUrl(ayName(s0, a0)) }; });
}
export function reciterName(c) { if (!ctx) ctx = c; return rec()[1]; }
