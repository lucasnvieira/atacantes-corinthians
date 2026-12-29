/* onde o goleiro treinado defende: mira espalhada por todo o gol, 12 x 5 quadrados. uso: node mapa.js redes.json rodada quantos */
const A = require('./amb.js'),
  M = require('./mede.js'),
  fs = require('fs'),
  { R, sorte } = A;
const G = JSON.parse(fs.readFileSync(process.argv[2])).guarda,
  f = M.rede(Float64Array.from(G[process.argv[3]]), 0),
  n = +process.argv[4],
  C = 12,
  L = 5,
  F = Array.from({ length: C * L }, () => [0, 0]);
let D = 0,
  T = 0;
for (let i = 0; i < n; i++) {
  const m = new A.Penalti(13e8 + i),
    u = sorte(77 + i);
  const x = (u() * 2 - 1) * (R.MEIO - 0.1),
    b = m.b;
  b.lado = x < 0 ? -1 : 1;
  b.fundo = R.MEIO - Math.abs(x);
  b.alt = 0.12 + u() * (R.TRAVE - 0.25);
  b.meio = b.cava = false;
  f(m, sorte(5 + i));
  if (m.res !== 'defesa' && m.res !== 'gol') continue;
  const p = R.voa(m.c.p, m.c.v, m.c.c, R.PLANO),
    c = Math.floor(((p[0] + R.MEIO) / (2 * R.MEIO)) * C),
    l = Math.floor((p[1] / R.TRAVE) * L);
  if (c < 0 || c >= C || l < 0 || l >= L) continue;
  const k = F[l * C + c];
  k[1]++;
  T++;
  if (m.res === 'defesa') {
    k[0]++;
    D++;
  }
}
console.log(
  JSON.stringify({
    rodada: +process.argv[3],
    pct: +((100 * D) / T).toFixed(1),
    n: T,
    min: Math.min(...F.map((k) => k[1])),
    F: F.map((k) => Math.round((100 * k[0]) / k[1])),
  }),
);
