// قلب التسميع: من الصوت إلى الحكم على كل كلمة. حسابات فقط (بلا واجهة) علشان تتجرّب لوحدها.
// النموذج: quran-asr-tiny (Abdou, MIT)، يكتب حروف التلاوة من غير تشكيل، ويشتغل على الموبايل نفسه.

export const SR = 16000;
const LETTERS = 'ءابتثجحخدذرزسشصضطظعغفقكلمنهوي';
export const BLANK = 0, SEP = LETTERS.length + 1, V = SEP + 1;
const ID = new Map([...LETTERS].map((c, i) => [c, i + 1]));
const FOLD = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ٲ': 'ا', 'ٳ': 'ا', 'ى': 'ي', 'ئ': 'ي', 'ؤ': 'و', 'ة': 'ه' };

/** حروف الكلمة فقط كما يكتبها النموذج */
export function letters(word) {
  let o = '';
  for (let c of word) { c = FOLD[c] || c; if (ID.has(c)) o += c; }
  return o;
}

/* ---------------- الملامح الصوتية (Kaldi fbank 80) ---------------- */
const NB = 80, SHIFT = 160, LEN = 400, FFT = 512;
let T = null;
function tables() {
  if (T) return T;
  const win = new Float64Array(LEN);
  for (let i = 0; i < LEN; i++) win[i] = Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * i / (LEN - 1)), 0.85);
  const mel = (f) => 1127 * Math.log(1 + f / 700), lo = mel(20), hi = mel(SR / 2 - 400), d = (hi - lo) / (NB + 1);
  const banks = [];
  for (let b = 0; b < NB; b++) {
    const l = lo + b * d, c = l + d, r = c + d, w = []; let s = -1;
    for (let i = 0; i < FFT / 2; i++) {
      const m = mel(SR / FFT * i);
      if (m > l && m < r) { if (s < 0) s = i; w.push(m <= c ? (m - l) / (c - l) : (r - m) / (r - c)); }
    }
    banks.push([Math.max(0, s), Float64Array.from(w)]);
  }
  const cos = new Float64Array(FFT / 2), sin = new Float64Array(FFT / 2), rev = new Uint16Array(FFT);
  for (let i = 0; i < FFT / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / FFT); sin[i] = -Math.sin(2 * Math.PI * i / FFT); }
  for (let i = 0; i < FFT; i++) { let x = i, y = 0; for (let k = 0; k < 9; k++) { y = y << 1 | x & 1; x >>= 1; } rev[i] = y; }
  return T = { win, banks, cos, sin, rev };
}
export function fbank(wave) {
  const { win, banks, cos, sin, rev } = tables();
  const n = wave.length, frames = Math.floor((n + SHIFT / 2) / SHIFT), out = new Float32Array(frames * NB);
  const re = new Float64Array(FFT), im = new Float64Array(FFT), buf = new Float64Array(LEN), pw = new Float64Array(FFT / 2);
  for (let t = 0; t < frames; t++) {
    const s0 = t * SHIFT + SHIFT / 2 - LEN / 2; let mean = 0;
    for (let i = 0; i < LEN; i++) {
      let k = s0 + i; if (k < 0) k = -k - 1; if (k >= n) k = 2 * n - 1 - k; if (k < 0) k = 0; if (k >= n) k = n - 1;
      buf[i] = wave[k]; mean += buf[i];
    }
    mean /= LEN; re.fill(0); im.fill(0);
    for (let i = 0; i < LEN; i++) {
      const x = buf[i] - mean, p = (i ? buf[i - 1] : buf[0]) - mean;
      re[rev[i]] = (x - 0.97 * p) * win[i];
    }
    for (let sz = 2; sz <= FFT; sz <<= 1) {
      const h = sz >> 1, st = FFT / sz;
      for (let i = 0; i < FFT; i += sz) for (let j = 0, k = 0; j < h; j++, k += st) {
        const a = i + j, b = a + h, xr = re[b] * cos[k] - im[b] * sin[k], xi = re[b] * sin[k] + im[b] * cos[k];
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
    for (let i = 0; i < FFT / 2; i++) pw[i] = re[i] * re[i] + im[i] * im[i];
    for (let b = 0; b < NB; b++) {
      const [s, w] = banks[b]; let e = 0;
      for (let i = 0; i < w.length; i++) e += pw[s + i] * w[i];
      out[t * NB + b] = Math.log(Math.max(e, 1.1920929e-7));
    }
  }
  return { data: out, frames };
}

/* ---------------- قراءة خرج النموذج ---------------- */
/** أقرب قراءة: [{c: رقم الحرف, t: الإطار}] */
export function greedy(lp, T0) {
  const out = []; let prev = BLANK;
  for (let t = 0; t < T0; t++) {
    let b = 0, m = -Infinity;
    for (let v = 0; v < V; v++) if (lp[t * V + v] > m) { m = lp[t * V + v]; b = v; }
    if (b !== prev && b !== BLANK) out.push({ c: b, t });
    prev = b;
  }
  return out;
}
export const text = (h) => h.map((x) => (x.c === SEP ? ' ' : LETTERS[x.c - 1])).join('').trim();

/**
 * محاذاة إجبارية لكلمات متوقعة على مدى إطارات؛ ترجع لكل كلمة الفرق (nats) بين أفضل قراءة حرة وقراءة الكلمة المتوقعة.
 * فرق صغير = الصوت يحتمل الكلمة الصحيحة، فلا نحكم بالخطأ.
 */
export function gaps(lp, t0, t1, words) {
  const lab = [], own = [];
  words.forEach((w, i) => { if (i) { lab.push(SEP); own.push(i - 1); } for (const c of w) { lab.push(ID.get(c)); own.push(i); } });
  const S = 2 * lab.length + 1, n = t1 - t0;
  if (n < 1) return words.map(() => Infinity);
  const st = (s) => (s & 1 ? lab[s >> 1] : BLANK);
  let cur = new Float64Array(S).fill(-Infinity), nxt = new Float64Array(S);
  const bp = new Uint8Array(n * S);
  cur[0] = lp[t0 * V]; if (S > 1) cur[1] = lp[t0 * V + st(1)];
  for (let t = 1; t < n; t++) {
    for (let s = 0; s < S; s++) {
      let b = cur[s], k = 0;
      if (s > 0 && cur[s - 1] > b) { b = cur[s - 1]; k = 1; }
      if (s > 1 && s & 1 && st(s) !== st(s - 2) && cur[s - 2] > b) { b = cur[s - 2]; k = 2; }
      nxt[s] = b === -Infinity ? b : b + lp[(t0 + t) * V + st(s)]; bp[t * S + s] = k;
    }
    [cur, nxt] = [nxt, cur];
  }
  let s = S > 1 && cur[S - 2] > cur[S - 1] ? S - 2 : S - 1;
  if (cur[s] === -Infinity) return words.map(() => Infinity);
  const g = words.map(() => 0);
  for (let t = n - 1; t >= 0; t--) {
    let m = -Infinity; const o = (t0 + t) * V;
    for (let v = 0; v < V; v++) if (lp[o + v] > m) m = lp[o + v];
    g[own[Math.min(own.length - 1, s >> 1)]] += m - lp[o + st(s)];
    if (t) s -= bp[t * S + s];
  }
  return g;
}

/* ---------------- المتابعة على النص ---------------- */
const JUMP_FWD = 0.35, JUMP_BACK = 0.12, WINDOW = 45, BACK = 25;
export const TUNE = { gap: 7, minMatch: 0.55 };

/**
 * words: [{l: حروف الكلمة, a: رقم الآية في القائمة، opt: كلمة اختيارية (استعاذة، بسملة، آمين)}]
 * كل مقطع صوت (بين سكتتين) يتطابق مع أقرب مكان في النص حول آخر موضع، فالرجوع والإعادة بعد التنفس مقبولان،
 * وإعادة الكلمة صح تصلّح خطأها.
 */
export class Tracker {
  constructor(words, anyStart = true) {
    this.w = words; this.anyStart = anyStart;
    this.lead = 0; while (this.lead < words.length && words[this.lead].opt) this.lead++;
    this.pos = 0;             // الكلمة المنتظرة
    this.first = -1;          // أول كلمة اتقرأت
    this.res = words.map(() => null); // {ok, heard, gap}
    this.extra = [];          // كلام زائد: {at: بعد الكلمة, heard}
  }

  /** يقارن مقطعًا؛ لا يغيّر الحالة. يرجع null لو المقطع لا يشبه المكان المتوقع. */
  match(lp, frames) {
    const h = greedy(lp, frames).filter((x) => x.c !== SEP), H = h.length;
    if (!H) return { empty: true };
    const heard = text(greedy(lp, frames));
    const fresh = this.first < 0 && this.anyStart;
    const lo = fresh ? 0 : Math.max(0, this.pos - BACK);
    const hi = Math.min(this.w.length, (fresh ? this.w.length : this.pos + WINDOW) + Math.ceil(H / 2));
    const E = [], we = [], ws = [], startAt = [];
    for (let i = lo; i < hi; i++) { startAt[i] = E.length; for (const c of this.w[i].l) { we.push(i); ws.push(ID.get(c)); E.push(ID.get(c)); } }
    startAt[hi] = E.length;
    const N = E.length;
    if (!N) return null;
    // تكلفة البداية من أول كل كلمة
    const start = new Float64Array(N + 1).fill(Infinity);
    for (let i = lo; i < hi; i++) {
      let c = 0;
      if (fresh) { const f = i === 0 || this.w[i - 1].a !== this.w[i].a; c = i === 0 || i === this.lead ? 0 : i < this.lead ? 0.6 : f ? 1 : 2.5; }
      else if (i > this.pos) { for (let k = this.pos; k < i; k++) if (!this.w[k].opt) c += JUMP_FWD * Math.min(4, this.w[k].l.length) / 2; c = c ? Math.min(6, 0.5 + c) : 0; }
      else if (i < this.pos) c = 0.4 + JUMP_BACK * (this.pos - i);
      start[startAt[i]] = c;
    }
    // محاذاة: صفوف = المسموع، أعمدة = المتوقع. حذف كلمة اختيارية مجاني.
    const D = new Float64Array((H + 1) * (N + 1)), B = new Uint8Array((H + 1) * (N + 1)), Wd = N + 1;
    for (let j = 0; j <= N; j++) { D[j] = start[j]; B[j] = 3; if (j && D[j - 1] + this._del(we[j - 1]) < D[j]) { D[j] = D[j - 1] + this._del(we[j - 1]); B[j] = 1; } }
    for (let i = 1; i <= H; i++) for (let j = 0; j <= N; j++) {
      let b = D[(i - 1) * Wd + j] + 1, k = 2;
      if (j) {
        const s = D[(i - 1) * Wd + j - 1] + (E[j - 1] === h[i - 1].c ? 0 : 1); if (s <= b) { b = s; k = 0; }
        const d = D[i * Wd + j - 1] + this._del(we[j - 1]); if (d < b) { b = d; k = 1; }
      }
      D[i * Wd + j] = b; B[i * Wd + j] = k;
    }
    let j = 0, best = Infinity;
    for (let x = 0; x <= N; x++) if (D[H * Wd + x] <= best) { best = D[H * Wd + x]; j = x; }
    const pair = []; let i = H;   // [مسموع, متوقع]
    while (i > 0 || B[i * Wd + j] !== 3) {
      const k = B[i * Wd + j];
      if (k === 0) { pair.push([i - 1, j - 1]); i--; j--; } else if (k === 1) { pair.push([-1, j - 1]); j--; } else if (k === 2) { pair.push([i - 1, -1]); i--; } else break;
    }
    pair.reverse();
    const same = pair.filter(([a, b]) => a >= 0 && b >= 0 && h[a].c === E[b]).length;
    const hit = pair.filter(([a, b]) => a >= 0 && b >= 0);
    if (!hit.length || same / H < TUNE.minMatch || (fresh && same < 4 && best > 0.1)) return { heard, none: true, H };
    // تجميع لكل كلمة
    const a0 = we[hit[0][1]], a1 = we[hit[hit.length - 1][1]], per = new Map();
    for (let x = a0; x <= a1; x++) per.set(x, { hs: [], eq: 0, n: this.w[x].l.length, got: 0 });
    let last = a0;
    for (const [a, b] of pair) {
      const x = b >= 0 ? we[b] : last;
      const p = per.get(x); if (!p) continue;
      if (a >= 0) p.hs.push(a);
      if (a >= 0 && b >= 0) { p.got++; if (h[a].c === E[b]) p.eq++; }
      if (b >= 0) last = x;
    }
    // آخر كلمة ناقصة الحروف في المقطع: لسه ما خلصتش
    const gp = gaps(lp, 0, frames, [...per.keys()].filter((x) => !(this.w[x].opt && !per.get(x).got)).map((x) => this.w[x].l));
    const out = []; let gi = 0;
    for (const [x, p] of per) {
      const w = this.w[x];
      if (w.opt && !p.got) continue;
      const g = gp[gi++];
      const hd = p.hs.map((a) => LETTERS[h[a].c - 1]).join('');
      const exact = p.eq === p.n && p.hs.length === p.n;
      out.push({ i: x, ok: exact || g < TUNE.gap, heard: hd, gap: g, miss: p.eq === 0 || p.eq / p.n < 0.34 && p.hs.length < p.n / 2 });
    }
    return { heard, out, a0, a1, H, cost: best };
  }
  _del(wi) { return this.w[wi].opt ? 0.05 : 1; }

  /** يثبّت نتيجة مقطع. cut: المقطع اتقطع في نص الكلام، فآخر كلمة لو مش مظبوطة نستنى المقطع اللي بعده. */
  apply(m, cut = false) {
    if (!m || !m.out) return;
    if (cut) { while (m.out.length && !m.out[m.out.length - 1].ok) m.out.pop(); if (!m.out.length) return; m.a1 = m.out[m.out.length - 1].i; }
    if (this.first < 0) { let s = m.a0; while (s > 0 && this.w[s - 1].a === this.w[s].a && !this.w[s - 1].opt) s--; this.first = s; }
    for (const o of m.out) {
      const r = this.res[o.i];
      if (!r || r.peek || o.ok || !r.ok) this.res[o.i] = o;   // المعاينة مؤقتة، والحكم للمقطع الكامل
    }
    // كلمات اتنطّت بين آخر موضع وبداية المقطع
    for (let x = Math.max(this.pos, this.first); x < m.a0; x++) if (!this.res[x] && !this.w[x].opt) this.res[x] = { i: x, ok: false, miss: true, heard: '', gap: Infinity };
    this.pos = Math.max(this.pos, m.a1 + 1);
  }
}

/* ---------------- الجلسة: صوت مستمر ← مقاطع بين السكتات ← حكم ---------------- */
export function speed(w, f) {      // أسرع أو أبطأ
  const o = new Float32Array(Math.floor(w.length / f));
  for (let i = 0; i < o.length; i++) { const x = i * f, k = Math.floor(x), a = x - k; o[i] = w[k] * (1 - a) + (k + 1 < w.length ? w[k + 1] : w[k]) * a; }
  return o;
}
export function tempo(w, f) {      // يقصّر المدود من غير ما يغيّر النغمة (WSOLA)
  const N = 480, H = 240, n = Math.floor(w.length / f / H) - 2; if (n < 2) return w;
  const out = new Float32Array((n + 2) * H), win = new Float32Array(N); let prev = 0;
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  for (let k = 0; k < n; k++) {
    let c = Math.floor(k * H * f);
    if (k) {
      let best = -Infinity, bo = 0;
      for (let o = -160; o <= 160; o += 4) { const s = c + o; if (s < 0 || s + N > w.length) continue; let r = 0; for (let i = 0; i < H; i += 4) r += w[s + i] * (w[prev + H + i] || 0); if (r > best) { best = r; bo = o; } }
      c += bo;
    }
    prev = c; for (let i = 0; i < N; i++) out[k * H + i] += (w[c + i] || 0) * win[i];
  }
  return out;
}
// قبل ما نقول «غلط» نسمع المقطع تاني بسرعات مختلفة؛ لو طلعت الكلمة صح في أي مرة نعتبرها صح
const AGAIN = [(w) => tempo(w, 1.35), (w) => speed(w, 1.15), (w) => speed(w, 0.9)];

const HOP = 320, PAUSE = 25, PRE = 25, MAX = 20 * SR, OVER = 5 * SR;   // 20ms، سكتة 0.5ث، مقطع 20ث بالأكثر

export class Session {
  /** recog(wave) → Promise<{lp, n}> ؛ on: {update(ayahs), level(v, speaking), none(heard), heard()} */
  constructor(words, recog, on = {}, anyStart = true) {
    this.t = new Tracker(words, anyStart); this.on = on; this.slow = 0;
    this.recog = async (w) => { const t = performance.now(), r = await recog(w); this.slow = this.slow * 0.6 + 0.4 * (performance.now() - t) / (w.length / SR * 1000); return r; };
    this.rest = new Float32Array(0); this.buf = []; this.len = 0; this.speech = 0; this.sil = 0;
    this.floor = 0.004; this.jobs = Promise.resolve(); this.busy = 0; this.peek = 0; this.closed = false; this.shown = new Map();
  }
  push(pcm) {
    if (this.closed) return;
    let x = pcm;
    if (this.rest.length) { x = new Float32Array(this.rest.length + pcm.length); x.set(this.rest); x.set(pcm, this.rest.length); }
    let i = 0;
    for (; i + HOP <= x.length; i += HOP) this._hop(x.slice(i, i + HOP));
    this.rest = x.slice(i);
  }
  _hop(h) {
    let e = 0; for (let i = 0; i < HOP; i++) e += h[i] * h[i]; e = Math.sqrt(e / HOP);
    this.floor = e < this.floor ? this.floor * 0.8 + e * 0.2 : Math.min(0.03, this.floor * 1.004);
    const talk = e > Math.max(0.0035, this.floor * 3);
    if (this.on.level) this.on.level(e, talk);
    h.e = e; this.buf.push(h); this.len += HOP;
    if (talk) { this.speech++; this.sil = 0; } else this.sil++;
    if (this.speech < 5) { if (this.sil > 12) { this.speech = 0; while (this.buf.length > PRE) { this.buf.shift(); this.len -= HOP; } } return; }
    if (this.sil >= PAUSE) { const b = this.buf; this._emit(b, false); this._reset(b.slice(-PRE)); this.speech = 0; return; }
    if (this.len >= MAX) {        // كلام متصل طويل: نقطع عند أهدى لحظة ونعيد آخر ثواني في المقطع التالي
      const n = this.buf.length; let b = n - 1, m = Infinity;
      for (let k = n - 150; k < n - 5; k++) { const v = this.buf[k - 1].e + this.buf[k].e * 2 + this.buf[k + 1].e; if (v < m) { m = v; b = k; } }
      this._emit(this.buf.slice(0, b + 1), true);
      this._reset(this.buf.slice(Math.max(0, b - OVER / HOP)));
      return;
    }
    if (!this.busy && this.slow < 0.35 && this.len - this.peek > Math.max(2 * SR, this.peek * 0.5)) { this.peek = this.len; this._peek(); }
  }
  _reset(b) { this.buf = b; this.len = b.length * HOP; this.sil = 0; this.speech = b.length ? 99 : 0; this.peek = this.len; }
  _wave(b) { const o = new Float32Array(b.length * HOP); b.forEach((h, i) => o.set(h, i * HOP)); return louder(o); }
  _emit(b, cut) {
    const w = this._wave(b); this.busy++;
    this.jobs = this.jobs.then(async () => { try { await this._judge(w, cut); } finally { this.busy--; } }).catch((e) => { if (this.on.error) this.on.error(e); });
  }
  /** معاينة أثناء الكلام المتصل: تظهر الآية اللي خلصت صح من غير انتظار سكتة */
  _peek() {
    const w = this._wave(this.buf); this.busy++;
    this.jobs = this.jobs.then(async () => {
      try {
        const r = await this.recog(w), m = this.t.match(r.lp, r.n);
        if (!m || !m.out) return;
        const res = this.t.res.slice(); for (const o of m.out) if (!res[o.i] || !res[o.i].ok && o.ok) res[o.i] = Object.assign({ peek: true }, o);
        this._report(res, m.a1 - 1, true);
      } finally { this.busy--; }
    }).catch(() => {});
  }
  async _judge(w, cut) {
    const r = await this.recog(w), m = this.t.match(r.lp, r.n);
    if (!m || m.empty) return;
    if (this.on.heard) this.on.heard(m.heard);
    const bad = () => (m.none ? 1 : m.out.some((o) => !o.ok && !this.t.w[o.i].opt));
    for (const f of AGAIN) {
      if (!bad()) break;
      const v = f(w), r2 = await this.recog(v), m2 = this.t.match(r2.lp, r2.n);
      if (!m2 || !m2.out) continue;
      if (m.none) { delete m.none; Object.assign(m, m2); continue; }
      const good = new Map(m2.out.filter((o) => o.ok).map((o) => [o.i, o]));
      m.out = m.out.map((o) => (o.ok ? o : good.get(o.i) || o));
    }
    if (m.none) { if (m.H >= 6 && this.on.none) this.on.none(m.heard); return; }
    this.t.apply(m, cut);
    this._report(this.t.res, this.t.pos - 1, false);
  }
  /** الآيات المكتملة (آخر كلمة فيها اتقرت أو اتعدّت) */
  _report(res, last, onlyOk) {
    const W = this.t.w, out = []; const from = this.t.first < 0 ? 0 : this.t.first;
    for (let i = from; i < W.length;) {
      let e = i; while (e < W.length && W[e].a === W[i].a) e++;
      if (!W[i].opt && e - 1 <= last) {
        const r = res.slice(i, e);
        if (r.every(Boolean)) { const ok = r.every((x) => x.ok), sig = r.map((x) => +x.ok).join(''); if ((ok || !onlyOk) && this.shown.get(W[i].a) !== sig) { this.shown.set(W[i].a, sig); out.push({ a: W[i].a, ok, words: r }); } }
      }
      i = e;
    }
    if (out.length && this.on.update) this.on.update(out);
  }
  /** ينهي الجلسة ويحكم على آخر كلام اتقال */
  stop() {
    if (!this.closed) { this.closed = true; if (this.speech >= 5) this._emit(this.buf, false); this._reset([]); }
    return this.jobs;
  }
}
function louder(o) {   // يوحّد علو الصوت (موبايل بعيد أو صوت واطي)
  let p = 0; for (const x of o) { const a = Math.abs(x); if (a > p) p = a; }
  if (p > 1e-4 && p < 0.5) { const g = Math.min(20, 0.5 / p); for (let i = 0; i < o.length; i++) o[i] *= g; }
  return o;
}
