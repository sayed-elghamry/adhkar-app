// يشغّل نموذج التعرف على التلاوة في الخلفية، على الجهاز نفسه: الصوت لا يخرج من الموبايل.
import * as ort from './ort/ort.wasm.min.mjs';
import { fbank } from './recite-core.js';
let s = null;
self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.model) {
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.wasmPaths = { mjs: new URL('./ort/ort-wasm-simd-threaded.mjs', self.location.href).href };
      ort.env.wasm.wasmBinary = m.wasm;
      s = await ort.InferenceSession.create(new Uint8Array(m.model), { executionProviders: ['wasm'] });
      self.postMessage({ ready: true });
      return;
    }
    const f = fbank(m.wave);
    const r = await s.run({ x: new ort.Tensor('float32', f.data, [1, f.frames, 80]), x_lens: new ort.Tensor('int64', BigInt64Array.from([BigInt(f.frames)]), [1]) });
    const lp = new Float32Array(r.log_probs.data), n = Number(r.log_probs_len.data[0]);
    self.postMessage({ id: m.id, lp, n }, [lp.buffer]);
  } catch (x) { self.postMessage({ id: m.id, error: String(x && x.message || x) }); }
};
