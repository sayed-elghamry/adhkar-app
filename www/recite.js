// «سمّع بصوتك»: صفحة فاضية، والآية تظهر بعد ما القارئ يقولها، وتحت الكلمة الغلط خط أحمر.
// النص المعروض من مصحف المجمّع كما هو؛ التعليم خطوط تحت الكلام فقط.
import { Session, Tracker, letters, SR } from './recite-core.js';

const BASES = ['https://sayed-elghamry.github.io/adhkar-app/asr/', 'https://raw.githubusercontent.com/sayed-elghamry/adhkar-app/gh-pages/asr/'];
const FILES = [
  ['quran-asr-tiny.int8.onnx', 18850806, '58de6db034bb4f6516b3bc1c68e7a0ac4e77abffe603a550ee87b39dcd0c7ac6'],
  ['ort-wasm-simd-threaded.wasm.gz', 3799557, 'ff3ceb5edf9744c42bf1467c8fe7d23c42b571ab7ada82a0dcdbad635964c3f9']
];
const STORE = 'adhkar-asr-v1', TOTAL = FILES.reduce((a, f) => a + f[1], 0);
const ISTI = ['اعوذ', 'بالله', 'من', 'الشيطن', 'الرجيم'], BSM = ['بسم', 'الله', 'الرحمن', 'الرحيم'];

const CSS = `
.tq-top{position:sticky;top:0;z-index:4;background:var(--bg);padding:6px 0}
.tq .q-page{min-height:52vh}
.tq .tw,.tq .tm{visibility:hidden}
.tq .tw.on,.tq .tm.on{visibility:visible}
.tq .tw.hint{visibility:visible;opacity:.55}
.tq .tw.bad{visibility:visible;text-decoration:underline wavy #d32f2f 2px;text-underline-offset:.32em;text-decoration-skip-ink:none;background:rgba(211,47,47,.13);border-radius:5px;cursor:pointer}
.tq .tw.miss{visibility:visible;text-decoration:underline dashed #e08a00 2px;text-underline-offset:.32em;text-decoration-skip-ink:none;background:rgba(224,138,0,.15);border-radius:5px;cursor:pointer}
.tq .tm.ok{color:#1b8a4b}.tq .tm.no{color:#d32f2f}
.tq .q-page.dk .tm.ok{color:#5fd08f}.tq .q-page.dk .tm.no{color:#ff8a80}
.tq-bar{position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom) + 74px);z-index:25;background:var(--card);border:1px solid var(--gold);border-radius:18px;padding:10px 12px;box-shadow:0 6px 20px rgba(0,0,0,.25);text-align:center}
.tq-st{font:500 14.5px 'Tajawal';line-height:1.6;min-height:23px;margin-bottom:8px}
.tq-r{display:flex;align-items:center;justify-content:center;gap:8px}
.tq-r .q-btn{flex:1;padding:9px 4px;font-size:13.5px}
.tq-mic{width:62px;height:62px;border-radius:50%;border:0;background:var(--green);color:#fff;font-size:26px;flex:0 0 auto;box-shadow:0 0 0 var(--lv,0px) rgba(211,47,47,.28);transition:box-shadow .08s}
.tq-mic.on{background:#c62828}
.tq-key{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;font-size:12.5px;color:var(--muted);margin:6px 0}
.tq-key i{font-style:normal;border-bottom:3px solid var(--k);padding-bottom:1px}
.tq-sum{font:700 34px 'Tajawal';text-align:center;color:var(--green);margin:6px 0}
.tq-er{display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid var(--line)}
.tq-er b{font:400 22px 'KFGQPC HAFS Uthmanic Script',serif}.tq-er span{flex:1;font-size:13px;color:var(--muted)}
.tq-pg{height:10px;border-radius:6px;background:var(--line);overflow:hidden;margin:12px 0}.tq-pg i{display:block;height:100%;width:0;background:var(--green)}
`;
let css = false;

