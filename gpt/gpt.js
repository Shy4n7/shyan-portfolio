/* TinyGPT v2 in plain JavaScript: 4 blocks, 8 heads, 128 wide, 64 letters of memory. No library.
   gpt.bin is written by tools/export_gpt.py: whole-number weights with one scale per row. */
window.loadGPT = async base => {
  const buf = await (await fetch(base + 'gpt.bin')).arrayBuffer(), n = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n, W = {};
  for (const [name, rows, cols, off, soff] of head.t) {
    const a = new Float32Array(rows * cols);
    if (soff < 0) a.set(new Float32Array(buf.slice(at + off, at + off + 4 * a.length)));
    else { const q = new Int8Array(buf, at + off, a.length), s = new Float32Array(buf.slice(at + soff, at + soff + 4 * rows)); for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) a[i] = q[i] * s[r]; }
    W[name] = a;
  }
  const { E, H, L, C, F, chars } = head, V = chars.length, D = E / H, id = Object.fromEntries(chars.map((c, i) => [c, i]));
  const lin = (w, b, x, out, no) => { const ni = x.length; for (let o = 0, k = 0; o < no; o++) { let s = b[o]; for (let i = 0; i < ni; i++, k++) s += w[k] * x[i]; out[o] = s; } return out; };
  const norm = (x, w, b, out) => { let m = 0, v = 0; for (const a of x) m += a; m /= E; for (const a of x) v += (a - m) * (a - m); v = 1 / Math.sqrt(v / E + 1e-5); for (let i = 0; i < E; i++) out[i] = (x[i] - m) * v * w[i] + b[i]; return out; };
  const erf = x => { const s = x < 0 ? -1 : 1, t = 1 / (1 + .3275911 * (x *= s)); return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x)); };
  const f = k => new Float32Array(k), K = Array.from({ length: L }, () => f(C * E)), Vv = Array.from({ length: L }, () => f(C * E)), t1 = f(E), q = f(E), k1 = f(E), v1 = f(E), ctx = f(E), a = f(E), h = f(F), logits = f(V), sc = f(C);
  let pos = 0, mem = [];
  const B = Array.from({ length: L }, (_, l) => k => W[`blocks.${l}.${k}`]);
  function step(tok) { // one letter in, a score for every possible next letter out
    const x = f(E); for (let i = 0; i < E; i++) x[i] = W['token_embedding.weight'][tok * E + i] + W['position_embedding.weight'][pos * E + i];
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
  const feed = tok => { mem.push(tok); if (pos === C) { const keep = mem.slice(-40); mem = keep; pos = 0; for (const t of keep.slice(0, -1)) step(t); } return step(tok); }; // full memory: keep the last 40 letters
  return {
    params: head.params, val: head.val, knows: c => c in id,
    start(text) { pos = 0; mem = []; let l; for (const c of text.slice(-C)) l = feed(id[c]); return l; },
    // the odds for each next letter, sharpened a little, best first
    odds(l, heat = .8) { const o = [...l].map((s, i) => [i, s / heat]), m = Math.max(...o.map(z => z[1])); let t = 0; for (const z of o) t += z[1] = Math.exp(z[1] - m); return o.map(z => [chars[z[0]], z[1] / t]).sort((p, r) => r[1] - p[1]); },
    next: c => feed(id[c])
  };
};
