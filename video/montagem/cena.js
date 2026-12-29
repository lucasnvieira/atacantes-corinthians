/* desenha o filme quadro a quadro num canvas 1920x1080 */
const W = 1920,
  H = 1080,
  c = document.getElementById('c'),
  g = c.getContext('2d');
const PR = '#0b0b0c',
  BR = '#f5f4f1',
  VE = '#ff4a5e',
  CZ = '#8d8d92';
const L = (t, a = 0, b = 1) => Math.max(a, Math.min(b, t)),
  S = (t) => {
    t = L(t);
    return t * t * (3 - 2 * t);
  },
  M = (a, b, t) => a + (b - a) * t,
  O = (t) => 1 - Math.pow(1 - L(t), 3),
  B = (t) => {
    t = L(t);
    const s = 1.4;
    return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  };
const IM = {},
  img = async (p) => {
    if (!IM[p]) {
      const i = new Image();
      i.src = p;
      await i.decode().catch(() => {
        console.log('falta', p);
      });
      IM[p] = i;
    }
    return IM[p];
  };
let cache = [];
const quadro = async (p) => {
  let e = cache.find((x) => x[0] === p);
  if (e) return e[1];
  const i = new Image();
  i.src = p;
  await i.decode();
  cache.push([p, i]);
  if (cache.length > 6) cache.shift();
  return i;
};
const f = (tam, peso = 600, fam = 'Archivo') => {
  g.font = `${peso} ${tam}px ${fam}`;
};
function tx(s, x, y, { t = 48, p = 600, fam = 'Archivo', cor = BR, al = 'left', a = 1, esp = 0 } = {}) {
  g.save();
  g.globalAlpha *= a;
  f(t, p, fam);
  g.letterSpacing = esp + 'px';
  g.textAlign = al;
  g.textBaseline = 'alphabetic';
  g.fillStyle = cor;
  g.fillText(s, x, y);
  g.restore();
}
const larg = (s, t, p = 600, fam = 'Archivo') => {
  f(t, p, fam);
  return g.measureText(s).width;
};
/* título em pixel, letra a letra */
function tit(s, x, y, t, { tam = 150, cor = BR, al = 'left', vel = 26 } = {}) {
  if (t < 0) return;
  const n = Math.max(0, Math.floor(t * vel)),
    v = s.slice(0, n);
  let X = x;
  if (al === 'center') X = x - larg(s, tam, 400, 'Jersey') / 2;
  tx(v, X, y, { t: tam, p: 400, fam: 'Jersey', cor });
  if (n < s.length || (t % 1 < 0.5 && t < s.length / vel + 1.2))
    ret(X + larg(v, tam, 400, 'Jersey') + 8, y - tam * 0.52, tam * 0.09, tam * 0.52, VE);
}
const ret = (x, y, w, h, cor) => {
  g.fillStyle = cor;
  g.fillRect(x, y, w, h);
};
function cobre(i, x, y, w, h, { z = 1, cx = 0.5, cy = 0.5, encaixa = false } = {}) {
  const iw = i.width || 1,
    ih = i.height || 1,
    e = (encaixa ? Math.min : Math.max)(w / iw, h / ih) * z,
    sw = iw * e,
    sh = ih * e;
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  const px = sw > w ? x - (sw - w) * cx : x + (w - sw) / 2,
    py = sh > h ? y - (sh - h) * cy : y + (h - sh) / 2;
  g.drawImage(i, px, py, sw, sh);
  g.restore();
}
const nq = (n) => window.NQ[n] || 1;
async function clip(n, t, x = 0, y = 0, w = W, h = H, o = {}) {
  const k = L(Math.floor(((o.ini || 0) + t * (o.v || 1)) * 30), 0, nq(n) - 1);
  const i = await quadro(`q/${n}/${String(k + 1).padStart(4, '0')}.jpg`);
  cobre(i, x, y, w, h, o);
}
const foto = async (p, x, y, w, h, o) => cobre(await img(p), x, y, w, h, o);
function vinheta(a = 0.55) {
  const d = g.createLinearGradient(0, H * 0.62, 0, H);
  d.addColorStop(0, 'rgba(0,0,0,0)');
  d.addColorStop(1, `rgba(0,0,0,${a})`);
  g.fillStyle = d;
  g.fillRect(0, H * 0.62, W, H * 0.38);
}
/* tarja: rótulo no canto de baixo */
function tarja(a, b, t, { x = 96, y = 930, sai = 99 } = {}) {
  const e = O(t / 0.35) * (1 - S((t - sai) / 0.3));
  if (e <= 0) return;
  const w = Math.max(larg(a, 64, 400, 'Jersey'), b ? larg(b, 34, 600) : 0) + 64;
  g.save();
  g.globalAlpha = e;
  ret(x - 40 * (1 - e), y - 62, 8, b ? 118 : 74, VE);
  ret(x + 8 - 40 * (1 - e), y - 62, w, b ? 118 : 74, 'rgba(10,10,11,.86)');
  tx(a, x + 36 - 40 * (1 - e), y - 6, { t: 64, p: 400, fam: 'Jersey' });
  if (b) tx(b, x + 36 - 40 * (1 - e), y + 40, { t: 34, p: 400, cor: '#d9d8d4' });
  g.restore();
}
/* anotação à mão: seta e círculo tremidos */
function rabisco(P, t, { cor = VE, l = 9 } = {}) {
  const n = P.length,
    k = L(t) * (n - 1);
  g.save();
  g.strokeStyle = cor;
  g.lineWidth = l;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i <= k; i++) g[i ? 'lineTo' : 'moveTo'](P[i][0], P[i][1]);
  const i = Math.floor(k);
  if (i < n - 1) g.lineTo(M(P[i][0], P[i + 1][0], k - i), M(P[i][1], P[i + 1][1], k - i));
  g.stroke();
  g.restore();
}
const circ = (x, y, rx, ry, s = 1) =>
  Array.from({ length: 46 }, (_, i) => {
    const a = -1.9 + (i / 40) * 6.283 * 1.02,
      r = 1 + 0.035 * Math.sin(i * 1.7 * s) + 0.0016 * i;
    return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r];
  });
