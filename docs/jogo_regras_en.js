/* Camisa 9: regras do jogo (física da bola, atributos, dificuldade, fases e Cássio). Sem desenho, para poder ser testado sozinho.
   Eixos em metros: x para a direita, y para cima, z = distância até a linha do gol. */
if (typeof require === 'function' && typeof Corpo === 'undefined') Object.assign(globalThis, require('./jogo_corpo.js'));
if (typeof require === 'function' && typeof Mov === 'undefined') {
  globalThis.MOVIMENTOS = require('./jogo_animes.js');
  globalThis.Mov = require('./jogo_mov.js');
}
const Regras = (() => {
  const { lim, mix } = Num,
    MEIO = 3.66,
    TRAVE = 2.44,
    G = 9.8,
    PLANO = 0.5,
    FUNDO = 1.9; // gol oficial: 7,32 x 2,44 m
  /* a bola e a grama. A página bola.html muda estes valores com ajusta(); o jogo usa sempre os de BOLA.
   massa em kg e diam em m; quiqueL e quiqueF = parte da velocidade que volta na queda lenta e na forte; adere = atrito no quique;
   grama e gramaV = freio da rolagem (m/s², e quanto ele cresce por m/s); ar e curva multiplicam o arrasto e o efeito; perde = perda do giro por segundo */
  const BOLA = Object.freeze({
    massa: 0.43,
    diam: 0.22,
    quiqueL: 0.66,
    quiqueF: 0.5,
    adere: 0.4,
    grama: 0.65,
    gramaV: 0.1,
    ar: 1,
    curva: 1,
    perde: 0.04,
  });
  let B0 = { ...BOLA },
    R = 0.11,
    ESC = 1; // ESC: bola maior ou mais leve sente mais o ar
  const ajusta = (o) => {
    B0 = { ...BOLA, ...o };
    R = B0.diam / 2;
    ESC = (B0.diam / 0.22) ** 2 * (0.43 / B0.massa);
    return B0;
  };
  /* resistência do ar por metro (0,053 x coeficiente). Acima de uns 16 m/s o ar em volta da bola fica turbulento e segura menos: 0,20; devagar, 0,42 */
  const ARRASTO = (m) => {
    const t = Math.max(0, Math.min(1, (m - 8) / 8));
    return 0.053 * ESC * B0.ar * (0.42 - 0.22 * t * t * (3 - 2 * t));
  };
  /* giro da bola: l = efeito de lado e v = efeito para cima (contragiro) ou para baixo, em m/s² a 25 m/s; n e f = balanço do chute sem giro (força e fase) */
  const semGiro = () => ({ l: 0, v: 0, n: 0, f: 0 }); // o giro cai cerca de 4% por segundo: ajustado à medida em túnel de vento de Tuplin e outros (2012)
  const DEZ = [
    'Yuri Alberto',
    'Jô',
    'Guerrero',
    'Liedson',
    'Ronaldo',
    'Tévez',
    'Vagner Love',
    'Luizão',
    'Herrera',
    'Memphis Depay',
  ];
  /* comemoração de cada um: a que a fonte descreve como marca do jogador; sem fonte, fica uma genérica */
  const FESTA = {
    Ronaldo: {
      id: 'dedo',
      t: 'runs with a raised finger',
      f: [
        'Torcedores.com',
        'https://www.torcedores.com/noticias/2020/05/comemoracoes-marcantes-todo-torcedor-corinthians-lembra',
      ],
    },
    Guerrero: {
      id: 'atirador',
      t: 'mimics a sharpshooter',
      f: [
        'Torcedores.com',
        'https://www.torcedores.com/noticias/2020/05/comemoracoes-marcantes-todo-torcedor-corinthians-lembra',
      ],
    },
    'Memphis Depay': {
      id: 'ouvidos',
      t: 'closes his eyes and covers his ears',
      f: [
        'Lance!',
        'https://www.lance.com.br/lancepedia/entenda-a-comemoracao-de-memphis-depay-atacante-do-corinthians-e-da-holanda.html',
      ],
    },
    'Yuri Alberto': {
      id: 'bandeirinha',
      t: 'kicks the corner flag, as against Palmeiras in 2025',
      f: ['Trivela', 'https://trivela.com.br/brasil/corinthians-palmeiras-yuri-alberto-chute-bandeirinha-cartao/'],
    },
    Jô: {
      id: 'abertos',
      t: 'runs with open arms',
      f: ['Meu Timão, caption of a 2017 photo', 'https://www.meutimao.com.br/jogador-do-corinthians/jo'],
    },
    Luizão: { id: 'vibra' },
    Tévez: {
      id: 'ajoelha',
      t: 'opens his arms and kneels, as against Palmeiras in 2005',
      f: ['Video of the goal', 'https://www.youtube.com/watch?v=GCsI3ghVurg'],
    },
    Herrera: {
      id: 'deitado',
      t: 'throws himself on the grass, as in the 2008 final',
      f: ['Video of the goal', 'https://www.youtube.com/watch?v=6G3X-Q0dKAQ'],
    },
    Liedson: { id: 'vibra' },
    'Vagner Love': {
      id: 'braços',
      t: 'opens his arms and runs to the crowd, as in the 2019 final',
      f: ['Video of the goal', 'https://www.youtube.com/watch?v=TYxcr6SDqaM'],
    },
  };
  const DIF = {
    facil: { n: 'Easy', base: 0.05, ritmo: 20, erro: 0.85, ajuda: 1, tempo: 1.3 },
    normal: { n: 'Normal', base: 0.4, ritmo: 13, erro: 1.12, ajuda: 0.45, tempo: 1 },
    dificil: { n: 'Hard', base: 0.72, ritmo: 9, erro: 1.4, ajuda: 0, tempo: 0.8 },
  };
  /* atributos = números reais. A média de gols puxa para a média dos dez quando há poucos jogos (como se cada um tivesse mais 60 jogos comuns) */
  function elenco(T) {
    const L = DEZ.map((n) => {
      const j = T.find((j) => j.n === n),
        s = (k) => j.t.reduce((a, b) => a + b[k], 0),
        m = j.t.reduce((a, b) => (b[2] > a[2] ? b : a));
      return { n, jogos: s(1), gols: s(2), assist: s(3), melhor: m, media: s(2) / s(1), passe: s(3) / s(1) };
    });
    const tg = L.reduce((a, j) => a + j.gols, 0),
      ta = L.reduce((a, j) => a + j.assist, 0),
      tj = L.reduce((a, j) => a + j.jogos, 0);
    const esc = (k, f) => {
      const v = L.map(f),
        a = Math.min(...v),
        b = Math.max(...v);
      L.forEach((j, i) => (j[k] = (v[i] - a) / (b - a)));
    };
    esc('precisao', (j) => (j.gols + (60 * tg) / tj) / (j.jogos + 60));
    esc('potencia', (j) => j.melhor[2]);
    esc('curva', (j) => (j.assist + (60 * ta) / tj) / (j.jogos + 60));
    esc('calma', (j) => j.jogos);
    return L;
  }
  const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28318 * r());
  const nivel = (gols, D) => D.base + (1 - D.base) * (1 - Math.exp(-gols / D.ritmo));
  const TIPOS = [
    { id: 'penalti', n: 'Penalty', dica: 'Drag from the ball to the corner and release' },
    { id: 'meialua', n: 'Edge of the area', dica: 'From far out: strong and straight, the ball wobbles in the air' },
    { id: 'diagonal', n: 'From an angle', dica: 'The far corner is usually open' },
    { id: 'primeira', n: 'First-time shot', dica: 'Release when the ball passes the mark' },
    { id: 'marcador', n: 'With a defender', dica: 'Drag in a curve to go around' },
    { id: 'cabeca', n: 'Header', dica: 'Release when the circles meet' },
    { id: 'cobertura', n: 'Chip', dica: 'The goalkeeper came out: drag slowly so the ball rises' },
  ];
  /* um lance: posição da bola, tipo de chegada (parada, passe rasteiro ou cruzamento), marcadores e quanto o goleiro está adiantado */
  function base(f, d, l, rnd) {
    const q = { f, tipo: TIPOS[f], d, x: 0, z: 11, hc: R, gz: PLANO, lado: l, marcadores: [] };
    if (f === 1) {
      q.x = l * rnd() * 3.5;
      q.z = 17 + rnd() * 2.5;
    }
    if (f === 2) {
      q.x = l * (5.5 + rnd() * 2);
      q.z = 10 + rnd() * 3;
    }
    if (f === 3) {
      q.x = l * rnd() * 1.5;
      q.z = 13 + rnd() * 2;
      q.passa = mix(2.2, 1.5, d);
      q.passe = 1;
    }
    if (f === 4) {
      q.x = l * rnd() * 2.5;
      q.z = 16 + rnd() * 2;
      const s = q.z - 5.2,
        c = (q.x * s) / q.z,
        dois = d > 0.75;
      q.marcadores = (dois ? [-0.42, 0.42] : [0]).map((e) => ({ x: c + e + (dois ? 0 : l * 0.25), z: s }));
    }
    if (f === 5) {
      q.x = l * (0.4 + rnd() * 1.4);
      q.z = 6.5 + rnd() * 1.6;
      q.hc = 1.98;
      q.passa = mix(2.4, 1.8, d);
      q.passe = 2;
    }
    if (f === 6) {
      q.x = l * rnd() * 3;
      q.z = 15 + rnd() * 2.5;
      q.gz = mix(6.4, 5, d);
    }
    return q;
  }
  /* o Desafio é só de pênaltis: a cada gol o goleiro melhora um pouco. Os outros chutes ficam no Treino e nas fases */
  const lance = (gols, rnd, anterior, D) => base(0, nivel(gols, D), rnd() < 0.5 ? -1 : 1, rnd);
  const prazo = (j, d, D) => mix(5, 7, j.calma) * mix(1, 0.62, d) * D.tempo; // segundos para chutar
  /* bola que chega: posição no tempo t (o contato ideal é na metade de q.passa) */
  function chegada(q, t) {
    if (q.trilha) return q.trilha(t - q.passa / 2);
    const s = (t / q.passa) * 2 - 1; // -1 longe, 0 contato
    if (q.passe === 1) return [q.x + q.lado * 3.4 * s, R, q.z];
    const e = q.lado * 7.5;
    return [
      q.x - e * s * (s < 0 ? 1 : 0.55),
      Math.max(R, q.hc + 1.9 * -s * (1 + 0.62 * s) - (s > 0 ? s * 2.2 : 0)),
      q.z - 2.6 * Math.max(0, -s) - 1.2 * Math.max(0, s),
    ];
  }
  const ar = (v, c, t = 0) => {
    const m = Math.hypot(...v) || 1e-9,
      h = Math.hypot(v[0], v[2]) || 1,
      g = (ESC * B0.curva * Math.exp(-B0.perde * t) * m) / 25,
      l = (c.l || 0) * g + (c.n ? c.n * Math.sin(c.f + 6.9 * t) * g * g * Math.exp(B0.perde * t) : 0),
      u = (c.v || 0) * g,
      d = ARRASTO(m) * m,
      s = v[1] / m;
    return [
      -d * v[0] - (v[2] / h) * l - (v[0] / m) * s * u,
      -G - d * v[1] + (h / m) * u,
      -d * v[2] + (v[0] / h) * l - (v[2] / m) * s * u,
    ];
  };
  function voa(p, v, c, z) {
    p = [...p];
    v = [...v];
    let t = 0;
    const dt = 1 / 120;
    while (p[2] > z && t < 4) {
      const a = ar(v, c, t);
      for (let i = 0; i < 3; i++) {
        v[i] += a[i] * dt;
        p[i] += v[i] * dt;
      }
      t += dt;
    }
    const s = v[2] ? (p[2] - z) / v[2] : 0;
    return [p[0] - v[0] * s, p[1] - v[1] * s, t - s];
  }
  /* alvo [x,y] no plano do gol; forca 0 a 1; efeito -1 a 1 (positivo curva para a direita). Procura a velocidade inicial que, com ar e efeito, chega ao alvo */
  function chute(j, q, { alvo, forca, efeito = 0, atraso = 0, mouse = false }, D, rnd) {
    const cab = q.passe === 2,
      dist = Math.hypot(q.x - alvo[0], q.z),
      ex = Math.max(0, forca - 0.88) / 0.12;
    const s =
      mix(0.29, 0.18, j.precisao) *
        D.erro *
        (mouse ? 1.2 : 1) *
        (cab ? 1.25 : 1) *
        (dist / 11) ** 0.75 *
        (1 + ex * 1.1) *
        (forca < 0.45 && !cab ? 1.7 : 1) +
      atraso;
    let ax = alvo[0],
      ay = alvo[1];
    const folga = mouse ? 0 : (0.3 + 0.1 * j.precisao) * D.ajuda; // ajuda de mira do toque: quase no canto vira canto
    if (folga && Math.abs(ax) > MEIO - 0.2 && Math.abs(ax) < MEIO + folga) ax = Math.sign(ax) * (MEIO - 0.2);
    if (folga && ay > TRAVE - 0.2 && ay < TRAVE + folga) ay = TRAVE - 0.2;
    ax += normal(rnd) * s;
    ay = Math.max(R + 0.02, ay + normal(rnd) * s * 0.62 + ex * 0.35);
    const vel =
        (cab
          ? mix(9, 17.5, forca)
          : forca < 0.45
            ? mix(9, 15, lim((forca - 0.25) / 0.2, 0, 1))
            : mix(15, mix(25, 30, j.potencia), (forca - 0.45) / 0.55)) *
        (1 - Math.min(0.35, atraso)),
      ef = lim(efeito, -1, 1),
      cava = forca < 0.45 && !cab,
      /* cavadinha leva contragiro e flutua; chute em curva cai um pouco no fim; chute forte e reto sai sem giro e balança */
      c = {
        l: ef * mix(6, 10, j.curva) * (cab ? 0.3 : 1),
        v: cab ? -1 : cava ? mix(6, 3, lim((forca - 0.25) / 0.2, 0, 1)) : -3.2 * Math.abs(ef) - (forca < 0.75 ? 0.8 : 0),
        n: !cab && forca > 0.76 && Math.abs(ef) < 0.14 ? mix(2.4, 4.2, lim((forca - 0.76) / 0.16, 0, 1)) : 0,
        f: rnd() * 6.2832,
      };
    const p = [q.x, q.hc, q.z];
    let t = Math.hypot(q.x - ax, q.z) / vel;
    const v = [(ax - q.x) / t, (ay - q.hc) / t + (G * t) / 2, -q.z / t];
    for (let i = 0; i < 8; i++) {
      const e = voa(p, v, c, 0);
      v[0] -= (e[0] - ax) / e[2];
      v[1] -= (e[1] - ay) / e[2];
      t = e[2];
    }
    return { p, v, c, tv: t, alvo: [ax, ay], forca, vel };
  }
  /* Cássio: adianta o lado que o jogador mais usa ou espera e reage à direção inicial da bola, sem contar o efeito */
  function goleiro(q, c, hist, rnd) {
    const d = q.d,
      kx0 = q.gz;
    let z = q.gz;
    const kx = q.gx ?? lim(z > 1 ? (q.x * z) / q.z : (q.x / q.z) * 1.5, -1.4, 1.4),
      k = { kx, z0: kx0, z, vb: mix(2.6, 5.2, d), reach: 2.9, vel: mix(5.8, 10.6, d) };
    if (z > 1 && !q.bloqueia) {
      for (let u = z; u >= PLANO; u -= 0.3) {
        const e = voa(c.p, c.v, c.c, u);
        if (0.2 + (k.z0 - u) / k.vb < e[2] && (e[1] < 2.45 || u < PLANO + 0.3)) {
          z = u;
          break;
        }
        if (u - 0.3 < PLANO || 0.2 + (k.z0 - u) / k.vb >= e[2]) {
          z = u;
          break;
        }
      }
      k.z = z;
    }
    const n = hist.length,
      dir = hist.filter((h) => h > 0).length;
    const pDir = n < 3 ? 0.5 : lim(0.5 + (dir / n - 0.5) * mix(0.5, 1.5, d), 0.1, 0.9);
    k.habito = n >= 5 && Math.abs(pDir - 0.5) > 0.27 ? Math.sign(pDir - 0.5) : 0;
    if (q.mao) {
      k.r = 0.45;
      k.r2 = 0.6;
      k.a1 = [kx, 0.9];
      k.a2 = [kx + 0.8, 1];
      k.tc = 9;
      return k;
    }
    const [x1, y1] = voa(c.p, c.v, LISA, z),
      real = voa(c.p, c.v, c.c, z),
      er = mix(0.7, 0.14, d);
    k.tc = real[2] + 0.1;
    /* cara a cara: ele já saiu do gol, não recua. Lê o pé de quem chuta e se joga na bola quase junto com o toque */
    if (q.bloqueia) {
      const dx = real[0] - kx,
        perto = Math.abs(dx) < 0.75,
        certo = perto || rnd() < mix(0.55, 0.78, d),
        lx = certo ? real[0] + normal(rnd) * er * (perto ? 0.35 : 0.6) : kx - dx;
      k.vel = mix(4.2, 6, d);
      k.r = Math.max(mix(0.07, 0.02, d) + rnd() * 0.03, real[2] - Math.abs(lx - kx) / k.vel - 0.12);
      k.r2 = k.r + 0.1;
      k.reach = 2.6;
      k.a1 = [lx, Math.max(0.18, lim(real[1], 0, 1.6) * 0.85)];
      k.a2 = [lx, lim(real[1], 0.15, 1.8)];
      return k;
    }
    if (rnd() < (q.f === 0 ? 0.42 : 0.14) + d * 0.1) {
      k.cedo = true;
      k.r = -0.04;
      k.reach = 3.2;
      const s = rnd() < pDir ? 1 : -1;
      k.a1 = [kx + s * 2.9, 0.4 + rnd()];
      k.r2 = 0.16;
      k.a2 = [k.a1[0], mix(k.a1[1], real[1], mix(0.3, 0.9, d))];
    } else {
      k.r = mix(0.26, 0.12, d) + rnd() * 0.05;
      k.a1 = [x1 + normal(rnd) * er, Math.max(0.15, y1 + normal(rnd) * er * 0.5)];
      const s = mix(0.3, 0.85, d);
      k.r2 = k.r + 0.17;
      k.a2 = [k.a1[0] + lim((real[0] - k.a1[0]) * s, -0.7, 0.7), k.a1[1] + lim((real[1] - k.a1[1]) * s, -0.5, 0.5)];
    }
    return k;
  }
  const LISA = semGiro();
  /* mãos do goleiro no instante t depois do chute; e = quanto do mergulho já foi feito */
  function maos(k, t) {
    const m = lim((t - k.r2) / 0.18, 0, 1),
      a = [mix(k.a1[0], k.a2[0], m), mix(k.a1[1], k.a2[1], m)];
    const b = [k.kx, 0.95],
      dx = a[0] - b[0],
      dy = a[1] - b[1],
      dist = Math.hypot(dx, dy) || 0.01,
      alc = Math.hypot((k.reach * dx) / dist, (1.62 * dy) / dist);
    const tt = Math.max(0, t - k.r),
      anda = k.vel * Math.max(0, tt - 0.05 * (1 - Math.exp(-tt / 0.05))),
      s = Math.min(dist, alc, anda);
    return { x: b[0] + (dx / dist) * s, y: Math.max(0.12, b[1] + (dy / dist) * s), e: lim(s / 1.4, 0, 1), dist: s };
  }
  function corpo(k, t) {
    // quadril e pés seguem as mãos; depois do contato o corpo cai
    const h = maos(k, t),
      px = k.kx,
      dx = h.x - px,
      e = lim(Math.abs(dx) / 1.3, 0, 1),
      L = 1.28;
    const b0 = [mix(px, px + dx * 0.32, e), mix(0.95, Math.max(0.28, h.y * 0.5 + 0.12), e)],
      vx = h.x - b0[0],
      vy = h.y - b0[1],
      l = Math.hypot(vx, vy) || 1;
    const hip =
      e > 0.25 ? [h.x - (vx / l) * Math.min(l, L), Math.max(0.2, h.y - (vy / l) * Math.min(l, L))] : [px + dx * 0.3, 0.92];
    const o = { h, e, hip, pe: [mix(px, hip[0] - Math.sign(dx) * 0.72, e), mix(0.08, Math.max(0.1, hip[1] * 0.55), e)] };
    const cai = Math.max(0, t - k.tc),
      y = 4.9 * cai * cai;
    if (cai && e > 0.3) {
      h.y = Math.max(0.14, h.y - y);
      hip[1] = Math.max(0.2, hip[1] - y);
      o.pe[1] = Math.max(0.1, o.pe[1] - y);
    }
    return o;
  }
  const ALT = 1.95;
  /* goleiro adiantado volta para o gol quando a bola sobe */
  const zGoleiro = (k, t) => Math.max(k.z, k.z0 - k.vb * Math.max(0, t - 0.2));
  /* o mesmo esqueleto serve para desenhar e para a bola bater */
  const espera = (x, z, b = 0, ang = 0, pes) => {
    const p = { ...Poses.POSES.espera };
    p.q = [0, 0.76 - b, 0];
    if (pes) Object.assign(p, pes);
    return Corpo.esqueleto(p, [x, 0, z], ang, ALT);
  };
  /* escolhe o mergulho pelo lugar em que a mão precisa chegar e ajusta tempo e deslocamento para ela chegar junto */
  function plano(k) {
    if (k.pl) return k.pl;
    const f = maos(k, 60),
      dx = f.x - k.kx,
      ax = Math.abs(dx),
      y = f.y,
      perto = ax < 1.45,
      n =
        ax < 0.5
          ? y > 1.9
            ? 'gcima'
            : y < 0.5
              ? 'gpe'
              : 'gpeito'
          : y < 0.5
            ? perto
              ? 'gchaoc'
              : 'gchao'
            : y < 1.2
              ? perto
                ? 'gmeioc'
                : 'gmeio'
              : y < 1.8
                ? 'gtronco'
                : perto
                  ? 'galtoc'
                  : 'galto',
      tq = Mov.toque(n),
      lado = -dx,
      esp = ax >= 0.5 && Math.sign(tq[1]) !== Math.sign(lado),
      L = Math.abs(tq[1]),
      r = Mov.le(n, tq[0]).r,
      Lr = Math.abs(r[0]);
    return (k.pl = {
      n,
      esp,
      ct: tq[0],
      d: Mov.dur(n),
      tf: Math.max(k.r, 0) + f.dist / k.vel + 0.05,
      sc: ax < 0.5 ? 1 : lim((ax / (ALT / 1.8) - (L - Lr)) / (Lr || 1), -0.3, 1.9),
      ax,
    });
  }
  /* quanto falta para a mão desenhada chegar aonde o goleiro mirou: a gravação do mergulho tem um alcance fixo, então o corpo inteiro completa a diferença */
  function falta(k, P) {
    if (P.fx !== undefined) return;
    P.fx = P.fy = 0;
    const f = maos(k, 60);
    if (P.ax < 0.5 && f.y > 0.5 && f.y < 1.9) return;
    const p = Mov.le(P.n, P.ct, P.esp),
      z = k.z;
    for (let i = 0; i < 4; i++) {
      const y = f.y - P.fy,
        o = Mov.corpo(p, [k.kx - (p.r[0] * P.sc * ALT) / 1.8 + P.fx, 0, z], 0, ALT, {
          e: [f.x + 0.09, y, z + 0.2, 1],
          d: [f.x - 0.09, y, z + 0.2, 1],
        });
      let m = 9,
        g;
      for (const h of [o.maE, o.maD]) {
        const x = f.x - h[0],
          v = y - h[1],
          l = Math.hypot(x, v);
        if (l < m) {
          m = l;
          g = [x, v];
        }
      }
      if (m < 0.05) break;
      P.fx = lim(P.fx + g[0], -1, 1);
      P.fy = lim(P.fy + g[1], -0.12, 0.5);
    }
  }
  function ossosGoleiro(k, t) {
    if (k.mt === t) return k.mo;
    const z = zGoleiro(k, t),
      r = k.r;
    let o;
    if (t <= r) o = espera(k.kx, z);
    else {
      const P = plano(k),
        u = t < P.tf ? P.ct * lim((t - r) / (P.tf - r), 0, 1) : P.ct + (t - P.tf),
        h = maos(k, t),
        no = /gchao|gmeio|gtronco|galto/.test(P.n),
        dep = u - P.d - 0.35;
      let p = Mov.le(P.n, Math.min(u, P.d), P.esp),
        rx = p.r[0] * P.sc;
      const w = lim(h.dist / 0.45, 0, 1) * (1 - lim((u - P.ct - 0.06) / 0.22, 0, 1));
      if (dep > 0 && no) {
        const g = Math.min(1, dep / 0.3),
          l = Mov.le('levantac', lim(dep * 0.8, 0, Mov.dur('levantac')), P.esp);
        p = Mov.mistura(p, l, g);
      }
      falta(k, P);
      const v = lim((t - r) / (P.tf - r), 0, 1),
        sb = v * v * (3 - 2 * v),
        cai = Math.max(0, t - P.tf),
        yl = P.fy > 0 ? Math.max(0, P.fy * sb - 4.9 * cai * cai) : P.fy * sb;
      o = Mov.corpo(
        p,
        [k.kx - (rx * ALT) / 1.8 + P.fx * sb, 0, z],
        0,
        ALT,
        w > 0.01 ? { e: [h.x + 0.09, h.y - yl, z + 0.2, w], d: [h.x - 0.09, h.y - yl, z + 0.2, w] } : {},
      );
      if (Math.abs(yl) > 0.005) Mov.sobe(o, yl);
      const f = lim((t - r) / 0.09, 0, 1);
      if (f < 1) o = Mov.funde(espera(k.kx, z), o, f);
    }
    k.mt = t;
    return (k.mo = o);
  }
  const pulo = (t) => Math.max(0, 0.34 - Math.abs(t - 0.3) * 1.25);
  const ossosMarcador = (m, t) => (m.ossos ? m.ossos(t) : Corpo.esqueleto(Poses.POSES.zaga, [m.x, pulo(t), m.z], 0, 1.82));
  const cota = (o) => [
    ['mao', o.maE, o.maE, 0.15],
    ['mao', o.maD, o.maD, 0.15],
    ['braco', o.coE, o.maE, 0.05],
    ['braco', o.coD, o.maD, 0.05],
    ['braco', o.omE, o.coE, 0.06],
    ['braco', o.omD, o.coD, 0.06],
    ['corpo', o.peito, o.q, 0.17],
    ['corpo', o.cab, o.cab, 0.13],
    ['perna', o.qdE, o.joE, 0.085],
    ['perna', o.qdD, o.joD, 0.085],
    ['perna', o.joE, o.toE, 0.06],
    ['perna', o.joD, o.toD, 0.06],
  ];
  class Jogada {
    constructor(q, c, k, rnd) {
      Object.assign(this, {
        q,
        c,
        k,
        rnd,
        t: 0,
        p: [...c.p],
        v: [...c.v],
        s: { ...c.c },
        res: null,
        ev: [],
        toques: 0,
        rede: null,
      });
    }
    osG(t) {
      return this.q.osGol ? this.q.osGol(t) : ossosGoleiro(this.k, t);
    }
    passo(dt) {
      const { p, v } = this,
        z0 = p[2],
        a = this.preso ? [0, 0, 0] : ar(v, this.s, this.t);
      this.t += dt;
      if (this.preso) {
        const o = this.osG(this.t),
          u = [0, 1, 2].map((i) => (o.maE[i] + o.maD[i]) / 2);
        u[2] += 0.1;
        for (let i = 0; i < 3; i++) {
          v[i] = 0;
          p[i] = mix(p[i], u[i], 0.25);
        }
        p[1] = Math.max(R, p[1]);
        return;
      }
      for (let i = 0; i < 3; i++) {
        v[i] += a[i] * dt;
        p[i] += v[i] * dt;
      }
      if (p[1] < R) this.quica();
      if (p[1] < R + 0.005 && !v[1]) {
        const m = Math.hypot(v[0], v[2]),
          f = Math.max(0, 1 - ((B0.grama + m * B0.gramaV) * dt) / (m || 1));
        v[0] *= f;
        v[2] *= f;
      }
      for (const m of this.q.marcadores)
        if (Math.abs(p[2] - m.z) < 0.9 && this.colide('marcador', ossosMarcador(m, this.t), null, dt)) break;
      if (Math.abs(p[2] - zGoleiro(this.k, this.t)) < 1.3 && Math.abs(p[0]) < MEIO + 1.5 && !this.dentro) {
        const a = this.osAnt && this.osT === this.t - dt ? this.osAnt : this.osG(this.t - dt),
          b = this.osG(this.t);
        this.osAnt = b;
        this.osT = this.t;
        this.colide('defesa', b, a, dt);
      }
      this.gol(z0, dt);
      if (this.res) return;
      if (this.toques && ((v[2] > 0.4 && p[2] > this.toqueZ + 0.5) || Math.hypot(...v) < 0.6 || this.t > this.tToque + 1.6))
        this.fim(this.quem);
      else if (this.t > 4) this.fim(this.quem || 'fora');
    }
    /* quique: a batida mais forte devolve menos, e a grama segura a bola conforme o giro. Contragiro freia, bola rolando para a frente escorrega e acelera */
    quica() {
      const { p, v, s } = this;
      p[1] = R;
      if (v[1] >= -0.5) {
        v[1] = 0;
        return;
      }
      const vn = -v[1],
        e = mix(B0.quiqueL, B0.quiqueF, lim(vn / 13, 0, 1)),
        h = Math.hypot(v[0], v[2]) || 0.01,
        g = Math.exp(-B0.perde * this.t),
        B = 0.75 * s.v * g,
        at = 0.5 * (1 + e) * vn,
        d = lim(B0.adere * (h + B), -at, at),
        k = Math.max(0, 1 - d / h),
        L = 0.75 * s.l * g * 0.12;
      v[1] = vn * e;
      v[0] *= k;
      v[2] *= k;
      const x = v[2] / (h * k || 1),
        z = v[0] / (h * k || 1);
      v[0] += -x * L * Math.min(1, vn / 6);
      v[2] += z * L * Math.min(1, vn / 6);
      s.v = lim((B - 1.5 * d) / 0.75 / g, -9, 9);
      s.l *= 0.6;
      s.n = 0;
      if (v[1] > 1) this.ev.push('quique');
    }
    colide(quem, o, ant, dt) {
      const { p, v } = this;
      let m = null;
      const A = cota(o),
        B = ant && cota(ant);
      A.forEach(([parte, a, b, r], i) => {
        const d = [0, 1, 2].map((n) => b[n] - a[n]),
          L = d[0] * d[0] + d[1] * d[1] + d[2] * d[2],
          t = L ? lim(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / L, 0, 1) : 0;
        const n = [0, 1, 2].map((n) => p[n] - a[n] - d[n] * t),
          l = Math.hypot(...n),
          e = r + R - l;
        if (e > 0 && (!m || e > m.e))
          m = {
            e,
            n: n.map((c) => c / (l || 1)),
            parte,
            w: B ? [0, 1, 2].map((n) => lim(mix(a[n] - B[i][1][n], b[n] - B[i][2][n], t) / dt, -6, 6) * 0.5) : [0, 0, 0],
          };
      });
      if (!m) return false;
      const n = m.n,
        vr = v.map((c, i) => c - m.w[i]),
        vn = vr[0] * n[0] + vr[1] * n[1] + vr[2] * n[2];
      for (let i = 0; i < 3; i++) p[i] += n[i] * m.e;
      if (vn >= 0) return false;
      const f = Math.hypot(...v);
      if (quem === 'defesa' && m.parte === 'mao' && f < 17 && n[2] > 0.75 && !this.toques) {
        this.preso = this.agarra = true;
        this.toca(quem);
        this.fim(quem);
        return true;
      }
      const el = m.parte === 'mao' ? 0.22 : m.parte === 'corpo' ? 0.3 : 0.4,
        tg = m.parte === 'mao' ? 0.72 : 0.85; // devolução na direção do choque e atrito de lado
      for (let i = 0; i < 3; i++) {
        const nn = vn * n[i];
        v[i] = (vr[i] - nn) * tg - nn * el + m.w[i];
      }
      this.s = semGiro();
      this.toca(quem);
      return true;
    }
    toca(quem) {
      if (!this.toques || this.quem === 'trave') {
        this.tToque = this.t;
        this.toqueZ = this.p[2];
        this.onde = this.onde || [this.p[0], this.p[1]];
      }
      if (this.t - (this.ult ?? -1) > 0.08) this.ev.push(quem === 'trave' ? 'trave' : 'luva');
      this.ult = this.t;
      this.toques++;
      if (quem === 'defesa') this.raspou = true;
      if (this.quem !== 'defesa') this.quem = quem;
    }
    gol(z0, dt) {
      const { p, v } = this;
      if (Math.abs(p[2]) < 0.35 && !this.dentro) {
        for (const s of [-1, 1]) {
          const ex = p[0] - s * (MEIO + 0.06),
            d = Math.hypot(ex, p[2]);
          if (d < R + 0.06 && p[1] < TRAVE + 0.12) this.bate(ex / d, 0, p[2] / d, d);
        }
        const ey = p[1] - (TRAVE + 0.06),
          d = Math.hypot(ey, p[2]);
        if (d < R + 0.06 && Math.abs(p[0]) < MEIO + 0.12) this.bate(0, ey / d, p[2] / d, d);
      }
      if (z0 > -R && p[2] <= -R && !this.dentro) {
        if (Math.abs(p[0]) < MEIO && p[1] < TRAVE) {
          this.dentro = true;
          this.gaveta = !this.raspou && Math.abs(p[0]) > MEIO - 1 && p[1] > TRAVE - 0.95;
          this.onde = [p[0], p[1]];
          if (this.res !== 'defesa') this.fim('gol');
        } else if (!this.res) {
          const o = [p[0], p[1]];
          this.fim(this.raspou ? 'defesa' : this.quem || 'fora');
          this.onde = o;
        }
      }
      const zb = (y) => -(FUNDO - lim(y / TRAVE, 0, 1)),
        mola = (e, vv) => (vv > 0 ? e * 70 - vv * 20 : e * 340 - vv * 13); // rede: segura a bola na ida e quase não devolve na volta, como barbante frouxo; vv positivo = bola voltando
      let e = 0,
        l = 0;
      if (this.dentro) {
        const ez = zb(p[1]) + R - p[2];
        if (ez > 0) {
          v[2] += mola(ez, v[2]) * dt;
          e = ez;
          l = 1;
          v[0] *= 1 - 5 * dt;
          v[1] *= 1 - 5 * dt;
        }
        const ex = Math.abs(p[0]) - (MEIO - R);
        if (ex > 0) {
          const s = Math.sign(p[0]);
          v[0] -= s * mola(ex, -v[0] * s) * dt;
          v[2] *= 1 - 4 * dt;
          if (ex > e) {
            e = ex;
            l = 2 * s;
          }
        }
        const ey = p[1] - (TRAVE - R);
        if (ey > 0) {
          v[1] -= mola(ey, -v[1]) * dt;
          v[2] *= 1 - 4 * dt;
          if (ey > e) {
            e = ey;
            l = 3;
          }
        }
        if (p[2] > -R && v[2] > 0) {
          p[2] = -R;
          v[2] *= -0.2;
        }
        /* a rede estica até um limite: depois dele a bola para, senão a mola a lança para longe */
        if (ex > 0.7) {
          const s = Math.sign(p[0]);
          p[0] = s * (MEIO - R + 0.7);
          if (v[0] * s > 0) v[0] = 0;
          e = Math.min(e, 1);
        }
        if (ez > 1) {
          p[2] = zb(p[1]) + R - 1;
          if (v[2] < 0) v[2] = 0;
          e = Math.min(e, 1);
        }
        if (ey > 0.5) {
          p[1] = TRAVE - R + 0.5;
          if (v[1] > 0) v[1] = 0;
          e = Math.min(e, 1);
        }
      } else if (p[2] < -R && p[2] > zb(p[1]) - 0.1) {
        // por fora: rede do lado ou de cima
        const ex = MEIO + R - Math.abs(p[0]);
        if (ex > 0 && ex < 0.6 && p[1] < TRAVE) {
          const s = Math.sign(p[0]);
          v[0] += s * mola(ex, v[0] * s) * dt;
          v[2] *= 1 - 5 * dt;
          e = ex;
          l = -2 * s;
        } else if (Math.abs(p[0]) < MEIO) {
          const ey = TRAVE + R - p[1];
          if (ey > 0 && ey < 0.6) {
            v[1] += mola(ey, v[1]) * dt;
            v[2] *= 1 - 3 * dt;
            e = ey;
            l = -3;
          }
        }
      }
      if (e > 0.02) {
        if (!this.rede) {
          this.ev.push('rede');
          this.rede = {};
        }
        Object.assign(this.rede, { lado: l, x: p[0], y: p[1], z: p[2], e, t: this.t, m: Math.max(this.rede.m || 0, e) });
      } else if (this.rede) this.rede.e = 0;
      if (p[2] < -6.9 && v[2] < 0 && p[1] < 1.15 && z0 >= -6.9) {
        p[2] = -6.9;
        v[2] *= -0.35;
        this.ev.push('placa');
      }
      if (p[2] < -11) {
        v[0] = v[2] = 0;
      }
    }
    bate(nx, ny, nz, d) {
      const v = this.v,
        n = v[0] * nx + v[1] * ny + v[2] * nz;
      if (n >= 0) return;
      const f = 1.72;
      v[0] -= f * n * nx;
      v[1] -= f * n * ny;
      v[2] -= f * n * nz;
      const s = R + 0.061 - d;
      this.p[0] += nx * s;
      this.p[1] += ny * s;
      this.p[2] += nz * s;
      this.s = semGiro();
      this.traves = (this.traves || 0) + 1;
      this.ondeTrave = [this.p[0], this.p[1]];
      this.toca('trave');
    }
    fim(r) {
      this.res = r;
      this.tr = this.t;
      this.ev.push(r);
      if (!this.onde) this.onde = [this.p[0], this.p[1]];
    }
  }
  /* dez gols que aconteceram, um por jogador. A descrição e o minuto saem da fonte citada; posição exata e goleiro são adaptação */
  const HIST = [
    {
      n: 'Luizão',
      ano: 2001,
      rival: 'Santos',
      placar: '5-0',
      onde: 'Pacaembu',
      data: '18 Mar 2001',
      torneio: 'Paulista',
      min: "40' of the 1st half",
      txt: 'Kléber crossed from the left. Luizão controlled it on the other side of the area, cut inside, left Galván behind and shot low into the left corner.',
      fonte: ['Acervo Santista', 'https://acervosantista.com.br/18-03-2001-corinthians-5-x-0-santos-campeonato-paulista/'],
      q: { f: 4, x: 4.7, z: 12.1, gz: 2.2, marcadores: [{ x: 3.4, z: 9 }] },
      ok: (J) => J.c.forca >= 0.7,
      meta: 'Strong shot',
      festa: { id: 'padrao', grupo: 1, time: ['palmas', 'abertos', 'punho', 'palmas'] },
    },
    {
      n: 'Tévez',
      ano: 2005,
      rival: 'Palmeiras',
      placar: '1-1',
      onde: 'Morumbi',
      data: '16 Oct 2005',
      torneio: 'Brasileirão',
      min: "20' of the 1st half",
      txt: 'He burst down the left from midfield, beat the first defender at the edge of the area, left Gamarra on the ground and slotted it past Marcos.',
      fonte: [
        'Gazeta Esportiva',
        'https://www.gazetaesportiva.com/futebol/de-novo-rival-tevez-viveu-polemica-de-interferencia-externa-em-derby/',
      ],
      q: { f: 4, x: -8, z: 10.5, gz: 2.6 },
      ok: (J) => J.onde[0] < -1.4,
      meta: 'In the left corner, as he did',
      festa: {
        id: 'ajoelha',
        t: 'ran free with open arms, fell to his knees and the team knelt around him',
        f: ['video of the goal', ''],
        rota: [[-15, 5]],
        grupo: 1,
        t0: 2.2,
        fica: 4.6,
        time: ['joelho', 'joelho', 'joelho', 'curvo', 'curvo'],
      },
      cena: {
        pre: 1.8,
        vem: [-6, 63],
        fala: 'Corinthians win the ball in their own half',
        ini: [-20.4, 45.5],
        de: ['Companheiro', 8, [-9, 57]],
        para: [-21.4, 34.5],
        T: 1.7,
        h: 2.6,
        gana: 0.88,
        def: [
          [-17.4, 33.5],
          [-9.5, 18.5],
        ],
        sai: 4,
        vsai: 2.4,
        passos: ['Run to the ball', 'Cut inside and lose the defenders', 'Slot it past the goalkeeper'],
        meta2: 'Dribble past a defender',
      },
    },
    {
      n: 'Herrera',
      ano: 2008,
      rival: 'Sport',
      placar: '3-1',
      onde: 'Morumbi',
      data: '4 Jun 2008',
      torneio: 'Copa do Brasil, final',
      min: "22' of the 1st half",
      txt: 'André Santos led the counter-attack down the left. In the area, the ball crossed from one side to the other to Herrera, who shot while falling, high into the left corner.',
      fonte: [
        'Jornal de Brasília',
        'https://jornaldebrasilia.com.br/futebol/timao-vence-sport-e-vai-com-vantagem-para-o-segundo-jogo-da-final/',
      ],
      q: { f: 3, x: 5.6, z: 10.2, gz: 3.4, passa: 1.7, passe: 1, lado: -1 },
      ok: (J) => J.onde[0] < -1.6,
      meta: 'In the left corner, as he did',
      festa: {
        id: 'deitado',
        t: 'lay face down on the grass, with his chin on his hands, and the team piled on top',
        f: ['video of the goal', ''],
        rota: [[14, 12]],
        grupo: 1,
        t0: 2.4,
        fica: 4.4,
        time: ['palmas', 'punho', 'alto'],
        res: 'reserva09',
      },
    },
    {
      n: 'Ronaldo',
      ano: 2009,
      rival: 'Santos',
      placar: '3-1',
      onde: 'Vila Belmiro',
      data: '26 Apr 2009',
      torneio: 'Paulista, final',
      min: '2nd half',
      txt: 'In a counter-attack, he received from Elias, got rid of the defender, saw Fábio Costa off his line and chipped him with the left foot.',
      fonte: [
        'Meu Timão',
        'https://www.meutimao.com.br/noticia/247329/ha-oito-anos-ronaldo-calava-a-vila-belmiro-com-gol-monumental',
      ],
      q: { f: 6, x: 3.4, z: 15.5, gz: 5.4 },
      ok: (J) => J.alto > 2.7 && !J.raspou,
      meta: 'Over the goalkeeper',
      festa: {
        id: 'trote',
        t: 'trotted off with a smile until the team closed the circle',
        f: ['video of the goal', ''],
        grupo: 1,
        junto: 2,
        fica: 3.4,
        time: ['junto', 'junto', 'abertos', 'palmas', 'abertos'],
        res: 'reserva09',
      },
      cena: {
        pre: 2,
        vem: [1.5, 55],
        fala: 'Counter-attack: Elias carries the ball',
        ini: [14, 46],
        de: ['Elias', 7, [3.4, 41]],
        para: [11.6, 28.5],
        T: 1.5,
        h: 0.12,
        def: [
          [7.8, 24.4],
          [-1.6, 19],
        ],
        gana: 0.9,
        corta: 1,
        sai: 12.6,
        vsai: 5.4,
        saiEm: 34,
        passos: ['Run to the ball', 'When he arrives, cut to the middle', 'Draw the chip over the goalkeeper'],
        meta2: 'Dribble past the defender',
      },
    },
    {
      n: 'Liedson',
      ano: 2011,
      rival: 'São Paulo',
      placar: '5-0',
      onde: 'Pacaembu',
      data: '26 Jun 2011',
      torneio: 'Brasileirão',
      min: "34' of the 2nd half",
      txt: 'Danilo burst down the left and rolled it into the area. Liedson got there before the defence and slotted it past Rogério Ceni. It was his third in the derby.',
      fonte: [
        'Jornal de Brasília',
        'https://jornaldebrasilia.com.br/futebol/timao-goleia-tricolor-e-celebra-quotvolta-do-freguesquot/',
      ],
      q: { f: 3, x: -3.6, z: 7.4, gz: 3.2, passa: 1.7, passe: 1, lado: -1 },
      ok: (J) => J.onde[0] > 1.4,
      meta: 'In the right corner, as he did',
      festa: {
        id: 'liedson',
        t: 'went around the back of the goal, raised a hand to his face and opened his arms to the group',
        f: ['video of the goal', ''],
        rota: [
          [-8, 1.2],
          [-12, -3.4],
        ],
        grupo: 1,
        fica: 3.2,
        time: ['abertos', 'abertos', 'palmas', 'punho'],
      },
    },
    {
      n: 'Guerrero',
      ano: 2012,
      rival: 'Chelsea',
      placar: '1-0',
      onde: 'Yokohama',
      data: '16 Dec 2012',
      torneio: 'Club World Cup, final',
      min: '2nd half',
      txt: 'Paulinho found Danilo, who shot. The ball deflected off Cahill, went up and fell to Guerrero, who headed it at the far post, over three defenders on the line.',
      festa: {
        id: 'guerrero',
        t: 'ran shouting past the substitutes, put a finger to his lips and pointed to the sky',
        f: ['video of the goal', ''],
        rota: [
          [-5.6, 1.8],
          [-14.5, -4.4],
        ],
        grupo: 1,
        junto: 1,
        fica: 4,
        time: ['junto', 'abertos', 'punho', 'palmas', 'alto'],
        res: 'reserva12',
      },
      fonte: [
        'Goal',
        'https://www.goal.com/br/not%C3%ADcias/corinthians-x-chelsea-2012-escalacoes-gols-e-tudo-sobre-a/x6jxf8kebsc51np9mkgx23roz',
      ],
      q: { f: 5, x: 1.2, z: 3.35, hc: 1.98, passa: 1.9, passe: 2, lado: 1, ax: -1, hr: 0.4, b: 9.5 },
      ok: (J) => J.fora < 0.5,
      meta: 'With the right timing',
    },
    {
      n: 'Jô',
      ano: 2017,
      rival: 'Vasco',
      placar: '1-0',
      onde: 'Arena Corinthians',
      data: '17 Sep 2017',
      torneio: 'Brasileirão',
      min: "28' of the 2nd half",
      txt: 'Marquinhos Gabriel won the race and crossed from the left, the ball was deflected, passed the goalkeeper and Jô pushed it in with his right arm, almost on the line. The goal stood.',
      fonte: ['Gazeta Esportiva', 'https://www.gazetaesportiva.com/?p=2491771'],
      q: { f: 5, x: 2.7, z: 1.15, hc: 1.02, passa: 1.9, passe: 2, lado: -1, mao: 1, gz: 0.5 },
      festa: {
        id: 'jo',
        t: 'trotted off with a smile and jumped on the substitutes, who were waiting near the corner',
        esperam: 1,
        fica: 4,
        f: ['video of the goal', ''],
        ini: [5.6, 2.2],
        rota: [
          [12, 3],
          [26, 2.4],
        ],
        grupo: 1,
        time: ['alto', 'punho', 'abertos', 'alto', 'palmas'],
        res: 'reserva17',
      },
      ok: (J) => J.fora < 0.35,
      meta: 'With the right timing',
      depois:
        'Days later he admitted the ball touched his arm, but said he did not mean it. VAR only reached the Brasileirão in 2019.',
      fonte2: [
        'Goal',
        'https://www.goal.com/br/not%C3%ADcias/jo-admite-gol-com-o-braco-mas-diz-quero-deixar-claro-que-nao-quis-trapacear/u8jgsrjbdd0r1dhr9qs7au811',
      ],
    },
    {
      n: 'Vagner Love',
      ano: 2019,
      rival: 'São Paulo',
      placar: '2-1',
      onde: 'Arena Corinthians',
      data: '21 Apr 2019',
      torneio: 'Paulista, final',
      min: "43' of the 2nd half",
      txt: 'From the right, Sornoza lofted it over the defence. Love, who had come off the bench, hit it first time, without letting the ball drop, into the left corner.',
      fonte: [
        'Trivela',
        'https://trivela.com.br/brasil/vagner-love-adicionou-um-gol-definitivo-na-memoria-da-torcida-corintiana/',
      ],
      festa: {
        id: 'love',
        t: 'put a hand on his head, opened his arms to the crowd and got Clayson on his back',
        f: ['video of the goal', ''],
        rota: [[-13, -4.4]],
        grupo: 1,
        fica: 3.8,
        time: ['costas', 'abertos', 'palmas', 'punho'],
        res: 'reserva25',
      },
      q: { f: 3, x: -1.5, z: 11, hc: 0.56, passa: 1.5, passe: 1, lado: -1, b: 14.5, h: 3.6, hr: 0.43, ax: 2.6 },
      ok: (J) => J.fora < 0.4,
      meta: 'With the right timing',
    },
    {
      n: 'Yuri Alberto',
      ano: 2025,
      rival: 'Vasco',
      placar: '2-1',
      onde: 'Maracanã',
      data: '21 Dec 2025',
      torneio: 'Copa do Brasil, final',
      min: "18' of the 1st half",
      txt: 'Matheuzinho launched it from the right, near midfield. Yuri Alberto ran down the left, behind the defence, and slotted it past the goalkeeper. The ball still hit the post.',
      fonte: [
        'Itatiaia',
        'https://www.itatiaia.com.br/esportes/futebol/futebol-nacional/copa-do-brasil/yuri-alberto-e-memphis-marcam-corinthians-vence-o-vasco-e-e-campeao-da-copa-do-brasil',
      ],
      q: { f: 2, x: -4.8, z: 9.5, gz: 3 },
      ok: (J) => J.onde[0] > 2.2,
      meta: 'In the right corner, as he did',
      festa: {
        id: 'yuri',
        t: 'stopped at the corner flag, raised a hand to his mouth and pointed to his team-mates',
        f: ['video of the goal', ''],
        ini: [-14, -2.8],
        rota: [[-30.6, -2]],
        grupo: 1,
        espera: 3.6,
        fica: 5.2,
        time: ['frente', 'frente', 'frente', 'frente'],
      },
      cena: {
        pre: 1.7,
        vem: [18.5, 48],
        fala: 'Matheuzinho looks up on the right',
        ini: [-5.4, 30],
        de: ['Matheuzinho', 2, [17, 41]],
        para: [-7.3, 18],
        T: 2.15,
        h: 7.4,
        gana: 1.02,
        segue: 1,
        rumo: [-3.6, 5],
        def: [
          [-2.2, 28.5],
          [0.8, 15.5],
        ],
        sai: 5.2,
        vsai: 2.8,
        passos: ['Run to the circle', 'Set it up and shoot before the goalkeeper', 'Slot it past the goalkeeper'],
        rapido: 2.2,
        meta2: 'Shoot within 2 seconds of controlling the ball',
      },
    },
    {
      n: 'Memphis Depay',
      ano: 2025,
      rival: 'Vasco',
      placar: '2-1',
      onde: 'Maracanã',
      data: '21 Dec 2025',
      torneio: 'Copa do Brasil, final',
      min: "18' of the 2nd half",
      txt: 'Breno Bidon got past Barros and burst forward. Matheuzinho found Yuri Alberto, who waited for the goalkeeper to come out and chipped it over him for Memphis to slide in, with the goal open.',
      fonte: [
        'Itatiaia',
        'https://www.itatiaia.com.br/esportes/futebol/futebol-nacional/copa-do-brasil/yuri-alberto-e-memphis-marcam-corinthians-vence-o-vasco-e-e-campeao-da-copa-do-brasil',
      ],
      festa: {
        id: 'ouvidos2',
        t: 'ran to the corner and put his fingers in his ears, his trademark',
        f: ['video of the goal', ''],
        rota: [
          [5.5, 1.9],
          [26, 1.5],
        ],
        grupo: 1,
        time: ['par', 'par', 'palmas', 'punho'],
        res: 'reserva25',
        fica: 4.3,
        tarda: 4.3,
        longe: 2.7,
        zoom: [
          [0, 6.4, 1.5],
          [2, 5, 1.35],
          [3.1, 2.5, 1.5],
          [4.6, 2, 1.56],
          [5.6, 5.6, 1.9],
        ],
      },
      q: { f: 3, x: -0.8, z: 1.6, passa: 1.04, passe: 1, lado: 1, carrinho: 1 },
      ok: (J) => J.fora < 0.4,
      meta: 'With the right timing',
    },
  ];
  function lanceHist(i, D) {
    const h = HIST[i];
    return {
      hc: R,
      gz: PLANO,
      lado: 1,
      marcadores: [],
      ...h.q,
      tipo: TIPOS[h.q.f],
      d: lim(mix(D.base, 1, 0.1 + i * 0.045), 0, 1),
      hist: i,
    };
  }
  return {
    FESTA,
    MEIO,
    TRAVE,
    get R() {
      return R;
    },
    BOLA,
    ajusta,
    G,
    PLANO,
    FUNDO,
    DEZ,
    DIF,
    TIPOS,
    HIST,
    ALT,
    lim,
    mix,
    elenco,
    nivel,
    base,
    lance,
    lanceHist,
    prazo,
    chegada,
    voa,
    chute,
    goleiro,
    maos,
    corpo,
    espera,
    ossosGoleiro,
    zGoleiro,
    ossosMarcador,
    Jogada,
    normal,
  };
})();
if (typeof module !== 'undefined') module.exports = Regras;
