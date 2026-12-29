/* aprendizado por reforço (PPO): cada trabalhador joga pênaltis com a rede atual; o principal ajusta a rede com o que deu certo.
   uso: node treina.js <rodadas> <pênaltis por rodada> <trabalhadores> <saida.json> */
const { Worker, isMainThread, parentPort } = require('worker_threads'),
  A = require('./amb.js'),
  N = require('./rede.js'),
  { NA, NO } = A;
const GA = 0.995;
function joga(w, sem, n) {
  const X = [],
    Ac = [],
    P = [],
    V = [],
    Rt = [],
    p = new Float64Array(NA);
  let def = 0,
    gol = 0,
    fora = 0,
    ap = 0;
  const t = [];
  for (let e = 0; e < n; e++) {
    const m = new A.Penalti(sem + e),
      r = A.sorte(sem * 7 + e * 13 + 5),
      i0 = Ac.length,
      rec = [];
    while (!m.fim) {
      const o = m.obs(),
        y = N.vai(w, o);
      N.prob(y, p);
      let u = r(),
        a = 0;
      while (a < NA - 1 && (u -= p[a]) > 0) a++;
      X.push(...o);
      Ac.push(a);
      P.push(p[a]);
      V.push(y[NA]);
      rec.push(m.age(a));
    }
    let g = 0;
    for (let i = rec.length - 1; i >= 0; i--) ((g = rec[i] + GA * g), (Rt[i0 + i] = g));
    if (m.res === 'defesa') def++;
    else if (m.res === 'gol') gol++;
    else fora++;
    if (m.dive && m.dive.r < 0.05) ap++;
    if (m.dive) t.push(m.dive.r);
  }
  return { X: Float64Array.from(X), Ac, P, V, Rt, def, gol, fora, ap, t: t.reduce((a, b) => a + b, 0) / (t.length || 1) };
}
if (!isMainThread) {
  parentPort.on('message', ({ w, sem, n }) => parentPort.postMessage(joga(w, sem, n)));
} else
  (async () => {
    const [rod, lote, nw] = process.argv.slice(2, 5).map(Number),
      sai = process.argv[5],
      r = A.sorte(12);
    let w = N.nova(r);
    const W = Array.from({ length: nw }, () => new Worker(__filename));
    const m = new Float64Array(N.N),
      v = new Float64Array(N.N),
      curva = [],
      guarda = { 0: Array.from(w) };
    let k = 0;
    const ini = Date.now(),
      p = new Float64Array(NA),
      dy = new Float64Array(N.OUT);
    for (let it = 1; it <= rod; it++) {
      const Rs = await Promise.all(
        W.map(
          (x, i) =>
            new Promise((ok) => {
              x.once('message', ok);
              x.postMessage({ w, sem: 1e6 + it * 200003 + i * 50021, n: (lote / nw) | 0 });
            }),
        ),
      );
      let nt = 0;
      for (const q of Rs) nt += q.Ac.length;
      const idx = new Int32Array(nt),
        mapa = [];
      {
        let c = 0;
        Rs.forEach((q, i) => {
          for (let j = 0; j < q.Ac.length; j++) {
            mapa.push([i, j]);
            idx[c] = c++;
          }
        });
      }
      let ma = 0,
        va = 0;
      for (const [i, j] of mapa) ma += Rs[i].Rt[j] - Rs[i].V[j];
      ma /= nt;
      for (const [i, j] of mapa) va += (Rs[i].Rt[j] - Rs[i].V[j] - ma) ** 2;
      va = Math.sqrt(va / nt) + 1e-6;
      const lr = 2.5e-3 * (1 - (0.85 * it) / rod),
        ent = 0.012 * (1 - (0.9 * it) / rod),
        B = 2048;
      for (let ep = 0; ep < 3; ep++) {
        for (let i = nt - 1; i > 0; i--) {
          const j = Math.floor(r() * (i + 1)),
            t = idx[i];
          idx[i] = idx[j];
          idx[j] = t;
        }
        for (let s = 0; s + B <= nt || s === 0; s += B) {
          const g = new Float64Array(N.N),
            f = Math.min(nt, s + B);
          for (let c = s; c < f; c++) {
            const [i, j] = mapa[idx[c]],
              q = Rs[i],
              x = q.X.subarray(j * NO, j * NO + NO),
              y = N.vai(w, x);
            N.prob(y, p);
            const a = q.Ac[j],
              ad = (q.Rt[j] - q.V[j] - ma) / va,
              ra = p[a] / q.P[j],
              corta = (ad > 0 && ra > 1.2) || (ad < 0 && ra < 0.8);
            let He = 0;
            for (let z = 0; z < NA; z++) He -= p[z] * Math.log(p[z] + 1e-9);
            for (let z = 0; z < NA; z++) {
              let d = 0;
              if (!corta) d -= ad * ra * ((z === a ? 1 : 0) - p[z]);
              d += ent * p[z] * (Math.log(p[z] + 1e-9) + He);
              dy[z] = d;
            }
            dy[NA] = 0.5 * (y[NA] - q.Rt[j]);
            N.volta(w, g, x, dy);
          }
          let no = 0;
          for (let z = 0; z < N.N; z++) {
            g[z] /= f - s;
            no += g[z] * g[z];
          }
          no = Math.sqrt(no);
          const es = no > 0.5 ? 0.5 / no : 1;
          k++;
          for (let z = 0; z < N.N; z++) {
            const h = g[z] * es;
            m[z] = 0.9 * m[z] + 0.1 * h;
            v[z] = 0.999 * v[z] + 0.001 * h * h;
            w[z] -= (lr * (m[z] / (1 - 0.9 ** k))) / (Math.sqrt(v[z] / (1 - 0.999 ** k)) + 1e-8);
          }
        }
      }
      const S = (c) => Rs.reduce((a, q) => a + q[c], 0),
        d = S('def'),
        go = S('gol');
      curva.push([it, +(d / (d + go)).toFixed(4), +(S('ap') / lote).toFixed(3), +(S('t') / nw).toFixed(3)]);
      if ([2, 5, 10, 20, 40, 80, 160, 320].includes(it) || it === rod) guarda[it] = Array.from(w, (z) => +z.toFixed(4));
      if (it % 10 === 0 || it < 4)
        console.log(
          it,
          'defende',
          ((d / (d + go)) * 100).toFixed(1) + '%',
          'aposta cedo',
          ((S('ap') / lote) * 100).toFixed(0) + '%',
          'salta em',
          (S('t') / nw).toFixed(2),
          (((Date.now() - ini) / 1000) | 0) + 's',
        );
      if (it % 20 === 0 || it === rod) require('fs').writeFileSync(sai, JSON.stringify({ curva, guarda, lote }));
    }
    process.exit();
  })();
