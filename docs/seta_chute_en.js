/* seta do pé até o gol, vista de trás e do alto, em escala (24 pontos por metro; a profundidade aparece reduzida).
   ex e ey: ponto exato da entrada no gol, em metros, quando foi marcado por uma pessoa
   x e z: onde ele chutou, em metros; lado E, C ou D e altura b, m ou a: região do gol em que a bola entrou */
window.setaChute = (el, [x, z, lado, alt, ex, ey], seq) => {
  const S = 24,
    K = 0.5,
    X = (a, c) => 380 + a * S,
    Y = (b, c) => 78 + c * S * K - b * S,
    p = (a, b, c) => X(a) + ' ' + Y(b, c).toFixed(1),
    lx = [-3.66, -1.22, 1.22, 3.66],
    ly = [0, 0.81, 1.63, 2.44],
    i = 'ECD'.indexOf(lado),
    j = 'bma'.indexOf(alt),
    tem = i >= 0 && j >= 0 && lado && alt,
    gx = ex !== undefined ? ex : tem ? (lx[i] + lx[i + 1]) / 2 : 0,
    gy = ey !== undefined ? ey : tem ? (ly[j] + ly[j + 1]) / 2 : 1.2,
    d = Math.hypot(x - gx, z),
    ab = (Math.abs(Math.atan2(3.66 - x, z) - Math.atan2(-3.66 - x, z)) * 180) / Math.PI;
  const T = [...Array(25)].map((_, k) => {
      const t = k / 24,
        h = 0.11 + (gy - 0.11) * t + Math.max(0.15, gy * 0.45) * 4 * t * (1 - t) * 0.5;
      return [x + (gx - x) * t, Math.max(0.11, h), z * (1 - t)];
    }),
    lin = (L, m) => L.map((q, k) => (k ? 'L' : 'M') + (m ? p(q[0], 0, q[2]) : p(...q))).join(''),
    f = T[24],
    a = T[21],
    vx = X(f[0]) - X(a[0]),
    vy = Y(f[1], f[2]) - Y(a[1], a[2]),
    n = Math.hypot(vx, vy) || 1,
    u = [vx / n, vy / n],
    q = [X(f[0]), Y(f[1], f[2])],
    pt = (r, s) => `${(q[0] - u[0] * r - u[1] * s).toFixed(1)} ${(q[1] - u[1] * r + u[0] * s).toFixed(1)}`;
  if (seq) return { T, lin, p, X, Y, tem };
  const rede =
    [...Array(9)].map((_, k) => `M${p(-3.66 + k * 0.915, 2.44, 0)}V${Y(0, 0)}`).join('') +
    [0.61, 1.22, 1.83].map((b) => `M${p(-3.66, b, 0)}H${X(3.66)}`).join('');
  el.innerHTML = `<svg viewBox="0 0 760 ${el.dataset.alto || Math.max(300, Math.round(Y(0, z) + 34))}" role="img" aria-label="Arrow from the spot of the shot to the region of the goal in which the ball went in" style="display:block;width:100%;height:auto"><g fill="none" stroke="var(--bar)" stroke-width="1.5"><path d="M0 ${Y(0, 0)}H760M${p(-9.16, 0, 0)}L${p(-9.16, 0, 5.5)}H${X(9.16)}L${p(9.16, 0, 0)}M0 ${Y(0, 16.5)}H760"/><path d="${rede}" stroke="var(--rule)" stroke-width="1"/></g><ellipse cx="${X(0)}" cy="${Y(0, 11)}" rx="4" ry="2" fill="var(--bar)"/>
 <path d="M${p(x, 0, z)}L${p(-3.66, 0, 0)}H${X(3.66)}Z" fill="var(--ink)" opacity=".07"/>${tem ? `<rect x="${X(lx[i])}" y="${Y(ly[j + 1], 0)}" width="${(lx[i + 1] - lx[i]) * S}" height="${(ly[j + 1] - ly[j]) * S}" fill="var(--red)" opacity=".28"/>` : ''}<path d="M${p(-3.66, 0, 0)}L${p(-3.66, 2.44, 0)}H${X(3.66)}L${p(3.66, 0, 0)}" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"/>
 <path d="${lin(T, 1)}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 5" opacity=".45"/>${tem ? `<path d="${lin(T.slice(0, 23))}" fill="none" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/><path d="M${pt(0, 0)}L${pt(17, 8)}L${pt(17, -8)}Z" fill="var(--red)"/>` : ''}
 <ellipse cx="${X(x)}" cy="${Y(0, z)}" rx="12" ry="6" fill="none" stroke="var(--ink)" stroke-width="2"/><circle cx="${X(x)}" cy="${Y(0.11, z)}" r="5" fill="var(--ink)"/></svg>`;
  return { d, ab, tem };
};
