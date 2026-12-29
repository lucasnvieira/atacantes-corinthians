/* depois do gol, a rede segura a bola: ela não pode atravessar para a rede do outro lado. node rede_fisica.js <jogo_regras.js> */
const R = require(require('path').resolve(process.argv[2]));
let S = 99;
const rn = () => {
  S = (S * 48271) % 2147483647;
  return S / 2147483647;
};
const j = { n: 'a', precisao: 0.6, potencia: 0.7, curva: 0.5, calma: 0.6 },
  o = {};
for (const [nome, fx] of [
  ['canto', () => (rn() < 0.5 ? -1 : 1) * (2.3 + rn() * 1.2)],
  ['meio', () => (rn() * 2 - 1) * 1.4],
])
  for (const F of [0.5, 0.75, 1]) {
    let n = 0,
      outra = 0,
      volta = 0,
      vmax = [],
      anda = [],
      fim = [],
      sai = 0;
    for (let i = 0; i < 500; i++) {
      const q = R.base(0, 0.4, 1, rn),
        c = R.chute(j, q, { alvo: [fx(), 0.3 + rn() * 1.8], forca: F, efeito: 0, atraso: 0, mouse: 0 }, R.DIF.facil, rn),
        k = R.goleiro(q, c, [], rn),
        J = new R.Jogada(q, c, k, rn);
      let t = 0,
        x0 = null,
        lado = 0,
        m = 0,
        vx = 0,
        op = false;
      while (t++ < 240 * 3.5 && (!J.res || J.res === 'gol')) {
        J.passo(1 / 240);
        if (J.rede) {
          if (x0 === null) x0 = J.p[0];
          m = Math.max(m, Math.abs(J.p[0] - x0));
          if (J.rede.e === 0) {
            vx = Math.max(vx, Math.hypot(...J.v));
          }
          const l = J.rede.e > 0.02 && Math.abs(J.rede.lado) === 2 ? Math.sign(J.rede.lado) : 0;
          if (l) {
            if (lado && l !== lado) op = true;
            lado = lado || l;
          }
        }
      }
      if (J.res === 'gol' && x0 !== null) {
        n++;
        op && outra++;
        anda.push(m);
        vmax.push(vx);
        fim.push(J.p[2]);
        if (J.p[2] > -0.1) sai++;
      }
    }
    const md = (a) => a.sort((x, y) => x - y)[(a.length / 2) | 0].toFixed(2),
      p9 = (a) => a[(a.length * 0.9) | 0].toFixed(2);
    o[`${nome} força ${F}`] =
      `gols ${n} | bate na rede do outro lado ${((100 * outra) / n).toFixed(0)}% | anda de lado ${md(anda)} m, 9 em 10 até ${p9(anda)} | velocidade ao soltar da rede ${md(vmax)}, até ${p9(vmax)} m/s | sai do gol ${sai}`;
  }
console.log(process.argv[2]);
console.log(o);
