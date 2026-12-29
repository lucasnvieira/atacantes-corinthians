/* Camisa 9: usa os movimentos capturados (jogo_animes.js) para montar o mesmo esqueleto de 15 juntas de jogo_corpo.js.
   Convenção local: x para a direita do corpo, y para cima, z para a frente. */
const Mov = (() => {
  const { lim, mix } = Num,
    { add, sub, nor, dot, cru } = Corpo,
    D =
      typeof MOVIMENTOS.d !== 'string'
        ? MOVIMENTOS.d
        : (() => {
            const s = typeof atob === 'function' ? atob(MOVIMENTOS.d) : Buffer.from(MOVIMENTOS.d, 'base64').toString('latin1'),
              u = new Uint8Array(s.length);
            for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
            return new Int16Array(u.buffer);
          })(),
    I = MOVIMENTOS.i,
    W = 55;
  const ESP = [0, 1, 2, 5, 6, 3, 4, 10, 11, 12, 7, 8, 9]; // troca esquerda e direita no espelho
  const dur = (n) => (I[n][1] - 1) * 0.02,
    toque = (n) => I[n][2];
  /* pose = {r:[lado, altura, frente], q:[13 giros]}, no espaço do arquivo (z para cima, frente em -y) */
  function le(n, t, esp) {
    const [a, N] = I[n],
      f = lim(t * 50, 0, N - 1),
      i = Math.min(N - 2, f | 0),
      k = f - i,
      A = (a + i) * W,
      B = A + W,
      r = [0, 1, 2].map((j) => mix(D[A + j], D[B + j], k) / 6000),
      q = [];
    for (let j = 0; j < 13; j++) {
      const o = 3 + j * 4;
      let s = 0;
      for (let c = 0; c < 4; c++) s += D[A + o + c] * D[B + o + c];
      s = s < 0 ? -1 : 1;
      q.push(uni([0, 1, 2, 3].map((c) => mix(D[A + o + c], D[B + o + c] * s, k))));
    }
    const p = { r: [-r[0], r[2], -r[1]], q };
    return esp ? espelha(p) : p;
  }
  const uni = (q) => {
    const l = Math.hypot(...q) || 1;
    return q.map((c) => c / l);
  };
  function espelha(p) {
    return {
      r: [-p.r[0], p.r[1], p.r[2]],
      q: ESP.map((j) => {
        const a = p.q[j];
        return [a[0], -a[1], -a[2], a[3]];
      }),
    };
  }
  function mistura(a, b, t) {
    if (t <= 0) return a;
    if (t >= 1) return b;
    return {
      r: a.r.map((v, i) => mix(v, b.r[i], t)),
      q: a.q.map((q, j) => {
        const p = b.q[j],
          s = q[0] * p[0] + q[1] * p[1] + q[2] * p[2] + q[3] * p[3] < 0 ? -1 : 1;
        return uni(q.map((v, c) => mix(v, p[c] * s, t)));
      }),
    };
  }
  /* só uma parte do corpo vem do segundo movimento: tronco e braços (j 1 a 6) */
  const tronco = (a, b, t) => {
    const m = mistura(a, b, t);
    return { r: a.r, q: a.q.map((q, j) => (j > 0 && j < 7 ? m.q[j] : q)) };
  };
  /* passada: um passo do arquivo e o mesmo passo espelhado formam o ciclo; fase em passos, velocidade em m/s */
  const VEL = [
      [0, 'parado'],
      [3.5, 'trota'],
      [5.2, 'corre'],
      [7, 'dispara'],
    ],
    PASSO = { parado: 0.6, trota: 0.84, corre: 1.26, dispara: 1.68 };
  function passada(f, v, tb) {
    const e = Math.floor(f) & 1,
      u = f - Math.floor(f);
    let i = 1;
    while (i < 3 && v > VEL[i][0]) i++;
    const [va, na] = VEL[i - 1],
      [vb, nb] = VEL[i],
      k = lim((v - va) / (vb - va), 0, 1),
      L = tb || {};
    const a = le(L[na] || na, u * dur(L[na] || na), e),
      b = le(L[nb] || nb, u * dur(L[nb] || nb), e),
      p = mistura(a, b, na === 'parado' ? lim(k * 1.6, 0, 1) : k);
    p.r = [0, p.r[1], 0];
    return p;
  }
  const passos = (dx, v) =>
    dx /
    (v < 3.5
      ? mix(0.62, 0.84, v / 3.5)
      : v < 5.2
        ? mix(0.84, 1.26, (v - 3.5) / 1.7)
        : mix(1.26, 1.68, lim((v - 5.2) / 1.8, 0, 1.2)));
  /* giros */
  const qm = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
  const gira = (q, v) => {
    const u = [q[0], q[1], q[2]],
      s = q[3],
      c = cru(u, v),
      d = dot(u, v),
      uu = dot(u, u);
    return [0, 1, 2].map((i) => 2 * d * u[i] + (s * s - uu) * v[i] + 2 * s * c[i]);
  };
  /* monta o esqueleto em metros no campo: pos é a projeção da raiz no chão, ang a direção. op: {raiz:1} soma o deslocamento do movimento, {e,d} mãos no mundo, {olha} ponto que a cabeça procura */
  function corpo(p, pos, ang, alt = 1.8, op = {}) {
    const k = alt / 1.8,
      F = [Math.sin(ang), 0, Math.cos(ang)],
      Dr = [-F[2], 0, F[0]],
      m = (v) => {
        const x = -v[0],
          y = v[2],
          z = -v[1];
        return [Dr[0] * x + F[0] * z, y, Dr[2] * x + F[2] * z];
      },
      Q = p.q,
      q0 = Q[0];
    let q1 = qm(q0, Q[1]);
    /* o tronco acompanha o olhar: gira parte do caminho até o alvo, menos quando ele está colado ao corpo ou nas costas */
    if (op.olha && !op.reto) {
      const f = m(gira(q1, [0, -1, 0])),
        dx = op.olha[0] - pos[0],
        dz = op.olha[2] - pos[2],
        l = Math.hypot(dx, dz),
        a = Math.atan2(f[2] * dx - f[0] * dz, f[0] * dx + f[2] * dz),
        w = S((l - 1.2) / 2.5) * (1 - S((Math.abs(a) - 1.7) / 0.9)),
        t = (lim(a * 0.42, -0.5, 0.5) * w) / 2;
      if (t) q1 = qm([0, 0, Math.sin(t), Math.cos(t)], q1);
    }
    const q2 = qm(q1, Q[2]);
    const eix = (q, v) => nor(m(gira(q, v))),
      up0 = eix(q0, [0, 0, 1]),
      up = eix(q1, [0, 0, 1]),
      D1 = eix(q1, [-1, 0, 0]),
      F1 = eix(q1, [0, -1, 0]),
      D0 = eix(q0, [-1, 0, 0]),
      F0 = eix(q0, [0, -1, 0]),
      r = op.raiz ? p.r : [0, p.r[1], 0];
    const q = [pos[0] + (Dr[0] * r[0] + F[0] * r[2]) * k, pos[1] + (1.0 + r[1]) * k, pos[2] + (Dr[2] * r[0] + F[2] * r[2]) * k],
      peito = add(add(q, up0, 0.13 * k), up, 0.37 * k),
      o = { k, q, peito, up, D: D1, F: F1, upq: up0, Fq: F0 };
    let cu = eix(q2, [0, 0, 1]),
      cf = eix(q2, [0, -1, 0]);
    {
      /* pescoço: no máximo 20 graus fora da linha do tronco, em qualquer movimento */ const c = dot(cu, up),
        M = 0.94;
      if (c < M) {
        const t = nor(add(cu, up, -c));
        cu = nor(
          add(
            up.map((v) => v * M),
            t,
            0.342,
          ),
        );
      }
      const cv = dot(cf, up);
      if (Math.abs(cv) > 0.5) {
        const t = nor(add(cf, up, -cv));
        cf = nor(
          add(
            t.map((v) => v * 0.866),
            up,
            0.5 * Math.sign(cv),
          ),
        );
      }
    }
    o.cab = add(add(add(peito, up, 0.13 * k), cu, 0.12 * k), cf, 0.03 * k);
    if (op.olha) {
      const a = nor(sub(op.olha, o.cab)),
        lado = dot(a, D1),
        fr = dot(a, F1);
      if (fr > -0.35)
        cf = nor(
          add(
            add(
              cf.map((c) => c * 0.35),
              F1,
              Math.max(0.25, fr),
            ),
            add(
              D1.map((c) => c * lim(lado, -0.8, 0.8)),
              up,
              lim(dot(a, up), -0.5, 0.5),
            ),
            1,
          ),
        );
    }
    o.olhar = cf;
    const LD = [
      ['E', -1, 3, 4, 7, 8, 9],
      ['D', 1, 5, 6, 10, 11, 12],
    ];
    for (const [n, s, om, co, cx, jo, to] of LD) {
      const a = qm(q1, Q[om]),
        b = qm(a, Q[co]),
        O = add(add(peito, D1, s * 0.2 * k), up, -0.012 * k);
      o['om' + n] = O;
      o['co' + n] = add(O, eix(a, [0, 0, -1]), 0.28 * k);
      o['ma' + n] = add(o['co' + n], eix(b, [0, 0, -1]), 0.27 * k);
      const alvo = op[n === 'E' ? 'e' : 'd'];
      if (alvo) {
        const [c, mm] = dobra(O, alvo, 0.28 * k, 0.27 * k, add(add([0, -0.5, 0], D1, s * 0.8), F1, -0.3));
        poe(o, n, nor(sub(c, O)), nor(sub(mm, c)), alvo[3] ?? 1);
      }
      const x = qm(q0, Q[cx]),
        y = qm(x, Q[jo]),
        z = qm(y, Q[to]),
        H = add(q, D0, s * 0.1 * k);
      o['qd' + n] = H;
      o['jo' + n] = add(H, eix(x, [0, 0, -1]), 0.45 * k);
      o['to' + n] = add(o['jo' + n], eix(y, [0, 0, -1]), 0.44 * k);
      o['pf' + n] = eix(z, [0, -1, 0]);
      o['pu' + n] = eix(z, [0, 0, 1]);
    }
    if (!op.solto) {
      const lo = Math.min(o.toE[1], o.toD[1]) - pos[1],
        mi = 0.075 * k;
      if (lo < mi) sobe(o, mi - lo);
    }
    return o;
  }
  const PT = ['q', 'peito', 'cab', 'omE', 'omD', 'coE', 'coD', 'maE', 'maD', 'qdE', 'qdD', 'joE', 'joD', 'toE', 'toD'];
  function sobe(o, d) {
    for (const n of PT) o[n] = [o[n][0], o[n][1] + d, o[n][2]];
  }
  function anda(o, v) {
    for (const n of PT) o[n] = add(o[n], v);
    return o;
  }
  function dobra(a, b, l1, l2, d) {
    const v = sub(b.slice(0, 3), a);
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
  /* pé no chão: enquanto o pé apoia, ele fica preso onde pisou e a perna se dobra até lá; quando sai, o ajuste some aos poucos.
   Cada jogador guarda o seu apoio em AP, pelo nome */
  let AP = new Map();
  /* max: tempo que falta para o contato com a bola; o ajuste termina antes dele */
  function planta(nome, o, t, max = 0) {
    const k = o.k || 1;
    let a = AP.get(nome);
    const novo = () => ({ t, q: o.q, E: { o: [0, 0], an: o.toE, p: null }, D: { o: [0, 0], an: o.toD, p: null } });
    if (!a || t < a.t || t - a.t > 0.25 || Math.hypot(o.q[0] - a.q[0], o.q[2] - a.q[2]) > 2.2) {
      AP.set(nome, (a = novo()));
      a.s = copia(o);
      return o;
    }
    if (!a.s) a.s = copia(o);
    costura(o, a, t - a.t, max);
    if (a.w) confere(o);
    const dt = t - a.t;
    for (const n of ['E', 'D']) {
      const f = a[n],
        to = o['to' + n],
        H = o['qd' + n];
      if (dt > 1e-4) {
        const alt = to[1] / k,
          v = Math.hypot(to[0] - f.an[0], to[2] - f.an[2]) / dt;
        if (f.p) {
          const d = [f.p[0] - to[0], f.p[1] - to[2]];
          if (alt > 0.195 || Math.hypot(...d) > 0.2 * k) f.p = null;
          else f.o = d;
        } else if (alt < 0.165 && v < 1.8 && Math.hypot(...f.o) < 0.1) f.p = [to[0] + f.o[0], to[2] + f.o[1]];
        if (!f.p) {
          const e = Math.exp(-dt * 11);
          f.o = [f.o[0] * e, f.o[1] * e];
        }
        f.an = to;
      }
      if (Math.abs(f.o[0]) + Math.abs(f.o[1]) > 0.002) {
        const b = [to[0] + f.o[0], to[1], to[2] + f.o[1]],
          J = o['jo' + n],
          m = add(H, to, 1).map((c) => c / 2),
          [jo, pe] = dobra(H, b, 0.45 * k, 0.44 * k, sub(J, m));
        o['jo' + n] = jo;
        o['to' + n] = pe;
      }
    }
    a.t = t;
    a.q = o.q;
    a.s = copia(o);
    return o;
  }
  /* troca de gesto sem tranco: se o corpo saltaria entre dois quadros, guarda a diferença e a desfaz em cerca de dois décimos de segundo */
  const DIR = ['up', 'D', 'F', 'olhar', 'upq', 'Fq', 'pfE', 'pfD', 'puE', 'puD'];
  function copia(o) {
    const c = {};
    for (const n of PT) c[n] = o[n];
    for (const n of DIR) if (o[n]) c[n] = o[n];
    return c;
  }
  function costura(o, a, dt, max) {
    const s = a.s;
    if (dt > 1e-4) {
      let m = 0;
      for (const n of ['q', 'cab', 'maE', 'maD', 'toE', 'toD']) {
        const w = a.w ? a.w * (a.f[n] ? 1 : 0) : 0,
          e = [0, 1, 2].map((i) => o[n][i] + (w ? a.f[n][i] * w : 0) - s[n][i]);
        m = Math.max(m, Math.hypot(...e));
      }
      if (m > 0.2 + dt * (max ? 32 : 7) && (!a.w || (m > 0.9 && !max))) {
        a.f = {};
        for (const n of PT) a.f[n] = sub(s[n], o[n]);
        a.g = s;
        a.d = lim(0.12 + m * 0.09, 0.14, 0.3);
        if (max) a.d = Math.min(a.d, Math.max(0.01, max * 0.85));
        a.u = 0;
        a.w = 1;
      } else if (a.w) {
        a.u += dt;
        if (max) a.d = Math.min(a.d, a.u + max * 0.85);
        a.w = 1 - S(a.u / a.d);
      }
    }
    if (a.w > 0.002) {
      for (const n of PT) o[n] = add(o[n], a.f[n], a.w);
      for (const n of DIR) if (o[n] && a.g[n]) o[n] = nor(o[n].map((v, i) => mix(v, a.g[n][i], a.w)));
    } else a.w = 0;
  }
  /* curva o tronco para a frente pelo quadril (ângulo em radianos): serve para abraçar e para baixar a cabeça */
  function curva(o, a) {
    if (Math.abs(a) < 0.004) return o;
    const e = nor(cru(o.up, o.F)),
      c = Math.cos(a),
      s = Math.sin(a),
      g = (v) => {
        const x = cru(e, v),
          d = dot(e, v) * (1 - c);
        return [0, 1, 2].map((i) => v[i] * c + x[i] * s + e[i] * d);
      };
    for (const n of ['peito', 'cab', 'omE', 'omD', 'coE', 'coD', 'maE', 'maD']) o[n] = add(o.q, g(sub(o[n], o.q)), 1);
    for (const n of ['up', 'F', 'olhar']) o[n] = g(o[n]);
    return o;
  }
  /* braço novo entre o atual e o pedido: mistura as direções dos ossos, e não os pontos, para nenhum osso encolher no caminho */
  function poe(o, n, a, f, w) {
    const k = o.k,
      O = o['om' + n];
    if (w < 1) {
      a = nor(nor(sub(o['co' + n], O)).map((v, i) => mix(v, a[i], w)));
      f = nor(nor(sub(o['ma' + n], o['co' + n])).map((v, i) => mix(v, f[i], w)));
    }
    [a, f] = limite(o, n, a, f);
    o['co' + n] = add(O, a, 0.28 * k);
    o['ma' + n] = add(o['co' + n], f, 0.27 * k);
  }
  /* limites do corpo: com o braço aberto, ele passa no máximo 32 graus para trás do tronco (53 com o braço solto ao lado, como na corrida) e 27 para dentro do peito; o cotovelo dobra até 140 */
  function limite(o, n, a, f) {
    const X = n === 'E' ? o.D.map((v) => -v) : o.D,
      F = o.F;
    let x = dot(a, X),
      z = dot(a, F),
      y = dot(a, o.up),
      m = 0;
    const zm = -mix(0.8, 0.53, lim(x / 0.45, 0, 1));
    if (z < zm) {
      z = zm;
      m = 1;
    }
    if (x < -0.45) {
      x = -0.45;
      m = 1;
    }
    if (m) {
      const q = Math.sqrt(Math.max(0.01, 1 - z * z * (z === zm) - x * x * (x === -0.45))),
        l = Math.hypot(z === zm ? 0 : z, x === -0.45 ? 0 : x, y) || 1;
      y = ((y || -0.01) / l) * q;
      if (z !== zm) z *= q / l;
      if (x !== -0.45) x *= q / l;
      a = nor([0, 1, 2].map((i) => X[i] * x + o.up[i] * y + F[i] * z));
    }
    const d = dot(a, f);
    if (d < -0.766) {
      let p = sub(
        f,
        a.map((v) => v * d),
      );
      p = Math.hypot(...p) < 0.02 ? F : nor(p);
      f = nor([0, 1, 2].map((i) => a[i] * -0.766 + p[i] * 0.643));
    }
    return [a, f];
  }
  /* confere os dois braços e refaz as pernas com o tamanho certo, depois de qualquer mistura de poses */
  function confere(o, pernas) {
    for (const n of ['E', 'D']) poe(o, n, nor(sub(o['co' + n], o['om' + n])), nor(sub(o['ma' + n], o['co' + n])), 1);
    if (pernas) perna(o);
    return o;
  }
  function perna(o, alvo) {
    const k = o.k;
    for (const n of ['E', 'D']) {
      const H = o['qd' + n],
        T = alvo ? alvo[n] : o['to' + n],
        J = o['jo' + n],
        m = add(H, T).map((c) => c / 2),
        g = sub(J, m),
        [jo, to] = dobra(H, T, 0.45 * k, 0.44 * k, add(g, o.Fq, 0.05));
      o['jo' + n] = jo;
      o['to' + n] = to;
    }
    return o;
  }
  /* inclina o tronco como gente: metade no quadril e metade na coluna, com o quadril indo para trás para o peso continuar sobre os pés */
  function reclina(o, a, re = 0.16) {
    if (Math.abs(a) < 0.004) return o;
    const k = o.k,
      e = nor(cru(o.up, o.F)),
      R = (t) => {
        const c = Math.cos(t),
          s = Math.sin(t);
        return (v) => {
          const x = cru(e, v),
            d = dot(e, v) * (1 - c);
          return [0, 1, 2].map((i) => v[i] * c + x[i] * s + e[i] * d);
        };
      },
      A = R(a),
      M = R(a * 0.55),
      Fh = nor([o.F[0], 0, o.F[2]]),
      T = { E: o.toE, D: o.toD },
      P0 = o.peito,
      q = add(add(o.q, Fh, -Math.sin(a) * re * k), [0, 1, 0], -Math.abs(Math.sin(a)) * 0.03 * k),
      dq = sub(q, o.q),
      b = sub(P0, o.q),
      l = dot(b, o.upq),
      bq = o.upq.map((v) => v * 0.13 * k),
      bt = sub(b, bq),
      P1 = add(add(q, M(bq)), A(bt));
    for (const n of ['cab', 'omE', 'omD', 'coE', 'coD', 'maE', 'maD']) o[n] = add(P1, A(sub(o[n], P0)));
    o.peito = P1;
    o.q = q;
    o.qdE = add(o.qdE, dq);
    o.qdD = add(o.qdD, dq);
    o.up = A(o.up);
    o.F = A(o.F);
    o.upq = M(o.upq);
    o.Fq = M(o.Fq);
    o.olhar = R(a * 0.75)(o.olhar);
    return re ? perna(o, T) : o;
  }
  /* pulo com peso: dobra os joelhos, sai do chão com a queda livre de verdade (9,8 m/s²) e amortece na volta. n vai de 0 a 1 */
  const CICLO = 0.66,
    AR = 0.3;
  /* em pé ninguém fica parado: o quadril passa o peso de um pé para o outro, com os pés no lugar */
  function balanca(o, x, y) {
    const T = { E: o.toE, D: o.toD },
      k = o.k;
    for (const p of PT) if (!/^(jo|to)/.test(p)) o[p] = [o[p][0] + o.D[0] * x * k, o[p][1] - y * k, o[p][2] + o.D[2] * x * k];
    return perna(o, T);
  }
  function pula(o, t, n) {
    if (n <= 0.01) return o;
    const u = ((t % CICLO) + CICLO) % CICLO,
      ar = AR * Math.sqrt(n),
      ch = CICLO - ar;
    if (u < ch) {
      const d = 0.085 * n * Math.sin((Math.PI * u) / ch) * o.k,
        T = { E: o.toE, D: o.toD };
      for (const p of PT) if (!/^(jo|to)/.test(p)) o[p] = [o[p][0], o[p][1] - d, o[p][2]];
      return perna(o, T);
    }
    const v = u - ch,
      y = 4.9 * v * (ar - v),
      c = Math.sin((Math.PI * v) / ar);
    sobe(o, y);
    for (const p of ['E', 'D']) {
      o['pf' + p] = nor(add(o['pf' + p], [0, -1, 0], 0.75 * c));
      o['pu' + p] = nor(add(o['pu' + p], o.Fq, 0.6 * c));
    }
    return o;
  }
  /* leva a mão a um ponto do mundo; dica diz para onde o cotovelo aponta: [para fora, para cima, para a frente] */
  function abraca(o, n, alvo, w, dica = [0.4, -1, -0.15]) {
    if (w <= 0) return o;
    const k = o.k,
      X = n === 'E' ? o.D.map((v) => -v) : o.D,
      O = o['om' + n];
    let v = sub(alvo, O),
      l = Math.hypot(...v) || 0.01;
    const m = lim(l, 0.2 * k, 0.53 * k);
    v = v.map((c) => (c * m) / l);
    const g = [0, 1, 2].map((i) => X[i] * dica[0] + o.up[i] * dica[1] + o.F[i] * dica[2]),
      [c, h] = dobra(O, add(O, v), 0.28 * k, 0.27 * k, g);
    poe(o, n, nor(sub(c, O)), nor(sub(h, c)), w);
    const d = nor(sub(o['ma' + n], o['co' + n]));
    o['dm' + n] = nor(add(d, [0, -1, 0], 1.1 * w));
    return o;
  }
  /* braço não troca de posição num estalo: limita a velocidade do ombro (14 rad/s) e do cotovelo (18 rad/s). g guarda o último quadro, no referencial do tronco */
  function freia(o, g, dt) {
    const E = [o.D, o.up, o.F],
      loc = (v) => E.map((e) => dot(v, e)),
      mun = (v) => [0, 1, 2].map((i) => E[0][i] * v[0] + E[1][i] * v[1] + E[2][i] * v[2]),
      vai = (a, b, m) => {
        const c = lim(dot(a, b), -1, 1),
          t = Math.acos(c);
        if (t <= m) return b;
        const q = Math.sin(t);
        if (q < 0.02) return a;
        return nor(a.map((v, i) => (v * Math.sin(t - m)) / q + (b[i] * Math.sin(m)) / q));
      };
    for (const n of ['E', 'D']) {
      let a = loc(nor(sub(o['co' + n], o['om' + n]))),
        f = loc(nor(sub(o['ma' + n], o['co' + n])));
      const u = g[n];
      if (u && dt > 0 && dt < 0.1) {
        a = vai(u[0], a, 14 * dt);
        f = vai(u[1], f, 18 * dt);
      }
      g[n] = [a, f];
      poe(o, n, nor(mun(a)), nor(mun(f)), 1);
    }
    return o;
  }
  /* duas cabeças não ocupam o mesmo lugar: cada pescoço cede metade */
  function afasta(a, b, m = 0.3, q = 1) {
    const x = a.cab[0] - b.cab[0],
      z = a.cab[2] - b.cab[2],
      l = Math.hypot(x, z) || 0.01;
    if (l < m && Math.abs(a.cab[1] - b.cab[1]) < 0.3) {
      const d = (m - l) * q;
      anda(a, [(x / l) * d, 0, (z / l) * d]);
    }
    return a;
  }
  /* nenhuma mão atravessa o corpo do outro: ela contorna o tronco pelo lado de quem está com o braço */
  function contorna(a, b, m = 0.17) {
    const d = sub(b.peito, b.q),
      L = dot(d, d);
    for (const n of ['E', 'D']) {
      const p = a['ma' + n],
        t = lim(dot(sub(p, b.q), d) / L, 0, 1.12),
        e = add(b.q, d, t),
        v = sub(p, e),
        l = Math.hypot(...v),
        r = m * b.k;
      if (l < r) {
        const z = nor(add(v, nor(sub(a.peito, b.peito)), 0.08));
        abraca(a, n, add(e, z, r), 1, [0.4, -0.4, -0.4]);
      }
    }
    return a;
  }
  /* o rosto procura um ponto, até onde o pescoço de verdade gira (uns 60 graus) */
  function mira(o, alvo, w = 1) {
    const a = nor(sub(alvo, o.cab)),
      fr = dot(a, o.F),
      la = dot(a, o.D);
    const an = lim(Math.atan2(la, fr), -1.05, 1.05) * w * (fr < -0.5 ? 0.4 : 1),
      su = lim(dot(a, o.up), -0.6, 0.75) * w,
      al = add(
        add(
          o.F.map((c) => c * Math.cos(an)),
          o.D,
          Math.sin(an),
        ),
        o.up,
        su,
      );
    o.olhar = nor(
      add(
        o.olhar.map((c) => c * (1 - w)),
        al,
        w,
      ),
    );
    return o;
  }
  /* cabeça para o lado do pescoço (em metros, para a direita do corpo) */
  function cabeca(o, x, y = 0) {
    const k = o.k,
      B = add(o.peito, o.up, 0.13 * k),
      v = sub(o.cab, B),
      l = Math.hypot(...v);
    o.cab = add(B, nor(add(add(v, o.D, x * k), o.up, y * k)), l);
    return o;
  }
  /* transição entre dois esqueletos prontos, osso a osso */
  function funde(a, b, t) {
    if (t <= 0) return a;
    if (t >= 1) return b;
    const o = { k: b.k };
    for (const n in b) {
      const x = a[n],
        y = b[n];
      if (!Array.isArray(y)) continue;
      o[n] = x ? y.map((v, i) => mix(x[i], v, t)) : y;
    }
    for (const n of ['up', 'D', 'F', 'olhar', 'upq', 'Fq', 'pfE', 'pfD', 'puE', 'puD']) if (o[n]) o[n] = nor(o[n]);
    for (const n of ['fmE', 'fmD']) o[n] = (t > 0.5 ? b : a)[n];
    return o;
  }
  /* inclina o corpo inteiro na direção da aceleração, com os pés no lugar */
  function inclina(o, i) {
    if (!i || Math.abs(i[0]) + Math.abs(i[1]) < 0.004) return o;
    for (const n of PT) {
      const h = Math.max(0, o[n][1] - 0.08);
      o[n] = [o[n][0] + i[0] * h, o[n][1], o[n][2] + i[1] * h];
    }
    for (const n of ['up', 'upq']) o[n] = nor([o[n][0] + i[0], o[n][1], o[n][2] + i[1]]);
    return o;
  }
  /* comemorações: pernas do movimento capturado e mãos levadas ao gesto de cada jogador. Mãos em metros a partir do peito: [lado, alto, frente, peso] */
  const S = (t) => {
      t = lim(t, 0, 1);
      return t * t * (3 - 2 * t);
    },
    para = (t, v, a, b) => v * (1 - S((t - a) / (b - a)));
  /* braços por direção, e não por ponto: [braço, antebraço, peso], cada um em [para fora, para cima, para a frente]. Assim o cotovelo dobra como numa corrida e a mão não persegue nada */
  /* pista de gesto lida no vídeo: [[tempo, braço esquerdo, braço direito, peso]], com cada braço em [braço, antebraço]; null deixa o braço solto na corrida */
  const BAIXO = [
    [0.28, -0.93, 0.05],
    [0.1, -0.75, 0.55],
  ];
  function pista(t, K) {
    let i = 0;
    while (i < K.length - 1 && t >= K[i + 1][0]) i++;
    const a = K[i],
      b = K[Math.min(i + 1, K.length - 1)],
      u = a === b ? 1 : S((t - a[0]) / (b[0] - a[0])),
      um = (j) => {
        const x = a[j],
          y = b[j];
        if (!x && !y) return null;
        const X = x || y,
          Y = y || x;
        return [0, 1].map((q) => X[q].map((v, c) => mix(v, Y[q][c], u))).concat(mix(x ? 1 : 0, y ? 1 : 0, u));
      };
    const t0 = t < K[0][0] ? 0 : 1;
    return { be: t0 && um(1), bd: t0 && um(2) };
  }
  const FESTAS = {
    /* padrão de videogame, para quando nenhum vídeo mostra o gesto: corre com o punho erguido, para diante da torcida, ergue os dois braços e abre */
    padrao: (t) => {
      const x = t - 3.3,
        s = 0.1 * Math.sin(t * 8);
      return {
        mD: t < 3.4 ? 'punho' : 'aberta',
        mE: t > 3.3 ? 'aberta' : '',
        v: para(t, 6.5, 2.7, 3.4),
        ergue: 0.3 * S(t / 0.3),
        ...pista(t, [
          [0.2, null, null],
          [
            0.55,
            null,
            [
              [0.42, 0.74, 0.4 + s],
              [-0.04, 1, 0.14],
            ],
          ],
          [
            2.7,
            null,
            [
              [0.42, 0.74, 0.4 + s],
              [-0.04, 1, 0.14],
            ],
          ],
          [3.3, BAIXO, BAIXO],
          [
            3.7,
            [
              [0.5, 0.72 + s * 0.4, 0.38],
              [0.02, 0.98, 0.18],
            ],
            [
              [0.5, 0.72 + s * 0.4, 0.38],
              [0.02, 0.98, 0.18],
            ],
          ],
          [
            4.9,
            [
              [0.5, 0.72 + s * 0.4, 0.38],
              [0.02, 0.98, 0.18],
            ],
            [
              [0.5, 0.72 + s * 0.4, 0.38],
              [0.02, 0.98, 0.18],
            ],
          ],
          [
            5.4,
            [
              [0.8, -0.3, 0.45],
              [0.8, 0.1, 0.6],
            ],
            [
              [0.8, -0.3, 0.45],
              [0.8, 0.1, 0.6],
            ],
          ],
        ]),
      };
    },
    fiel: (t, f) => ({
      mD: 'punho',
      v: para(t, 6.6, 2.8, 3.5),
      bd: [[0.42, 0.74, 0.35 + 0.12 * Math.sin(t * 8)], [-0.06, 1, 0.12], 0.95 * S((t - 0.35) / 0.3)],
      be: [...BAIXO, 0.9 * S((t - 3.2) / 0.4)],
    }),
    braços: (t, f) => ({ v: para(t, 6.4, 2.6, 3.3), ...asas(t, f, S(t / 0.4) * (1 - S((t - 3) / 0.4))) }),
    /* medidos quadro a quadro nos vídeos (leitor de pose): Love com o tronco 37 graus à frente e os braços a 95 e 70 graus; Ronaldo só trota, tronco a 7 graus e cotovelos dobrados */
    /* Yuri, final de 2025: para ao lado da bandeirinha, abre o braço direito, leva a mão à boca, abre de novo, cruza, aponta para os companheiros e ergue o punho */
    yuri: (t) => {
      const x = t - 2.95;
      return {
        mD: x > 1.75 && x < 2.75 ? 'dedo' : x > 2.75 && x < 3.5 ? 'punho' : x > 0.2 && x < 1.6 ? 'aberta' : '',
        v: para(t, 6.4, 2.3, 3),
        ergue: 0.35 * S(x / 0.3),
        ...pista(x, [
          [-0.3, null, null],
          [0.05, BAIXO, BAIXO],
          [
            0.4,
            BAIXO,
            [
              [0.62, -0.5, 0.55],
              [0.95, 0, 0.3],
            ],
          ],
          [
            0.66,
            BAIXO,
            [
              [0.3, -0.42, 0.85],
              [-0.52, 0.84, 0.12],
            ],
          ],
          [0.95, BAIXO, BAIXO],
          [
            1.25,
            [
              [0.8, -0.55, 0.2],
              [0.45, -0.6, 0.65],
            ],
            [
              [0.8, -0.4, 0.42],
              [0.9, 0.12, 0.42],
            ],
          ],
          [
            1.5,
            [
              [0.4, -0.65, 0.62],
              [-0.1, -0.3, 0.95],
            ],
            [
              [0.05, -0.4, 0.9],
              [-0.55, 0.4, 0.72],
            ],
          ],
          [1.75, BAIXO, BAIXO],
          [
            2.05,
            BAIXO,
            [
              [0.12, -0.04, 1],
              [0.02, 0.05, 1],
            ],
          ],
          [
            2.6,
            BAIXO,
            [
              [0.12, -0.02, 1],
              [0.04, 0.06, 1],
            ],
          ],
          [
            2.85,
            BAIXO,
            [
              [0.78, -0.2, 0.5],
              [-0.1, 0.95, 0.28],
            ],
          ],
          [
            3.25,
            BAIXO,
            [
              [0.78, -0.15, 0.5],
              [-0.05, 0.97, 0.2],
            ],
          ],
          [
            3.6,
            [
              [0.72, -0.45, 0.5],
              [0.55, 0.05, 0.82],
            ],
            [
              [0.72, -0.45, 0.5],
              [0.55, 0.05, 0.82],
            ],
          ],
        ]),
      };
    },
    /* Guerrero, 2012: corre gritando, de peito aberto e braços da própria corrida; no meio dos reservas leva o dedo à boca e aponta para cima */
    guerrero: (t) => {
      const x = t - 3.5;
      return {
        mD: x > 0.2 ? 'dedo' : t > 0.3 ? 'punho' : '',
        mE: x > 1.2 ? 'dedo' : t > 0.3 ? 'punho' : '',
        v: para(t, 6.8, 2.7, 3.4),
        tomba: -0.09 * S(t / 0.5),
        ergue: 0.55 * S(t / 0.4),
        ...pista(x, [
          [0, null, null],
          [
            0.45,
            [
              [0.45, -0.6, 0.65],
              [0.12, 0.82, 0.5],
            ],
            [
              [0.3, -0.45, 0.8],
              [-0.5, 0.84, 0.18],
            ],
          ],
          [
            1,
            [
              [0.45, -0.55, 0.68],
              [0.12, 0.86, 0.45],
            ],
            [
              [0.3, -0.42, 0.82],
              [-0.5, 0.85, 0.15],
            ],
          ],
          [
            1.5,
            [
              [0.4, 0.35, 0.75],
              [0.02, 0.98, 0.16],
            ],
            [
              [0.4, 0.35, 0.75],
              [0.02, 0.98, 0.16],
            ],
          ],
          [
            2.6,
            [
              [0.42, 0.42, 0.7],
              [0, 0.99, 0.1],
            ],
            [
              [0.42, 0.42, 0.7],
              [0, 0.99, 0.1],
            ],
          ],
        ]),
      };
    },
    /* Liedson, 2011: dá a volta por trás do gol, leva a mão ao rosto e abre os braços para o grupo */
    liedson: (t) => ({
      v: para(t, 5.4, 3, 3.8),
      ...pista(t, [
        [1.7, null, null],
        [
          2.05,
          null,
          [
            [0.42, -0.3, 0.82],
            [-0.5, 0.85, 0.1],
          ],
        ],
        [
          2.6,
          null,
          [
            [0.42, -0.3, 0.82],
            [-0.5, 0.85, 0.1],
          ],
        ],
        [2.95, null, BAIXO],
        [3.3, null, null],
        [
          3.8,
          [
            [0.68, -0.5, 0.55],
            [0.35, 0.08, 0.93],
          ],
          [
            [0.68, -0.5, 0.55],
            [0.35, 0.08, 0.93],
          ],
        ],
      ]),
    }),
    /* Love, 2019: mão na cabeça, braços bem abertos e depois para a frente, chamando a torcida */
    love: (t, f) => {
      const w = S(t / 0.35) * (1 - S((t - 3) / 0.4)),
        y = 0.04 * Math.sin(f);
      return {
        v: para(t, 6.4, 2.7, 3.5),
        tomba: 0.3 * w * (1 - S((t - 1.6) / 0.5)),
        ergue: S(t / 0.35),
        ...pista(t, [
          [0, null, null],
          [
            0.35,
            [
              [0.88, 0.05 + y, 0.15],
              [0.97, 0.05, 0.1],
            ],
            [
              [0.92, -0.25 - y, 0.1],
              [0.9, -0.1, 0.4],
            ],
          ],
          [
            1,
            [
              [0.88, 0.05 - y, 0.15],
              [0.97, 0.05, 0.1],
            ],
            [
              [0.92, -0.25 + y, 0.1],
              [0.9, -0.1, 0.4],
            ],
          ],
          [
            1.3,
            [
              [0.82, 0.3, 0.35],
              [-0.7, 0.7, 0.02],
            ],
            [
              [0.8, -0.5, 0.3],
              [0.85, -0.1, 0.5],
            ],
          ],
          [
            1.65,
            [
              [0.82, 0.32, 0.35],
              [-0.7, 0.7, 0.02],
            ],
            [
              [0.8, -0.5, 0.3],
              [0.85, -0.1, 0.5],
            ],
          ],
          [
            2,
            [
              [0.92, 0.22, 0.3],
              [0.8, 0.48, 0.35],
            ],
            [
              [0.85, 0.1, 0.45],
              [0.7, 0.45, 0.55],
            ],
          ],
          [
            2.5,
            [
              [0.92, 0.22, 0.3],
              [0.8, 0.48, 0.35],
            ],
            [
              [0.85, 0.1, 0.45],
              [0.7, 0.45, 0.55],
            ],
          ],
          [
            2.9,
            [
              [0.66, -0.2, 0.72],
              [0.4, 0.3, 0.87],
            ],
            [
              [0.66, -0.2, 0.72],
              [0.4, 0.3, 0.87],
            ],
          ],
          [
            4,
            [
              [0.66, -0.25, 0.7],
              [0.4, 0.25, 0.88],
            ],
            [
              [0.66, -0.25, 0.7],
              [0.4, 0.25, 0.88],
            ],
          ],
        ]),
      };
    },
    /* Jô, 2017: sai trotando com um sorriso, cotovelos dobrados, olha para o gramado, e no fim pula na direção dos reservas com o braço direito erguido */
    jo: (t) => {
      const x = t - 3.25,
        u = x / 0.62,
        w = S((x + 0.12) / 0.16) * (1 - S((x - 0.5) / 0.18));
      return {
        mD: x > -0.2 ? 'punho' : '',
        mE: x > 0.5 ? 'aberta' : '',
        v: t < 3.3 ? 4.9 : 4.9 * (1 - S((t - 3.3) / 0.65)),
        ergue: t < 1.9 || t > 2.5 ? 0.3 : -0.1,
        y: u > 0 && u < 1 ? 0.42 * 4 * u * (1 - u) : 0,
        ...pista(t, [
          [2.95, null, null],
          [
            3.25,
            [
              [0.7, -0.68, 0.2],
              [0.5, -0.6, 0.62],
            ],
            [
              [0.72, 0.3, 0.45],
              [-0.45, 0.8, 0.35],
            ],
          ],
          [
            3.55,
            [
              [0.72, -0.62, 0.2],
              [0.6, -0.5, 0.62],
            ],
            [
              [0.5, 0.78, 0.3],
              [-0.05, 0.98, 0.2],
            ],
          ],
          [
            4,
            [
              [0.5, 0.55, 0.6],
              [0.1, 0.9, 0.42],
            ],
            [
              [0.45, 0.75, 0.45],
              [0, 0.97, 0.22],
            ],
          ],
          [
            5,
            [
              [0.5, 0.55, 0.6],
              [0.1, 0.9, 0.42],
            ],
            [
              [0.45, 0.75, 0.45],
              [0, 0.97, 0.22],
            ],
          ],
          [
            5.6,
            BAIXO,
            [
              [0.42, 0.7, 0.5],
              [-0.05, 0.97, 0.2],
            ],
          ],
        ]),
        voo: w > 0 && { w, tomba: 0.05, E: [-0.12, 0.12, -0.24], D: [0.12, 0.34, 0.14] },
      };
    },
    peitoaberto: (t, f) => {
      const w = S(t / 0.35) * (1 - S((t - 3) / 0.4));
      return {
        v: para(t, 6.4, 2.6, 3.3),
        tomba: 0.36 * w,
        ergue: w,
        be: [[0.86, 0.02 + 0.03 * Math.sin(f), 0.12], [0.97, 0.05, 0.1], w],
        bd: [[0.93, -0.3 + 0.03 * Math.cos(f), 0.1], [0.9, -0.12, 0.4], w],
      };
    },
    trote: (t) => ({
      v: para(t, 3.6, 2.9, 3.6),
      ergue: 0.3,
      ...pista(t, [
        [3.2, null, null],
        [
          3.9,
          [
            [0.78, -0.42, 0.46],
            [0.8, -0.12, 0.58],
          ],
          [
            [0.78, -0.42, 0.46],
            [0.8, -0.12, 0.58],
          ],
        ],
      ]),
    }),
    /* Memphis, 2025: sai do gol correndo de braços dobrados, leva os indicadores aos ouvidos ainda andando, para, fecha os olhos e fica (a marca registrada dele) */
    ouvidos2: (t) => {
      const x = t - 3.4,
        w = S((t - 2.15) / 0.34);
      return {
        v: t < 2 ? 6.3 : mix(6.3, 1.5, S((t - 2) / 0.8)) * (1 - S((t - 3.1) / 0.45)),
        cab: w,
        fecha: t > 2.9,
        tomba: 0.05 + 0.07 * S((t - 2.8) / 0.5) * (1 - 0.8 * S((t - 4.4) / 0.7)) + 0.018 * Math.sin(t * 2.1) * S(x / 0.3),
        ergue: -0.16 * S((t - 2.8) / 0.5) + 0.3 * S((t - 4.4) / 0.7),
      };
    },
    dedo: (t) => ({
      mD: 'dedo',
      v: mix(4.6, 3.2, S(t / 3)),
      bd: [[0.4, 0.86, 0.2 + 0.08 * Math.sin(t * 9)], [-0.05, 1, 0.08], S(t / 0.4)],
    }),
    abertos: (t, f) => ({ v: mix(4.4, 3.4, S(t / 3)), ...asas(t, f, S(t / 0.45)) }),
    abertos2: (t, f) => ({ v: para(t, 6.4, 2.7, 3.4), ...asas(t, f, S(t / 0.45)) }),
    largos: (t, f) => ({ v: para(t, 4.4, 1.9, 2.7), ...asas(t, f, S(t / 0.45) * (1 - S((t - 2.4) / 0.4)), -0.2) }),
    ouvidos: (t) => ({ v: para(t, 3.6, 0.4, 1.1), cab: S((t - 0.8) / 0.35), fecha: t > 1.35 }),
    atirador: (t) => {
      const f = t - 1.25,
        u = f > 0 ? (f * 2.4) % 1 : 0,
        r = f > 0 ? Math.max(0, 1 - u * 4) * 0.07 : 0,
        w = S((t - 0.85) / 0.3);
      return { v: para(t, 3.8, 0.4, 1.1), e: [-0.06, 0.04 + r, 0.5 - r, w], d: [0.12, 0.02 + r, 0.3 - r, w] };
    },
    /* salto lido no vídeo de 2025: sobe o joelho direito, tira o outro pé do chão e acerta o meio do mastro com a sola, no ar.
    Os braços ficam baixos, com o cotovelo dobrado, e só abrem um pouco para equilibrar */
    bandeirinha: (t) => {
      const u = (t - 1.3) / 0.62,
        w = S((t - 1.14) / 0.16) * (1 - S((t - 1.84) / 0.2)),
        x = S((t - 1.4) / 0.2),
        b = S((t - 1.05) / 0.2) * (1 - S((t - 1.95) / 0.35));
      return {
        v: t < 1.5 ? mix(6.4, 3.6, S((t - 1.2) / 0.2)) : 3.6 * (1 - S((t - 1.5) / 0.5)),
        chuta: 1.62,
        volta: t > 2.1,
        y: u > 0 && u < 1 ? 0.46 * 4 * u * (1 - u) : 0,
        be: [[0.55, -0.72, mix(-0.1, 0.3, x)], [0.25, mix(-0.25, 0.05, x), 0.9], b],
        bd: [[0.6, -0.7, mix(0.25, -0.2, x)], [0.35, mix(0.1, -0.35, x), 0.85], b],
        voo: w > 0 && {
          w,
          tomba: 0.3 * x,
          E: [-0.12, mix(0.1, 0.3, x), mix(-0.16, -0.34, x)],
          D: [0.12, mix(0.62, 0.66, x), mix(0.16, 0.84, x)],
        },
      };
    },
    /* sai curvado, abre os braços e grita; ajoelha, baixa a cabeça, o time ajoelha em volta e todos levantam (lido no vídeo de 2005) */
    ajoelha: (t, f) => ({
      v: t < 1.2 ? 5 : 5 * Math.exp(-(t - 1.2) * 2.6),
      joelho: S((t - 1.55) / 0.4),
      tomba:
        0.3 * S(t / 0.25) * (1 - S((t - 0.5) / 0.35)) -
        0.16 * S((t - 0.55) / 0.3) * (1 - S((t - 1.75) / 0.3)) +
        0.16 * S((t - 1.9) / 0.5),
      ...pista(t, [
        [0.45, null, null],
        [
          0.8,
          [
            [0.95, -0.12, 0.15],
            [0.95, -0.12, 0.2],
          ],
          [
            [0.62, -0.5, 0.6],
            [0.8, -0.25, 0.5],
          ],
        ],
        [
          1.7,
          [
            [0.95, -0.05, 0.1],
            [0.97, 0, 0.12],
          ],
          [
            [0.55, -0.5, 0.66],
            [0.72, -0.2, 0.65],
          ],
        ],
        [
          2.2,
          [
            [0.45, -0.72, 0.52],
            [-0.15, -0.05, 0.98],
          ],
          [
            [0.45, -0.72, 0.52],
            [-0.15, -0.05, 0.98],
          ],
        ],
      ]),
    }),
    /* corre um pouco, se joga de bruços no gramado e levanta para receber o time */
    deitado: (t) => {
      const b = S((t - 2.3) / 0.5);
      return {
        be: [[0.62, 0.78, -0.02], [-0.86, 0.5, -0.1], b],
        bd: [[0.66, 0.75, -0.04], [-0.93, 0.3, -0.16], b],
        v: para(t, 3.4, 1.2, 2),
        m: 'caif',
        mt: lim(t - 1.25, 0, dur('caif') - 0.002),
        w: S((t - 1.2) / 0.25),
      };
    },
    vibra: (t) => ({ v: para(t, 4, 0.5, 1.1), m: 'festona', mt: Math.max(0, t - 0.8), w: S((t - 0.8) / 0.35) }),
    joelhos: (t, f) => ({
      v: t < 0.6 ? 4.8 : 4.4 * Math.exp(-(t - 0.6) * 2.2),
      joelho: S((t - 0.55) / 0.22),
      ...asas(t, f, S((t - 0.5) / 0.3), 0.1),
    }),
    soco: (t) => {
      const u = Math.abs(Math.sin(Math.max(0, t - 0.3) * 4.6));
      return {
        mD: 'punho',
        v: para(t, 4.2, 0.8, 1.7),
        bd: [[0.4, mix(-0.55, 0.6, u), 0.45], [mix(0.1, -0.1, u), mix(0.35, 1, u), mix(0.9, 0.25, u)], S(t / 0.3)],
        m: 'festa',
        w: S((t - 1.6) / 0.4) * 0.7,
      };
    },
  };
  /* braços abertos de quem corre: caídos uns 25 graus, cotovelo dobrado e balanço no ritmo da passada */
  function asas(t, f = 0, w = 1, alto = 0) {
    const s = Math.sin(Math.PI * f),
      l = (n) => [
        [0.84, -0.34 + alto + 0.12 * s * n, 0.2 - 0.16 * s * n],
        [0.7, 0.2 + alto * 0.6 + 0.1 * s * n, 0.62 - 0.1 * s * n],
        w,
      ];
    return { be: l(-1), bd: l(1) };
  }
  /* companheiros: palmas, punho erguido, braços abertos; ajoelhados, as mãos vão para a frente ou para a cabeça */
  const REAGE = {
    palmas: (t) => {
      const a = 0.5 - 0.5 * Math.cos(t * 14),
        b = [
          [0.16, -0.86, 0.46],
          [mix(-0.62, -0.24, a), 0.42, 0.72],
        ];
      return [b, b];
    },
    punho: (t) => {
      const a = 0.5 - 0.5 * Math.cos(t * 6);
      return [
        BAIXO,
        [
          [0.42, mix(0.5, 0.8, a), 0.4],
          [-0.05, 1, 0.12],
        ],
      ];
    },
    abertos: (t) => {
      const a = 0.12 * Math.sin(t * 5),
        b = [
          [0.6, -0.76, 0.22],
          [0.62, 0.3 + a, 0.7],
        ];
      return [b, b];
    },
    alto: (t) => {
      const a = 0.1 * Math.sin(t * 7),
        b = [
          [0.45, 0.75 + a, 0.35],
          [0.08, 1, 0.1],
        ];
      return [b, b];
    },
    /* quem levou o gol: mãos na cintura */ cintura: (t) => {
      const a = 0.02 * Math.sin(t * 1.7),
        b = [
          [0.66, -0.7, -0.28 + a],
          [-0.66, -0.66, 0.36],
        ];
      return [b, b];
    },
    frente: () => {
      const b = [
        [0.32, -0.55, 0.77],
        [-0.05, 0.1, 0.99],
      ];
      return [b, b];
    },
    cabeca: () => {
      const b = [
        [0.78, 0.35, 0.4],
        [-0.8, 0.6, 0.02],
      ];
      return [b, b];
    },
    solto: () => [BAIXO, BAIXO],
    /* pede toque no braço: um braço no alto e a outra mão batendo nele */ reclama: (t) => {
      const a = 0.08 * Math.sin(t * 9);
      return [
        [
          [0.3, 0.92, 0.2],
          [0.05, 0.99, 0.12],
        ],
        [
          [-0.1 + a, 0.35, 0.93],
          [-0.72, 0.55 + a, 0.42],
        ],
      ];
    },
  };
  function gesto(s, be, bd) {
    for (const [n, b, x] of [
      ['E', be, -1],
      ['D', bd, 1],
    ])
      if (b && (b[2] ?? 1) > 0.01) {
        const g = (v) => nor([0, 1, 2].map((i) => s.D[i] * v[0] * x + s.up[i] * v[1] + s.F[i] * v[2]));
        poe(s, n, g(b[0]), g(b[1]), b[2] ?? 1);
      }
    return s;
  }
  /* forma da mão em cada gesto: [esquerda, direita]; sem nome aqui, os dedos ficam soltos */
  const MAO = {
    palmas: ['aberta', 'aberta'],
    abertos: ['aberta', 'aberta'],
    alto: ['aberta', 'aberta'],
    cabeca: ['aberta', 'aberta'],
    punho: ['solta', 'punho'],
    reclama: ['aberta', 'aberta'],
  };
  const reage = (k, id, t, w) => {
    const [a, b] = REAGE[id](t);
    if (w > 0.3 && MAO[id]) [k.fmE, k.fmD] = MAO[id];
    return gesto(k, [...a, w], [...b, w]);
  };
  /* indicadores nos ouvidos, a marca registrada de Memphis: cotovelos abertos e altos, punhos ao lado da cabeça e a ponta do dedo encostada na orelha.
   A mão é que manda: primeiro a ponta do dedo, depois o punho, e o braço se dobra até lá */
  const PONTA = [0.0353, -0.0956, 0.1752],
    DEDO = [0.0483, -0.632, 0.7735],
    PALMA = [-0.7933, -0.6048, -0.0697];
  function ouvido(o, w) {
    if (w <= 0) return o;
    const k = o.k,
      L = nor(cru(o.up, o.olhar)).map((v) => -v),
      cu = nor(
        cru(
          L.map((v) => -v),
          o.olhar,
        ),
      ),
      F = o.olhar,
      up = dot(cu, o.up) < 0 ? cu.map((v) => -v) : cu,
      ort = (a, b) => nor(add(a, b, -dot(a, b)));
    for (const [n, s] of [
      ['E', -1],
      ['D', 1],
    ]) {
      const m = (v) => [0, 1, 2].map((i) => L[i] * s * v[0] + up[i] * v[1] + F[i] * v[2]),
        f = nor(m([-0.86, 0.34, -0.38])),
        p = ort(m([0, -0.75, 0.65]), f),
        x = n === 'E' ? 1 : -1,
        f0 = nor([DEDO[0] * x, DEDO[1], DEDO[2]]),
        p0 = ort([PALMA[0] * x, PALMA[1], PALMA[2]], f0),
        c0 = cru(p0, f0),
        c = cru(p, f),
        T = [PONTA[0] * x, PONTA[1], PONTA[2]],
        a = dot(T, p0),
        b = dot(T, f0),
        d = dot(T, c0),
        orelha = add(o.cab, m([0.088, -0.012, -0.02]), k),
        pu = orelha.map((v, i) => v - (p[i] * a + f[i] * b + c[i] * d) * k),
        X = n === 'E' ? o.D.map((v) => -v) : o.D,
        [co, ma] = dobra(
          o['om' + n],
          pu,
          0.28 * k,
          0.27 * k,
          [0, 1, 2].map((i) => X[i] + o.up[i] * 0.12 + o.F[i] * 0.3),
        );
      poe(o, n, nor(sub(co, o['om' + n])), nor(sub(ma, co)), w);
      o['h' + n] = { f, n: p, w };
      if (w > 0.25) o['fm' + n] = 'dedo';
    }
    return o;
  }
  /* esqueleto da comemoração no tempo t; f é a passada acumulada */
  function festeja(id, t, f, pos, ang, alt) {
    const r = FESTAS[id](t, f);
    let p = passada(f, r.v);
    const vv = !r.w && !r.joelho && !r.voo && t > 1.2 ? 0.4 * (1 - S(r.v / 0.8)) : 0;
    if (vv > 0.01) p = mistura(p, le('festa', t % dur('festa'), 0), vv);
    if (r.w) p = mistura(p, le(r.m, (r.mt ?? t) % dur(r.m), 0), r.w);
    const o = corpo(p, pos, ang, alt),
      k = o.k,
      F = o.F,
      D = o.D,
      h = (n) => add(add(add(o.peito, D, n[0] * k), o.up, n[1] * k), F, n[2] * k),
      op = {};
    if (r.e) op.e = [...h(r.e), r.e[3]];
    if (r.d) op.d = [...h(r.d), r.d[3]];
    let s = corpo(p, pos, ang, alt, op);
    gesto(s, r.be, r.bd);
    if (r.mE) s.fmE = r.mE;
    if (r.mD) s.fmD = r.mD;
    if (r.voo) s = salta(s, pos, ang, r.voo);
    if (r.joelho) s = ajoelha(s, pos, ang, r.joelho);
    if (r.tomba) reclina(s, r.tomba, r.joelho ? 0.05 : 0);
    if (r.ergue) mira(s, [pos[0] + Math.sin(ang) * 9, 2.4, pos[2] + Math.cos(ang) * 9], r.ergue);
    if (r.y) sobe(s, r.y);
    confere(s);
    if (r.cab) {
      ouvido(s, r.cab);
      if (r.fecha) s.fecha = 1;
    }
    return { o: s, r };
  }
  /* ajoelhado: canela deitada, peito do pé no gramado e quadril acima dos joelhos. meio: um pé na frente, apoiado */
  function ajoelha(s, pos, ang, w, meio) {
    const k = s.k,
      G = [Math.sin(ang), 0, Math.cos(ang)],
      L = [-G[2], 0, G[0]],
      q = add([pos[0], 0.49 * k, pos[2]], G, -0.04 * k),
      a = { ...s },
      dq = sub(q, s.q);
    for (const n of ['q', 'peito', 'cab', 'omE', 'omD', 'coE', 'coD', 'maE', 'maD']) a[n] = add(s[n], dq);
    for (const [n, l] of [
      ['E', -1],
      ['D', 1],
    ]) {
      const H = (a['qd' + n] = add(q, L, l * 0.1 * k)),
        J = add(add([pos[0], 0.075 * k, pos[2]], L, l * 0.15 * k), G, 0.127 * k);
      if (meio && n === meio) {
        const T = add(add([pos[0], 0.078 * k, pos[2]], L, l * 0.15 * k), G, 0.33 * k),
          [jo, to] = dobra(H, T, 0.45 * k, 0.44 * k, add([0, 1, 0], G, 0.4));
        a['jo' + n] = jo;
        a['to' + n] = to;
        a['pf' + n] = G;
        a['pu' + n] = [0, 1, 0];
      } else {
        a['jo' + n] = J;
        a['to' + n] = add(add(J, G, -0.438 * k), L, l * 0.02 * k);
        a['pf' + n] = nor(add([0, -0.3, 0], G, -1));
        a['pu' + n] = nor(add([0, -1, 0], G, 0.3));
      }
    }
    return w < 1 ? perna(funde(s, a, w)) : a;
  }
  /* pernas no ar: cada tornozelo vai a um ponto [lado, alto, frente] e o tronco tomba para trás */
  function salta(s, pos, ang, { w, tomba, E, D }) {
    const k = s.k,
      G = [Math.sin(ang), 0, Math.cos(ang)],
      L = [-G[2], 0, G[0]],
      a = { ...s };
    for (const n of ['peito', 'cab', 'omE', 'omD', 'coE', 'coD', 'maE', 'maD'])
      a[n] = add(s[n], G, -tomba * Math.max(0, s[n][1] - s.q[1]));
    for (const n of ['up', 'upq']) a[n] = nor(add(s[n], G, -tomba));
    for (const [n, p] of [
      ['E', E],
      ['D', D],
    ]) {
      const T = add(add([pos[0], p[1] * k, pos[2]], L, p[0] * k), G, p[2] * k),
        [jo, pe] = dobra(s['qd' + n], T, 0.45 * k, 0.44 * k, add([0, 0.6, 0], G, 1)),
        c = nor(sub(pe, jo));
      a['jo' + n] = jo;
      a['to' + n] = pe;
      a['pu' + n] = c.map((v) => -v);
      a['pf' + n] = nor(add([0, 0.9, 0], G, n === 'D' ? 0.55 : 0.2).map((v, i) => v - c[i] * 0));
    }
    return funde(s, a, w);
  }
  return {
    perna,
    gesto,
    reage,
    curva,
    reclina,
    pula,
    balanca,
    cabeca,
    confere,
    freia,
    afasta,
    contorna,
    mira,
    abraca,
    planta,
    solta: () => {
      AP = new Map();
    },
    inclina,
    funde,
    FESTAS,
    festeja,
    ajoelha,
    le,
    mistura,
    tronco,
    passada,
    passos,
    corpo,
    espelha,
    dur,
    toque,
    anda,
    sobe,
    PT,
  };
})();
if (typeof module !== 'undefined') module.exports = Mov;