function seta(x0, y0, x1, y1, t, o = {}) {
  const P = Array.from({ length: 20 }, (_, i) => {
    const k = i / 19,
      n = [-(y1 - y0), x1 - x0],
      q = Math.sin(k * Math.PI) * (o.c ?? 0.18);
    return [M(x0, x1, k) + n[0] * q, M(y0, y1, k) + n[1] * q];
  });
  rabisco(P, t / 0.4, o);
  if (t > 0.38) {
    const a = Math.atan2(y1 - P[16][1], x1 - P[16][0]);
    for (const s of [-1, 1])
      rabisco(
        [
          [x1, y1],
          [x1 - Math.cos(a + s * 0.55) * 42, y1 - Math.sin(a + s * 0.55) * 42],
        ],
        (t - 0.38) / 0.12,
        o,
      );
  }
}
function mao(s, x, y, t, o = {}) {
  const e = B(t / 0.3);
  if (t <= 0) return;
  g.save();
  g.translate(x, y);
  g.rotate(o.r ?? -0.04);
  g.scale(e, e);
  const w = larg(s, o.t || 62, 400, 'Jersey');
  ret(o.al === 'center' ? -w / 2 - 22 : -22, -(o.t || 62) * 0.72, w + 44, (o.t || 62) * 1.02, o.f || VE);
  tx(s, 0, 0, { t: o.t || 62, p: 400, fam: 'Jersey', cor: o.cor || '#fff', al: o.al || 'left' });
  g.restore();
}
const fundo = (cor = PR) => ret(0, 0, W, H, cor);
/* capítulo pequeno no alto */
let CAP = '';
function capitulo(a = 1) {
  if (!CAP) return;
  g.save();
  g.globalAlpha = a;
  const w = larg(CAP, 30, 600);
  ret(W - 96 - w - 36, 58, w + 36, 48, 'rgba(10,10,11,.72)');
  tx(CAP, W - 96 - 18, 92, { t: 30, al: 'right', cor: '#e8e7e3' });
  g.restore();
}
