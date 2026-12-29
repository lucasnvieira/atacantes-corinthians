const V = 'imagens/',
  PT = 'imagens/',
  CO = 'imagens/2026-12-25_print_rodada3_';
/* esqueleto de palitos, para comparar movimentos */
const OSSOS = [
  ['q', 'peito'],
  ['peito', 'cab'],
  ['omE', 'omD'],
  ['omE', 'coE'],
  ['coE', 'maE'],
  ['omD', 'coD'],
  ['coD', 'maD'],
  ['qdE', 'qdD'],
  ['qdE', 'joE'],
  ['joE', 'toE'],
  ['qdD', 'joD'],
  ['joD', 'toD'],
];
function palito(o, x, y, e, rot, cor = BR) {
  const p = (v) => [x + (v[0] * Math.cos(rot) + v[2] * Math.sin(rot)) * e, y - v[1] * e];
  g.save();
  g.lineCap = 'round';
  g.strokeStyle = cor;
  for (const [a, b] of OSSOS) {
    if (!o[a] || !o[b]) continue;
    const A = p(o[a]),
      B2 = p(o[b]);
    g.lineWidth = e * (/q|jo/.test(a) ? 0.1 : 0.075);
    g.beginPath();
    g.moveTo(...A);
    g.lineTo(...B2);
    g.stroke();
  }
  g.fillStyle = cor;
  const c0 = p(o.cab);
  g.beginPath();
  g.arc(c0[0], c0[1], e * 0.12, 0, 7);
  g.fill();
  for (const n of ['coE', 'coD', 'maE', 'maD', 'joE', 'joD', 'toE', 'toD']) {
    const q = p(o[n]);
    g.fillStyle = VE;
    g.beginPath();
    g.arc(q[0], q[1], e * 0.045, 0, 7);
    g.fill();
  }
  g.restore();
}
/* mapa de cima do lance, no tempo do filme */
const LAN = {};
function mapa(i, s, x, y, w, h, foco) {
  if (!LAN[i]) {
    const q = Regras.lanceHist(i, Regras.DIF.facil);
    LAN[i] = Lances.abre(i, q, 1.8, 'x');
  }
  const l = LAN[i],
    zt = foco || 26,
    xt = (zt * w) / h / 2,
    X = (a) => x + w / 2 + ((a / xt) * w) / 2,
    Y = (z) => y + 26 + (z / zt) * (h - 40);
  g.save();
  g.beginPath();
  g.roundRect(x, y, w, h, 18);
  g.clip();
  ret(x, y, w, h, '#17301b');
  for (let k = 0; k < 8; k++) if (k % 2) ret(x, Y(k * 5.5), w, Y(5.5) - Y(0), '#1a3720');
  g.strokeStyle = 'rgba(255,255,255,.75)';
  g.lineWidth = 3;
  g.strokeRect(X(-20.16), Y(0), X(20.16) - X(-20.16), Y(16.5) - Y(0));
  g.strokeRect(X(-9.16), Y(0), X(9.16) - X(-9.16), Y(5.5) - Y(0));
  g.beginPath();
  g.moveTo(x, Y(0));
  g.lineTo(x + w, Y(0));
  g.stroke();
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(X(-3.66), Y(0));
  g.lineTo(X(3.66), Y(0));
  g.stroke();
  const RO = [],
    ch = new Set(l.d.bola.map((b) => b[1])),
    nm = (n, p, cor, ct) => {
      const a = X(p[0]),
        b = Y(p[1]);
      g.fillStyle = cor;
      g.beginPath();
      g.arc(a, b, 13, 0, 7);
      g.fill();
      g.strokeStyle = ct;
      g.lineWidth = 3;
      g.stroke();
      if (n) RO.unshift([n, a, b]);
    };
  for (const a of l.A) if (a.lado === 'r') nm('', a.em(s).p, COR[i][0], COR[i][1]);
  for (const a of l.A) if (a.lado === 'c') nm(ch.has(a.nome) ? a.nome : '', a.em(s).p, '#fff', '#111');
  nm('', [l.d.caido ? l.d.caido.x : 0, l.d.caido ? 1 : 0.6], '#f2c230', '#111');
  nm(Regras.HIST[i].n, l.Es.ator.em(Math.min(s, -l.Es.ct)).p, VE, '#fff');
  const PO = [];
  for (const [n, a, b] of RO) {
    const L = n.length * 13;
    for (const dy of [-22, 40]) {
      if (PO.some((q) => Math.abs(q[0] - a) < (q[2] + L) / 2 + 8 && Math.abs(q[1] - b - dy) < 27)) continue;
      PO.push([a, b + dy, L]);
      tx(n, a, b + dy, { t: 25, al: 'center', cor: '#fff' });
      break;
    }
  }
  const b = l.bola(Math.min(s, 0));
  let bx = b[0],
    bz = b[2];
  if (s > 0) {
    const k = L(s / 0.6);
    bx = M(b[0], b[0] > 0 ? -2 : 2, k);
    bz = M(b[2], 0, k);
  }
  g.fillStyle = '#fff';
  g.strokeStyle = '#000';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(X(bx), Y(bz), 10 + b[1] * 3, 0, 7);
  g.fill();
  g.stroke();
  g.restore();
}
const COR = { 5: ['#1f55c4', '#fff'], 6: ['#16161a', '#fff'], 7: ['#d92b2b', '#fff'], 9: ['#16161a', '#fff'] };
/* instante do lance em cada quadro do clipe, a partir das marcas do filme */
const sLance = (i, t) => {
  const m = MARCA[i],
    l = LAN[i],
    t0 = Lances.DADOS[i].ini;
  if (t < m.mira) return Math.min(t0 + t, -0.05);
  if (t < m.voo) return M(Math.min(-0.05, t0 + m.mira), 0, (t - m.mira) / (m.voo - m.mira));
  return t - m.voo;
};
const sL5 = (i, t) => {
  const m = MARCA5[i],
    t0 = Lances.DADOS[i].ini;
  return t < m.mira
    ? Math.min(t0 + t, -0.05)
    : t < m.voo
      ? M(Math.min(-0.05, t0 + m.mira), 0, (t - m.mira) / (m.voo - m.mira))
      : t - m.voo;
};
const mono = (x, a, b, t, cor) => {
  g.save();
  g.font = `500 ${t}px Mono`;
  g.fillStyle = cor;
  g.fillText(x, a, b);
  g.restore();
};
/* quadro de TV esquemático, desenhado com as posições lidas; nenhuma imagem do jogo */
function camE(i, s) {
  const l = LAN[i],
    b = l.bola(Math.min(s, 0)),
    e = l.Es.ator.em(Math.min(s, -l.Es.ct)).p;
  return { z: b[2] * 0.55 + e[1] * 0.45, x: (b[0] + e[0]) / 2 };
}
function pEsq(i, s, x, y, w, h) {
  if (!LAN[i]) LAN[i] = Lances.abre(i, Regras.lanceHist(i, Regras.DIF.facil), 1.8, 'x');
  const c = camE(i, s),
    px = -46,
    py = 17,
    f = w * 1.42;
  return (X, Z, Y = 0) => {
    const p = X - px,
      r = Math.hypot(46 + c.x, py - 1),
      D = (p * (46 + c.x) + (py - Y) * (py - 1)) / r,
      u = ((Y - py) * (46 + c.x) + p * (py - 1)) / r;
    return [x + w / 2 + ((Z - c.z) / D) * f, y + h * 0.6 - (u / D) * f, f / D];
  };
}
function esq(i, s, x, y, w, h) {
  const P = pEsq(i, s, x, y, w, h),
    l = LAN[i];
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  ret(x, y, w, h, '#101114');
  const topo = P(36, 0)[1];
  for (let r = 0; r < 9; r++) {
    const yy = topo - (8 * w) / 900 - (r + 1) * w * 0.021;
    for (let k = 0; k < 72; k++) {
      g.fillStyle = ['#5a5b60', '#d9d8d4', '#2a2b2f', '#8b8c90'][(k * 7 + r * 5 + ((k * r) % 3)) % 4];
      g.fillRect(x + (k * w) / 72 + ((r % 2) * w) / 144, yy, w / 110, w * 0.015);
    }
  }
  ret(x, topo - (9 * w) / 900, w, (9 * w) / 900, '#e8e7e3');
  ret(x, topo, w, h, '#2f6b34');
  for (let k = 0; k < 14; k++)
    if (k % 2) {
      g.fillStyle = '#347539';
      g.beginPath();
      [
        [-34, k * 5.5],
        [34, k * 5.5],
        [34, k * 5.5 + 5.5],
        [-34, k * 5.5 + 5.5],
      ].forEach((q, j) => {
        const a = P(q[0], q[1]);
        g[j ? 'lineTo' : 'moveTo'](a[0], a[1]);
      });
      g.fill();
    }
  g.strokeStyle = 'rgba(255,255,255,.85)';
  g.lineWidth = Math.max(1.2, w / 420);
  const li = (Q) => {
    g.beginPath();
    Q.forEach((q, j) => {
      const a = P(...q);
      g[j ? 'lineTo' : 'moveTo'](a[0], a[1]);
    });
    g.stroke();
  };
  li([
    [-34, 0],
    [34, 0],
    [34, 60],
    [-34, 60],
    [-34, 0],
  ]);
  li([
    [-20.16, 0],
    [-20.16, 16.5],
    [20.16, 16.5],
    [20.16, 0],
  ]);
  li([
    [-9.16, 0],
    [-9.16, 5.5],
    [9.16, 5.5],
    [9.16, 0],
  ]);
  li(
    Array.from({ length: 25 }, (_, k) => {
      const a = (k / 24) * Math.PI;
      return [Math.cos(a) * 7.3, 16.5 + Math.sin(a) * 3.65];
    }),
  );
  li([
    [-34, 52.5],
    [34, 52.5],
  ]);
  g.strokeStyle = '#fff';
  li([
    [-3.66, 0, 0],
    [-3.66, 0, 2.44],
    [3.66, 0, 2.44],
    [3.66, 0, 0],
  ]);
  const G = [];
  for (const a of l.A) G.push([a.em(s).p, a.lado === 'c' ? '#f5f4f1' : '#c4242e', '#111']);
  G.push([l.Es.ator.em(Math.min(s, -l.Es.ct)).p, '#f5f4f1', VE]);
  G.push([[0, 1.2], '#2a7fb5', '#111']);
  G.sort((a, b) => b[0][0] - a[0][0]);
  for (const [p, c1, c2] of G) {
    const a = P(p[0], p[1]),
      e = a[2];
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.beginPath();
    g.ellipse(a[0] + e * 0.3, a[1], e * 0.55, e * 0.16, 0, 0, 7);
    g.fill();
    ret(a[0] - e * 0.2, a[1] - e * 0.8, e * 0.4, e * 0.8, c1 === '#c4242e' ? '#eee' : '#17171a');
    g.fillStyle = c1;
    g.beginPath();
    g.roundRect(a[0] - e * 0.3, a[1] - e * 1.5, e * 0.6, e * 0.8, e * 0.12);
    g.fill();
    g.fillStyle = '#8a5a3c';
    g.beginPath();
    g.arc(a[0], a[1] - e * 1.68, e * 0.2, 0, 7);
    g.fill();
    if (c2 === VE) {
      g.strokeStyle = VE;
      g.lineWidth = Math.max(1.5, e * 0.1);
      g.beginPath();
      g.ellipse(a[0], a[1], e * 0.8, e * 0.28, 0, 0, 7);
      g.stroke();
    }
  }
  const b = l.bola(Math.min(s, 0)),
    q = P(b[0], b[2], b[1]);
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(q[0], q[1], Math.max(2.4, q[2] * 0.2), 0, 7);
  g.fill();
  g.restore();
}
const par = (t, d, z0 = 1, z1 = 1.08) => M(z0, z1, S(t / d));
const PESC = 'imagens/r11_pescoco_fora_da_fisica.png';
const SC = [
  {
    ids: ['a1', 'a2'],
    cap: '',
    f: async (t, m, d) => {
      await clip('r3_f6', t, 0, 0, W, H, { ini: 0.3 });
      vinheta();
      if (t > m('a2')) mao('era pra ser o Jô', 980, 300, t - m('a2') - 0.25);
    },
  },
  {
    ids: ['a3'],
    f: async (t, m, d) => {
      fundo('#2d2d2d');
      g.imageSmoothingEnabled = false;
      await foto(PT + 'z2.png', 560, 0, 800, H, { z: par(t, d, 1, 1.5), cy: 0.12 });
      g.imageSmoothingEnabled = true;
      if (t > 1.2) mao('Guerrero (sim)', 1240, 860, t - 1.2);
    },
  },
  {
    ids: ['a4', 'a5'],
    f: async (t, m, d) => {
      await clip('r20_5', t, 0, 0, W, H, { ini: 3.4, v: Math.min(1.05, 9.5 / d) });
      vinheta();
      tarja('Guerrero x Chelsea', 'agora', t - 0.2, { sai: 4 });
    },
  },
  {
    ids: ['tit'],
    f: async (t, m, d) => {
      fundo();
      const n = 87;
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996,
          r = Math.sqrt(i + 0.5) * 34,
          e = B((t - i * 0.012) / 0.4);
        if (e <= 0) continue;
        const k = S((t - 0.0) / 2.6);
        g.fillStyle = VE;
        g.globalAlpha = 0.9;
        g.beginPath();
        g.arc(1460 + Math.cos(a + t * 0.1) * r, 540 + Math.sin(a + t * 0.1) * r, 14 * e, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      tit('Atacantes do', 110, 500, t, { tam: 190, vel: 22 });
      if (t > 0.55) tit('Corinthians', 110, 660, t - 0.55, { tam: 190, vel: 22 });
      tx('Os bastidores: dos dados ao jogo', 116, 750, { t: 44, p: 400, cor: '#cfcec9', a: S((t - 1) / 0.5) });
    },
  },
  {
    ids: ['b1'],
    cap: 'A ideia',
    f: async (t, m, d) => {
      fundo();
      tit('Quem foram os atacantes', 150, 480, t, { tam: 140, vel: 20 });
      if (t > 1.3) tit('do Corinthians neste século?', 150, 630, t - 1.3, { tam: 140, vel: 20 });
    },
  },
  {
    ids: ['b2', 'b3'],
    cap: 'A ideia',
    f: async (t, m, d) => {
      fundo();
      const N = T.map((x) => x.n),
        cols = 7,
        q = ['Ronaldo', 'Tévez', 'Liedson'];
      N.forEach((n, i) => {
        const x = 130 + (i % cols) * 242,
          y = 225 + Math.floor(i / cols) * 102,
          e = O((t - 0.25 - i * 0.07) / 0.35);
        if (e <= 0) return;
        const k = t > m('b3') ? S((t - m('b3') - q.indexOf(n) * 0.55) / 0.25) : 0,
          v = q.includes(n) ? k : 0;
        const some = t > m('b3') + 2 ? S((t - m('b3') - 2) / 0.6) : 0;
        tx(n, x, y + 18 * (1 - e), {
          t: n.length > 14 ? 27 : 32,
          p: v ? 700 : 600,
          cor: v > 0.3 ? VE : '#e9e8e4',
          a: e * (q.includes(n) || !t || t < m('b3') ? 1 : 1 - 0.0),
        });
      });
      if (t > m('b2') + 2.6) mao('49', 1650, 1000, t - m('b2') - 2.6, { t: 150, r: -0.06 });
    },
  },
  {
    ids: ['b4'],
    cap: 'A ideia',
    f: async (t, m, d) => {
      fundo('#141416');
      const k = S((t - 0.3) / 0.7),
        j = S((t - d * 0.62) / 0.6);
      await foto(V + 'H_d_1.png', M(180, 90, j), M(1200, 190, k), M(1500, 980, j), M(844, 551, j), { z: 1 });
      if (t > 1.6)
        await foto(V + 'H_d_3.png', M(180, 90, j), 190 + M(700, 0, S((t - 1.9) / 0.7)) + 0, M(1500, 980, j), M(844, 551, j), {});
      if (j > 0) {
        g.globalAlpha = j;
        await foto('imagens/z_1280_fcard.png', 1110, M(400, 170, j), 730, 585, { cy: 0 });
        g.globalAlpha = 1;
      }
      if (t > 1) tarja('Reportagem que rola', '', t - 1, { sai: d * 0.62 - 1.2, y: 980 });
      if (j > 0.5) tarja('Cartão pós-jogo', '', t - d * 0.62 - 0.4, { x: 1110, y: 900 });
    },
  },
  {
    ids: ['c1'],
    cap: 'Os dados',
    f: async (t, m, d) => {
      fundo();
      tit('De onde sai', 150, 520, t - 0.2, { tam: 190, vel: 16 });
      if (t > 1) tit('o número?', 150, 690, t - 1, { tam: 190, vel: 14, cor: VE });
    },
  },
  {
    ids: ['c2'],
    cap: 'Os dados',
    f: async (t, m, d) => {
      fundo();
      const n = t > d * 0.42 ? 49 : 12,
        t1 = d * 0.4;
      ret(140, 170, 900, 560, '#060607');
      g.strokeStyle = '#333';
      g.lineWidth = 2;
      g.strokeRect(140, 170, 900, 560);
      const Ls = ['$ python coleta.py', 'lista de jogadores ... ok', 'perfil 1 ... ok', 'perfil 2 ... 403', 'bloqueado. parei.'];
      Ls.forEach((s, i) => {
        const e = t - 0.5 - i * 0.75;
        if (e > 0)
          tx(s.slice(0, Math.floor(e * 40)), 180, 250 + i * 76, { t: 42, p: 400, cor: /403|bloq/.test(s) ? VE : '#d6d5d0' });
      });
      if (t > t1) {
        const u = t - t1 - 0.6;
        for (let i = 0; i < 49; i++) {
          const e = O((u - i * 0.075) / 0.3);
          if (e <= 0) continue;
          const x = 1130 + (i % 7) * 98,
            y = 190 + Math.floor(i / 7) * 116;
          g.globalAlpha = e;
          ret(x, y - 20 * (1 - e), 78, 94, '#efeeea');
          ret(x + 10, y + 12 - 20 * (1 - e), 34, 6, VE);
          for (let l = 0; l < 4; l++) ret(x + 10, y + 30 + l * 13 - 20 * (1 - e), 58 - (l % 2) * 14, 4, '#9b9a95');
          g.globalAlpha = 1;
        }
        const k = Math.min(49, Math.max(0, Math.floor(u / 0.075) + 1));
        if (u > 0) tx(k + ' perfis salvos na mão', 1130, 1050, { t: 44 });
      }
    },
  },
  {
    ids: ['c3'],
    cap: 'Os dados',
    f: async (t, m, d) => {
      fundo();
      const t0 = d * 0.36;
      [
        ['Meu Timão', 330],
        ['Base aberta do Brasileirão', 1130],
      ].forEach(([s, x], j) => {
        tx(s, x, 240, { t: 44, a: S(t / 0.4) });
        for (let i = 0; i < 47; i++) {
          const e = B((t - t0 * 0.6 - i * 0.045 - j * 0.9) / 0.25);
          if (e <= 0) continue;
          g.fillStyle = j ? BR : VE;
          g.beginPath();
          g.arc(x + 22 + (i % 8) * 56, 320 + Math.floor(i / 8) * 56, 20 * e, 0, 7);
          g.fill();
        }
        const k = L(Math.floor((t - t0 * 0.6 - j * 0.9) / 0.045), 0, 47);
        tx(k, x, 880, { t: 210, p: 400, fam: 'Jersey' });
      });
      if (t > d - 1.25) mao('bateu', 850, 800, t - d + 1.25, { t: 150, r: -0.08 });
      tx('gols de Yuri Alberto no Brasileirão, 2022 a 2026', 330, 980, { t: 34, p: 400, cor: '#b9b8b3', a: S((t - 1) / 0.4) });
    },
  },
  {
    ids: ['c5', 'c6'],
    cap: 'Os dados',
    f: async (t, m, d) => {
      fundo();
      const e = S((t - m('c5') + 0.4) / 0.6),
        x0 = 90,
        y0 = 170,
        w = 1080,
        h = 800,
        X = (x) => x0 + w / 2 + (x * w) / 52,
        Y = (z) => y0 + 30 + (z * (h - 40)) / 30;
      if (e > 0) {
        g.globalAlpha = e;
        g.strokeStyle = '#5c5c61';
        g.lineWidth = 3;
        g.strokeRect(X(-20.16), Y(0), X(20.16) - X(-20.16), Y(16.5) - Y(0));
        g.strokeRect(X(-9.16), Y(0), X(9.16) - X(-9.16), Y(5.5) - Y(0));
        ret(X(-3.66), Y(0) - 10, X(3.66) - X(-3.66), 10, BR);
        ret(X(-26), Y(0), w, 3, '#5c5c61');
        g.globalAlpha = 1;
        const pd = Math.max(2, m('c6') - m('c5') - 0.6);
        GOLS.forEach((q, i) => {
          const u = (t - m('c5') - 0.3 - (i / 87) * pd) / 0.35;
          if (u <= 0 || q.x === null) return;
          const a = X(q.x),
            b = Y(q.z),
            k = B(u);
          const c6 = t > m('c6'),
            u6 = t - m('c6'),
            duv = q.r && u6 > 5.2 && u6 < 7.7 + i * 0.004,
            cor = duv ? '#6d6d72' : { D: VE, E: '#fff', C: '#ffb3bb' }[c6 ? q.p : 'D'];
          if (u < 3 && q.lado) {
            g.strokeStyle = 'rgba(255,255,255,' + 0.35 * (1 - L(u / 3)) + ')';
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(a, b);
            g.lineTo(X({ E: -2.4, C: 0, D: 2.4 }[q.lado] || 0), Y(0));
            g.stroke();
          }
          g.fillStyle = cor;
          g.beginPath();
          g.arc(a, b, 11 * k, 0, 7);
          g.fill();
        });
        const n = L(Math.floor(((t - m('c5') - 0.3) / pd) * 87), 0, 87);
        tx(n + ' de 87', 90, 1040, { t: 44 });
        const D = [
          ['Direita', 52, VE, 0.1],
          ['Esquerda', 20, '#fff', 1.6],
          ['Cabeça', 15, '#ffb3bb', 2.9],
        ];
        D.forEach(([s, v, c0, q], i) => {
          const u = t - m('c6') - q;
          if (u <= 0) return;
          const y = 280 + i * 180;
          tx(s, 1260, y, { t: 42, a: S(u / 0.3) });
          ret(1260, y + 24, v * 9 * O(u / 0.5), 54, c0);
          tx(v, 1276 + v * 9 * O(u / 0.5), y + 72, { t: 76, p: 400, fam: 'Jersey', a: S(u / 0.3) });
        });
        const u6 = t - m('c6');
        if (u6 > 5.4) mao('18: não sei', 1270, 860, u6 - 5.4, { t: 84, r: -0.05 });
        if (u6 > 7.7) mao('revisão humana', 1330, 985, u6 - 7.7, { t: 84, r: 0.02, f: '#fff', cor: '#111' });
      }
    },
  },
  {
    ids: ['d1'],
    cap: 'A história',
    f: async (t, m, d) => {
      fundo();
      const A = [11, 15, 31, 19, 11],
        an = [2022, 2023, 2024, 2025, 2026];
      let i = 0;
      A.forEach((n, a) => {
        for (let j = 0; j < n; j++, i++) {
          const q = i * 2.39996,
            r = Math.sqrt(i + 0.5) * 42,
            k = S((t - 1.9 - i * 0.008) / 0.9),
            e = B((t - i * 0.012) / 0.35);
          if (e <= 0) continue;
          const x = M(960 + Math.cos(q) * r, 440 + a * 230 + (j % 5) * 38, k),
            y = M(530 + Math.sin(q) * r, 880 - Math.floor(j / 5) * 38, k);
          g.fillStyle = VE;
          g.beginPath();
          g.arc(x, y, 16 * e, 0, 7);
          g.fill();
        }
        const k = S((t - 2.7) / 0.4);
        tx(an[a], 440 + a * 230 + 76, 960, { t: 40, al: 'center', a: k });
        tx(n, 440 + a * 230 + 76, 880 - Math.ceil(n / 5) * 38 - 10, { t: 80, p: 400, fam: 'Jersey', al: 'center', a: k });
      });
    },
  },
  {
    ids: ['d2', 'd3'],
    cap: 'A história',
    f: async (t, m, d) => {
      fundo();
      const R2 = [
        ['Luizão', 24, 30],
        ['Tévez', 46, 78],
        ['Nilmar', 31, 60],
        ['Ronaldo', 35, 69],
        ['Ewerthon', 16, 34],
        ['Liedson', 50, 111],
        ['Guerrero', 54, 130],
        ['Finazzi', 16, 39],
        ['Deivid', 37, 99],
        ['Herrera', 22, 59],
        ['Yuri Alberto', 87, 248],
        ['Róger Guedes', 43, 126],
      ];
      tx('Gols por jogo, desde 2001', 120, 170, { t: 56, p: 700 });
      R2.forEach(([n, a, b], i) => {
        const e = O((t - 0.3 - i * 0.1) / 0.4),
          v = a / b,
          y = 250 + i * 62,
          yu = i === 10,
          lu = i === 0 && t > m('d3');
        const cor = yu ? VE : lu ? BR : '#6b6b70';
        tx(n, 430, y + 36, { t: 36, al: 'right', cor: yu || lu ? '#fff' : '#c4c3be', a: e });
        ret(460, y, v * 1350 * e, 44, cor);
        tx(v.toFixed(2).replace('.', ','), 476 + v * 1350 * e, y + 36, { t: 36, a: e });
      });
      if (t > m('d2') + 4.6) mao('décimo primeiro', 1080, 908, t - m('d2') - 4.6, { t: 84 });
      if (t > m('d3') + 1.6) mao('24 gols em 30 jogos', 1380, 560, t - m('d3') - 1.6, { f: '#fff', cor: '#111', r: 0.03 });
    },
  },
  {
    ids: ['e1'],
    cap: 'O jogo',
    f: async (t, m, d) => {
      fundo();
      if (t > m('e1') + 1.3) tit('E se tivesse um joguinho?', 960, 580, t - 1.3, { tam: 170, al: 'center', vel: 17 });
    },
  },
  {
    ids: ['e2'],
    cap: 'O jogo',
    f: async (t, m, d) => {
      await foto(PT + 's_lap_1.png', 0, 0, W, H, { z: par(t, d, 1.02, 1.1) });
      ret(0, 0, W, H, 'rgba(0,0,0,.25)');
      if (t > d - 2.3) mao('não deve ser tão difícil', 700, 620, t - d + 2.3, { t: 100 });
    },
  },
  {
    ids: ['e3'],
    cap: 'O jogo',
    f: async (t, m, d) => {
      fundo('#161616');
      const P = ['f_primeira_a', 'f_primeira_b', 'f_diagonal_c', 'f_marcador_c', 'f_replay'],
        k = Math.min(4, Math.floor((t / d) * 5)),
        u = t - (k * d) / 5;
      g.imageSmoothingEnabled = false;
      await foto(PT + P[k] + '.png', 0, 0, W, H, { z: 1 + 0.05 * O(u / 1.2) });
      g.imageSmoothingEnabled = true;
      vinheta();
      tarja('Versão 1', 'pixel, preto e branco', t - 0.1);
    },
  },
  {
    ids: ['e4'],
    cap: 'O jogo',
    f: async (t, m, d) => {
      const P = ['z7', 'z6', 'z2'];
      const s = d / 3,
        k = Math.min(2, Math.floor(t / s)),
        u = (t - k * s) / s;
      fundo('#2d2d2d');
      g.imageSmoothingEnabled = false;
      await foto(PT + P[k] + '.png', 0, 0, W, H, { z: M(0.62, 1.25, O(u)), cy: 0.09, cx: 0.5 });
      g.imageSmoothingEnabled = true;
    },
  },
  {
    ids: ['e5'],
    cap: 'O jogo',
    f: async (t, m, d) => {
      if (t < 1.7) await clip('r2_5', t, 0, 0, W, H, {});
      else await foto(V + 'linha3.png', 0, 0, W, H, { z: par(t - 1.7, d - 1.7, 1.05, 1.2), cy: 0.6 });
      vinheta();
      tarja('Versão 2', 'agora em 3D', t - 0.1);
      if (t > 3.2) mao('pino de boliche', 1130, 280, t - 3.2, { t: 90 });
    },
  },
  {
    ids: ['e6'],
    cap: 'O jogo',
    f: async (t, m, d) => {
      await foto(V + 'rosto3.png', 0, 0, W, H, { z: par(t, d, 1.0, 1.12), cx: 1, cy: 0 });
      if (t > 1.6) {
        rabisco(circ(1345, 178, 150, 95), (t - 1.6) / 0.5);
        mao('tampa', 1590, 470, t - 2.2, { t: 110 });
        seta(1640, 380, 1500, 230, t - 2.2);
      }
    },
  },
  {
    ids: ['e7'],
    cap: 'O jogo',
    f: async (t, m, d) => {
      fundo('#1b1c22');
      const i = await img(V + 'figs.png');
      g.drawImage(i, 0, 0, 1000, 500, 130, 90, 1660, 830);
      if (t > 2.6) mao('quem é quem?', 960, 1000, t - 2.6, { t: 100, al: 'center' });
    },
  },
  {
    ids: ['e8', 'e9'],
    cap: 'O jogo',
    f: async (t, m, d) => {
      const i = await img(CO + '2.png'),
        z = par(t, d, 1, 1.12);
      await foto(CO + '2.png', 0, 0, W, H, { z: 1.35 * z, cx: 0.05, cy: 0.35 });
      const q = g.createLinearGradient(700, 0, 1200, 0);
      q.addColorStop(0, 'rgba(11,11,12,0)');
      q.addColorStop(1, 'rgba(11,11,12,.96)');
      g.fillStyle = q;
      g.fillRect(700, 0, W - 700, H);
      const u = t - m('e8') - 2.9;
      tx('Ronaldo, 2009', 1130, 330, { t: 110, p: 400, fam: 'Jersey', a: S((t - 1.2) / 0.4) });
      tx('103 a 104 kg', 1130, 480, { t: 150, p: 400, fam: 'Jersey', cor: VE, a: S(u / 0.3) });
      tx('segundo Andrés Sanchez, na Gazeta Esportiva', 1130, 540, { t: 32, p: 400, cor: '#c9c8c3', a: S((u - 1) / 0.3) });
      const v = t - m('e9') - 0.7;
      tx('35 gols', 1130, 720, { t: 150, p: 400, fam: 'Jersey', a: S(v / 0.3) });
      tx('em 69 jogos pelo Corinthians', 1130, 780, { t: 40, p: 400, cor: '#c9c8c3', a: S((v - 0.5) / 0.3) });
    },
  },
  {
    ids: ['f1'],
    cap: 'Versão 3',
    f: async (t, m, d) => {
      const P = [V + 'f4.png', V + 'a3.png', V + 'a1.png'],
        s = d / 3,
        k = Math.min(2, Math.floor(t / s)),
        u = t - k * s;
      await foto(P[k], 0, 0, W, H, { z: par(u, s, 1.06, 1.14) });
      vinheta();
      tarja('Versão 3', 'corpo de gente', t - 0.1);
    },
  },
  {
    ids: ['f2'],
    cap: 'Versão 3',
    f: async (t, m, d) => {
      await clip('r3_f3', t, 0, 0, W, H, { ini: 0.2 });
      if (t > 1.9) mao('...', 1500, 300, t - 1.9, { t: 120 });
    },
  },
  {
    ids: ['f3'],
    cap: 'Versão 3',
    f: async (t, m, d) => {
      if (t < d * 0.42) {
        await clip('r3_f6', t, 0, 0, W, H, { ini: 1.6, v: 0.6, z: 1.5, cx: 0.5, cy: 0.55 });
      } else {
        const u = t - d * 0.42;
        await foto(CO + '4.png', 0, 0, W, H, { z: par(u, d * 0.58, 1, 1.1), cy: 0 });
        if (u > 1) {
          rabisco(circ(1200, 120, 150, 80), (u - 1) / 0.4);
          mao('desequilibrada?', 1180, 330, u - 1.3, { t: 84 });
        }
      }
    },
  },
  {
    ids: ['f4'],
    cap: 'Versão 3',
    f: async (t, m, d) => {
      await clip('r3_f8', t, 0, 0, W, H, { ini: 1 });
      ret(0, 0, W, H, 'rgba(0,0,0,' + 0.72 * S((t - d * 0.45) / 0.3) + ')');
      if (t > d - 1.5) tit('cômico.', 960, 620, t - d + 1.5, { tam: 320, al: 'center', vel: 14 });
    },
  },
  {
    ids: ['f5'],
    cap: 'Versão 3',
    f: async (t, m, d) => {
      fundo();
      if (t > 1.5) {
        tit('"Precisa parecer um', 960, 500, t - 1.5, { tam: 170, al: 'center', vel: 22 });
        if (t > 2.3) tit('jogo de futebol."', 960, 670, t - 2.3, { tam: 170, al: 'center', vel: 22, cor: VE });
      }
    },
  },
  {
    ids: ['g1'],
    cap: 'A virada',
    f: async (t, m, d) => {
      fundo();
      const o = Corpo.esqueleto(Poses.corre(t * 9, 0.75), [0, 0, 0], Math.PI / 2, 1.8);
      palito(o, 620, 930, 410, 0);
      const u = t - 1.2;
      const F2 = ['perna = sin(t)', 'braço = −sin(t)', 'joelho = |cos(t)|', 'tronco = 0,06'];
      F2.forEach((s, i) =>
        tx(s, 1090, 380 + i * 110, { t: 62, p: 400, fam: 'Jersey', cor: i % 2 ? '#c9c8c3' : BR, a: S((u - i * 0.7) / 0.3) }),
      );
      if (t > d - 2.4) mao('ninguém corre assim', 1080, 860, t - d + 2.4, { t: 86 });
      ret(300, 934, 640, 4, '#444');
    },
  },
  {
    ids: ['g2'],
    cap: 'A virada',
    f: async (t, m, d) => {
      fundo();
      const N = [
          ['corre', 'corrida'],
          ['chute', 'chute'],
          ['carrinhow', 'carrinho'],
          ['gchao', 'defesa'],
        ],
        t0 = d * 0.18;
      N.forEach(([n, s], i) => {
        const e = S((t - t0 - i * 0.4) / 0.4);
        if (e <= 0) return;
        g.save();
        g.globalAlpha = e;
        const x = 290 + i * 440;
        g.beginPath();
        g.rect(x - 215, 150, 430, 800);
        g.clip();
        ret(x - 205, 190, 410, 700, '#17171a');
        let p;
        if (n === 'corre') p = Mov.passada(t * 4.2, 5.2);
        else {
          const D2 = Mov.dur(n),
            q = (t + i * 0.3) % (D2 + 0.45);
          p = Mov.le(n, Math.min(q, D2 - 0.02));
        }
        const o = Mov.corpo(p, [0, 0, 0], n === 'gchao' ? 0 : Math.PI / 2, 1.8);
        palito(
          o,
          x - (n === 'gchao' ? -20 : n === 'carrinhow' ? 60 : 20),
          820,
          n === 'gchao' ? 230 : 285,
          n === 'gchao' ? 0 : 0.25,
        );
        tx(s, x, 868, { t: 50, p: 400, fam: 'Jersey', al: 'center' });
        g.restore();
      });
      tx('Google Research Football, com animações do Gameplay Football', 960, 1010, {
        t: 34,
        p: 400,
        al: 'center',
        cor: '#b9b8b3',
        a: S((t - t0) / 0.5),
      });
    },
  },
  {
    ids: ['g3'],
    cap: 'A virada',
    f: async (t, m, d) => {
      const k = O((t - 0.1) / 0.4);
      fundo();
      g.save();
      await clip('r3_f6', t, 0, 0, 957, H, { ini: 0.3, cx: 0.5 });
      await clip('r4_6', t, 963, 0, 957, H, { ini: 0.4, cx: 0.42 });
      g.restore();
      vinheta(0.7);
      tarja('Antes', 'movimento inventado', t - 1.4, { x: 60, y: 900 });
      tarja('Depois', 'movimento capturado', t - 2.6, { x: 1010, y: 900 });
      if (t > d - 2.9) {
        const e = S((t - d + 2.9) / 0.3);
        g.globalAlpha = e;
        ret(60, 120, 300, 360, 'rgba(10,10,11,.85)');
        ret(1560, 160, 300, 360, 'rgba(10,10,11,.85)');
        palito(Corpo.esqueleto(Poses.corre(t * 9, 0.75), [0, 0, 0], Math.PI / 2, 1.8), 210, 460, 165, 0);
        palito(Mov.corpo(Mov.passada(t * 4.1, 5), [0, 0, 0], Math.PI / 2, 1.8), 1710, 500, 165, 0.2);
        g.globalAlpha = 1;
      }
    },
  },
  {
    ids: ['h1'],
    cap: 'Os gols',
    f: async (t, m, d) => {
      const P = ['r4_1', 'r4_2', 'r4_4', 'r12_0'],
        s = d / 4,
        k = Math.min(3, Math.floor(t / s)),
        u = t - k * s;
      await clip(P[k], u, 0, 0, W, H, { ini: 2.6 });
      vinheta();
    },
  },
  {
    ids: ['q1'],
    cap: 'Os lances',
    f: async (t, m, d) => {
      await clip('r4_9', t, 0, 0, W, H, { ini: 1 });
      vinheta();
      if (t > d - 1.7) mao('errado', 1240, 360, t - d + 1.7, { t: 170 });
    },
  },
  {
    ids: ['q2'],
    cap: 'Os lances',
    f: async (t, m, d) => {
      const b = d * 0.52,
        k = t < b ? 0 : 1,
        u = t - k * b,
        A = [
          ['r4_3', 'r12_3', 2.2, 1.2],
          ['r4_7', 'r20_7', 1.2, 3.1],
        ][k],
        v = S((u - (k ? 1.6 : 1.5)) / 0.4);
      fundo();
      const x = M(W, 963, v);
      await clip(A[0], u, 0, 0, M(W, 957, v), H, { ini: A[2], cx: 0.5 });
      if (v > 0) {
        await clip(A[1], u, x, 0, 957, H, { ini: A[3], cx: 0.5 });
      }
      vinheta(0.7);
      tarja(k ? 'Vagner Love' : 'Ronaldo', 'primeira tentativa', u - 0.1, { x: 60, y: 900 });
      if (v > 0.9) tarja('Naquele dia', k ? 'camisa branca' : 'todo de preto', u - 1.9, { x: 1010, y: 900 });
    },
  },
  {
    ids: ['q3'],
    cap: 'Os lances',
    f: async (t, m, d) => {
      fundo('#101012');
      const C = [
        ['# corta um trecho do vídeo em quadros', '#8d8d92'],
        ['', ''],
        ['inicio     = 26.4   # segundo do vídeo', BR],
        ['duracao    = 5      # segundos', BR],
        ['por_segundo = 4', BR],
        ['', ''],
        ['filtro = f"fps={por_segundo},"', BR],
        ['         "scale=640:-1,tile=4x5"', BR],
        ['', ''],
        ['ffmpeg -ss inicio -t duracao', VE],
        ['       -i jogo.mp4 -vf filtro', VE],
        ['       folha.jpg', VE],
      ];
      ret(90, 150, 860, 790, '#19191c');
      ret(90, 150, 860, 56, '#26262a');
      for (let i = 0; i < 3; i++) {
        g.fillStyle = ['#ff4a5e', '#c9c8c3', '#6d6d72'][i];
        g.beginPath();
        g.arc(126 + i * 34, 178, 9, 0, 7);
        g.fill();
      }
      tx('cortar_quadros.py', 250, 189, { t: 28, p: 400, cor: '#c9c8c3' });
      let n = Math.floor((t - 0.3) * 62);
      C.forEach(([l, c0], i) => {
        if (n > 0 && l) mono(l.slice(0, n), 124, 272 + i * 54, 34, c0);
        n -= l.length + 2;
      });
      const t1 = m('q3') + d * 0.36,
        K = [
          [2, 3.6],
          [3, 4.9],
        ];
      for (const [l, q] of K) {
        const e = S((t - q) / 0.3) * (1 - S((t - q - 1.5) / 0.3));
        if (e > 0) {
          g.globalAlpha = e * 0.22;
          ret(104, 272 + l * 54 - 38, 832, 52, VE);
          g.globalAlpha = 1;
        }
      }
      const t2 = d * 0.56,
        u = t - t2;
      if (u < 0) {
        const e = S((t - 1) / 0.5);
        if (e > 0) {
          g.globalAlpha = e;
          {
            esq(7, -4.8 + Math.max(0, t - 1) * 0.9, 1010, 300, 820, 461);
          }
          const k = L((t - 1) / (t2 - 1));
          ret(1010, 790, 820, 8, '#3a3a3f');
          ret(1010 + 820 * 0.35, 790, 820 * 0.3, 8, VE);
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(1010 + 820 * (0.35 + 0.3 * k), 794, 13, 0, 7);
          g.fill();
          tx('o trecho do lance', 1010 + 820 * 0.35, 846, { t: 32, p: 400, cor: '#c9c8c3' });
          g.globalAlpha = 1;
        }
      } else
        for (let i = 0; i < 20; i++) {
          const e = O((u - i * 0.11) / 0.35);
          if (e <= 0) continue;
          const cx = i % 4,
            cy = Math.floor(i / 4),
            x = M(1010, 1010 + cx * 208, e),
            y = M(300, 150 + cy * 160, e),
            w = M(420, 196, e);
          g.globalAlpha = e;
          esq(7, -4.8 + i * 0.25, x, y, w, (w * 9) / 16 + (1 - e) * 0);
          g.strokeStyle = '#fff';
          g.lineWidth = 3;
          g.strokeRect(x, y, w, (w * 9) / 16);
          if (e > 0.95) tx(String(i + 1).padStart(2, '0'), x + 8, y + (w * 9) / 16 - 10, { t: 24, p: 700 });
          g.globalAlpha = 1;
        }
    },
  },
  {
    ids: ['q4'],
    cap: 'Os lances',
    f: async (t, m, d) => {
      fundo('#101012');
      const n = [0, 5, 10, 16],
        z = [
          [1, 0],
          [2.1, 1],
          [3.9, 2],
        ];
      const k = t < d * 0.38 ? 0 : t < d * 0.68 ? 1 : 2,
        fr = [14, 6, 19][k],
        e = S((t - [0, d * 0.38, d * 0.68][k]) / 0.3);
      const X0 = 250,
        Y0 = 130,
        WW = 1420,
        HH = 799;
      const s = -4.8 + fr * 0.25;
      esq(7, s, X0, Y0, WW, HH);
      g.strokeStyle = '#fff';
      g.lineWidth = 4;
      g.strokeRect(X0, Y0, WW, HH);
      const P = pEsq(7, s, X0, Y0, WW, HH),
        A = LAN[7];
      if (k === 0) {
        g.save();
        g.beginPath();
        g.rect(X0, Y0, WW, HH);
        g.clip();
        rabisco(
          Array.from({ length: 12 }, (_, i) => P(20.16 - i * 3.4, 16.5)),
          (t - 0.5) / 0.6,
          { l: 12 },
        );
        g.restore();
        mao('linha da área', P(0, 16.5)[0] + 60, P(0, 16.5)[1] - 250, t - 1.1, { t: 84 });
      } else if (k === 1) {
        const q = A.A.find((a) => a.nome === 'Sornoza').em(s).p,
          c = P(q[0], q[1], 0.9);
        rabisco(circ(c[0], c[1], 64, 80), (t - d * 0.38 - 0.2) / 0.5);
        mao('Sornoza, com a bola', c[0] - 760, c[1] + 190, t - d * 0.38 - 0.6, { t: 84 });
      } else {
        const q = A.Es.ator.em(s).p,
          c = P(q[0], q[1]),
          f0 = P(0, 0);
        seta(c[0], c[1], f0[0], f0[1], t - d * 0.68 - 0.2, { c: 0.06 });
        mao('uns 11 metros', c[0] + 60, c[1] + 130, t - d * 0.68 - 0.7, { t: 84 });
      }
      ret(X0, Y0 + HH + 24, (WW * (fr + 1)) / 20, 8, VE);
      tx('quadro ' + String(fr + 1) + ' de 20', X0, Y0 + HH + 78, { t: 36, p: 400, cor: '#c9c8c3' });
    },
  },
  {
    ids: ['q5'],
    cap: 'Os lances',
    f: async (t, m, d) => {
      fundo('#101012');
      const a = L((t - 0.2) / (d - 2.6)),
        solto = t > d - 2.2,
        s = solto ? Math.min(0, -4.8 + (t - d + 2.2) * 2.6) : -4.8 + Math.floor(a * 19.99) * 0.25;
      esq(7, s, 90, 210, 880, 495);
      g.strokeStyle = '#fff';
      g.lineWidth = 4;
      g.strokeRect(90, 210, 880, 495);
      tx(solto ? 'o lance andando' : 'quadro ' + (Math.floor(a * 19.99) + 1), 90, 770, { t: 44, p: 600 });
      if (!LAN[7]) mapa(7, s, 0, 0, 10, 10, 50);
      mapa(7, s, 1050, 150, 780, 790, 62);
      /* rastro: uma marca por quadro lido */ const X = (x) => 1440 + (x / ((62 * 780) / 790 / 2)) * 390,
        Y = (z) => 176 + (z / 62) * 750,
        l = LAN[7];
      const N = solto ? 20 : Math.floor(a * 19.99) + 1;
      for (let i = 0; i < N; i++) {
        const q = -4.8 + i * 0.25;
        for (const [c0, p] of [
          ['#ffffff', l.A.find((o) => o.nome === 'Sornoza').em(q).p],
          [VE, l.Es.ator.em(Math.min(q, -l.Es.ct)).p],
        ]) {
          g.fillStyle = c0;
          g.globalAlpha = 0.65;
          g.beginPath();
          g.arc(X(p[0]), Y(p[1]), 6, 0, 7);
          g.fill();
          g.globalAlpha = 1;
        }
      }
    },
  },
  {
    ids: ['q6'],
    cap: 'Os lances',
    f: async (t, m, d) => {
      fundo();
      const k = S((t - d * 0.48) / 0.5),
        x = M(610, 190, k);
      ret(x, 280, 700, 394, '#232327');
      for (let i = 0; i < 26; i++) {
        g.fillStyle = i % 2 ? '#2b2b30' : '#1d1d21';
        g.fillRect(x, 280 + i * 15.15, 700, 7);
      }
      tx('imagem da TV', x + 350, 492, { t: 60, p: 400, fam: 'Jersey', al: 'center', cor: '#b9b8b3' });
      g.strokeStyle = '#fff';
      g.lineWidth = 4;
      g.strokeRect(x, 280, 700, 394);
      if (t > 1.1) {
        rabisco(
          [
            [x + 30, 300],
            [x + 350, 476],
            [x + 670, 654],
          ],
          (t - 1.1) / 0.25,
          { l: 16 },
        );
        rabisco(
          [
            [x + 670, 300],
            [x + 350, 476],
            [x + 30, 654],
          ],
          (t - 1.35) / 0.25,
          { l: 16 },
        );
      }
      if (t > 0.7) tx('fica de fora', x + 350, 750, { t: 46, al: 'center', a: S((t - 1.4) / 0.3) });
      if (k > 0) {
        g.globalAlpha = k;
        mapa(7, -1.6, 1080, 200, 640, 560, 50);
        tx('entra a posição', 1400, 830, { t: 46, al: 'center' });
        g.globalAlpha = 1;
      }
    },
  },
  {
    ids: ['m1', 'm2', 'm3', 'm4'],
    cap: 'A conta',
    f: async (t, m, d) => {
      await clip('mn', t, 0, 0, W, H, { ini: INI.m1 });
    },
  },
  {
    ids: ['h2', 'h2b'],
    cap: 'Os gols',
    f: async (t, m, d) => {
      const mk = MARCA5[5],
        T1 = m('h2b'),
        ct =
          t < T1
            ? (t * (mk.voo + 1.4)) / T1
            : mk.festa + 0.4 + (t - T1) * Math.min(1.25, (nq('r20_5') / 30 - mk.festa - 0.5) / (d - T1));
      await clip('r20_5', ct, 0, 0, W, H, {});
      vinheta();
      tarja('Guerrero, 2012', '1 a 0 no Chelsea, final do Mundial', t - 0.2, { sai: 4 });
      const e = S((t - 0.6) / 0.4) * (1 - S((ct - mk.mira - 0.2) / 0.4));
      if (e > 0 && t < T1) {
        g.globalAlpha = e;
        mapa(5, sL5(5, ct), 1260, 130, 600, 470, 24);
        g.globalAlpha = 1;
      }
    },
  },
  {
    ids: ['h3'],
    cap: 'Os gols',
    f: async (t, m, d) => {
      const mk = MARCA5[7],
        v = (mk.voo + 1.9) / d,
        ct = t * v;
      await clip('r20_7', ct, 0, 0, W, H, {});
      vinheta();
      tarja('Vagner Love, 2019', '2 a 1 no São Paulo, final do Paulista', t - 0.2, { sai: 3.4 });
      const e = S((t - 0.5) / 0.4) * (1 - S((ct - mk.voo - 0.3) / 0.4));
      if (e > 0) {
        g.globalAlpha = e;
        mapa(7, sL5(7, ct), 1260, 130, 600, 520, 50);
        g.globalAlpha = 1;
      }
    },
  },
  {
    ids: ['h4'],
    cap: 'Os gols',
    f: async (t, m, d) => {
      const mk = MARCA5[9],
        v = (mk.voo + 1.8) / d,
        ct = t * v;
      await clip('r20_9', ct, 0, 0, W, H, {});
      vinheta();
      tarja('Memphis, 2025', '2 a 1 no Vasco, final da Copa do Brasil', t - 0.2, { sai: 4 });
      const e = S((t - 0.5) / 0.4) * (1 - S((ct - mk.mira - 0.2) / 0.4));
      if (e > 0) {
        g.globalAlpha = e;
        mapa(9, sL5(9, ct), 1260, 130, 600, 600, 62);
        g.globalAlpha = 1;
      }
    },
  },
  {
    ids: ['n1', 'n2', 'n3'],
    cap: 'A conta',
    f: async (t, m, d) => {
      await clip('mn', t, 0, 0, W, H, { ini: INI.n1 });
    },
  },
  {
    ids: ['o1', 'o2', 'o3', 'o4', 'o5'],
    cap: 'A conta',
    f: async (t, m, d) => {
      await clip('mn', t, 0, 0, W, H, { ini: INI.o1 });
    },
  },
  /* sem fala: o dia dos pescoços */
  {
    ids: ['pesc'],
    cap: 'Os ajustes',
    f: async (t, m, d) => {
      fundo();
      if (t < 6.6) {
        const z = par(t, 6.6, 1, 1.12);
        await foto(PESC, 0, 0, 1240, H, { z, cx: 0.5, cy: 0.45 });
        vinheta(0.5);
        if (t > 1.1) {
          rabisco(circ(640, 400, 150, 150), (t - 1.1) / 0.5);
          mao('até 79°', 240, 300, t - 1.6, { t: 140, r: -0.07 });
        }
        tit('E teve o dia', 1290, 230, t, { tam: 104, vel: 22 });
        if (t > 0.5) tit('dos pescoços.', 1290, 330, t - 0.5, { tam: 104, vel: 22, cor: VE });
        const u = t - 2.8;
        tx('etiqueta da gravação que escolhi:', 1290, 520, { t: 34, p: 400, cor: '#b9b8b3', a: S(u / 0.3) });
        if (u > 0.3) {
          tx('“A conforta B e põe as mãos', 1290, 580, { t: 38, a: S((u - 0.3) / 0.3) });
          tx('nos ombros de B.”', 1290, 630, { t: 38, a: S((u - 0.3) / 0.3) });
        }
        if (u > 1.8) mao('gente consolando', 1300, 800, u - 1.8, { t: 78, r: -0.03 });
        if (u > 2.1) mao('gente', 1300, 900, u - 2.1, { t: 78, r: -0.03 });
      } else {
        await clip('r12_0', t - 6.6, 0, 0, W, H, { ini: FESTA0 });
        vinheta();
        tarja('Depois', 'com gravações de gente feliz', t - 6.7);
      }
    },
  },
  {
    ids: ['p1'],
    cap: 'A conta',
    f: async (t, m, d) => {
      await clip('mn', t, 0, 0, W, H, { ini: INI.p1 });
    },
  },
  {
    ids: ['h5'],
    cap: 'Os gols',
    f: async (t, m, d) => {
      const v = (MARCA5[6].voo + 3.2) / d;
      await clip('r12_6', t, 0, 0, W, H, { v });
      vinheta();
      tarja('Jô, 2017', '1 a 0 no Vasco, Brasileirão', t - 0.2, { sai: 4 });
      const u = t * v - MARCA5[6].voo;
      if (u > -0.1 && u < 2.1) mao('mão!', 1130, 300, u + 0.1, { t: 130 });
    },
  },
  {
    ids: ['h6'],
    cap: 'Os gols',
    f: async (t, m, d) => {
      fundo('#fff');
      const i = await img('q_tab.png'),
        w = 1500,
        h = (i.height * w) / i.width;
      g.drawImage(i, 210, M(120, H - h - 60, S((t / d) * 0.8)), w, h);
      vinheta(0.2);
    },
  },
  {
    ids: ['h7'],
    cap: 'Os gols',
    f: async (t, m, d) => {
      await clip('r4_pen', t, 0, 0, W, H, { v: Math.max(0.7, nq('r4_pen') / 30 / d) });
      vinheta();
      tarja('Cássio', 'só nos pênaltis', t - 0.8);
    },
  },
  {
    ids: ['i1'],
    cap: 'Os ajustes',
    f: async (t, m, d) => {
      fundo('#e9e8e4');
      const s = [d * 0.27, d * 0.6],
        k = t < s[0] ? 0 : t < s[1] ? 1 : 2,
        u = t - [0, ...s][k];
      const e = O(u / 0.4);
      if (k === 0) {
        const i = await img(V + 'm1.png');
        g.drawImage(i, 0, 110, 965, 870, 330 + 300 * (1 - e), 60, 1200, 1082);
      } else if (k === 1) await foto(CO + '1.png', 110 + 300 * (1 - e), 60, 1700, 960, { cy: 0 });
      else await foto('q_ficha.png', 230 + 300 * (1 - e), 40, 1460, 1000, { encaixa: true });
      tarja(
        ['Primeira', 'Segunda', 'Agora'][k],
        ['boneco e texto miúdo', 'ainda com boneco', 'menos coisa, número grande'][k],
        u - 0.2,
      );
    },
  },
  {
    ids: ['i2'],
    cap: 'Os ajustes',
    f: async (t, m, d) => {
      await clip('r4_5', t, 0, 0, W, H, { v: 0.6, z: 2.2, cy: 0, cx: 0.4, ini: 5.5 });
      ret(0, 0, W, H, 'rgba(8,8,9,.66)');
      const a = S((t - m('i2') - 2.6) / 1.2),
        b = S((t - d * 0.62) / 1),
        n = (v) => Math.round(v / 1000).toLocaleString('pt-BR') + ' mil';
      tx('triângulos por quadro', 150, 380, { t: 46, p: 400, cor: '#d5d4cf', a: S((t - 2) / 0.4) });
      if (a > 0) {
        ret(150, 430, 1500 * a, 96, BR);
        tx(n(1944483 * a), 150, 640, { t: 130, p: 400, fam: 'Jersey' });
      }
      if (b > 0) {
        ret(150, 700, M(1500, (1500 * 439000) / 1944483, b), 96, VE);
        tx(n(M(1944483, 439000, b)), 150, 910, { t: 130, p: 400, fam: 'Jersey', cor: VE });
      }
    },
  },
  {
    ids: ['j1'],
    cap: 'O que falta',
    f: async (t, m, d) => {
      fundo();
      const Ls = [
        ['fotos dos jogadores', 0.9],
        ['camisas de cada época', 1.9],
        ['teste em celular de verdade', 3.2],
        ['animar os 87 gols', 5.6],
      ];
      tit('Falta', 150, 260, t, { tam: 200, vel: 14 });
      Ls.forEach(([s, q], i) => {
        const e = O((t - (q * d) / 9.5) / 0.35);
        if (e <= 0) return;
        g.strokeStyle = i === 3 ? VE : BR;
        g.lineWidth = 6;
        g.globalAlpha = e;
        g.strokeRect(160, 380 + i * 140, 58, 58);
        g.globalAlpha = 1;
        tx(s, 260 + 30 * (1 - e), 434 + i * 140, { t: 72, p: 600, a: e, cor: i === 3 ? VE : BR });
      });
    },
  },
  {
    ids: ['j2', 'j3'],
    cap: '',
    f: async (t, m, d) => {
      const fz = m('j3') - 0.1,
        N = MARCA5[3].voo + 2.5;
      await clip('r12_3', t, 0, 0, W, H, { ini: Math.max(0, N - fz), v: Math.max(1, N / fz) });
      vinheta();
      if (t < 4) tarja('Ronaldo, 2009', '3 a 1 no Santos, na Vila Belmiro', t - 0.4, { sai: 3.4 });
      if (t > m('j3') - 0.1) {
        const u = t - m('j3') + 0.1;
        fundo();
        const P = [
          ['r2_3', 0],
          ['r3_f3', 1],
        ];
        g.imageSmoothingEnabled = false;
        await foto(PT + 'z2.png', 0, 0, 640, H, { cy: 0.1 });
        g.imageSmoothingEnabled = true;
        await foto(V + 'rosto3.png', 640, 0, 640, H, { cx: 0.12 });
        await clip('r3_f6', u, 1280, 0, 640, H, { ini: 0.6 });
      }
    },
  },
  {
    ids: ['fim'],
    cap: '',
    f: async (t, m, d) => {
      fundo();
      tx('Atacantes do Corinthians', 960, 300, { t: 150, p: 400, fam: 'Jersey', al: 'center', a: S(t / 0.4) });
      const Ls = [
        'Dados: Meu Timão, Brasileirao_Dataset (CC BY 4.0), Wikipédia e Wikidata',
        'Gols: Goal, Trivela, Gazeta Esportiva, Lance!, Jornal de Brasília, Itatiaia e Acervo Santista',
        'Movimentos: Google Research Football, Gameplay Football e mocap.cs.cmu.edu (NSF EIA-0196217)',
        'Corpos: MakeHuman (CC0). 3D: Three.js. Contas animadas: Manim Community',
        'Código, montagem e trilha feitos com ajuda de IA (Claude Code). Voz sintética: Gemini, Charon.',
        'As imagens dos lances são recriações: nenhuma cena de TV foi usada.',
        'Estudo educacional e independente, sem vínculo com o clube.',
      ];
      Ls.forEach((s, i) =>
        tx(s, 960, 420 + i * 72, {
          t: 34,
          p: 400,
          al: 'center',
          cor: i > 3 ? '#fff' : '#c9c8c3',
          a: S((t - 0.6 - i * 0.2) / 0.4),
        }),
      );
      g.fillStyle = 'rgba(11,11,12,' + S((t - d + 0.9) / 0.8) + ')';
      g.fillRect(0, 0, W, H);
    },
  },
];
/* t em segundos do filme */
let LIN = null;
function prepara(tempos) {
  const novos = SC3.filter((s) => s.f),
    tem = new Set(novos.flatMap((s) => s.ids)),
    L0 = [...SC.filter((s) => !s.ids.some((i) => tem.has(i)) && s.ids.every((i) => tempos[i])), ...novos],
    fal = Object.keys(tempos).filter((i) => !L0.some((s) => s.ids.includes(i)));
  if (fal.length) console.log('sem cena', fal.join());
  LIN = L0.sort((a, b) => tempos[a.ids[0]].ini - tempos[b.ids[0]].ini).map((s) => {
    const a = tempos[s.ids[0]],
      z = tempos[s.ids[s.ids.length - 1]];
    return { ...s, ini: a.ini, fim: z.fim, m: (id) => tempos[id].ini - a.ini };
  });
}
async function filme(t) {
  const s = LIN.find((s) => t < s.fim) || LIN[LIN.length - 1],
    u = t - s.ini,
    d = s.fim - s.ini;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.filter = 'none';
  await s.f(u, s.m, d);
  CAP = s.cap || '';
  capitulo();
  const i = LIN.indexOf(s);
  if (i && u < 0.1 && !s.seco) {
  }
}
