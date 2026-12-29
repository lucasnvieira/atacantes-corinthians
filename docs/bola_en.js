/* A bola isolada: painel de ajustes sobre a física do jogo (Regras.ajusta e Regras.Jogada). O jogo não lê nada daqui. */
(() => {
  const $ = (i) => document.getElementById(i),
    R = Regras,
    HOJE = { ...R.BOLA },
    ANTIGA = { ...HOJE, grama: 1.1, gramaV: 0.12 },
    DT = 1 / 240,
    RAMPA = 3.43; // bola oca que desce 1 m rolando chega a 3,43 m/s
  const n = (v, c = 2) =>
      (Math.abs(v) < 0.5 * 10 ** -c ? 0 : v).toLocaleString('en-GB', { minimumFractionDigits: c, maximumFractionDigits: c }),
    pc = (v) => (v ? `${Math.abs(Math.round(v * 100))}%` : 'no spin');
  const CB = [
    ['massa', 'Mass', 0.3, 0.6, 0.005, (v) => `${Math.round(v * 1000)} g`],
    ['diam', 'Diameter', 0.2, 0.24, 0.001, (v) => `${n(v * 100, 1)} cm`],
    ['quique', 'Bounce', 0.3, 0.9, 0.01, (v) => `returns ${Math.round(v * 100)}%`],
    ['grama', 'Grass friction', 0.1, 2.5, 0.05, (v) => `${n(v)} m/s²`],
    ['ar', 'Air drag', 0, 2, 0.05, (v) => `${Math.round(v * 100)}%`],
    ['curva', 'Curve from spin', 0, 2, 0.05, (v) => `${Math.round(v * 100)}%`],
    ['perde', 'Spin loss', 0, 1, 0.02, (v) => `${Math.round((1 - Math.exp(-v)) * 100)}% per second`],
  ];
  const CC = [
    ['z', 'Distance to goal', 6, 30, 1, (v) => `${v} m`],
    ['forca', 'Shot power', 30, 130, 1, (v) => `${v} km/h`],
    ['sobe', 'Height', 0, 40, 0.5, (v) => `${n(v, 1)} degrees`],
    [
      'dir',
      'Direction',
      -20,
      20,
      0.5,
      (v) => (v ? `${n(Math.abs(v), 1)} degrees to the ${v > 0 ? 'right' : 'left'}` : 'straight'),
    ],
    ['l', 'Side spin', -1, 1, 0.05, (v) => (v ? `${pc(v)}, curves to the ${v > 0 ? 'right' : 'left'}` : pc(v))],
    [
      'v',
      'Topspin or backspin',
      -1,
      1,
      0.05,
      (v) => (v ? `${pc(v)}, ${v > 0 ? 'holds it up in the air' : 'makes it dip'}` : pc(v)),
    ],
  ];
  const C0 = { z: 11, forca: 95, sobe: 11, dir: 0, l: 0, v: 0 },
    GIRO = 11; // 100% = o efeito mais forte que um jogador do jogo consegue
  /* o controle do quique move as duas pontas juntas: queda lenta e queda forte */
  let P = { ...HOJE },
    C = { ...C0 },
    tipo = 'queda',
    lado = false,
    agora = null,
    antes = null,
    t0 = 0,
    anda = false,
    W = 1,
    H = 1,
    larg = 11;
  const ler = (k) => (k === 'quique' ? P.quiqueL : k in P ? P[k] : C[k]),
    por = (k, v) => {
      if (k === 'quique') {
        P.quiqueL = v;
        P.quiqueF = (v * HOJE.quiqueF) / HOJE.quiqueL;
      } else if (k === 'grama') {
        P.gramaV = P.grama ? (P.gramaV * v) / P.grama : HOJE.gramaV;
        P.grama = v;
      } else if (k in P) P[k] = v;
      else C[k] = v;
    };
  /* roda tudo de uma vez e guarda o caminho; a animação só percorre os pontos */
  function roda(tipo, P, C) {
    R.ajusta(P);
    const chute = tipo === 'chute',
      r = R.R,
      a = (C.sobe * Math.PI) / 180,
      b = (C.dir * Math.PI) / 180,
      m = C.forca / 3.6;
    const p = chute ? [0, r, C.z] : tipo === 'queda' ? [0, 2 + r, 8] : [-5, r, 8],
      v = chute
        ? [m * Math.cos(a) * Math.sin(b), m * Math.sin(a), -m * Math.cos(a) * Math.cos(b)]
        : tipo === 'queda'
          ? [1e-4, 0, 0]
          : [RAMPA, 0, 0];
    const J = new R.Jogada(
      { marcadores: [], osGol: null, x: p[0], z: p[2] },
      { p, v, c: { l: chute ? C.l * GIRO : 0, v: chute ? C.v * GIRO : 0, n: 0, f: 0 } },
      { r: 9, kx: 0 },
      () => 0.5,
    );
    J.osG = () => null;
    if (!chute) {
      J.gol = () => {};
      J.res = 'x';
    }
    const S = [],
      q = [];
    let sobe = false,
      alto = 0,
      gx = 0,
      gz = 0,
      linha = null,
      topo = 0,
      N = Math.round((chute ? 4 : tipo === 'queda' ? 3.2 : 20) / DT);
    for (let i = 0; i < N; i++) {
      const v0 = [...J.v],
        z0 = J.p[2];
      J.passo(DT);
      const V = Math.hypot(...J.v);
      gx += (J.v[2] / r + (chute ? C.v * GIRO * 2.4 : 0)) * DT;
      gz -= (J.v[0] / r + (chute ? C.l * GIRO * 1.5 : 0)) * DT;
      if (i % 2 === 0) S.push({ p: [...J.p], g: [gx, gz], rede: J.rede ? { ...J.rede } : null, t: J.t });
      if (chute) {
        if (!linha) {
          topo = Math.max(topo, J.p[1]);
          if (z0 > 0 && J.p[2] <= 0) linha = { t: J.t, x: J.p[0], y: J.p[1], v: Math.hypot(...v0) * 3.6 };
        }
        if (J.res && V < 0.3) break;
      } else if (tipo === 'queda') {
        if (J.v[1] > 0) {
          sobe = true;
          alto = Math.max(alto, J.p[1] - r);
        } else if (sobe) {
          q.push(alto);
          alto = 0;
          sobe = false;
        }
      } else if (V < 0.02) break;
    }
    return { tipo, S, q, rola: J.p[0] - p[0], linha, topo, res: J.res, P: { ...P }, C: { ...C }, r };
  }
  function medidas(P, C) {
    const q = roda('queda', P, C),
      r = roda('rampa', P, C),
      c = roda('chute', P, C),
      s = roda('chute', { ...P, ar: 0, curva: 0 }, { ...C, l: 0, v: 0 });
    return {
      quique: q.q[0] || 0,
      rola: r.rola,
      c: c.linha,
      res: c.res,
      topo: c.topo,
      desvio: c.linha && s.linha ? c.linha.x - s.linha.x : 0,
    };
  }
  const RES = { gol: 'goal', trave: 'post', fora: 'wide' },
    faixa = (v, a, b) =>
      v >= a && v <= b ? `${n(a)} to ${n(b)} m: inside` : `<span class="fora">${n(a)} to ${n(b)} m: outside</span>`;
  function tabela() {
    const h = medidas(HOJE, C),
      a = medidas(P, C),
      circ = (v) => v.diam * Math.PI * 100,
      L = (x, f) => (x ? f(x) : 'does not get there'),
      oficial = (v, a, b, t) => (v >= a - 1e-9 && v <= b + 1e-9 ? `${t}: inside` : `<span class="fora">${t}: outside</span>`);
    const T = [
      [
        'Mass',
        `${Math.round(HOJE.massa * 1000)} g`,
        `${Math.round(P.massa * 1000)} g`,
        oficial(P.massa * 1000, 410, 450, '410 a 450 g'),
      ],
      ['Circumference', `${n(circ(HOJE), 1)} cm`, `${n(circ(P), 1)} cm`, oficial(circ(P), 68, 70, '68 a 70 cm')],
      ['Bounce from 2 m', `${n(h.quique)} m`, `${n(a.quique)} m`, faixa(a.quique, 0.6, 1)],
      ['Roll from the ramp', `${n(h.rola)} m`, `${n(a.rola)} m`, faixa(a.rola, 4, 10)],
      ['Shot: time to the goal', L(h.c, (x) => `${n(x.t)} s`), L(a.c, (x) => `${n(x.t)} s`), ''],
      [
        'Shot: speed at the goal',
        L(h.c, (x) => `${Math.round(x.v)} km/h`),
        L(a.c, (x) => `${Math.round(x.v)} km/h`),
        `left at ${C.forca} km/h`,
      ],
      ['Shot: swerve from spin', L(h.c, () => `${n(Math.abs(h.desvio))} m`), L(a.c, () => `${n(Math.abs(a.desvio))} m`), ''],
      [
        'Shot: height at the line',
        L(h.c, (x) => `${n(x.y)} m`),
        L(a.c, (x) => `${n(x.y)} m`),
        `crossbar at 2.44 m; ${RES[a.res] || 'the ball stops short'}`,
      ],
    ];
    $('tab').innerHTML = T.map(
      (l) => '<tr>' + l.map((x, i) => (i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`)).join('') + '</tr>',
    ).join('');
    return a;
  }
  /* câmera de cada teste. k = pixels por metro no plano da bola */
  function camera() {
    const e = W / H;
    if (tipo === 'queda') {
      const k = H * 0.27,
        d = 6.5;
      Cena.camera({ pos: [0, 1.3, 8 + d], alvo: [0, 0], f: k * d, hor: H * 0.53 });
    } else if (tipo === 'rampa') {
      const k = W / (larg + 2.6),
        d = 14,
        y = 2.6;
      Cena.camera({
        pos: [larg / 2 - 5, y, 8 + d],
        alvo: [larg / 2 - 5, 0],
        f: k * d,
        hor: Math.min(H * 0.42, H * 0.74 - y * k * 0.9),
      });
    } else if (lado) {
      const k = W / (C.z + 5.5),
        d = 20,
        z = C.z / 2 - 0.6,
        y = 2.4;
      Cena.camera({ pos: [-d, y, z], alvo: [0, z], f: k * d, hor: Math.max(H * 0.3, H * 0.72 - y * k) });
    } else Cena.camera({ pos: [0.9, 1.75, C.z + (e > 1 ? 6.5 : 8)], alvo: [0, 0], f: Math.min(W * 1.05, H * 1.7), hor: H * 0.4 });
  }
  function desenha(i) {
    camera();
    const s = agora.S[Math.min(i, agora.S.length - 1)],
      g = $('guia').getContext('2d'),
      dpr = $('guia').width / W;
    const pos = tipo === 'queda' ? [0.35 + (Math.min(i, agora.S.length - 1) / 120) * 0.62, s.p[1], s.p[2]] : s.p;
    Cena.desenha({
      t: 1,
      led: '',
      bola: pos,
      giro: s.g,
      bolaE: agora.r / 0.11,
      rastro: null,
      efeito: false,
      rede: s.rede,
      tb: s.t,
      bonecos: [],
      festa: 0,
      gol: '',
      foco: [s.p[0], s.p[2]],
    });
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.font = '600 13px Archivo,sans-serif';
    g.textBaseline = 'middle';
    const tx = (t, x, y, al = 'left') => {
        g.textAlign = al;
        g.lineWidth = 4;
        g.strokeStyle = '#000b';
        g.strokeText(t, x, y);
        g.fillStyle = '#fff';
        g.fillText(t, x, y);
      },
      pj = (x, y, z) => Cena.proj(x, y, z),
      lin = (a, b, cor, w = 1.5, d = []) => {
        g.setLineDash(d);
        g.strokeStyle = cor;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
        g.stroke();
        g.setLineDash([]);
      };
    const cam = (A, cor, w, ate) => {
      g.strokeStyle = cor;
      g.lineWidth = w;
      g.lineJoin = 'round';
      g.beginPath();
      for (let j = 0; j <= Math.min(ate, A.S.length - 1); j += 2) {
        const c = A.S[j].p,
          q = pj(...desloca(A, c, j));
        j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]);
      }
      g.stroke();
    };
    /* na queda, o tempo corre para a direita, senão os quiques ficam um em cima do outro */
    const desloca = (A, c, j) => (A.tipo === 'queda' ? [0.35 + (j / 120) * 0.62, c[1], c[2]] : c);
    if (tipo === 'queda') {
      for (const [a, b] of [[0.6, 1]]) {
        const p = pj(0.35, b + agora.r, 8),
          q = pj(2.4, a + agora.r, 8);
        g.fillStyle = '#ffffff38';
        g.fillRect(p[0], p[1], q[0] - p[0], q[1] - p[1]);
        tx('FIFA range: 0.60 to 1.00 m', p[0] + 6, p[1] - 10);
      }
      const o = pj(-0.3, 2 + agora.r, 8),
        z = pj(-0.3, agora.r, 8);
      lin(o, z, '#fff9');
      lin([o[0] - 6, o[1]], [o[0] + 6, o[1]], '#fff');
      lin([z[0] - 6, z[1]], [z[0] + 6, z[1]], '#fff');
      tx('2 m', o[0] - 10, (o[1] + z[1]) / 2, 'right');
      const e = pj(0.35, -0.25, 8);
      tx('time runs to the right', e[0], Math.min(e[1], H - 12));
    }
    if (tipo === 'rampa') {
      const f = (x, z) => pj(x - 5, 0, z),
        A = [f(4, 8.35), f(10, 8.35), f(10, 8.75), f(4, 8.75)];
      g.fillStyle = '#ffffff40';
      g.beginPath();
      A.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.fill();
      tx('FIFA range: 4 to 10 m', (A[2][0] + A[3][0]) / 2, A[2][1] + 13, 'center');
      for (let m = 0; m <= larg; m += 2) {
        const a = f(m, 8.3),
          b = f(m, 8.8);
        lin(a, b, '#fffc');
        if (m <= 2 || m === larg) tx(`${m} m`, b[0], b[1] + 13, 'center');
      }
      const r1 = pj(-5, agora.r, 8),
        r2 = pj(-6, 1 + agora.r, 8);
      lin(r1, r2, '#fff9', 3);
    }
    if (antes) cam(antes, '#d0d0d0', 2, 1e9);
    cam(agora, '#ff5265', 3, i);
    if (antes && i >= agora.S.length - 1 && tipo === 'rampa') {
      for (const [A, t, dy] of [
        [antes, `antes ${n(antes.rola)} m`, -46],
        [agora, `agora ${n(agora.rola)} m`, -24],
      ]) {
        const p = pj(A.rola - 5, A.r, 8);
        lin([p[0], p[1] - 8], [p[0], p[1] + dy + 8], '#fff9');
        tx(t, p[0], p[1] + dy, 'center');
      }
    }
    if (tipo === 'chute' && agora.linha && agora.S[Math.min(i, agora.S.length - 1)].t >= agora.linha.t) {
      const l = agora.linha,
        p = pj(l.x, l.y, 0);
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(p[0], p[1], 11, 0, 7);
      g.stroke();
      tx(`${n(l.t)} s, ${Math.round(l.v)} km/h`, p[0], p[1] - 22, 'center');
    }
  }
  const igual = (a, b) => a && b && a.tipo === b.tipo && JSON.stringify([a.P, a.C]) === JSON.stringify([b.P, b.C]);
  function prepara(guarda) {
    const nova = roda(tipo, P, C);
    if (guarda && agora && agora.tipo === tipo && !igual(agora, nova)) antes = agora;
    else if (antes && antes.tipo !== tipo) antes = null;
    agora = nova;
    larg = tipo === 'rampa' ? Math.max(11, Math.ceil(agora.rola) + 1, antes ? Math.ceil(antes.rola) + 1 : 0) : 11;
    $('vista').hidden = tipo !== 'chute';
    $('vista').textContent = lado ? 'View from behind' : 'Side view';
    for (const b of document.querySelectorAll('[data-t]')) b.setAttribute('aria-pressed', b.dataset.t === tipo);
  }
  const toca = () => {
    t0 = performance.now();
    anda = true;
  };
  let passou = 0;
  function quadro(t) {
    requestAnimationFrame(quadro);
    if (!anda || window.__parado) return;
    const i = Math.max(0, (((t - t0) / 1000) * 120 * ($('lento').checked ? 0.2 : 1)) | 0);
    desenha(i);
    if (i >= agora.S.length - 1) anda = false;
  }
  function mostra() {
    for (const [k, , , , , f] of [...CB, ...CC]) {
      const o = $('o_' + k),
        c = $('i_' + k);
      o.textContent = f(ler(k));
      c.value = ler(k);
      c.setAttribute('aria-valuetext', f(ler(k)));
      const base = k === 'quique' ? HOJE.quiqueL : k in HOJE ? HOJE[k] : C0[k];
      c.parentNode.classList.toggle('mudou', Math.abs(ler(k) - base) > 1e-9);
    }
    tabela();
    const s = (o) => JSON.stringify(P) === JSON.stringify(o);
    $('hoje').setAttribute('aria-pressed', s(HOJE));
    $('antiga').setAttribute('aria-pressed', s(ANTIGA));
  }
  for (const [id, L] of [
    ['c1', CB],
    ['c2', CC],
  ])
    for (const [k, t, a, b, p] of L) {
      const d = document.createElement('div');
      d.className = 'c';
      d.innerHTML = `<label for="i_${k}">${t}</label><output id="o_${k}" for="i_${k}"></output><input type="range" id="i_${k}" min="${a}" max="${b}" step="${p}">`;
      $(id).append(d);
      const i = d.querySelector('input'),
        chute = id === 'c2' || k === 'ar' || k === 'curva' || k === 'perde';
      i.addEventListener('input', () => {
        por(k, +i.value);
        mostra();
      });
      /* ao soltar o controle, roda de novo o teste em que ele aparece */
      i.addEventListener('change', () => {
        const quer = chute ? 'chute' : k === 'grama' ? 'rampa' : k === 'quique' ? 'queda' : tipo;
        if (quer !== tipo) {
          R.ajusta(P);
          tipo = quer;
          agora = null;
          antes = null;
        }
        prepara(true);
        toca();
      });
    }
  for (const b of document.querySelectorAll('[data-t]'))
    b.onclick = () => {
      if (tipo !== b.dataset.t) {
        tipo = b.dataset.t;
        agora = null;
        antes = null;
      }
      prepara(true);
      toca();
    };
  const usa = (o) => {
    P = { ...o };
    mostra();
    prepara(true);
    toca();
  };
  $('hoje').onclick = () => usa(HOJE);
  $('antiga').onclick = () => {
    if (tipo !== 'rampa') {
      tipo = 'rampa';
      agora = roda('rampa', P, C);
      antes = null;
    }
    usa(ANTIGA);
  };
  $('vista').onclick = () => {
    lado = !lado;
    prepara(false);
    toca();
  };
  /* rodadas guardadas neste navegador */
  const CH = 'c9-bola';
  let G = [];
  try {
    G = JSON.parse(localStorage.getItem(CH)) || [];
  } catch (e) {}
  const muda = (o) => {
    const L = CB.filter(
      ([k]) => Math.abs((k === 'quique' ? o.quiqueL : o[k]) - (k === 'quique' ? HOJE.quiqueL : HOJE[k])) > 1e-9,
    ).map(([k, t, , , , f]) => `${t}: ${f(k === 'quique' ? HOJE.quiqueL : HOJE[k])} to ${f(k === 'quique' ? o.quiqueL : o[k])}`);
    return L.length ? L.join('; ') : 'nothing (today’s game)';
  };
  function lista() {
    const tb = $('log').tBodies[0];
    $('log').hidden = $('copia').hidden = !G.length;
    tb.innerHTML = G.map(
      (g, i) =>
        `<tr><td>${i + 1}</td><td>${muda(g.P)}</td><td>${n(g.m.quique)} m</td><td>${n(g.m.rola)} m</td><td>${g.m.c ? `${n(g.m.c.t)} s, swerve ${n(Math.abs(g.m.desvio))} m` : 'does not get there'}</td><td><button data-u="${i}">Usar</button></td></tr>`,
    ).join('');
    for (const b of tb.querySelectorAll('button'))
      b.onclick = () => {
        C = { ...G[b.dataset.u].C };
        usa(G[b.dataset.u].P);
      };
  }
  $('guarda').onclick = () => {
    G.push({ P: { ...P }, C: { ...C }, m: medidas(P, C) });
    try {
      localStorage.setItem(CH, JSON.stringify(G));
    } catch (e) {}
    lista();
    $('aviso').textContent = 'Setting saved.';
  };
  $('copia').onclick = async () => {
    const s = G.map(
      (g, i) =>
        `${i + 1}. ${muda(g.P)} | bounce ${n(g.m.quique)} m, roll ${n(g.m.rola)} m\n${JSON.stringify({ P: g.P, C: g.C })}`,
    ).join('\n');
    const x = $('texto');
    x.value = s;
    x.hidden = false;
    let ok = false;
    try {
      await navigator.clipboard.writeText(s);
      ok = true;
    } catch (e) {
      x.select();
      try {
        ok = document.execCommand('copy');
      } catch (e) {}
    }
    $('aviso').textContent = ok
      ? 'Copied. Paste it in the conversation to become a round in the log.'
      : 'Select the text above and copy it.';
  };
  function mede() {
    const p = $('palco');
    W = p.clientWidth;
    H = p.clientHeight;
    const d = Math.min(2, devicePixelRatio || 1),
      g = $('guia');
    g.width = Math.round(W * d);
    g.height = Math.round(H * d);
    Cena.tamanho(W, H, d);
    if (agora && !anda) desenha(1e9);
  }
  try {
    Cena.abrir($('tela'));
    Cena.epoca(4);
    Cena.qualidade(1);
  } catch (e) {
    $('palco').innerHTML =
      '<p style="color:#fff;padding:24px">This browser could not open the 3D scene. The measures below still work.</p>';
    mostra();
    lista();
    return;
  }
  mostra();
  lista();
  prepara(false);
  mede();
  new ResizeObserver(mede).observe($('palco'));
  requestAnimationFrame(quadro);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) desenha(1e9);
  else toca();
  window.__bola = {
    get e() {
      return { P, C, tipo, agora, antes };
    },
    desenha,
    prepara,
    usa,
    por,
    mostra,
    poeTipo(t) {
      if (t !== tipo) {
        tipo = t;
        agora = null;
        antes = null;
      }
      prepara(true);
    },
    poeLado(v) {
      lado = v;
    },
  };
})();
