/* Pênalti para o Cássio que aprende. A bola, o corpo e as traves são os do jogo (jogo_regras.js); aqui ficam só o batedor simulado e o que o goleiro vê e pode fazer.
   Os limites ligados por padrão são os medidos em goleiros de verdade: reação de 0,20 s; mergulho completo perto de 0,7 s depois de começar (tempo total de 0,97 a 1,05 s em Ibrahim e outros, 2019);
   pista do corpo do batedor antes do chute (correlação acima de 0,8 com o lado perto do contato, Higueras-Herbada e outros, 2020); batedor atento troca de canto se o goleiro cair 0,33 s antes (Bloechle e outros, 2024).
   HUMANO=0 desliga esses limites e volta à primeira versão, mais simples: a bola só começa a ser lida 0,10 s depois do chute, a leitura melhora aos poucos, e o braço não passa de 8 m/s. */
const R = require('./jogo_regras.js'),
  L = require('./batedores.json'),
  { lim, mix, MEIO, TRAVE, PLANO } = R;
const HUM = process.env.HUMANO !== '0',
  DT = 1 / 30,
  T0 = -0.5,
  VE = HUM ? 0.2 : 0.1,
  NA = 10,
  NO = 11,
  VEL = HUM ? 4.5 : 8,
  PASSO = 2.2,
  NOMES = [
    'espera',
    'passo à esquerda',
    'passo à direita',
    'aposta esq. baixa',
    'aposta esq. meia',
    'aposta esq. alta',
    'aposta dir. baixa',
    'aposta dir. meia',
    'aposta dir. alta',
    'vai na bola vista',
  ];