/* ---------------- تنزيل ملف التعرف على الصوت مرة واحدة ---------------- */
let engine = null;
async function cached() {
  try { const c = await caches.open(STORE); const r = await Promise.all(FILES.map((f) => c.match(BASES[0] + f[0]))); return r.every(Boolean) ? Promise.all(r.map((x) => x.arrayBuffer())) : null; } catch (e) { return null; }
}
async function download(onp, sig) {
  const out = []; let base0 = 0;
  for (const [name, size, sha] of FILES) {
    let buf = null, err = null;
    for (const b of BASES) {
      try {
        const r = await fetch(b + name, { signal: sig, cache: 'no-store' }); if (!r.ok) throw new Error('http ' + r.status);
        const rd = r.body.getReader(), a = new Uint8Array(size); let n = 0;
        for (;;) { const { done, value } = await rd.read(); if (done) break; if (n + value.length > size) throw new Error('size'); a.set(value, n); n += value.length; onp((base0 + n) / TOTAL); }
        if (n !== size) throw new Error('size');
        const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', a))].map((x) => x.toString(16).padStart(2, '0')).join('');
        if (h !== sha) throw new Error('hash');
        buf = a.buffer; break;
      } catch (e) { err = e; if (sig.aborted) break; }
    }
    if (!buf) throw err;
    base0 += size; out.push(buf);
  }
  try { const c = await caches.open(STORE); for (let i = 0; i < FILES.length; i++) await c.put(BASES[0] + FILES[i][0], new Response(out[i].slice(0))); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* المساحة ضيقة: يشتغل المرة دي بس */ }
  return out;
}
async function startEngine(bufs) {
  const wasm = await new Response(new Blob([bufs[1]]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const w = new Worker(new URL('./recite-worker.js', import.meta.url), { type: 'module' });
  const wait = new Map(); let id = 0;
  await new Promise((ok, no) => {
    w.onerror = (e) => no(new Error(e.message || 'worker'));
    w.onmessage = (e) => (e.data.ready ? ok() : no(new Error(e.data.error)));
    w.postMessage({ model: bufs[0], wasm }, [bufs[0], wasm]);
  });
  w.onmessage = (e) => { const p = wait.get(e.data.id); if (!p) return; wait.delete(e.data.id); if (e.data.error) p[1](new Error(e.data.error)); else p[0](e.data); };
  return (wave) => new Promise((ok, no) => { const i = ++id, c = wave.slice(); wait.set(i, [ok, no]); w.postMessage({ id: i, wave: c }, [c.buffer]); });
}
/** يجهّز التعرف على الصوت؛ يسأل قبل التنزيل أول مرة. يرجع null لو المستخدم أجّل. */
async function ready(h) {
  if (engine) return engine;
  let bufs = await cached();
  if (!bufs) {
    bufs = await new Promise((ok) => {
      const mb = h.AR(Math.round(TOTAL / 1048576));
      const el = h.sheet('<h3>🎤 سمّع بصوتك</h3><div class="sub" style="line-height:1.9;margin:8px 0 12px;text-align:center">محتاجين ننزّل ملف التعرف على التلاوة <b>مرة واحدة بس</b> (حوالي ' + mb + ' ميجا)، وبعدها يشتغل من غير نت.<br>صوتك بيتراجع على موبايلك نفسه، ومش بيتسجل ولا بيتبعت لأي حد.</div>' +
        '<div class="tq-pg" hidden><i></i></div><div class="sub" id="tqE" style="text-align:center;color:#c0392b"></div>' +
        '<div class="row" style="gap:8px;justify-content:center"><button class="pri" id="tqY">⬇ نزّل وابدأ</button><button class="ghost" id="tqN">بعدين</button></div>');
      const ab = new AbortController(); let done = false;
      const end = (v) => { if (done) return; done = true; if (!v) ab.abort(); el.remove(); ok(v); };
      el.onclick = null; el._close = () => end(null);
      el.querySelector('#tqN').onclick = () => end(null);
      el.querySelector('#tqY').onclick = async (e) => {
        const y = e.target, pg = el.querySelector('.tq-pg'), er = el.querySelector('#tqE'); y.disabled = true; pg.hidden = false; er.textContent = '';
        try { end(await download((p) => { pg.firstChild.style.width = (p * 100).toFixed(1) + '%'; y.textContent = 'جارٍ التنزيل ' + h.AR(Math.floor(p * 100)) + '٪'; }, ab.signal)); }
        catch (x) { if (done) return; y.disabled = false; y.textContent = 'حاول تاني'; er.textContent = 'التنزيل وقف. اتأكد من الإنترنت وحاول تاني.'; }
      };
    });
    if (!bufs) return null;
  }
  h.status('جارٍ التجهيز…');
  return engine = await startEngine(bufs);
}

/* ---------------- الميكروفون ---------------- */
async function openMic(onPcm) {
  const st = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
  let ac = null;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SR });
    await ac.audioWorklet.addModule(new URL('./recite-mic.js', import.meta.url));
    const src = ac.createMediaStreamSource(st), nd = new AudioWorkletNode(ac, 'recite-mic', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' });
    nd.port.onmessage = (e) => onPcm(e.data);
    src.connect(nd); nd.connect(ac.destination);   // خرج صامت، لازم علشان المعالجة تفضل شغالة
    if (ac.state !== 'running') await ac.resume();
    return () => { nd.port.onmessage = null; st.getTracks().forEach((t) => t.stop()); ac.close().catch(() => {}); };
  } catch (e) { st.getTracks().forEach((t) => t.stop()); if (ac) ac.close().catch(() => {}); throw e; }
}

