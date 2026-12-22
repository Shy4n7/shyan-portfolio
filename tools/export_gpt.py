"""Writes gpt/gpt.bin from a trained TinyGPT checkpoint, version 2 or 3, for gpt/gpt.js.

    python tools/export_gpt.py checkpoint.pt gpt/gpt.bin     (checkpoint: {'sd': state_dict, 'ch': letters, 'val': loss})
"""
import json, struct, sys, torch
ck = torch.load(sys.argv[1], map_location='cpu'); sd = {k: v for k, v in ck['sd'].items() if 'causal_mask' not in k}
body, table = b'', []
sd = {k: v.float() for k, v in sd.items()}; C, E = sd['position_embedding.weight'].shape; F = sd['blocks.0.ffn.net.0.weight'].shape[0]; L = sum(k.endswith('norm1.weight') for k in sd); H = {128: 8, 256: 16}[E]
def add(b):
    global body
    at = len(body); body += b + b'\0' * (-len(b) % 4); return at
for name, w in sd.items():
    if w.dim() == 2:
        s = w.abs().amax(1).clamp_min(1e-9) / 127
        table.append([name, *w.shape, add((w / s[:, None]).round().to(torch.int8).numpy().tobytes()), add(s.numpy().astype('<f4').tobytes())])
    else:
        table.append([name, 1, w.numel(), add(w.numpy().astype('<f4').tobytes()), -1])
head = json.dumps(dict(E=E, H=H, L=L, C=C, F=F, chars=ck['ch'], params=sum(w.numel() for w in sd.values()), val=round(float(ck['val']), 3), t=table), separators=(',', ':')).encode()
head += b' ' * (-len(head) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<I', len(head)) + head + body)
print(len(body) // 1024, 'KB')