function sorte(s) {
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* batedor: tem um lado preferido, um histórico e, às vezes, espera o goleiro cair para trocar de canto */
function batedor(r) {
  const p = 0.5 + (r() < 0.6 ? (r() - 0.5) * 0.3 : (r() < 0.5 ? -1 : 1) * (0.18 + r() * 0.3)),
    n = Math.floor(r() * 9),
    h = [];
  for (let i = 0; i < n; i++) h.push(r() < p ? 1 : -1);
  const u = r();
  return {
    j: L[Math.floor(r() * L.length)],
    p,
    hist: h,
    lado: r() < p ? 1 : -1,
    meio: r() < (HUM ? 0.2 : 0.09),
    cava: r() < 0.05,
    malandro: r() < 0.3,
    fundo: 0.25 + r() * 1.1,
    alt: u < 0.52 ? 0.25 + r() * 0.4 : u < 0.72 ? 0.7 + r() * 0.7 : 1.65 + r() * 0.5,
    forca: lim(0.7 + R.normal(r) * 0.11, 0.46, 1),
    efeito: r() < 0.25 ? (r() - 0.5) * 1.2 : 0,
    zx: R.normal(r),
    zy: R.normal(r),
    zc: R.normal(r),
  };
}
class Penalti {
  constructor(seed, forte = 1) {
    const r = (this.r = sorte(seed));
    this.b = batedor(r);
    this.t = T0;
    this.kx = 0;
    this.dive = null;
    this.fim = false;
    this.n = 0;
    this.c = null;
    this.lim = forte;
  }
  bate() {
    const b = this.b,
      r = this.r;
    let l = b.lado;
    const cedo = this.dive;
    if (cedo && b.malandro && cedo.a1[0] * l > 0 && cedo.r < (HUM ? -0.33 : -0.12)) l = -l;
    const alvo = b.meio ? [(r() - 0.5) * 1.2, 0.6 + r() * 1.3] : [l * (MEIO - b.fundo), b.alt],
      q = (this.q = { f: 0, x: 0, z: 11, hc: R.R, gz: PLANO, lado: 1, marcadores: [], d: 0.6 });
    if (b.cava) {
      alvo[0] *= 0.35;
      alvo[1] = 1.2;
    }
    this.c = R.chute(b.j, q, { alvo, forca: b.cava ? 0.3 : b.forca, efeito: b.efeito }, R.DIF.normal, r);
    const lisa = (this.lisa = R.voa(this.c.p, this.c.v, { l: 0, v: 0, n: 0, f: 0 }, PLANO));
    this.tc = lisa[2];
  }
  sigma() {
    return 0.16 + 1.3 * Math.exp(-(this.t - VE) / 0.07);
  }
  ve() {
    if (this.t < VE) return null;
    const s = this.sigma();
    return [this.lisa[0] + this.b.zx * s, Math.max(0.12, this.lisa[1] + this.b.zy * s * 0.5), s];
  }
  /* pista: quadril e pé de apoio entregam o lado aos poucos; o erro é o mesmo durante todo o lance, então esperar não o cancela de graça */
  pista() {
    if (!HUM || this.t >= VE) return null;
    const b = this.b,
      s = 1.8 * Math.exp(-Math.min(this.t, 0) / 0.25);
    return [(b.meio ? 0 : b.lado * (MEIO - b.fundo)) + b.zc * s, s];
  }
  obs() {
    const v = this.ve(),
      c = v ? null : this.pista(),
      h = this.b.hist,
      m = h.length ? h.reduce((a, c) => a + c, 0) / h.length : 0;
    return [
      1,
      this.t < 0 ? this.t * 2 : 0,
      this.t >= 0 ? this.t * 4 : 0,
      this.t >= 0 ? 1 : 0,
      this.kx,
      v ? 1 : 0,
      v ? v[0] / 3 : c ? c[0] / 3 / (1 + (c[1] * c[1]) / 8) : 0,
      v ? v[1] / 2 : 0,
      v ? v[2] : c ? 1 + c[1] / 4 : 1,
      h.length / 8,
      m,
    ];
  }
  age(a) {
    let custo = 0;
    if (a === 1 || a === 2) {
      this.kx = lim(this.kx + (a === 1 ? -1 : 1) * PASSO * DT, -1.3, 1.3);
      custo = 0.002;
    } else if (a > 2 && !this.dive) {
      const v = this.ve();
      if (a === 9 && !v) custo = 0.004;
      else {
        const s = a < 6 ? -1 : 1;
        this.dive = {
          r: Math.max(this.t, HUM ? -0.45 : -0.3),
          a1: a === 9 ? [v[0], v[1]] : [this.kx + s * 2.75, [0.35, 1.05, 1.95][(a - 3) % 3]],
          a,
        };
      }
    }
    const t1 = this.t + DT;
    if (this.t < 0 && t1 >= -1e-9) this.bate();
    this.t = t1;
    this.n++;
    if (this.dive || (this.c && this.t > this.tc)) {
      while (!this.c) {
        this.bate();
      }
      return this.acaba() - custo;
    }
    return -custo;
  }
  goleiro() {
    const d = this.dive,
      k = { kx: this.kx, z0: PLANO, z: PLANO, vb: 4, reach: d && d.r < 0 ? 3.1 : 2.9, vel: VEL, tc: this.tc + 0.1 };
    if (!d) {
      k.r = k.r2 = 9;
      k.a1 = k.a2 = [this.kx, 0.95];
      return k;
    }
    k.r = d.r;
    k.a1 = d.a1;
    k.r2 = Math.max(d.r + 0.17, VE + 0.12);
    const real = R.voa(this.c.p, this.c.v, this.c.c, PLANO);
    k.a2 = [d.a1[0] + lim((real[0] - d.a1[0]) * 0.55, -0.6, 0.6), d.a1[1] + lim((real[1] - d.a1[1]) * 0.55, -0.45, 0.45)];
    return k;
  }
  acaba(k) {
    const J = (this.J = new R.Jogada(this.q, this.c, k || this.goleiro(), this.r));
    let n = 0;
    while (!J.res && n++ < 900) J.passo(1 / 200);
    this.fim = true;
    this.res = J.res;
    return J.res === 'defesa' ? 1 : J.res === 'gol' ? -1 : 0;
  }
}
module.exports = { Penalti, NA, NO, NOMES, R, sorte, DT, T0 };
