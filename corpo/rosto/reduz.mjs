import { MeshoptSimplifier as M } from 'meshoptimizer';
import fs from 'fs';
await M.ready;
const E = JSON.parse(fs.readFileSync('ent.json'));
const out = [];
for (const e of E) {
  const pos = new Float32Array(e.pos),
    uv = new Float32Array(e.uv);
  let ix = new Uint32Array(e.idx);
  const L = [];
  e.meta.forEach((n, i) => {
    const alvo = Math.min(ix.length, n * 3),
      fl = i < 4 && e.k !== 'cabeca' && e.k !== 'mao' ? ['LockBorder'] : [];
    let [r] = M.simplifyWithAttributes(ix, pos, 3, uv, 2, [0.05, 0.05], null, alvo, 1, fl);
    if (r.length > alvo * 1.35) [r] = M.simplify(ix, pos, 3, alvo, 1);
    L.push([...r]);
    ix = r;
  });
  out.push(L);
}
fs.writeFileSync('sai.json', JSON.stringify(out));
