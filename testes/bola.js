/* bola isolada: queda de 2 m, rampa de 1 m e chute de referência, com a física do jogo.
   Faixas da FIFA para grama natural: quique de 0,60 a 1,00 m e rolagem de 4 a 10 m.
   Uso: node bola.js [pasta do jogo] ['{"grama":0.7}'] ; imprime uma linha JSON */
const [, , pasta = require('path').resolve(__dirname, '../docs'), muda = '{}'] = process.argv,
  R = require(pasta + '/jogo_regras.js');
if (R.ajusta) R.ajusta(JSON.parse(muda));
const dt = 1 / 240,
  novo = (p, v, s = { l: 0, v: 0, n: 0, f: 0 }) => {
    const J = new R.Jogada({ marcadores: [], osGol: null, x: 0, z: 40 }, { p, v, c: s }, { r: 9, kx: 0 }, () => 0.5);
    J.gol = () => {};
    J.res = 'x';
    J.osG = () => null;
    return J;
  };
function queda(h = 2) {
  const J = novo([20, h + R.R, 40], [1e-4, 0, 0]),
    q = [];
  let sobe = false,
    m = 0;
  for (let i = 0; i < 720; i++) {
    J.passo(dt);
    if (J.v[1] > 0) {
      sobe = true;
      m = Math.max(m, J.p[1] - R.R);
    } else if (sobe) {
      q.push(+m.toFixed(2));
      m = 0;
      sobe = false;
    }
  }
  return q.slice(0, 3);
}
function rola(v) {
  const J = novo([20, R.R, 40], [0, 0, v]);
  let n = 0;
  while (Math.hypot(J.v[0], J.v[2]) > 0.02 && n++ < 20000) J.passo(dt);
  return [+(J.p[2] - 40).toFixed(2), +(n * dt).toFixed(1)];
}
/* do pênalti, 95 km/h, 6 graus para cima, sem giro e com giro de lado cheio (11 m/s² a 25 m/s) */
function chute(l) {
  const a = (6 * Math.PI) / 180,
    v = 95 / 3.6,
    J = novo([0, R.R, 11], [0, v * Math.sin(a), -v * Math.cos(a)], { l, v: 0, n: 0, f: 0 });
  let n = 0;
  while (J.p[2] > 0 && n++ < 2000) J.passo(dt);
  return { s: +(n * dt).toFixed(3), x: +J.p[0].toFixed(2), y: +J.p[1].toFixed(2), kmh: Math.round(Math.hypot(...J.v) * 3.6) };
}
const q = queda(),
  r = rola(3.43),
  ok = (v, a, b) => v >= a && v <= b;
console.log(
  JSON.stringify({
    quique: q[0],
    quiques: q,
    quique_ok: ok(q[0], 0.6, 1),
    rola: r[0],
    rola_s: r[1],
    rola_ok: ok(r[0], 4, 10),
    rola10: rola(10)[0],
    reto: chute(0),
    curva: chute(11),
  }),
);
