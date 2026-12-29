/* quando e para onde a rede salta. uso: node lados.js redes.json */
const M = require('./mede.js'),
  A = require('./amb.js'),
  fs = require('fs');
const G = JSON.parse(fs.readFileSync(process.argv[2])).guarda;
for (const k of Object.keys(G)) {
  const f = M.rede(Float64Array.from(G[k]), 1),
    h = { antes: 0, junto: 0, depois: 0, fica: 0 };
  let d = 0,
    g = 0,
    certo = 0,
    lado = 0,
    dc = 0,
    nc = 0;
  const T = [];
  for (let i = 0; i < +(process.argv[3] || 1200); i++) {
    const m = new A.Penalti(5e8 + i),
      r = A.sorte(7 + i);
    f(m, r);
    if (m.res === 'defesa') d++;
    else if (m.res === 'gol') g++;
    if (!m.dive) {
      h.fica++;
      if (m.res === 'defesa') dc++;
      nc++;
    } else {
      T.push(m.dive.r);
      h[m.dive.r < -0.05 ? 'antes' : m.dive.r < 0.1 ? 'junto' : 'depois']++;
      const x = m.lisa[0];
      if (Math.abs(x) > 1) {
        lado++;
        if (x * (m.dive.a1[0] - m.kx) > 0) certo++;
      }
    }
  }
  T.sort((a, b) => a - b);
  const n = d + g;
  console.log(
    k.padStart(4),
    'defende',
    ((100 * d) / n).toFixed(1) + '%',
    JSON.stringify(h),
    'mediana do salto',
    (T[T.length >> 1] || 0).toFixed(2),
    'lado certo',
    ((100 * certo) / (lado || 1)).toFixed(0) + '%',
  );
}
