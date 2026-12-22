// The one hot loop of gpt/gpt.js: out = W x + b, four numbers at a time.
// clang --target=wasm32 -O3 -msimd128 -ffast-math -nostdlib -Wl,--no-entry,--export=lin,--import-memory,--strip-all -o lin.wasm tools/lin.c && base64 -w0 lin.wasm
#include <wasm_simd128.h>
void lin(const float *w, const float *b, const float *x, float *out, int ni, int no) {
  for (int o = 0; o < no; o++, w += ni) {
    v128_t p = wasm_f32x4_splat(0), q = p, r = p, s = p;
    for (int i = 0; i < ni; i += 16) {
      p = wasm_f32x4_add(p, wasm_f32x4_mul(wasm_v128_load(w + i), wasm_v128_load(x + i)));
      q = wasm_f32x4_add(q, wasm_f32x4_mul(wasm_v128_load(w + i + 4), wasm_v128_load(x + i + 4)));
      r = wasm_f32x4_add(r, wasm_f32x4_mul(wasm_v128_load(w + i + 8), wasm_v128_load(x + i + 8)));
      s = wasm_f32x4_add(s, wasm_f32x4_mul(wasm_v128_load(w + i + 12), wasm_v128_load(x + i + 12)));
    }
    p = wasm_f32x4_add(wasm_f32x4_add(p, q), wasm_f32x4_add(r, s));
    out[o] = b[o] + wasm_f32x4_extract_lane(p, 0) + wasm_f32x4_extract_lane(p, 1) + wasm_f32x4_extract_lane(p, 2) + wasm_f32x4_extract_lane(p, 3);
  }
}
