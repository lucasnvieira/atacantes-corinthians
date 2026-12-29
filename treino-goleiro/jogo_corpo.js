/* Camisa 9: esqueleto e poses, só contas. As regras usam estes mesmos corpos para saber onde a bola bate.
   Eixos em metros: x para a direita, y para cima, z = distância até a linha do gol. */
const Num = { lim: (v, a, b) => Math.max(a, Math.min(b, v)), mix: (a, b, t) => a + (b - a) * t };
const Corpo = (() => {
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
    sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    nor = (a) => {
      const l = Math.hypot(...a) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    },
    cru = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function dobra(a, b, l1, l2, d) {
    const v = sub(b, a);
    let l = Math.hypot(...v);
    const u = nor(v),
      m = l1 + l2 - 0.005;
    if (l > m) l = m;
    const x = (l1 * l1 - l2 * l2 + l * l) / (2 * l || 1),
      h = Math.sqrt(Math.max(0, l1 * l1 - x * x)),
      w = nor(
        sub(
          d,
          u.map((c) => c * dot(d, u)),
        ),
      );
    return [add(add(a, u, x), w, h), add(a, u, l)];
  }
  /* pose local: x direita do corpo, z frente. q quadril, t direção do tronco, e/d mãos (a partir do peito), pe/pd tornozelos */
  function esqueleto(p, pos, ang, alt = 1.8) {
    const k = alt / 1.8,
      F = [Math.sin(ang), 0, Math.cos(ang)],
      D = [-F[2], 0, F[0]],
      m = (v) => [(D[0] * v[0] + F[0] * v[2]) * k, v[1] * k, (D[2] * v[0] + F[2] * v[2]) * k],
      M = (v) => add(pos, m(v));
    const q = M(p.q),
      up = nor(m(p.t)),
      peito = add(q, up, 0.5 * k),
      R0 = nor(m([1, 0, p.g || 0])),
      R1 = nor(
        sub(
          R0,
          up.map((c) => c * dot(R0, up)),
        ),
      ),
      frente = nor(cru(up, R1)),
      fr = dot(frente, F) < 0 ? frente.map((c) => -c) : frente;
    const cab = add(add(peito, up, 0.25 * k), fr, 0.03 * k),
      o = { k, q, peito, up, D: R1, F: fr, cab, olhar: p.olhar ? nor(m(p.olhar)) : fr };
    for (const [s, mao, pe, n] of [
      [-1, p.e, p.pe, 'E'],
      [1, p.d, p.pd, 'D'],
    ]) {
      const om = add(add(peito, R1, s * 0.2 * k), up, -0.012 * k),
        al = add(peito, m(mao)),
        [co, ma] = dobra(om, al, 0.28 * k, 0.27 * k, add([0, -0.5, 0], R1, s * 0.8));
      const qd = add(q, R1, s * 0.105 * k),
        [jo, to] = dobra(qd, M(pe), 0.45 * k, 0.44 * k, add(F, R1, s * 0.15));
      Object.assign(o, { ['om' + n]: om, ['co' + n]: co, ['ma' + n]: ma, ['qd' + n]: qd, ['jo' + n]: jo, ['to' + n]: to });
    }
    return o;
  }
  return { add, sub, dot, nor, cru, esqueleto };
})();

