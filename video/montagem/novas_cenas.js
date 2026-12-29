/* a cobrança continua na tela enquanto a voz diz que ele aprendeu sozinho; depois entra a rede */
const PEN = () => 1.11;
/* duração de h7 */ async function cobranca(t) {
  await clip('r20_pen', t, 0, 0, W, H, { ini: 1.2, z: 1.3, cx: 0.5, cy: 0.4 });
  vinheta();
  tarja('Cássio', 'o goleiro do jogo', t - 0.5);
}
/* cenas da versão 3. Cada uma troca a cena antiga de mesmo id */
const CORP = { D: VE, E: '#fff', C: '#ffb3bb' };
const cont = (ns, x, y, w, cor, a, t0, t) =>
  ns.forEach((_, i) => {
    const e = B((t - t0 - i * 0.018) / 0.25);
    if (e <= 0) return;
    g.globalAlpha = a;
    g.fillStyle = cor;
    g.beginPath();
    g.arc(x + (i % w) * 47, y + Math.floor(i / w) * 47, 17 * e, 0, 7);
    g.fill();
    g.globalAlpha = 1;
  });
const SC3 = [
  {
    ids: ['a4', 'a5'],
    f: async (t, m, d) => {
      await clip('r20_5', t, 0, 0, W, H, { ini: 3.9, v: Math.min(1, 9.5 / d) });
      vinheta();
      tarja('Guerrero x Chelsea', 'agora', t - 0.2, { sai: 4 });
    },
  },
  {
    ids: ['b4'],
    cap: 'A ideia',
    f: async (t, m, d) => {
      fundo('#141416');
      const k = S((t - 0.3) / 0.7),
        j = S((t - d * 0.62) / 0.6);
      await foto('q_h1.png', M(180, 90, j), M(1200, 190, k), M(1500, 980, j), M(844, 551, j), { z: 1 });
      if (t > 1.6)
        await foto('q_h3.png', M(180, 90, j), 190 + M(700, 0, S((t - 1.9) / 0.7)), M(1500, 980, j), M(844, 551, j), {});
      if (j > 0) {
        g.globalAlpha = j;
        await foto('q_ficha.png', 1110, M(400, 170, j), 730, 590, { cy: 0, encaixa: true });
        g.globalAlpha = 1;
      }
      if (t > 1) tarja('Reportagem visual', 'você rola e o gráfico se mexe', t - 1, { x: 180, y: 100, sai: d * 0.62 - 1.2 });
    },
  },
  {
    ids: ['c3', 'c4'],
    cap: 'Os dados',
    f: async (t, m, d) => {
      fundo();
      const u = m('c4'),
        f = u,
        A = Array(47).fill(0),
        R = Array(40).fill(0),
        so = S((t - u) / 0.4);
      tx('Meu Timão', 150, 215, { t: 46, a: S((t - f * 0.36) / 0.4) });
      tx('Base aberta, só Brasileirão', 1130, 215, { t: 46, a: S((t - 0.5) / 0.4) * (1 - 0.65 * so) });
      const n = Math.round(87 * O((t - f * 0.42) / 1));
      if (t > f * 0.42) tx(n, 150, 400, { t: 230, p: 400, fam: 'Jersey' });
      tx('gols de Yuri Alberto', 390, 390, { t: 40, p: 400, cor: '#c9c8c3', a: S((t - f * 0.5) / 0.4) });
      const q = S((t - f * 0.66) / 0.5);
      cont(A, 167, 490, 14, VE, 1 - 0.55 * so, f * 0.42, t);
      cont(R, 167 + (47 % 14) * 47 * 0, 490 + 4 * 47 + M(0, 34, q), 14, q > 0.5 ? '#6d6d72' : VE, 1, f * 0.42 + 0.85, t);
      if (q > 0) {
        tx('47 no Brasileirão', 870 - 0, 560, { t: 0 });
      }
      if (q > 0) {
        g.globalAlpha = q * (1 - 0.55 * so);
        tx('47', 860, 600, { t: 120, p: 400, fam: 'Jersey', cor: VE });
        tx('no Brasileirão', 862, 645, { t: 30, p: 400, cor: '#c9c8c3' });
        g.globalAlpha = 1;
      }
      const w = f * 0.84;
      if (t > w) {
        g.globalAlpha = 1 - 0.65 * so;
        tx(Math.round(47 * O((t - w) / 0.8)), 1130, 400, { t: 230, p: 400, fam: 'Jersey' });
        g.globalAlpha = 1;
        cont(A, 1147, 490, 14, BR, 1 - 0.65 * so, w, t);
      }
      if (t > u - 0.55 && t < u + 0.5) mao('bate', 1470, 370, t - u + 0.55, { t: 120, r: -0.07 });
      if (so > 0) {
        tx('40', 860, 820, { t: 120, p: 400, fam: 'Jersey', a: so });
        tx('em copas e no Paulista', 862, 865, { t: 30, p: 400, cor: '#c9c8c3', a: so });
      }
    },
  },
  { ids: ['d2', 'd3'], cap: 'A história', f: null, velha: 'd2' },
  {
    ids: ['e1'],
    cap: 'O jogo',
    f: async (t, m, d) => {
      fundo('#161616');
      g.imageSmoothingEnabled = false;
      g.globalAlpha = 0.32;
      await foto(PT + 'f_primeira_a.png', 0, 0, W, H, { z: par(t, d, 1.05, 1.12) });
      g.globalAlpha = 1;
      g.imageSmoothingEnabled = true;
      const u = t - d * 0.48;
      if (u > 0) tit('Dez atacantes', 960, 520, u, { tam: 190, al: 'center', vel: 24 });
      if (u > 0.75) tit('contra o Cássio', 960, 700, u - 0.75, { tam: 190, al: 'center', vel: 24, cor: VE });
    },
  },
  {
    ids: ['h1'],
    cap: 'Os gols',
    f: async (t, m, d) => {
      const P = [
          ['r20_0', 2.6],
          ['r20_8', 2.2],
          ['r20_7', 2.4],
          ['r20_9', 3],
        ],
        s = d / 4,
        k = Math.min(3, Math.floor(t / s)),
        u = t - k * s;
      await clip(P[k][0], u, 0, 0, W, H, { ini: P[k][1] });
      vinheta();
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
          ['r4_3', 'r20_3', 2.2, 1.2],
          ['r4_7', 'r20_7', 1.2, 2.4],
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
      if (v > 0.9) tarja('Naquele dia', k ? 'camisa branca' : 'uniforme todo preto', u - 1.9, { x: 1010, y: 900 });
    },
  },
  {
    ids: ['h5'],
    cap: 'Os gols',
    f: async (t, m, d) => {
      const V = MARCA5[6].voo,
        ct = Math.max(0, V + 2.1 - d) + t;
      await clip('r20_6', ct, 0, 0, W, H, {});
      vinheta();
      tarja('Jô, 2017', '1 a 0 no Vasco, Brasileirão', t - 0.2, { sai: 3 });
      const u = ct - V;
      if (u > -0.1 && u < 2.1) mao('mão!', 1130, 300, u + 0.1, { t: 130 });
    },
  },
  {
    ids: ['h7'],
    cap: 'O goleiro',
    f: async (t, m, d) => {
      await cobranca(t);
    },
  },
  /* rodadas: o que mudou e o resultado dos testes */
  {
    ids: ['k1'],
    cap: 'As rodadas',
    f: async (t, m, d) => {
      fundo();
      const Ls = [
        ['1', 'freio da grama', 'a bola rola o mínimo'],
        ['2', 'pé de apoio', 'não escorrega mais'],
        ['3', 'corrida e chute', 'silhueta comparada'],
        ['3b', 'olhar e tronco', 'olho na bola'],
        ['4', 'corpo pela foto', 'desproporcional'],
        ['4b', 'cintura mais fina', 'volta a proporção'],
        ['5', 'rosto e pintura', 'reconhecível'],
        ['6', 'gol em corrida', 'pé firme no toque'],
      ];
      tit('Uma mudança por rodada', 130, 190, t, { tam: 104, vel: 26 });
      const y0 = 300,
        h = 82;
      Ls.forEach(([n, a, b], i) => {
        const q = d * 0.17 + i * d * 0.055,
          e = O((t - q) / 0.35);
        if (e <= 0) return;
        const rui = n === '4',
          f = rui ? S((t - d * 0.82) / 0.4) : 0,
          y = y0 + i * h;
        g.globalAlpha = e;
        ret(130, y + 26, 1660, 1.5, '#2c2c30');
        tx(n, 130 + 20 * (1 - e), y, { t: 56, p: 400, fam: 'Jersey', cor: rui && f > 0.5 ? '#77777c' : VE });
        tx(a, 260 + 20 * (1 - e), y, { t: 42, cor: rui && f > 0.5 ? '#77777c' : BR });
        tx(b, 960, y, { t: 36, p: 400, cor: rui && f > 0.5 ? '#77777c' : '#c9c8c3' });
        const c = O((t - q - 0.3) / 0.25);
        if (c > 0) {
          g.strokeStyle = rui ? VE : BR;
          g.lineWidth = 8;
          g.lineCap = 'round';
          g.beginPath();
          if (rui) {
            g.moveTo(1560, y - 30);
            g.lineTo(1560 + 34 * c, y - 30 + 34 * c);
            g.moveTo(1594, y - 30);
            g.lineTo(1594 - 34 * c, y - 30 + 34 * c);
          } else {
            g.moveTo(1556, y - 14);
            g.lineTo(1570, y);
            g.lineTo(1570 + 30 * c, y - 32 * c);
          }
          g.stroke();
        }
        if (f > 0) {
          ret(130, y - 15, 1300 * f, 5, VE);
          tx('desfeita', 1640, y + 2, { t: 44, cor: VE, a: f });
        }
        g.globalAlpha = 1;
      });
    },
  },
  {
    ids: ['k2', 'k3', 'k4'],
    cap: 'As rodadas',
    f: async (t) => {
      await clip('mk', t);
    },
  },
  {
    ids: ['k5', 'k6', 'k7'],
    cap: 'As rodadas',
    f: async (t) => {
      await clip('mc', t);
    },
  },
  {
    ids: ['k8'],
    cap: 'As rodadas',
    f: async (t, m, d) => {
      fundo('#101012');
      const a = d * 0.42,
        I = await img('q_tronco.jpg');
      if (t < a) {
        const P = ['r20_8'];
        await clip('r20_8f', t, 0, 0, W, H, {});
        vinheta(0.7);
        const Q = ['cabelo', 'barba', 'sobrancelha', 'postura'];
        Q.forEach((s, i) => {
          const e = O((t - a * 0.42 - i * 0.42) / 0.3);
          if (e > 0) {
            ret(110, 330 + i * 110, 10, 62, VE);
            g.globalAlpha = e;
            ret(128, 330 + i * 110, larg(s, 46) + 48, 62, 'rgba(10,10,11,.8)');
            tx(s, 152 + 16 * (1 - e), 376 + i * 110, { t: 46 });
            g.globalAlpha = 1;
          }
        });
      } else {
        const u = t - a;
        [
          ['Antes', 30],
          ['Rodada 4', 660],
          ['Depois de desfeita', 1290],
        ].forEach(([s, sx], i) => {
          const e = O((u - [0.1, 1.0, d * 0.42][i]) / 0.4);
          if (e <= 0) return;
          const x = 60 + i * 610,
            w = 580,
            h = (w * 730) / 600;
          g.globalAlpha = e;
          g.drawImage(I, sx, 60, 600, 730, x, 190 + 20 * (1 - e), w, h);
          tx(s, x, 160, { t: 42, cor: i === 1 ? VE : BR });
          if (i === 1) {
            g.strokeStyle = VE;
            g.lineWidth = 6;
            g.strokeRect(x, 190, w, h);
          }
          g.globalAlpha = 1;
        });
        if (u > 2.2) mao('desproporcional', 760, 1000, u - 2.2, { t: 84 });
      }
    },
  },
  {
    ids: ['r1', 'r2', 'r3', 'r4'],
    cap: 'O goleiro',
    f: async (t) => {
      if (t < 1.74) await cobranca(t + PEN());
      else await clip('mr', t);
    },
  },
  {
    ids: ['s1'],
    cap: 'Os recursos',
    f: async (t, m, d) => {
      fundo();
      tit('De onde veio cada parte', 130, 190, t, { tam: 104, vel: 26 });
      const Gs = [
        ['Números', 0.1, ['Meu Timão', 'Wikipédia', 'Wikidata (CC0)', 'Brasileirao_Dataset (CC BY 4.0)']],
        ['Movimentos', 0.43, ['Gameplay Football, domínio público', 'Carnegie Mellon, gravações reais']],
        ['Corpos', 0.73, ['MakeHuman (CC0)']],
        ['Física', 0.86, ['artigos sobre bola, grama e pênalti']],
      ];
      let y = 310;
      Gs.forEach(([s, q, L2], i) => {
        const e = O((t - d * q * 0.9) / 0.4);
        if (e > 0) {
          g.globalAlpha = e;
          tx(s, 130 + 24 * (1 - e), y + 4, { t: 78, p: 400, fam: 'Jersey', cor: VE });
          L2.forEach((a, k) => {
            const f = O((t - d * q * 0.9 - 0.35 - k * (i === 0 ? 0.75 : 1.3)) / 0.35);
            tx(a, 640 + 20 * (1 - f) + (i === 0 ? (k % 2) * 560 : 0), y + (i === 0 ? Math.floor(k / 2) : k) * 70, {
              t: 38,
              a: f,
            });
          });
          g.globalAlpha = 1;
        }
        y += i < 2 ? 215 : 150;
      });
    },
  },
  {
    ids: ['s2'],
    cap: 'Os recursos',
    f: async (t, m, d) => {
      fundo('#0e0e10');
      const k = L((t / d) * 0.86, 0, 0.999) * 6;
      for (let i = 0; i < 6; i++) {
        const e = O((t - i * d * 0.13) / 0.4);
        if (e <= 0) continue;
        const x = 70 + (i % 3) * 600,
          y = 140 + Math.floor(i / 3) * 405;
        g.globalAlpha = e;
        await foto(`../../docs/epoca_${i}.jpg`, x, y + 16 * (1 - e), 580, 358, { z: 1.03 });
        g.globalAlpha = 1;
      }
      const u = t - d * 0.6;
      if (u > 0) tarja('Ideias vieram dos jogos', 'as imagens são todas deste projeto', u, { y: 990 });
    },
  },
  {
    ids: ['t1'],
    cap: 'A revisão',
    f: async (t, m, d) => {
      fundo();
      const b = d * 0.56;
      if (t < b) {
        const e = O((t - d * 0.12) / 0.4),
          f = O((t - d * 0.27) / 0.4);
        g.globalAlpha = e;
        tx('no texto', 300, 300, { t: 46, p: 400, cor: '#c9c8c3' });
        tx('20', 290, 660, { t: 420, p: 400, fam: 'Jersey' });
        g.globalAlpha = f;
        tx('no gráfico', 1080, 300, { t: 46, p: 400, cor: '#c9c8c3' });
        tx('25', 1070, 660, { t: 420, p: 400, fam: 'Jersey', cor: VE });
        g.globalAlpha = 1;
        tx('gols rasteiros no canto esquerdo', 300, 800, { t: 44, a: f });
        if (t > d * 0.42) {
          rabisco(
            [
              [270, 690],
              [440, 560],
              [650, 430],
            ],
            (t - d * 0.42) / 0.25,
            { l: 16 },
          );
          seta(800, 900, 1130, 730, t - d * 0.42);
        }
      } else {
        const u = t - b;
        ret(140, 170, 1640, 740, '#060607');
        g.strokeStyle = '#333';
        g.lineWidth = 2;
        g.strokeRect(140, 170, 1640, 740);
        const Ls = [
          '$ node numeros.js',
          'gols de Yuri Alberto ........ 87, 87, 87',
          'no Brasileirão .............. 47, 47',
          'canto preferido ............. 25, 25',
          'defesas do goleiro .......... 34, 34',
        ];
        Ls.forEach((s, i) => {
          const e = u - 0.15 - i * 0.42;
          if (e > 0) mono(s.slice(0, Math.floor(e * 70)), 190, 260 + i * 82, 42, i ? '#c9c8c3' : VE);
        });
        if (u > 2.5) {
          mono('104 conferências, 0 divergências', 190, 260 + 5 * 82 + 40, 54, '#fff');
        }
      }
    },
  },
  /* a sequência dos 87 gols, em perspectiva, na ordem do calendário */
  {
    ids: ['t2'],
    cap: '87 gols',
    f: async (t, m, d) => {
      fundo();
      if (!window.SQV) {
        SQV = G87.map((q) => ({ q, T: setaChute(null, [q[8], q[9], q[10], q[11]], 1).T }));
      }
      const e = 1.95,
        X = (a) => 960 + a * 24 * e,
        Y = (b, c) => 300 + c * 12 * e - b * 24 * e,
        T0 = 0.7,
        Tf = d - 1.9,
        U = (i) => T0 + ((Tf - T0) * i) / 86;
      g.strokeStyle = '#55555a';
      g.lineWidth = 3;
      const li = (...P) => {
        g.beginPath();
        P.forEach(([a, b, c], i) => g[i ? 'lineTo' : 'moveTo'](X(a), Y(b, c)));
        g.stroke();
      };
      li([-20, 0, 0], [20, 0, 0]);
      li([-9.16, 0, 0], [-9.16, 0, 5.5], [9.16, 0, 5.5], [9.16, 0, 0]);
      li([-20.16, 0, 0], [-20.16, 0, 16.5], [20.16, 0, 16.5], [20.16, 0, 0]);
      g.strokeStyle = '#2f2f34';
      g.lineWidth = 2;
      for (let k = 0; k < 9; k++) li([-3.66 + k * 0.915, 0, 0], [-3.66 + k * 0.915, 2.44, 0]);
      for (const b of [0.61, 1.22, 1.83]) li([-3.66, b, 0], [3.66, b, 0]);
      g.strokeStyle = '#fff';
      g.lineWidth = 9;
      li([-3.66, 0, 0], [-3.66, 2.44, 0], [3.66, 2.44, 0], [3.66, 0, 0]);
      let n = 0;
      SQV.forEach(({ q, T }, i) => {
        const u = (t - U(i)) / 0.5;
        if (u <= 0) return;
        n = i + 1;
        const c0 = CORP[q[5]] || VE,
          k = Math.min(1, u) * 24;
        g.strokeStyle = c0;
        g.globalAlpha = u < 1 ? 0.95 : M(0.9, 0.2, S((u - 1) / 1.2));
        g.lineWidth = u < 1 ? 6 : 3;
        g.beginPath();
        for (let j = 0; j <= Math.floor(k); j++) g[j ? 'lineTo' : 'moveTo'](X(T[j][0]), Y(T[j][1], T[j][2]));
        g.stroke();
        g.globalAlpha = 0.85;
        g.fillStyle = c0;
        g.beginPath();
        g.arc(X(T[0][0]), Y(0.11, T[0][2]), 7, 0, 7);
        g.fill();
        g.globalAlpha = 1;
        if (u < 1.25) {
          const b = T[Math.min(24, Math.floor(k))];
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(X(b[0]), Y(b[1], b[2]), 14, 0, 7);
          g.fill();
        }
      });
      if (n) {
        const q = G87[n - 1],
          [a, mm, dd] = q[0].split('-');
        tx(n, 96, 220, { t: 230, p: 400, fam: 'Jersey', cor: VE });
        tx(
          `${+dd} ${['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][mm - 1]} ${a}`,
          100,
          290,
          { t: 44 },
        );
        tx(q[2].replace(/ \(.*/, ''), 1824, 190, { t: 46, al: 'right' });
        tx(q[1] + ', ' + q[4] + "'", 1824, 245, { t: 36, p: 400, al: 'right', cor: '#c9c8c3' });
      }
      [
        ['pé direito', VE],
        ['pé esquerdo', '#fff'],
        ['cabeça', '#ffb3bb'],
      ].forEach(([s, c0], i) => {
        g.fillStyle = c0;
        g.beginPath();
        g.arc(110 + i * 270, 1020, 11, 0, 7);
        g.fill();
        tx(s, 132 + i * 270, 1032, { t: 32, p: 400, cor: '#c9c8c3' });
      });
    },
  },
  {
    ids: ['j2'],
    cap: '',
    f: async (t, m, d) => {
      const N = MARCA5[3].gol + 1.2;
      await clip('r20_3', t, 0, 0, W, H, { ini: Math.max(0, N - d) });
      vinheta();
      if (t < 4.4) tarja('Ronaldo, 2009', '3 a 1 no Santos, na Vila Belmiro', t - 0.4, { sai: 3.8 });
    },
  },
  /* o que falta: a lista cresce até não caber */
  {
    ids: ['j1'],
    cap: 'O que falta',
    f: async (t, m, d) => {
      d -= 2;
      fundo();
      const z = M(1.25, 0.5, S((t - d * 0.1) / (d * 0.95)));
      const Ls = [
          'modelagem 3D avançada',
          'licenças de imagens',
          'todos os gols de cada atacante',
          'elencos completos',
          'mais jogos conferidos',
          'som da torcida',
          'narração em inglês',
          'outras épocas',
          'mais fontes',
          'rostos mais fiéis',
          'clima do estádio',
          'chuva e vento',
          'assistências em vídeo',
          'mapa de passes',
          'gols de cabeça',
          'gols de falta',
          'goleiros de cada época',
          'Cássio aprendendo mais',
          'zagueiros que aprendem',
          'clássicos',
          'finais',
          'Libertadores de 2012',
          'futebol feminino',
          'gols do século XX',
          'a Democracia Corinthiana',
          'Neo Química Arena',
          'Pacaembu',
          'uniformes de cada ano',
          'comemorações',
          'minutos em campo',
          'gols esperados',
          'gols por posição',
          'pé de apoio nos lances',
          'tecido da camisa',
          'cabelo em movimento',
          'sombra e luz',
          'câmera de TV',
          'replays',
          'modo dois jogadores',
          'controle de videogame',
          'dados do Paulista',
          'amistosos',
          'lesões e ausências',
          'testes com torcedores',
          'acessibilidade',
          'o próximo camisa 9',
        ],
        R = [];
      /* caixas em espiral ligadas em sequência */ const LW = Ls.map((x) => larg(x, 44) + 70);
      for (let i = 0; i < 46; i++) {
        let k = 0;
        for (; ; k += 0.12) {
          const r = Math.sqrt(i * 0.55 + k) * 250,
            a = i * 2.39996 - 1.2 + k * 0.35,
            x = Math.cos(a) * r * 1.5,
            y = Math.sin(a) * r * 0.8;
          if (
            Math.abs(y) < 900 &&
            Math.abs(x) + LW[i] / 2 < 1840 &&
            !R.some((q, j) => Math.abs(q[0] - x) < (LW[i] + LW[j]) / 2 + 34 && Math.abs(q[1] - y) < 130)
          ) {
            R.push([x, y]);
            break;
          }
        }
      }
      const Q = (i) => (i < 3 ? d * [0.5, 0.64, 0.74][i] : i === 0 ? 0 : d * 0.74 + 0.9 + (i - 3) * 0.05);
      g.save();
      g.translate(960, 560);
      g.scale(z, z);
      for (let i = 0; i < 46; i++) {
        const e = O((t - Q(i)) / 0.4);
        if (e <= 0) continue;
        if (i) {
          g.strokeStyle = '#3a3a40';
          g.lineWidth = 5;
          g.beginPath();
          const pa = R[i < 3 ? i - 1 : i < 8 ? i - 3 : i < 13 ? i - 5 : i - 8];
          g.moveTo(...pa);
          g.lineTo(M(pa[0], R[i][0], e), M(pa[1], R[i][1], e));
          g.stroke();
        }
      }
      for (let i = 0; i < 46; i++) {
        const e = B((t - Q(i)) / 0.35);
        if (e <= 0) continue;
        const s = Ls[i] || '',
          w = s ? larg(s, 44) + 70 : 240;
        g.save();
        g.translate(...R[i]);
        g.scale(e, e);
        ret(-w / 2, -48, w, 96, i < 3 ? VE : '#232327');
        if (s) tx(s, 0, 16, { t: 44, al: 'center', cor: i < 3 ? '#fff' : '#c9c8c3' });
        else {
          ret(-w / 2 + 30, -8, w - 60, 14, '#3c3c42');
        }
        g.restore();
      }
      g.restore();
      if (t < d * 0.5) {
        g.globalAlpha = 1 - S((t - d * 0.46) / 0.3);
        tit('O que falta?', 960, 600, t, { tam: 230, al: 'center', vel: 16 });
        g.globalAlpha = 1;
      }
    },
  },
  /* um bloco grande vira ações pequenas, e elas formam o caminho até o gol */
  {
    ids: ['j3'],
    cap: '',
    f: async (t, m, d) => {
      fundo();
      const n = 20,
        a = S((t - d * 0.42) / 0.9),
        b = S((t - d * 0.68) / 1.4),
        X = (i) => 200 + i * (1330 / 19),
        Yc = (i) => 760 - Math.sin((i / 19) * Math.PI) * 330 + i * -6;
      if (t < d * 0.45) {
        g.globalAlpha = 1 - S((t - d * 0.38) / 0.4);
        tx('um assunto complexo, em poucos dias', 960, 930, {
          t: 44,
          p: 400,
          al: 'center',
          cor: '#c9c8c3',
          a: S((t - 0.6) / 0.4),
        });
        g.globalAlpha = 1;
      }
      for (let i = 0; i < n; i++) {
        const c0 = i % 5,
          l = Math.floor(i / 5),
          gx = 960 + (c0 - 2) * 150,
          gy = 470 + (l - 1.5) * 150,
          s = M(150, 122, a),
          e = O((t - 0.1) / 0.5),
          bi = S((t - d * 0.68 - i * 0.05) / 0.8),
          x = M(gx + (c0 - 2) * 16 * a, X(i), bi),
          y = M(gy + (l - 1.5) * 16 * a, Yc(i), bi),
          z = M(s, 46, bi);
        g.globalAlpha = e;
        ret(
          x - z / 2 - 0.5,
          y - z / 2 - 0.5,
          z + 1,
          z + 1,
          a > 0 && i <= (t - d * 0.72 - 0.8) / 0.07 ? VE : M(0, 1, a) > 0.02 || bi ? '#e9e8e4' : '#e9e8e4',
        );
        g.globalAlpha = 1;
      }
      if (t > d * 0.8) {
        const e = S((t - d * 0.8) / 0.4);
        g.globalAlpha = e;
        g.strokeStyle = '#fff';
        g.lineWidth = 12;
        g.beginPath();
        g.moveTo(1600, 800);
        g.lineTo(1600, 560);
        g.lineTo(1840, 560);
        g.lineTo(1840, 800);
        g.stroke();
        g.globalAlpha = 1;
        tx('ações menores e mais efetivas', 960, 960, { t: 44, p: 400, al: 'center', cor: '#c9c8c3', a: e });
      }
    },
  },
  {
    ids: ['j4'],
    cap: '',
    f: async (t, m, d) => {
      fundo('#0d0d0d');
      const I = await img('q_h0.png'),
        w = I.width,
        h = I.height,
        e = O((t - 0.2) / 0.7),
        y0 = h * 0.505,
        hh = h * 0.262;
      g.globalAlpha = e;
      g.drawImage(I, 0, y0, w, hh, 0, 420 + 20 * (1 - e), W, (hh * W) / w);
      g.globalAlpha = 1;
      tit('Um protótipo simples', 960, 300, t, { tam: 130, al: 'center', vel: 24 });
      tx('Fruto da curiosidade de quem ama futebol e o clube', 960, 900, {
        t: 48,
        p: 400,
        al: 'center',
        cor: '#d9d8d4',
        a: S((t - d * 0.5) / 0.5),
      });
    },
  },
];
