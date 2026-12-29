/* compara goleiros nos mesmos chutes. uso: node mede.js <redes.json> <quantos> */
const A = require('./amb.js'),
  N = require('./rede.js'),
  { NA, R } = A,
  fs = require('fs');
function rede(w, arg) {
  const p = new Float64Array(NA);
  return (m, r) => {
    while (!m.fim) {
      const y = N.vai(w, m.obs());
      N.prob(y, p);
      let a = 0;
      if (arg) {
        for (let i = 1; i < NA; i++) if (p[i] > p[a]) a = i;
      } else {
        let u = r();
        while (a < NA - 1 && (u -= p[a]) > 0) a++;
      }
      m.age(a);
    }
  };
}
const parado = (m) => {
    while (!m.fim) m.age(0);
  },
  atual = (d) => (m, r) => {
    while (m.t < -1e-6) m.age(0);
    const q = { ...m.q, d };
    m.acaba(R.goleiro(q, m.c, m.b.hist, r));
  };
function roda(f, n, de = 5e8) {
  const c = { defesa: 0, gol: 0, fora: 0, trave: 0 };
  let ap = 0,
    t = 0,
    k = 0;
  const ac = new Array(NA).fill(0);
  for (let i = 0; i < n; i++) {
    const m = new A.Penalti(de + i),
      r = A.sorte(de * 3 + i);
    f(m, r);
    c[m.res] = (c[m.res] || 0) + 1;
    if (m.dive) {
      ac[m.dive.a]++;
      k++;
      t += m.dive.r;
      if (m.dive.r < 0.05) ap++;
    }
  }
  return { pct: (100 * c.defesa) / (c.defesa + c.gol), c, ap: ap / n, t: t / (k || 1), ac };
}
module.exports = { roda, rede, atual, parado };
if (require.main === module) {
  const n = +process.argv[3] || 3000,
    sh = (k, x) =>
      console.log(
        k.padEnd(22),
        x.pct.toFixed(1) + '%',
        JSON.stringify(x.c),
        'cedo',
        (x.ap * 100).toFixed(0) + '%',
        'salta',
        x.t.toFixed(2),
        x.ac.join(' '),
      );
  sh('parado', roda(parado, n));
  for (const d of [0.05, 0.4, 0.72]) sh('Cássio de hoje ' + d, roda(atual(d), n));
  const G = JSON.parse(fs.readFileSync(process.argv[2])).guarda;
  for (const k in G) sh('rede ' + k, roda(rede(Float64Array.from(G[k])), n));
}
