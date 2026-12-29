/* rede pequena (11 entradas, 24 e 24 neurônios, 10 ações e um valor) com o cálculo do gradiente escrito à mão */
const { NA, NO } = require('./amb.js'),
  H = 24,
  OUT = NA + 1,
  N = NO * H + H + H * H + H + H * OUT + OUT;
function nova(r) {
  const w = new Float64Array(N);
  let g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28318 * r());
  let o = 0;
  for (let i = 0; i < NO * H; i++) w[o++] = g() / Math.sqrt(NO);
  o += H;
  for (let i = 0; i < H * H; i++) w[o++] = g() / Math.sqrt(H);
  o += H;
  for (let i = 0; i < H * OUT; i++) w[o++] = g() * 0.05;
  w[N - OUT] = 3.4;
  w[N - OUT + 1] = w[N - OUT + 2] = 0.6;
  return w;
}
const a = new Float64Array(H),
  b = new Float64Array(H),
  y = new Float64Array(OUT);
function vai(w, x) {
  let o = 0;
  const oB = NO * H;
  for (let j = 0; j < H; j++) {
    let s = w[oB + j];
    for (let i = 0; i < NO; i++) s += x[i] * w[i * H + j];
    a[j] = Math.tanh(s);
  }
  o = oB + H;
  const o2 = o + H * H;
  for (let j = 0; j < H; j++) {
    let s = w[o2 + j];
    for (let i = 0; i < H; i++) s += a[i] * w[o + i * H + j];
    b[j] = Math.tanh(s);
  }
  const o3 = o2 + H,
    o4 = o3 + H * OUT;
  for (let j = 0; j < OUT; j++) {
    let s = w[o4 + j];
    for (let i = 0; i < H; i++) s += b[i] * w[o3 + i * OUT + j];
    y[j] = s;
  }
  return y;
}
function prob(y, p) {
  let m = -1e9;
  for (let i = 0; i < NA; i++) if (y[i] > m) m = y[i];
  let s = 0;
  for (let i = 0; i < NA; i++) s += p[i] = Math.exp(y[i] - m);
  for (let i = 0; i < NA; i++) p[i] /= s;
  return p;
}
const db = new Float64Array(H),
  da = new Float64Array(H);
/* soma em g o gradiente, dado dL/dy; usa as ativações da última chamada de vai() */
function volta(w, g, x, dy) {
  const oB = NO * H,
    o = oB + H,
    o2 = o + H * H,
    o3 = o2 + H,
    o4 = o3 + H * OUT;
  for (let i = 0; i < H; i++) {
    let s = 0;
    for (let j = 0; j < OUT; j++) {
      s += w[o3 + i * OUT + j] * dy[j];
      g[o3 + i * OUT + j] += b[i] * dy[j];
    }
    db[i] = s * (1 - b[i] * b[i]);
  }
  for (let j = 0; j < OUT; j++) g[o4 + j] += dy[j];
  for (let i = 0; i < H; i++) {
    let s = 0;
    for (let j = 0; j < H; j++) {
      s += w[o + i * H + j] * db[j];
      g[o + i * H + j] += a[i] * db[j];
    }
    da[i] = s * (1 - a[i] * a[i]);
  }
  for (let j = 0; j < H; j++) g[o2 + j] += db[j];
  for (let i = 0; i < NO; i++) for (let j = 0; j < H; j++) g[i * H + j] += x[i] * da[j];
  for (let j = 0; j < H; j++) g[oB + j] += da[j];
}
module.exports = { nova, vai, prob, volta, N, OUT };
