/* TinyGPT, written out by hand. No library. The sizes come from gpt.bin, so version 2 and version 3 both run here.
   gpt.bin is written by tools/export_gpt.py: whole-number weights with one scale per row.
   The one heavy loop is a few lines of C (tools/lin.c) kept below as WASM; where that isn't supported, plain JavaScript does it. */
const LIN = 'AGFzbQEAAAABCgFgBn9/f39/fwACDwEDZW52Bm1lbW9yeQIAAgMCAQAGCAF/AUGAiAQLBwcBA2xpbgAACtAEAc0EAwR/BHsCfwJAIAVBAUgNAAJAIARBAUgNACAEQQJ0IQZBACEHA0BBACEIQQAhCf0MAAAAAAAAAAAAAAAAAAAAACIKIQsgCiEMIAohDQNAIAIgCGoiDv0AAAAgACAIaiIP/QAAAP3mASAN/eQBIQ0gDkEwav0AAAAgD0Ewav0AAAD95gEgCv3kASEKIA5BIGr9AAAAIA9BIGr9AAAA/eYBIAv95AEhCyAOQRBq/QAAACAPQRBq/QAAAP3mASAM/eQBIQwgCEHAAGohCCAJQRBqIgkgBEgNAAsgAyAHQQJ0IghqIAwgDf3kASAL/eQBIAr95AEiCv0fASAK/R8AkiAK/R8CkiAK/R8DkiABIAhqKgIAkjgCACAAIAZqIQAgB0EBaiIHIAVHDQAMAgsLQQAhCQJAIAVBBEkNACADIAFrQRBJDQAgBUH8////B3EiCSEPIAMhCCABIQ4DQCAIIA79AAIA/QsCACAIQRBqIQggDkEQaiEOIA9BfGoiDw0ACyAJIAVGDQELIAkhAAJAIAVBA3EiD0UNACAJIA9qIQAgASAJQQJ0Ig5qIQggAyAOaiEOA0AgDiAIKgIAOAIAIAhBBGohCCAOQQRqIQ4gD0F/aiIPDQALCyAJIAVrQXxLDQAgAEECdCEPIAUgAGshCQNAIAMgD2oiCCABIA9qIg4qAgA4AgAgCEEEaiAOQQRqKgIAOAIAIAhBCGogDkEIaioCADgCACAIQQxqIA5BDGoqAgA4AgAgAUEQaiEBIANBEGohAyAJQXxqIgkNAAsLCw==';
self.loadGPT = async base => {
  const buf = await (await fetch(base + 'gpt.bin')).arrayBuffer(), n = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n, W = {};
  // everything lives in one block of memory, so the C loop can reach it
  let used = 1024; const room = head.t.reduce((z, t) => z + t[1] * t[2] * 4 + 16, 0) + head.C * head.E * head.L * 8 + 4e5, memory = new WebAssembly.Memory({ initial: Math.ceil(room / 65536) + 2 });
  const f = k => { const a = new Float32Array(memory.buffer, used, k); used += (k * 4 + 15) & ~15; return a; };
  let fast = null; try { fast = (await WebAssembly.instantiate(Uint8Array.from(atob(LIN), c => c.charCodeAt(0)), { env: { memory } })).instance.exports.lin; } catch (e) {}
  for (const [name, rows, cols, off, soff] of head.t) {
    const a = f(rows * cols);
    if (soff < 0) a.set(new Float32Array(buf.slice(at + off, at + off + 4 * a.length)));
    else { const q = new Int8Array(buf, at + off, a.length), s = new Float32Array(buf.slice(at + soff, at + soff + 4 * rows)); for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) a[i] = q[i] * s[r]; }
    W[name] = a;
  }
  const { E, H, L, C, F, chars } = head, V = chars.length, D = E / H, id = Object.fromEntries(chars.map((c, i) => [c, i]));
  const lin = (w, b, x, out, no) => { if (fast) { fast(w.byteOffset, b.byteOffset, x.byteOffset, out.byteOffset, x.length, no); return out; } const ni = x.length; for (let o = 0, k = 0; o < no; o++) { let s = b[o]; for (let i = 0; i < ni; i++, k++) s += w[k] * x[i]; out[o] = s; } return out; };
  const norm = (x, w, b, out) => { let m = 0, v = 0; for (const a of x) m += a; m /= E; for (const a of x) v += (a - m) * (a - m); v = 1 / Math.sqrt(v / E + 1e-5); for (let i = 0; i < E; i++) out[i] = (x[i] - m) * v * w[i] + b[i]; return out; };
  const erf = x => { const s = x < 0 ? -1 : 1, t = 1 / (1 + .3275911 * (x *= s)); return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x)); };
  const K = Array.from({ length: L }, () => f(C * E)), Vv = Array.from({ length: L }, () => f(C * E)), t1 = f(E), q = f(E), k1 = f(E), v1 = f(E), ctx = f(E), a = f(E), h = f(F), logits = f(V), sc = f(C), x = f(E);
  let pos = 0, mem = [];
  const B = Array.from({ length: L }, (_, l) => k => W[`blocks.${l}.${k}`]);
  function step(tok) { // one letter in, a score for every possible next letter out
    for (let i = 0; i < E; i++) x[i] = W['token_embedding.weight'][tok * E + i] + W['position_embedding.weight'][pos * E + i];
    for (let l = 0; l < L; l++) {
      const w = B[l]; norm(x, w('norm1.weight'), w('norm1.bias'), t1);
      lin(w('attention.query.weight'), w('attention.query.bias'), t1, q, E); K[l].set(lin(w('attention.key.weight'), w('attention.key.bias'), t1, k1, E), pos * E); Vv[l].set(lin(w('attention.value.weight'), w('attention.value.bias'), t1, v1, E), pos * E);
      ctx.fill(0);
      for (let g = 0; g < H; g++) {
        let mx = -1e9, sum = 0; const o = g * D;
        for (let p = 0; p <= pos; p++) { let s = 0; for (let i = 0; i < D; i++) s += q[o + i] * K[l][p * E + o + i]; s /= Math.sqrt(D); sc[p] = s; if (s > mx) mx = s; }
        for (let p = 0; p <= pos; p++) sum += sc[p] = Math.exp(sc[p] - mx);
        for (let p = 0; p <= pos; p++) { const z = sc[p] / sum; for (let i = 0; i < D; i++) ctx[o + i] += z * Vv[l][p * E + o + i]; }
      }
      lin(w('attention.fc_out.weight'), w('attention.fc_out.bias'), ctx, a, E); for (let i = 0; i < E; i++) x[i] += a[i];
      norm(x, w('norm2.weight'), w('norm2.bias'), t1); lin(w('ffn.net.0.weight'), w('ffn.net.0.bias'), t1, h, F); for (let i = 0; i < F; i++) h[i] *= .5 * (1 + erf(h[i] / Math.SQRT2));
      lin(w('ffn.net.2.weight'), w('ffn.net.2.bias'), h, a, E); for (let i = 0; i < E; i++) x[i] += a[i];
    }
    norm(x, W['final_norm.weight'], W['final_norm.bias'], t1); pos++; return lin(W['lm_head.weight'], W['lm_head.bias'], t1, logits, V);
  }
  const feed = tok => { mem.push(tok); if (pos === C) { const keep = mem.slice(-(C * 5 >> 3)); mem = keep; pos = 0; for (const t of keep.slice(0, -1)) step(t); } return step(tok); }; // full memory: keep the last five eighths of it
  return {
    params: head.params, val: head.val, knows: c => c in id,
    start(text) { pos = 0; mem = []; let l; for (const c of text.slice(-C)) l = feed(id[c]); return l; },
    // the odds for each next letter, sharpened a little, best first
    odds(l, heat = .8) { const o = [...l].map((s, i) => [i, s / heat]), m = Math.max(...o.map(z => z[1])); let t = 0; for (const z of o) t += z[1] = Math.exp(z[1] - m); return o.map(z => [chars[z[0]], z[1] / t]).sort((p, r) => r[1] - p[1]); },
    next: c => feed(id[c])
  };
};

/* writes on from the opening words. send(letter, best guesses) is called for each one; alive() says whether to go on */
self.writeGPT = async (g, text, send, alive) => {
  let l = g.start(text), out = '';
  for (let i = 0; ; i++) {
    const o = g.odds(l); let z = Math.random() * Math.min(1, o.slice(0, 12).reduce((q, p) => q + p[1], 0)), c = o[0][0];
    for (const [ch, q] of o) if ((z -= q) <= 0) { c = ch; break; }
    out += c; send(c, o.slice(0, 4)); if (out.length > 240 && /[.!?]$/.test(out) || out.length > 380) return;
    if (i % 6 === 5) { await new Promise(r => setTimeout(r)); if (!alive()) return; }
    l = g.next(c);
  }
};
self.cleanGPT = (g, text) => [...text].map(c => c === '\u2019' ? "'" : c).filter(g.knows).join('') || 'ROMEO:';