/* ---------------- الشاشة ---------------- */
let live = null;   // الجلسة المفتوحة
export const active = () => !!live;
export function close() { if (live) live.close(); }

/**
 * o: {ctx, M, ayahs, lines (صفحة المدينة) أو null (نص متصل لصفحة الشمرلي), title, sub, key, theme,
 *     h: {AR, esc, sheet, fitFont, BASMALAH, listen(a)}, onExit, onNext, nextLabel, doneBtn: {label, fn}}
 */
export function open(o) {
  close();
  if (!css) { const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); css = true; }
  const { ctx, M, ayahs } = o, { AR, esc } = o.h, view = ctx.view;
  const dk = o.theme[0] === 'dark' || o.theme[0] === 'amoled';
  // كلمات الصفحة بالترتيب، ومعاها الاستعاذة والبسملة والتأمين كلام مسموح مش محسوب
  const words = [], opt = (l) => l.forEach((x) => words.push({ l: x, a: -1, opt: true }));
  opt(ISTI);
  ayahs.forEach((a, k) => {
    const first = a.surah.number === 1 && a.number === 1;
    if (!first && (k === 0 || a.number === 1)) opt(BSM);
    for (let p = a.start; p < a.end; p++) words.push({ l: letters(M.words[p]), a: k, p });
    if (a.surah.number === 1 && a.number === 7) opt(['امين']);
  });
  const t = new Tracker(words), shown = new Map(), helped = new Set();
  const S = { ses: null, mic: null, on: false, starting: false, keep: 0, over: false };

  /* رسم الصفحة الفاضية */
  const wd = (p) => {
    const w = M.span(p, p + 1), a = M.ayahAt(p);
    return '<span class="tw" data-p="' + p + '">' + esc(w.render({ marks: true })) + '</span>' + (a && a.end - 1 === p ? (o.lines ? ' ' : '\u00a0') + '<span class="tm" data-m="' + a.key + '">' + esc(a.marker) + '</span>' : '');
  };
  const run = (x, y) => { const r = []; for (let p = x; p < y; p++) r.push(wd(p)); return r.join(' '); };
  const head = (s) => '<div class="q-sura">سُورَةُ ' + esc(s.nameAr) + '</div>' + (s.number !== 1 && s.number !== 9 ? '<div class="q-bsm">' + o.h.BASMALAH + '</div>' : '');
  let body = '';
  if (o.lines) {
    const starts = new Map(M.surahs.map((s) => [s.start, s]));
    for (const ln of o.lines) { if (starts.has(ln.start)) body += head(starts.get(ln.start)); body += '<div class="q-line' + (o.center || ln.length < 4 ? ' c' : '') + '"><span>' + run(ln.start, ln.end) + '</span></div>'; }
  } else ayahs.forEach((a) => { if (a.number === 1) body += head(a.surah); body += '<span class="tq-ay">' + run(a.start, a.end) + '</span> '; });
  const prev = ((ctx.S.quran || {}).tasm || {})[o.key];
  view.innerHTML = '<div class="tq"><div class="tq-top"><div class="q-bar"><button class="q-btn" id="tqX" aria-label="رجوع">✕</button><div class="ttl">🎤 تسميع ' + esc(o.title) + '<small>' + esc(o.sub) + '</small></div><button class="q-btn" id="tqAll">↺ من الأول</button></div></div>' +
    '<div class="tq-key"><i style="--k:#1b8a4b">صح</i><i style="--k:#d32f2f">غلط</i><i style="--k:#e08a00">كلمة ناقصة</i></div>' +
    '<div class="q-page' + (dk ? ' dk' : '') + (o.lines ? '' : ' tq-flow') + '" id="tqPage" style="background:' + o.theme[3] + ';color:' + o.theme[4] + ';border-color:' + (o.theme[0] === 'orig' ? '' : o.theme[3]) + '">' + body + '</div>' +
    '<div class="q-credit">المراجعة على الكلمات والحروف فقط. التشكيل (الحركات) والتجويد محتاجين شيخ يسمعك.<br>التعرف على التلاوة يشتغل على جهازك: quran-asr-tiny (MIT).</div><div style="height:150px"></div>' +
    '<div class="tq-bar"><div class="tq-st" id="tqSt" aria-live="polite"></div><div class="tq-r"><button class="q-btn" id="tqHint">💡 كلمة</button><button class="tq-mic" id="tqMic" aria-label="ابدأ التسميع">🎤</button><button class="q-btn" id="tqShow">👁 اكشف الآية</button></div></div></div>';
  const $ = (i) => view.querySelector('#' + i), pg = $('tqPage'), stEl = $('tqSt'), mic = $('tqMic');
  const status = (s) => { stEl.textContent = s; };
  const h = Object.assign({ status }, o.h);
  if (o.lines) o.h.fitFont(pg);
  else { pg.style.cssText += ";font-family:'KFGQPC HAFS Uthmanic Script',serif;font-size:calc(24px * " + o.zoom + ');line-height:2.1;text-align:justify'; }
  const el = (p) => pg.querySelector('.tw[data-p="' + p + '"]');
  const idx = new Map(); words.forEach((w, i) => { if (!w.opt) idx.set(w.p, i); });
  const range = (k) => [idx.get(ayahs[k].start), idx.get(ayahs[k].end - 1)];

  const nextWord = () => { let i = t.pos; while (i < words.length && (words[i].opt || shown.has(words[i].a))) i++; return i < words.length ? i : -1; };
  const prompt = () => {
    const i = nextWord(); if (i < 0) return;
    const a = ayahs[words[i].a], mid = words[i].p > a.start;
    status(t.first < 0 && !shown.size ? 'سامعك… ابدأ من أول الصفحة أو من أول أي آية فيها' : (mid ? 'كمّل آية ' : 'قول آية ') + AR(a.number) + (new Set(ayahs.map((x) => x.surah.number)).size > 1 ? ' من سورة ' + a.surah.nameAr : ''));
  };
  const paint = (k) => {
    const a = ayahs[k], [x, y] = range(k); let bad = 0;
    for (let i = x; i <= y; i++) {
      const r = t.res[i], e = el(words[i].p); e.classList.remove('hint', 'bad', 'miss'); e.classList.add('on');
      if (r && !r.ok) { bad++; e.classList.add(r.miss && !r.heard ? 'miss' : 'bad'); e.onclick = () => explain(i); } else e.onclick = null;
    }
    const m = pg.querySelector('.tm[data-m="' + a.key + '"]'); m.classList.remove('ok', 'no'); m.classList.add('on', bad ? 'no' : 'ok');
    shown.set(k, bad);
    return bad;
  };
  const hide = (k) => {
    const [x, y] = range(k); shown.delete(k); if (S.ses) S.ses.shown.delete(k); ses0.delete(k);
    for (let i = x; i <= y; i++) { t.res[i] = null; helped.delete(i); const e = el(words[i].p); e.className = 'tw'; e.onclick = null; }
    pg.querySelector('.tm[data-m="' + ayahs[k].key + '"]').className = 'tm';
  };
  const ses0 = new Map();   // ما ظهر في مقاطع سابقة، يُنقل بين مرات التشغيل

  const update = (list) => {
    if (live !== me) return;
    let last = 0, k = -1; const gone = [];
    for (const u of list) { u.words.forEach((r, j) => { const i = range(u.a)[0] + j; if (!t.res[i] || t.res[i].peek || r.ok && !r.peek) t.res[i] = r; }); const b = paint(u.a); last += b; k = u.a; if (b && b === u.words.length) gone.push(AR(ayahs[u.a].number)); }
    if (S.keep) { const [, y] = range(S.redo); if (shown.has(S.redo)) { t.pos = Math.max(t.pos, S.keep, y + 1); S.keep = 0; } }
    const m = pg.querySelector('.tm[data-m="' + ayahs[k].key + '"]'), b = m.getBoundingClientRect();
    if (b.top < 90 || b.bottom > innerHeight - 260) window.scrollBy({ top: b.top - innerHeight * 0.4, behavior: 'smooth' });
    if (nextWord() < 0) { finish(); return; }
    if (gone.length) status('⚠ فاتتك آية ' + gone.join('، ') + '. كمّل، أو المس كلماتها علشان تعيدها');
    else if (last) status('آية ' + AR(ayahs[k].number) + ': ' + (last === 1 ? 'فيها كلمة محتاجة مراجعة' : 'فيها ' + AR(last) + ' كلمات محتاجة مراجعة') + '، كمّل اللي بعدها');
    else { status('✓ آية ' + AR(ayahs[k].number) + ' صح'); setTimeout(() => { if (S.on && live === me && /^✓/.test(stEl.textContent)) prompt(); }, 1500); }
  };

  const stop = async () => {
    if (!S.on) return;
    S.on = false; mic.classList.remove('on'); mic.textContent = '🎤'; mic.style.setProperty('--lv', '0px'); mic.setAttribute('aria-label', 'ابدأ التسميع');
    if (S.mic) { S.mic(); S.mic = null; }
    const s = S.ses; if (s) { status('بيراجع آخر كلام…'); await s.stop(); s.shown.forEach((v, k) => ses0.set(k, v)); if (S.ses === s) S.ses = null; }
    if (live === me && !S.over && !S.on) status(t.first < 0 ? 'اضغط الميكروفون وابدأ التلاوة' : 'واقف. اضغط الميكروفون علشان تكمّل');
  };
  const start = async () => {
    if (S.on || S.starting) return;
    S.starting = true; o.h.quiet();
    try {
      if (!navigator.mediaDevices || !window.AudioWorkletNode || !window.DecompressionStream) { status('المتصفح على الجهاز قديم. حدّث «Android System WebView» من متجر Play وجرّب تاني.'); return; }
      const rec = await ready(h);
      if (!rec || live !== me) { if (live === me) idle(); return; }
      const s = new Session(words, rec, {
        update,
        level: (v, talk) => { if (!mic.isConnected) { me.close(); return; } mic.style.setProperty('--lv', talk ? Math.min(22, 4 + v * 160).toFixed(0) + 'px' : '0px'); },
        none: () => { const i = nextWord(); if (live === me && i >= 0) status('اللي سمعته مش مطابق للمكان ده. أعد من أول آية ' + AR(ayahs[words[i].a].number) + ' أو اضغط 💡'); },
        error: () => { if (live === me) { stop(); status('حصلت مشكلة في التعرف على الصوت. اضغط الميكروفون وجرّب تاني.'); } }
      });
      s.t = t; ses0.forEach((v, k) => s.shown.set(k, v));
      status('افتح الميكروفون من الرسالة اللي هتظهر…');
      const off = await openMic((x) => s.push(x));
      if (live !== me) { off(); return; }
      S.mic = off; S.ses = s; S.on = true; mic.classList.add('on'); mic.textContent = '■'; mic.setAttribute('aria-label', 'إيقاف'); prompt();
    } catch (e) {
      const n = e && e.name;
      status(n === 'NotAllowedError' || n === 'SecurityError' ? 'الميكروفون مقفول على التطبيق. من إعدادات الموبايل ← التطبيقات ← أذكار ← الأذونات ← الميكروفون ← سماح.' : n === 'NotFoundError' || n === 'NotReadableError' ? 'الميكروفون مشغول أو مش متاح. اقفل أي مكالمة أو تسجيل وجرّب تاني.' : 'تعذّر التشغيل: ' + (e && e.message || e));
    } finally { S.starting = false; }
  };
  const idle = () => status(prev ? 'آخر مرة: ' + (prev.bad ? AR(prev.bad) + ' كلمة للمراجعة من ' + AR(prev.n) : 'من غير أي غلطة 🌟') + '. اضغط الميكروفون وابدأ' : 'اضغط الميكروفون وابدأ التلاوة، والآية تظهر بعد ما تقولها');

  const explain = (i) => {
    const r = t.res[i], w = words[i], a = ayahs[w.a];
    const sh = h.sheet('<h3>سورة ' + esc(a.surah.nameAr) + ' · آية ' + AR(a.number) + '</h3><div style="text-align:center;margin:8px 0"><div class="sub">الصحيح</div><div style="font:400 34px \'KFGQPC HAFS Uthmanic Script\',serif;line-height:1.9">' + esc(M.words[w.p]) + '</div>' +
      '<div class="sub">' + (r.heard ? 'اللي اتسمع: <b style="color:#d32f2f;font-size:18px">' + esc(r.heard) + '</b> (حروف من غير تشكيل)' : 'الكلمة دي ما اتسمعتش') + '</div></div>' +
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap"><button class="pri" data-x="redo">🎤 أعد الآية</button><button class="ghost" data-x="play">🔊 اسمعها من القارئ</button><button class="ghost" data-x="ok">أنا قلتها صح</button></div>');
    sh.querySelectorAll('[data-x]').forEach((b) => b.onclick = async () => {
      sh.remove(); const x = b.dataset.x;
      if (x === 'ok') { t.res[i] = Object.assign({}, r, { ok: true }); paint(w.a); if (S.over) save(); }
      else if (x === 'play') { await stop(); h.listen(a); }
      else { await stop(); S.keep = Math.max(S.keep, t.pos); S.redo = w.a; S.over = false; hide(w.a); t.pos = range(w.a)[0]; start(); }
    });
  };

  const tally = () => { const L = []; words.forEach((w, i) => { if (!w.opt && t.res[i]) L.push(i); }); return { n: L.length, bad: L.filter((i) => !t.res[i].ok) }; };
  const save = () => { const c = tally(), q = ctx.S.quran; q.tasm = q.tasm || {}; q.tasm[o.key] = { d: Date.now(), n: c.n, bad: c.bad.length }; ctx.persist(); return c; };
  const finish = async () => {
    if (S.over) return; S.over = true; await stop(); if (live !== me) return;
    const c = save(), n = c.bad.length;
    status(n ? 'خلصت الصفحة. الكلمات اللي تحتها خط محتاجة مراجعة' : '🌟 ما شاء الله، الصفحة كلها صح');
    const sh = h.sheet('<h3>' + (n ? 'خلصت التسميع' : '🌟 ما شاء الله') + '</h3><div class="tq-sum">' + AR(c.n - n) + ' / ' + AR(c.n) + '</div><div class="sub" style="text-align:center;margin-bottom:8px">كلمة صح' + (helped.size ? ' · استعنت بـ ' + AR(helped.size) + ' كلمة' : '') + '</div>' +
      c.bad.slice(0, 40).map((i) => '<div class="tq-er"><b>' + esc(M.words[words[i].p]) + '</b><span>آية ' + AR(ayahs[words[i].a].number) + (t.res[i].heard ? ' · اتسمعت: ' + esc(t.res[i].heard) : ' · ناقصة') + '</span></div>').join('') +
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px">' + (o.onNext ? '<button class="pri" data-f="next">الصفحة التالية</button>' : '') + '<button class="ghost" data-f="again">↺ أعد الصفحة</button><button class="ghost" data-f="see">شوف الصفحة</button></div>');
    sh.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { sh.remove(); const f = b.dataset.f; if (f === 'next') { me.close(); o.onNext(); } else if (f === 'again') open(o); else if (o.onSee && !n) { me.close(); o.onSee(); } });
  };

  const me = live = { close() { if (live === me) live = null; if (S.mic) { S.mic(); S.mic = null; } if (S.ses) S.ses.closed = true; S.on = false; document.removeEventListener('visibilitychange', vis); } };
  const vis = () => { if (document.hidden) stop(); };
  document.addEventListener('visibilitychange', vis);
  mic.onclick = () => (S.on ? stop() : start());
  $('tqX').onclick = () => { me.close(); o.onExit(); };
  $('tqAll').onclick = () => { me.close(); open(o); };
  $('tqHint').onclick = () => { const i = nextWord(); if (i < 0) return; let k = i; while (k < words.length && words[k].a === words[i].a && el(words[k].p).classList.contains('hint')) k++; if (k >= words.length || words[k].a !== words[i].a) return; helped.add(k); el(words[k].p).classList.add('hint'); el(words[k].p).scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  $('tqShow').onclick = () => { const i = nextWord(); if (i < 0) return; const [x, y] = range(words[i].a); for (let k = x; k <= y; k++) { helped.add(k); el(words[k].p).classList.add('hint'); } el(words[x].p).scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  idle();
  window.scrollTo(0, 0);
}