const Poses = (() => {
  const { mix, lim } = Num,
    P = (q, t, e, d, pe, pd, g = 0, olhar) => ({ q, t, e, d, pe, pd, g, olhar });
  const POSES = {
    cabeceia1: P([0, 0.95, 0], [0, 1, -0.22], [-0.42, -0.02, 0.12], [0.42, -0.02, 0.12], [-0.14, 0.16, -0.12], [0.14, 0.1, -0.2]),
    cabeceia2: P([0, 1.08, 0], [0, 1, 0.34], [-0.36, -0.24, -0.2], [0.36, -0.24, -0.2], [-0.14, 0.24, -0.3], [0.14, 0.2, -0.36]),
    carrinho1: P(
      [0, 0.62, -0.1],
      [-0.2, 1, -0.35],
      [-0.42, -0.2, -0.15],
      [0.4, -0.05, -0.1],
      [-0.16, 0.12, -0.25],
      [0.18, 0.12, 0.55],
    ),
    carrinho2: P(
      [-0.1, 0.17, 0],
      [-0.45, 0.55, -0.75],
      [-0.4, -0.28, -0.05],
      [0.36, 0.1, -0.05],
      [-0.12, 0.1, -0.3],
      [0.12, 0.16, 0.8],
    ),
    parado: P([0, 0.93, 0], [0, 1, 0.04], [-0.3, -0.42, 0.05], [0.3, -0.42, 0.05], [-0.13, 0.08, 0], [0.13, 0.08, 0.02]),
    pronto: P([0, 0.88, 0], [0, 1, 0.16], [-0.38, -0.3, 0.1], [0.38, -0.32, -0.04], [-0.16, 0.08, 0.1], [0.17, 0.1, -0.16]),
    armado: P(
      [-0.05, 0.86, 0],
      [-0.12, 1, 0.02],
      [-0.5, 0.02, 0.15],
      [0.42, -0.12, -0.34],
      [-0.2, 0.08, 0.16],
      [0.16, 0.52, -0.58],
      -0.35,
    ),
    bate: P(
      [-0.06, 0.86, 0.08],
      [-0.14, 1, -0.02],
      [-0.48, -0.05, 0.02],
      [0.44, -0.2, 0.12],
      [-0.22, 0.08, 0.1],
      [0.16, 0.13, 0.4],
      0.1,
    ),
    segue: P(
      [-0.02, 0.93, 0.24],
      [-0.06, 1, -0.1],
      [-0.36, -0.16, -0.3],
      [0.5, 0.0, 0.22],
      [-0.18, 0.14, 0.05],
      [-0.02, 0.86, 0.86],
      0.4,
    ),
    festa1: P([0, 1.12, 0], [0, 1, -0.05], [-0.36, 0.44, 0.05], [0.36, 0.44, 0.05], [-0.18, 0.34, -0.2], [0.18, 0.24, 0.05]),
    festa2: P([0, 0.88, 0], [0, 1, 0.08], [-0.42, 0.3, 0.12], [0.42, 0.3, 0.12], [-0.2, 0.08, 0], [0.2, 0.08, 0.05]),
    joelhos: P([0, 0.5, 0], [0, 1, -0.16], [-0.46, 0.24, 0.1], [0.46, 0.24, 0.1], [-0.16, 0.08, -0.4], [0.16, 0.08, -0.4]),
    aviao1: P([0, 0.9, 0], [0.22, 1, 0.1], [-0.54, 0.02, 0], [0.54, 0.06, 0], [-0.14, 0.08, 0.22], [0.14, 0.36, -0.3]),
    aviao2: P([0, 0.92, 0], [-0.22, 1, 0.1], [-0.54, 0.06, 0], [0.54, 0.02, 0], [-0.14, 0.36, -0.3], [0.14, 0.08, 0.22]),
    lamento: P([0, 0.9, 0], [0, 1, 0.12], [-0.14, 0.24, 0.08], [0.14, 0.24, 0.08], [-0.15, 0.08, 0], [0.15, 0.08, 0]),
    espera: P([0, 0.76, 0], [0, 1, 0.3], [-0.48, -0.2, 0.26], [0.48, -0.2, 0.26], [-0.27, 0.08, 0.04], [0.27, 0.08, 0.04]),
    punho: P([0, 0.9, 0], [0, 1, -0.02], [-0.3, -0.3, 0.15], [0.3, 0.46, 0.1], [-0.2, 0.08, 0], [0.2, 0.08, 0]),
    zaga: P([0, 0.9, 0], [0, 1, 0.05], [-0.12, -0.42, -0.16], [0.12, -0.42, -0.16], [-0.15, 0.08, 0], [0.15, 0.08, 0]),
    solto: P([0, 0.93, 0], [0, 1, 0.02], [-0.25, -0.525, 0.05], [0.25, -0.525, 0.05], [-0.13, 0.08, -0.02], [0.15, 0.08, 0.05]),
    bracos: P([0, 0.93, 0], [0, 1, 0], [-0.17, -0.2, 0.2], [0.17, -0.2, 0.2], [-0.15, 0.08, 0], [0.15, 0.08, 0]),
    ouvidos: P([0, 0.93, 0], [0, 1, -0.05], [-0.105, 0.265, 0.075], [0.105, 0.265, 0.075], [-0.15, 0.08, 0], [0.15, 0.08, 0.02]),
    concha: P([0, 0.93, 0], [0, 1, 0.03], [-0.17, 0.29, 0.06], [0.17, 0.29, 0.06], [-0.17, 0.08, 0], [0.17, 0.08, 0.05]),
    atira1: P(
      [0, 0.8, 0],
      [0.05, 1, 0.02],
      [-0.04, 0.04, 0.47],
      [0.12, 0.02, 0.24],
      [-0.2, 0.08, 0.26],
      [0.2, 0.08, -0.24],
      -0.25,
    ),
    atira2: P(
      [0, 0.8, -0.02],
      [0.05, 1, -0.06],
      [-0.04, 0.1, 0.43],
      [0.12, 0.07, 0.18],
      [-0.2, 0.08, 0.26],
      [0.2, 0.08, -0.24],
      -0.25,
    ),
    largos: P([0, 0.93, 0], [0, 1, -0.04], [-0.42, -0.24, 0.14], [0.42, -0.24, 0.14], [-0.15, 0.08, 0], [0.15, 0.08, 0.04]),
    maogol1: P(
      [0, 0.86, 0],
      [0.12, 1, 0.18],
      [-0.36, -0.2, -0.1],
      [0.36, -0.12, -0.18],
      [-0.18, 0.08, -0.2],
      [0.16, 0.1, 0.14],
      0.35,
    ),
    maogol2: P(
      [0.02, 0.88, 0.08],
      [0.1, 1, 0.3],
      [-0.38, -0.1, -0.18],
      [0.22, -0.32, 0.42],
      [-0.2, 0.12, -0.32],
      [0.16, 0.08, 0.2],
      -0.3,
    ),
    bico1: P(
      [0, 0.9, 0],
      [-0.05, 1, -0.08],
      [-0.42, 0.05, 0.1],
      [0.36, -0.15, -0.3],
      [-0.16, 0.08, 0.05],
      [0.16, 0.4, -0.42],
      -0.2,
    ),
    bico2: P([0, 0.95, 0.05], [-0.05, 1, -0.18], [-0.4, 0.1, -0.2], [0.44, 0.1, 0.15], [-0.16, 0.08, 0], [0.1, 0.62, 0.62], 0.3),
    abraca: P([0, 0.92, 0], [0, 1, 0.12], [-0.26, 0.02, 0.38], [0.26, 0.02, 0.38], [-0.15, 0.08, -0.03], [0.15, 0.08, 0.05]),
    pisa: P([0, 0.93, 0], [0, 1, -0.03], [-0.32, -0.36, 0.02], [0.32, -0.36, 0.02], [-0.14, 0.08, 0], [0.16, 0.26, 0.24]),
  };
  const entre = (a, b, t) => {
    const o = { g: mix(a.g || 0, b.g || 0, t) };
    for (const k of ['q', 't', 'e', 'd', 'pe', 'pd']) o[k] = a[k].map((v, i) => mix(v, b[k][i], t));
    o.olhar = (t < 0.5 ? a : b).olhar;
    return o;
  };
  function corre(f, v = 1) {
    const s = Math.sin(f),
      c = Math.cos(f),
      pe = (n) => [0, 0.09 + 0.3 * v * Math.max(0, n), 0];
    return P(
      [0, 0.9 + 0.03 * Math.abs(c), 0],
      [0, 1, 0.2 * v],
      [-0.28, -0.24, 0.3 * s * v],
      [0.28, -0.24, -0.3 * s * v],
      [-0.1, pe(c)[1] + (s > 0 ? 0.12 : 0) * v, -0.42 * s * v],
      [0.1, pe(-c)[1] + (s < 0 ? 0.12 : 0) * v, 0.42 * s * v],
      -0.2 * s * v,
    );
  }
  const seq = (L, t) => {
    for (let i = 1; i < L.length; i++)
      if (t < L[i][0]) {
        const a = L[i - 1],
          b = L[i];
        return entre(a[1], b[1], lim((t - a[0]) / (b[0] - a[0]), 0, 1));
      }
    return L[L.length - 1][1];
  };
  /* mergulho: monta o esqueleto a partir das mãos calculadas nas regras. Olhando para o campo, a direita do corpo é -x */
  function mergulho(b, kx, alt) {
    const k = alt / 1.8,
      px = kx,
      dx = b.h.x - px,
      s = Math.sign(dx) || 1,
      e = b.e,
      E = POSES.espera,
      loc = (x) => -(x - px) / k;
    const tx = b.h.x - b.hip[0],
      ty = b.h.y - b.hip[1],
      q = [loc(b.hip[0]), mix(0.76, b.hip[1] / k, Math.min(1, e * 1.6)), 0],
      t = e < 0.05 && Math.abs(tx) < 0.05 ? [0, 1, 0.2] : [-tx, Math.max(0.12, ty + (1 - e) * 0.8), 0.12 * (1 - e)],
      l = Math.hypot(...t),
      pc = [q[0] + (t[0] / l) * 0.5, q[1] + (t[1] / l) * 0.5];
    const m = (o, oy) => [loc(b.h.x) + o - pc[0], b.h.y / k + oy - pc[1], 0.16],
      a = Math.min(1, b.h.dist * 2.2),
      mx = (p, r) => p.map((v, i) => mix(v, r[i], a));
    return {
      q,
      t,
      g: 0,
      e: mx(E.e, m(-0.09 * (1 - e * 0.6), s < 0 ? 0.07 * e : -0.05 * e)),
      d: mx(E.d, m(0.09 * (1 - e * 0.6), s < 0 ? -0.05 * e : 0.07 * e)),
      pe: [mix(-0.27, loc(b.pe[0]) + (s > 0 ? 0.05 : -0.22), e), mix(0.08, b.pe[1] / k + (s > 0 ? 0.0 : 0.24), e), -0.05 * e],
      pd: [mix(0.27, loc(b.pe[0]) + (s > 0 ? 0.22 : -0.05), e), mix(0.08, b.pe[1] / k + (s > 0 ? 0.24 : 0), e), -0.05 * e],
    };
  }
  /* comemorações: pose no tempo t, velocidade para a frente (m/s) e, quando existe, o companheiro ou a bandeirinha em cena */
  const FESTAS = {
    dedo: (t) => {
      const p = corre(t * 12.5, 0.72);
      p.d = [0.2, 0.6, 0.06];
      p.e = [-0.34, -0.06, 0.2];
      p.t = [0, 1, 0.06];
      return { p, v: 3 };
    },
    abertos: (t) => {
      const p = corre(t * 12.5, 0.72),
        b = 0.03 * Math.sin(t * 6);
      p.e = [-0.54, 0.1 + b, 0.04];
      p.d = [0.54, 0.1 - b, 0.04];
      p.t = [0.06 * Math.sin(t * 5), 1, 0.05];
      return { p, v: 3 };
    },
    largos: (t) => {
      const c = corre(t * 11.5, 0.6),
        p =
          t < 1.5
            ? { ...c, e: [-0.42, -0.2, 0.16], d: [0.42, -0.2, 0.16], t: [0, 1, -0.02] }
            : entre(POSES.largos, POSES.punho, lim((t - 2) / 0.3, 0, 1));
      return { p, v: t < 1.5 ? 2.6 : 0 };
    },
    ouvidos: (t) => ({
      p:
        t < 0.7
          ? corre(t * 11, 0.5)
          : entre(entre(corre(7.7, 0.5), POSES.ouvidos, lim((t - 0.7) / 0.25, 0, 1)), POSES.ouvidos, 0.5),
      v: t < 0.7 ? 2 : 0,
    }),
    atirador: (t) => {
      const f = t - 0.9,
        u = f > 0 ? (f * 2.2) % 1 : 0;
      return {
        p:
          t < 0.7
            ? corre(t * 11, 0.5)
            : entre(
                entre(POSES.pronto, POSES.atira1, lim((t - 0.7) / 0.2, 0, 1)),
                POSES.atira2,
                f > 0 ? Math.max(0, 1 - u * 4) : 0,
              ),
        v: t < 0.7 ? 2 : 0,
      };
    },
    bandeirinha: (t) => ({
      p:
        t < 1
          ? corre(t * 12.5, 0.75)
          : seq(
              [
                [1, POSES.pronto],
                [1.14, POSES.bico1],
                [1.28, POSES.bico2],
                [1.6, POSES.bico2],
                [1.95, POSES.punho],
              ],
              t,
            ),
      v: t < 1 ? 2.9 : 0,
      bandeira: 1,
      chuta: 1.24,
    }),
    abraco: (t) => ({
      p:
        t < 1.05
          ? { ...corre(t * 12, 0.65), e: [-0.48, 0.12, 0.12], d: [0.48, 0.12, 0.12] }
          : entre(POSES.largos, POSES.abraca, lim((t - 1.05) / 0.2, 0, 1)),
      v: t < 1.05 ? 2.5 : 0,
      parceiro: 1,
    }),
    vibra: (t) => ({
      p: t < 0.8 ? corre(t * 12, 0.6) : entre(POSES.festa2, POSES.festa1, Math.abs(Math.sin((t - 0.8) * 5.5))),
      v: t < 0.8 ? 2.2 : 0,
    }),
    joelhos: (t) => ({
      p: t < 0.6 ? corre(t * 13, 0.8) : entre(POSES.pronto, POSES.joelhos, lim((t - 0.6) / 0.18, 0, 1)),
      v: t < 0.6 ? 3.2 : 3 * Math.exp(-(t - 0.6) * 2.6),
    }),
    soco: (t) => {
      const u = Math.abs(Math.sin(t * 5));
      return {
        p: t < 0.7 ? corre(t * 12, 0.6) : entre(entre(POSES.pronto, POSES.punho, 0.6), POSES.punho, u),
        v: t < 0.7 ? 2.4 : 0.3,
      };
    },
  };
  return { POSES, FESTAS, entre, corre, seq, mergulho };
})();

if (typeof module !== 'undefined') module.exports = { Num, Corpo, Poses };
