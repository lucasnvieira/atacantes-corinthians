/* Camisa 9: telas, controles, som e ritmo da partida */
{
  const { MEIO, TRAVE, R, PLANO, DIF, HIST, TIPOS, lim, mix } = Regras,
    $ = (i) => document.getElementById(i),
    dois = (v) => v.toFixed(2);
  const L = Regras.elenco(T),
    rnd = Math.random,
    calmo = matchMedia('(prefers-reduced-motion:reduce)').matches,
    VERM = '#ff5265';
  const guarda = {
    ler(k, p) {
      try {
        return JSON.parse(localStorage.getItem('c9.' + k)) ?? p;
      } catch {
        return p;
      }
    },
    por(k, v) {
      try {
        localStorage.setItem('c9.' + k, JSON.stringify(v));
      } catch {}
    },
  };
  /* ---------- som sintetizado ---------- */
  /* desligado por enquanto: o jogo fica só com as animações. Para voltar, SOM=true e um botão que chame Som.liga */
  const SOM = false,
    Som = (() => {
      let a,
        saida,
        torc,
        ligado = guarda.ler('som', true),
        rui;
      const noise = () => {
        const s = a.createBufferSource();
        s.buffer = rui;
        s.loop = true;
        s.loopStart = 0;
        return s;
      };
      function sopro(f, q, v, at, du, tipo = 'bandpass', f2) {
        const s = noise(),
          b = a.createBiquadFilter(),
          g = a.createGain(),
          t = a.currentTime;
        b.type = tipo;
        b.frequency.setValueAtTime(f, t);
        if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + at + du);
        b.Q.value = q;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(v, t + at);
        g.gain.exponentialRampToValueAtTime(0.0001, t + at + du);
        s.connect(b).connect(g).connect(saida);
        s.start(t, Math.random() * 1.5);
        s.stop(t + at + du + 0.05);
      }
      function tom(f, f2, v, du, tipo = 'sine', at = 0.003, atras = 0) {
        const o = a.createOscillator(),
          g = a.createGain(),
          t = a.currentTime + atras;
        o.type = tipo;
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f2, t + du);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(v, t + at);
        g.gain.exponentialRampToValueAtTime(0.0001, t + du);
        o.connect(g).connect(saida);
        o.start(t);
        o.stop(t + du + 0.05);
      }
      return {
        abre() {
          if (!SOM) return;
          if (a) {
            a.resume();
            return;
          }
          try {
            a = new (window.AudioContext || window.webkitAudioContext)();
          } catch {
            return;
          }
          rui = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
          const d = rui.getChannelData(0);
          let b = 0;
          for (let i = 0; i < d.length; i++) {
            b = b * 0.6 + (Math.random() * 2 - 1) * 0.4;
            d[i] = b * 1.6;
          }
          saida = a.createGain();
          saida.gain.value = ligado ? 0.8 : 0;
          const c = a.createDynamicsCompressor();
          saida.connect(c).connect(a.destination);
          const s = noise(),
            f = a.createBiquadFilter();
          f.type = 'bandpass';
          f.frequency.value = 520;
          f.Q.value = 0.6;
          torc = a.createGain();
          torc.gain.value = 0.05;
          const lf = a.createOscillator(),
            lg = a.createGain();
          lf.frequency.value = 0.23;
          lg.gain.value = 0.014;
          lf.connect(lg).connect(torc.gain);
          lf.start();
          s.connect(f).connect(torc).connect(saida);
          s.start();
        },
        liga(v) {
          ligado = v;
          guarda.por('som', v);
          if (a) saida.gain.setTargetAtTime(v ? 0.8 : 0, a.currentTime, 0.03);
        },
        get ligado() {
          return ligado;
        },
        clima(v) {
          if (a) torc.gain.setTargetAtTime(v, a.currentTime, 0.4);
        },
        chute(f) {
          if (!a) return;
          tom(150 + f * 50, 42, 0.9, 0.14);
          sopro(1800, 0.8, 0.35, 0.002, 0.05);
        },
        gol() {
          if (!a) return;
          sopro(620, 0.55, 0.75, 0.12, 2.2, 'bandpass', 480);
          sopro(1250, 0.9, 0.35, 0.18, 1.8);
          [330, 392, 494].forEach((f, i) => tom(f * 0.5, f * 0.52, 0.05, 1.5, 'sawtooth', 0.2 + i * 0.04));
        },
        uh() {
          if (!a) return;
          sopro(760, 1.4, 0.5, 0.1, 0.9, 'bandpass', 300);
        },
        rede() {
          if (a) sopro(3600, 0.5, 0.25, 0.004, 0.22, 'highpass');
        },
        trave() {
          if (!a) return;
          tom(1180, 1120, 0.5, 0.5, 'triangle');
          tom(2730, 2650, 0.2, 0.3);
          tom(420, 390, 0.3, 0.18);
        },
        luva() {
          if (!a) return;
          tom(210, 70, 0.7, 0.12);
          sopro(900, 0.7, 0.5, 0.002, 0.08);
        },
        apito(n = 1) {
          if (!a) return;
          for (let i = 0; i < n; i++)
            for (const f of [2350, 2420]) tom(f, f * 1.01, 0.07, i === n - 1 ? 0.32 : 0.13, 'square', 0.01, i * 0.2);
        },
        toque() {
          if (a) tom(520, 620, 0.12, 0.06, 'square');
        },
        placa() {
          if (a) tom(120, 60, 0.4, 0.1);
        },
        quique() {
          if (a) tom(130, 70, 0.18, 0.07);
        },
      };
    })();
  /* ---------- estado ---------- */
  let W = 1,
    H = 1,
    esc = 0,
    modo = 'menu',
    est = '',
    te = 0,
    rel = 0,
    ctl = 'arrasta',
    dif = 'normal',
    quem = 'rede',
    serie = 0,
    graf = 'epoca',
    jogoTipo = 'desafio',
    fase = 0; /* as opções voltam ao padrão ao recarregar a página; recordes e estrelas ficam guardados */
  let P = {},
    q,
    jd,
    k,
    J,
    mira = null,
    traco = null,
    cam0,
    camF = 0,
    part = [],
    rast = [],
    giro = [0, 0],
    treme = 0,
    pausa = 0,
    quadros = [],
    rep = 0,
    giroMenu = 0.25,
    sola = null,
    C = null,
    arr = null,
    g2;
  const tela = $('tela'),
    guia = $('guia'),
    jogo = $('jogo'),
    D = () => DIF[dif];
  function erro() {
    $('menu').innerHTML =
      '<h1>Camisa 9</h1><p>The browser could not open the 3D graphics (WebGL). Try another browser or turn on graphics acceleration in the settings.</p>';
    $('menu').hidden = false;
  }
  try {
    Cena.abrir(tela);
  } catch (e) {
    erro();
    throw e;
  }
  const epocaDe = (ano) => (graf === 'epoca' ? Cena.eraDoAno(ano) : +graf);
  function medir() {
    const b = jogo.getBoundingClientRect(),
      d = Math.min(2, devicePixelRatio || 1);
    W = Math.max(1, b.width);
    H = Math.max(1, b.height);
    Cena.tamanho(W, H, d);
    guia.width = Math.round(W * d);
    guia.height = Math.round(H * d);
    g2 = guia.getContext('2d');
    g2.setTransform(d, 0, 0, d, 0, 0);
    if (q) enquadra();
  }
  function vestir(ano) {
    const e = epocaDe(ano);
    if (Cena.epoca(e)) medir();
    jogo.dataset.era = e;
  }
  /* câmera atrás da bola: a escala mantém gol e jogador legíveis em qualquer formato */
  function enquadra() {
    const D = q.z,
      Dd = Math.max(D, 8),
      b = q.b || (q.mao ? 7.5 : Math.max(9, D * 0.95)),
      h = q.h || (q.mao ? 2.3 : 2.9),
      hor = H * (q.hr && W > H ? q.hr : W > H ? 0.3 : 0.4),
      f = Math.min(((W * (W > H ? 0.44 : 0.84) * (D + b)) / 7.5) * (1 - (D - 11) * 0.012), (H * 0.54 * b) / h),
      l = Math.hypot(q.x, Dd),
      ux = q.x / l,
      uz = Dd / l;
    cam0 = { pos: [q.x + ux * b - (q.ax || 0) * 0.9, h, D + uz * b], alvo: [q.ax || 0, 0], f, hor, ux, uz, b };
  }
  /* câmera da comemoração: de frente para o jogador */
  /* trilha da câmera na comemoração: [tempo, distância, altura]. Em pé, no celular, tudo um pouco mais longe */
  const zoomFesta = (c) => {
    const Z = c.f.zoom;
    if (!Z) return null;
    let i = 1;
    while (i < Z.length - 1 && te > Z[i][0]) i++;
    const [a, b] = [Z[i - 1], Z[i]],
      w = Lances.suave((te - a[0]) / (b[0] - a[0]));
    return [mix(a[1], b[1], w) * (W > H ? 1 : 1.3), mix(a[2], b[2], w)];
  };
  function camFesta(c) {
    const zo = zoomFesta(c),
      a = c.camA ?? c.ang + (c.lado || 0),
      d = zo ? zo[0] : mix(c.dist || (W > H ? 4.8 : 5.6), W > H ? 5.7 : 7.4, c.fimT ? Lances.suave((te - c.tp + 0.4) / 1.2) : 0),
      al = est === 'festa' && !c.corta ? lim(te / 0.5, 0, 1) : 1,
      e = al * al * (3 - 2 * al),
      cx = c.foco ? c.foco[0] : c.pos[0],
      cz = c.foco ? c.foco[1] : c.pos[2],
      x = cx + Math.sin(a) * d,
      z = cz + Math.cos(a) * d,
      p0 = cam0.pos,
      p = [mix(p0[0], x, e), mix(p0[1], zo ? zo[1] : c.alto || 1.55, e), mix(p0[2], z, e)];
    Cena.camera({
      pos: p,
      alvo: [mix(cam0.alvo[0], cx, e), mix(cam0.alvo[1], cz, e)],
      f: mix(cam0.f, W > H ? H * 1.55 : W * 1.9, e),
      hor: mix(cam0.hor, H * 0.36, e),
      sy: 0,
      df: d,
      dk: e * e,
    });
  }
  function camera() {
    const s = calmo ? 0 : camF,
      p = cam0.pos,
      a = s * cam0.b * (W > H ? 0.4 : 0.12);
    Cena.camera({ ...cam0, pos: [p[0] - cam0.ux * a, p[1] - s * 0.5, p[2] - cam0.uz * a], sy: treme * 2.6 * Math.sin(rel * 70) });
  }
  /* câmera da chegada: alta e atrás da jogada, como na transmissão, e desce até a posição de mira */
  /* rastro curto nos passes pelo alto, para o cruzamento e o lançamento ficarem visíveis */
  const rastroPasse = () => {
    if (!lc || J || (est !== 'chega' && est !== 'mira' && est !== 'corre')) return null;
    const s = cenaS(),
      b = lc.bola(Math.min(0, s));
    if (b[1] < 0.9) return null;
    return [...Array(13)].map((_, i) => lc.bola(Math.min(0, s - (12 - i) * 0.022)));
  };
  /* a condução de Elias também aparece pela câmera de TV, antes de o jogador assumir */
  const preTV = () => est === 'conduz' && C.t < -0.12 && !calmo;
  function camPre() {
    const p = C.par.p,
      x = (p[0] + C.p[0]) / 2,
      z = (p[1] + C.p[1]) / 2 - 1,
      l = Lances.DADOS[fase].tv || 1,
      D2 = 34 - x * l,
      larg = W > H ? 30 : 20,
      f = (W * D2) / larg;
    Cena.camera({ pos: [34 * l, 12, z], alvo: [0, z], f, hor: H * 0.56 - (f * 12) / D2, sy: 0 });
    foco = [x, z];
  }
  const TV = () =>
    est === 'chega' &&
    lc &&
    (CHEGA() > 2.2 || passeDe()) &&
    (te < CHEGA() - (Lances.DADOS[fase].corte || 0.55) || (!!passeDe() && (!lan?.res || cenaS() < passeDe().s + 0.2)));
  function camChega() {
    if (!TV()) return camera();
    let lp = 0;
    const s = cenaS(),
      L = CHEGA(),
      e = Lances.suave(te / L);
    let x = 0,
      z = 0;
    for (let i = -3; i <= 5; i++) {
      const b = lc.bola(Math.min(0, s + i * 0.13));
      x += b[0] / 9;
      z += b[2] / 9;
    }
    const a = lc.Es.ator.em(Math.min(s, -lc.Es.ct)).p,
      p = 0.72 - 0.3 * e;
    x = mix(a[0], x, p);
    z = mix(a[1], z, p);
    const d = Lances.DADOS[fase],
      kl = lan && d.passe ? Lances.suave(lan.k) : 0;
    if (kl) {
      /* enquadra a bola e o alvo, cada um na sua distância da câmera */ const g = geo(),
        t = d.tv || 1,
        Da = 34 - g.o[0] * t,
        Db = 34 - q.x * t,
        xm = (g.o[0] + q.x) / 2,
        zm = (g.o[1] / Da + q.z / Db) / (1 / Da + 1 / Db);
      x = mix(x, xm, kl);
      z = mix(z, zm, kl);
      lp = Math.max(
        W > H ? 26 : 17,
        (Math.abs(g.o[1] - zm) / Da) * 2 * (34 - xm * t) * (W > H ? 1.3 : 1.22) + 4,
        ((Math.abs(g.o[0] - q.x) * 0.5 + 8) * W) / H,
      );
    }
    const l = d.tv || 1,
      px = 34 * l,
      py = mix(13, 10.5, e),
      D2 = 34 - x * l,
      g = (d.larg || 30) / 30,
      larg = mix(mix(W > H ? 30 * g : 18 * g, W > H ? 21 : 12.5, e), lp, kl),
      f = (W * D2) / larg;
    Cena.camera({ pos: [px, py, z], alvo: [0, z], f, hor: H * (W > H ? 0.6 : 0.55) - (f * py) / D2, sy: 0 });
    foco = [x, z];
  }
  /* ---------- partida ---------- */
  const led = (j) =>
      nFase() && modo === 'jogo'
        ? `${HIST[fase].n.toUpperCase()}, ${HIST[fase].ano}: CORINTHIANS ${HIST[fase].placar.toUpperCase()} ${HIST[fase].rival.toUpperCase()}`
        : `${j.n.toUpperCase()}: ${j.melhor[2]} GOALS IN ${j.melhor[0]}`,
    golTxt = () => (P && P.res === 'gol' ? 'GOOOOL DO ' + jd.n.toUpperCase() : ''),
    tarja = (on) => {
      const e = $('tarja');
      if (!on || !nFase()) {
        e.hidden = true;
        return;
      }
      const h = HIST[fase];
      $('tj1').innerHTML = `Full time: Corinthians ${h.placar} ${escudo(h.rival, 18)}${h.rival}`;
      $('tj2').textContent = `${h.n}, ${h.min}`;
      e.hidden = false;
    },
    telas = (n) => {
      tarja(0);
      for (const i of ['menu', 'fases', 'intro', 'fim', 'hud']) $(i).hidden = i !== n;
      jogo.classList.toggle('jogando', n === 'hud');
      if (n !== 'hud') grito('');
    };
  const treino = () => jogoTipo === 'treino',
    nFase = () => jogoTipo === 'fases';
  function comeca(t, s = 0) {
    serie = s;
    Som.abre();
    jogoTipo = t;
    jd = t === 'fases' ? L.find((j) => j.n === HIST[fase].n) : L[esc];
    vestir(t === 'fases' ? HIST[fase].ano : Roupas[jd.n].ano);
    P = { gols: 0, vidas: 3, chutes: [], hist: [], visto: {}, ant: -1 };
    modo = 'jogo';
    telas('hud');
    $('sair').textContent = treino() ? 'Finish' : 'Quit';
    hud();
    novo();
    jogo.scrollIntoView({ block: innerHeight < 480 ? 'start' : 'nearest' });
    tela.focus({ preventScroll: true });
    Som.apito(1);
  }
  function hud() {
    const h = HIST[fase];
    $('gols').textContent = nFase() ? h.ano : P.gols;
    $('meta').innerHTML = nFase()
      ? `${h.n} v ${escudo(h.rival, 18)}${h.rival}`
      : treino()
        ? `Practice: ${P.gols} of ${P.chutes.length}`
        : `${jd.n} scored ${jd.melhor[2]} in ${jd.melhor[0]}`;
    $('nivel').textContent = D().n;
    $('vidas').innerHTML = treino() ? '' : [0, 1, 2].map((i) => `<i class="${i < P.vidas ? '' : 'x'}"></i>`).join('');
    $('vidas').setAttribute('aria-label', treino() ? 'Practice, no limit' : `${P.vidas} of 3 chances`);
  }
  function aviso(b, t) {
    $('fase').hidden = !b && !t;
    $('fase').firstChild.textContent = '';
    if (b) {
      const e = document.createElement('b');
      e.textContent = b;
      $('fase').firstChild.append(e);
    }
    $('fase').firstChild.append(t || '');
  }
  function grito(t, g) {
    const e = $('grito');
    e.textContent = t;
    e.className = t ? (g ? 'gol ' : '') + 'on' : '';
    if (t && !calmo) {
      e.style.animation = 'none';
      e.offsetWidth;
      e.style.animation = '';
    }
  }
  /* passe na mão do jogador: a cena quase para, uma marca corre pela linha do passe e o toque solta a bola. Quem está certo é o tempo, e não o desenho, que fica só para o chute.
   A qualidade do passe muda a folga do chute */
  let lan = null,
    arma = null,
    elogio = null,
    cortina = null,
    naTela = () => true; // naTela: quem está perto demais da câmera não é desenhado, nem o anel dele
  const passeDe = () => (nFase() && lc && !calmo ? Lances.DADOS[fase].passe : null),
    lancando = () => {
      const p = passeDe();
      return !!(p && est === 'chega' && !lan?.res && cenaS() >= p.s - 0.2);
    };
  const elogia = (t) => {
    elogio = { t, em: rel };
  };
  /* geometria do passe: o = de onde sai, A e B = pontas da linha da marca, u = lugar certo nela */
  const geo = () => {
    const p = passeDe();
    if (lan && lan.g) return lan.g;
    const b = lc.bola(p.s),
      o = [b[0], b[2]],
      l = (t) => [mix(o[0], q.x, t), mix(o[1], q.z, t)],
      A = p.a || l(0.45),
      B = p.b || l(1.35),
      u = p.a ? (q.z - A[1]) / (B[1] - A[1]) : 0.55 / 0.9,
      g = { o, A, B, u, L: Math.hypot(B[0] - A[0], B[1] - A[1]), em: (v) => [mix(A[0], B[0], v), mix(A[1], B[1], v)] };
    if (lan) lan.g = g;
    return g;
  };
  const marca = () => 0.5 - 0.5 * Math.cos((lan?.t || 0) * ({ facil: 1.7, normal: 2.2, dificil: 2.9 }[dif] || 2.2)),
    zona = () => (({ facil: 2.7, normal: 2, dificil: 1.4 })[dif] || 2) * (passeDe().k || 1);
  const RITMO = () => ({ facil: 0.04, normal: 0.055, dificil: 0.085 })[dif] || 0.055;
  /* solta o passe; sozinho, quando ninguém tocou a tempo, ele sai errado */
  function lanca(so) {
    if (!lan || lan.res) return;
    const g = geo(),
      m = zona(),
      u = marca(),
      d = so ? 99 : Math.abs(u - g.u) * g.L,
      txt = so ? 'The touch was missing' : u < g.u ? 'Pass too short' : 'Pass too strong',
      res = d <= m * 0.5 ? 3 : d <= m ? 2 : 1;
    lan = { ...lan, u, res };
    q.folga = [0, 1.2, 0.85, 0.55][res];
    Som.chute(0.6);
    if (res > 1) elogia(res === 3 ? 'What a pass!' : 'Good ball!');
    aviso(
      res === 3 ? 'Perfect!' : res === 2 ? 'Good ball' : txt,
      res === 3
        ? 'The timing of the shot got easier'
        : res === 2
          ? 'Now get the timing of the shot right'
          : 'The timing of the shot got harder',
    );
  }
  function novo() {
    tarja(0);
    lan = null;
    elogio = null;
    arma = null;
    const n = P.chutes.length;
    pre = null;
    q = serie
      ? Regras.base(0, D().base, 1, rnd)
      : nFase()
        ? Regras.lanceHist(fase, D())
        : treino()
          ? Regras.base(n % 7, mix(D().base, 1, 0.2), rnd() < 0.5 ? -1 : 1, rnd)
          : Regras.lance(P.gols, rnd, P.ant, D());
    P.ant = q.f;
    if (ctl === 'toque' && q.passe) {
      q.passe = 0;
      q.passa = 0;
      if (q.hc > 1) q.z += 2;
      q.hc = R;
    }
    q.parada = !q.passe;
    monta();
    J = null;
    k = null;
    mira = null;
    traco = null;
    rast = [];
    part = [];
    camF = 0;
    rep = 0;
    quadros = [];
    grito('');
    giro = [0, 0];
    enquadra();
    est = 'chega';
    te = 0;
    rolou = 0;
    C = null;
    cav = null;
    falou = '';
    foco = null;
    P.cel = null;
    if (nFase() && HIST[fase].cena && ctl !== 'toque') abreCena(HIST[fase].cena);
    if (nFase()) elenco();
    sPre = -9;
    Object.assign(tec, { x: 0, y: 1, f: 0, ef: 0, on: false, usa: !DEDO });
    eixo = 0;
    tela.style.cursor = '';
    if (C) {
      aviso('', C.d.fala || C.d.passos[0]);
      $('chutar').hidden = false;
      $('vivo').textContent = C.d.passos[0];
      Som.clima(0.1);
      return;
    }
    const dica = q.mao
      ? 'Release when the circles meet'
      : ctl === 'toque'
        ? 'Tap to lock the side, then the height'
        : q.tipo.dica;
    aviso(nFase() ? 'Star: ' + HIST[fase].meta.toLowerCase() : q.tipo.n, P.visto[q.f] > 1 ? '' : dica);
    P.visto[q.f] = (P.visto[q.f] || 0) + 1;
    $('vivo').textContent = q.tipo.n;
    Som.clima(0.05 + q.d * 0.04);
  }
  /* ---------- lance: elenco real nas fases, movimentos capturados em tudo ---------- */
  let lc = null,
    es = null,
    sPre = -9,
    saida = null;
  /* nas fases, a camisa é a daquele jogo */
  const kit = () => {
    const n = `${jd.n}@${HIST[fase].ano}`;
    return nFase() && modo === 'jogo' && Roupas[n] ? n : jd.n;
  };
  const GOLPE = ['penalti', 'chutel', 'chute30', 'chute', 'chute', 'cabecas', 'chutel'],
    GOLS = () => Lances.DADOS.map((d, i) => ({ n: d.gol[0], i }));
  /* no Desafio e no Treino o goleiro é sempre o Cássio; os outros goleiros só aparecem nas fases. O uniforme dos marcadores continua mudando (q.riv) */
  const golDe = () => (nFase() ? fase : -1),
    rivDe = () => (nFase() ? fase : (P.gols / 3 + P.chutes.length * (treino() ? 1 : 0) + q.f) % 10 | 0),
    golNome = () => (q.gol < 0 ? 'Cássio' : Lances.DADOS[q.gol].gol[0]),
    golChave = () => {
      if (q.gol < 0) return 'cassio';
      const g = Lances.DADOS[q.gol].gol;
      return `g:${g[1]}#${g[2]}`;
    };
  function monta() {
    q.gol = golDe();
    q.riv = rivDe();
    lc = null;
    saida = null;
    const alt = Roupas[jd.n].alt;
    if (nFase() && !Lances.DADOS[fase].cena) {
      const d = Lances.DADOS[fase];
      if (d.gx != null) q.gx = d.gx;
      lc = Lances.abre(fase, q, alt, kit());
      es = lc.Es;
      if (q.passe && ctl !== 'toque') q.trilha = (s) => (s <= 0 ? lc.bola(s) : foge(lc.bola, s));
      if (d.caido) {
        d.caido.at = null;
        q.osGol = (t) => cech(d.caido, t);
      }
      return;
    }
    es = Lances.solo(q.mao ? 'passes' : q.carrinho ? 'carrinhow' : GOLPE[q.f], q, angQ(), alt, null);
    es.finca = /^Yuri/.test(jd.n);
  }
  const angQ = () => Math.atan2(-q.x * (q.z < 4 ? 0.2 : 0.75), -q.z),
    foge = (b, s) => {
      const a = b(-0.04),
        c = b(0);
      return [
        c[0] + ((c[0] - a[0]) / 0.04) * s,
        Math.max(R, c[1] + ((c[1] - a[1]) / 0.04) * s - 4.9 * s * s),
        c[2] + ((c[2] - a[2]) / 0.04) * s,
      ];
    };
  /* goleiro caído: mergulhou no chute anterior e tenta se levantar */
  /* goleiro que sai na bola e fica no chão. pts: caminho dele até o mergulho; joelhos: depois ele fica ajoelhado, de braços abertos, como o Léo Jardim em 2025 */
  function cech(c, s) {
    const n = 'gchao',
      ct = Mov.toque(n)[0],
      u = s - c.t + ct,
      alt = Regras.ALT;
    c.at ||= (() => {
      const a = new Lances.Ator('g', Lances.trilha(c.pts), c.pts[0][0], 3, [], alt);
      if (lc) a.mira(lc.bola);
      a.fimc = a.em(c.t - ct);
      return a;
    })();
    const F = c.at.fimc,
      cor = () => {
        const e = c.at.em(Math.min(s, c.t - ct)),
          k = c.at.osso(Math.min(s, c.t - ct), lc ? lc.bola(Math.min(s, 0)) : null);
        return e.s < 1.2 ? Mov.funde(Regras.espera(e.p[0], e.p[1]), k, Lances.suave((e.s - 0.4) / 0.8)) : k;
      };
    if (u < 0) return cor();
    const a = F.ang,
      D = [-Math.cos(a), Math.sin(a)],
      G = [Math.sin(a), Math.cos(a)],
      em = (r, z = 0) => [F.p[0] + D[0] * r + G[0] * z, 0, F.p[1] + D[1] * r + G[1] * z],
      desl = 1.1 * (1 - Math.exp(-u * 2.6)),
      d = Mov.dur(n),
      p = Mov.le(n, Math.min(u, d), c.esp),
      r = p.r[0] * 0.85;
    let o = Mov.corpo(p, em(r, desl), a, alt);
    if (u < 0.12) return Mov.funde(cor(), o, u / 0.12);
    const rf = Mov.le(n, d, c.esp).r[0] * 0.85,
      x = s - (c.levanta ?? 0.15);
    if (x > 0) {
      if (c.joelhos) {
        const P = em(rf * 0.8, 1.1),
          w = Lances.suave(x / 0.7),
          b = Lances.suave((x - 0.7) / 0.3) * (1 - 0.75 * Lances.suave((x - 2.6) / 0.6)),
          v = Math.sin(x * 7) * 0.04;
        let k = Mov.corpo(Mov.le('parado', 0), P, a + c.vira * w, alt, { olha: [0, 1, 0] });
        k = Mov.ajoelha(k, P, a + c.vira * w, 1);
        for (const [l, q] of [
          ['E', -1],
          ['D', 1],
        ]) {
          const O = k['om' + l];
          Mov.abraca(
            k,
            l,
            O.map((m, i) => m + k.D[i] * q * 0.36 + k.up[i] * (-0.16 + v) + k.F[i] * 0.26),
            b,
            [0.3, -0.9, -0.3],
          );
        }
        o = Mov.funde(o, k, w);
      } else {
        const l = lim(x / 0.5, 0, 1);
        o = Mov.corpo(Mov.mistura(p, Mov.le('levantaf', lim(x * 0.6, 0, 0.7), 0), l), em(rf, 1.1), a, alt);
      }
    }
    return o;
  }
  const sMira = () =>
    q.passe ? Math.max(-q.passa / 2, lc && passeDe() ? passeDe().s + 0.05 : -9) : -(es.ct + (q.f === 0 ? 0 : 0.55));
  /* relógio do lance: corrido na chegada, quase parado enquanto você mira, normal depois do toque */
  function cenaS() {
    if (J) return J.t;
    if (est === 'chega') return lc ? Math.min(INI() + te, sMira()) : sMira() - Math.max(0, CHEGA() - te);
    if (q.passe) return rolou - q.passa / 2;
    if (segue_() && est === 'mira') return -9;
    const a = sMira();
    if (est === 'mira' || (est === 'fim-lance' && !J)) return q.f === 0 ? a : a + 0.36 * (1 - Math.exp(-te * 0.45));
    if (est === 'corre') return mix(sPre, 0, lim(te / TR(), 0, 1));
    return a;
  }
  const INI = () => (P.chutes.length ? Math.max(lc.t0, Math.min(sMira() - 1.7, passeDe() ? passeDe().s - 1.1 : 0)) : lc.t0),
    CHEGA = () => (lc ? (calmo ? 0 : Math.max(0, sMira() - INI())) : q.f === 0 ? 0.35 : q.parada ? 0.75 : 0.5);
  const tec = { x: 0, y: 1, f: 0, ef: 0, on: false, usa: false, seg: new Set() };
  let eixo = 0,
    rolou = 0,
    prazo = 9,
    acum = 0;
  /* bola que vem de longe: a mira corre em câmera lenta, mais no Fácil */
  const lento = () =>
    nFase() && Lances.DADOS[fase].lento
      ? ({ facil: 0.42, normal: 0.55, dificil: 0.75 }[dif] || 0.55) * Lances.DADOS[fase].lento
      : dif === 'facil'
        ? 0.75
        : 1;
  const TR = () => (q.parada ? Math.max(0.2, -sPre) : 0.14);
  /* no computador o jogo é só no teclado; o dedo vale apenas em aparelho sem teclado */
  const DEDO = matchMedia('(hover:none) and (pointer:coarse)').matches;
  let ultimoMouse = DEDO,
    foco = null,
    falou = '';
  function bolaAgora() {
    if (C && (est === 'conduz' || (C.seg && est !== 'voo'))) return C.b;
    if (C && C.fora) return C.b;
    if (q.passe) return Regras.chegada(q, lc && est === 'chega' ? cenaS() + q.passa / 2 : rolou);
    if (lc) return lc.bola(cenaS());
    if (est === 'chega' && q.f > 0 && !C) {
      const s = 1 - lim(te / 0.75, 0, 1);
      return [q.x + s * s * 0.3, R, q.z + s * s * 2.6];
    }
    return [q.x, R, q.z];
  }
  function chutar(alvo, forca, efeito, mouse) {
    if (est !== 'mira') return;
    if (q.mao) {
      alvo = [mix(2.2, 2.9, rnd()), mix(0.5, 1.1, rnd())];
      forca = 0.3;
      efeito = 0;
    }
    /* soltou um pouco antes: o chute fica armado e sai quando a bola chega. No Difícil a folga é curta */
    if (!q.parada && !arma) {
      const falta = q.passa / 2 - TR() - rolou;
      if (falta > 0 && falta <= ({ facil: 9, normal: 0.5, dificil: 0.16 }[dif] || 0.5)) {
        arma = [alvo, forca, efeito, mouse];
        mira = alvo;
        aviso('Shot ready', 'Now just wait for the ball');
        return;
      }
    }
    arma = null;
    sola = { alvo, forca: lim(forca, 0.25, 1), efeito: lim(efeito, -1, 1), mouse: !!mouse };
    sPre = segue_() ? armaCorrida() : cenaS();
    est = 'corre';
    te = 0;
    mira = alvo;
    aviso('', '');
    /* o Cássio treinado começa a decidir durante a corrida do batedor, por isso o chute é calculado já aqui */
    pre = null;
    if (usaRede()) {
      const c = Regras.chute(jd, q, sola, D(), rnd);
      pre = { c, k: Rede.goleiro(redeNivel(), c, P.hist, rnd, Regras) };
    }
  }
  /* no Desafio, a cada oito gols entra uma versão mais treinada do Cássio */
  const redeNivel = () => {
    const O = ['facil', 'normal', 'dificil'];
    return O[Math.min(2, O.indexOf(dif) + (jogoTipo === 'desafio' ? (P.gols / 8) | 0 : 0))];
  };
  let pre = null;
  const usaRede = () => quem === 'rede' && q.f === 0 && q.gol < 0 && !nFase() && !q.mao;
  function contato() {
    const pos = q.parada ? [q.x, R, q.z] : bolaAgora(),
      fora = q.parada
        ? 0
        : lc
          ? Math.hypot(pos[0] - q.x, pos[2] - q.z) * (q.mao ? 0.6 : 1) * (q.folga || 1)
          : Math.abs(pos[0] - q.x),
      q2 = q.parada
        ? q
        : { ...q, x: pos[0], hc: q.passe === 2 ? Math.max(0.9, pos[1]) : q.hc > 0.3 ? Math.max(0.4, pos[1]) : R, z: pos[2] };
    if (fora > (q.mao ? 1.05 : 1.7)) {
      J = null;
      return resultado('furou');
    }
    if (lc)
      q2.marcadores = lc.rivais
        .filter((a) => a.em(0).p[1] < q2.z - 0.35)
        .map((a) => ({
          x: a.em(0).p[0],
          get z() {
            return a.em(J ? J.t : 0).p[1];
          },
          ossos: (t) => a.osso(t),
        }));
    const c = pre
      ? pre.c
      : Regras.chute(jd, q2, { ...sola, atraso: Math.max(0, fora - 0.45) * (q.passe === 2 ? 0.16 : 0.24) }, D(), rnd);
    k = pre ? pre.k : Regras.goleiro(q2, c, P.hist, rnd);
    pre = null;
    if (cav && cav.boa) {
      /* encoberto: ele pula para cima, com o braço esticado, e a bola passa */ const x =
        c.p[0] + (c.v[0] * (q2.z - q.gz)) / -c.v[2];
      k.cedo = false;
      k.r = 0.34;
      k.a1 = k.a2 = [x, 2.1];
    }
    J = new Regras.Jogada(q2, c, k, rnd);
    Object.assign(J, { fora, efeito: sola.efeito, alto: 0 });
    est = 'voo';
    te = 0;
    q.mao ? Som.luva() : Som.chute(sola.forca);
    if (C) J.area = q2.z <= 16.5 && Math.abs(q2.x) <= 20.2;
    pausa = calmo ? 0 : 0.035;
    P.hist.push(c.alvo[0]);
    if (P.hist.length > 8) P.hist.shift();
    if (q2.hc < 1)
      for (let i = 0; i < 9; i++)
        part.push({
          p: [pos[0], 0.05, q2.z],
          v: [(rnd() - 0.5) * 2.4, 1 + rnd() * 2, -rnd() * 2],
          c: ['#3f7a35', '#5b9a48', '#7a5a38'][i % 3],
          t: 0.5,
        });
  }
  function resultado(r) {
    est = 'fim-lance';
    te = 0;
    P.res = r;
    const g = r === 'gol',
      o = (J && J.onde) || [0, 0];
    if (!J) {
      quadros = [];
    }
    P.chutes.push(J ? { x: o[0], y: o[1], r: g ? 'g' : r === 'defesa' ? 'd' : 'x' } : { r: 't' });
    let t = '',
      s = '';
    if (g) {
      P.gols++;
      const ang = J.gaveta;
      t = ang ? 'Top corner!' : 'Goal!';
      s = J.raspou ? golNome() + ' still got a touch' : J.traves ? 'Hit the woodwork and went in' : '';
      if (nFase()) {
        const ok = HIST[fase].ok(J);
        const b2 = C
          ? C.d.meta2 === 'Dribble past the defender'
            ? C.driblou
            : C.d.rapido
              ? C.td <= C.d.rapido
              : !!J.area
          : P.chutes.length === 1;
        P.b2 = b2;
        P.estrelas = 1 + (ok ? 1 : 0) + (b2 ? 1 : 0);
        P.ok = ok;
        if (ok) s = 'Just as the stage asked';
      } else if (ang && P.vidas < 3 && !treino()) {
        P.vidas++;
        s = 'You won back a chance';
      }
      Som.gol();
      Som.clima(0.16);
      if (!calmo) {
        treme = sola.forca > 0.7 ? 3 : 1.5;
        const n = ang ? 90 : 44;
        for (let i = 0; i < n; i++)
          part.push({
            p: [(rnd() - 0.5) * 13, 4 + rnd() * 3.5, -2 - rnd() * 3],
            v: [(rnd() - 0.5) * 1.6, -0.6 - rnd(), rnd() * 1.4],
            c: i % 4 === 0 ? VERM : i % 2 ? '#fff' : '#222',
            t: 2.4,
            leve: 1,
          });
      }
      if (jogoTipo === 'desafio') {
        if (P.gols === jd.melhor[2]) s = `You equalled ${jd.n} in ${jd.melhor[0]}`;
        else if (P.gols === jd.melhor[2] + 1) s = `You passed ${jd.n} in ${jd.melhor[0]}`;
      }
    } else {
      if (!treino()) P.vidas--;
      t = {
        defesa: golNome() + '!',
        trave: 'Off the woodwork!',
        fora: 'Off target!',
        marcador: 'Tackled!',
        tempo: 'Too slow!',
        furou: 'Missed it!',
      }[r];
      s =
        r === 'defesa'
          ? k.habito && Math.sign(k.a1[0]) === k.habito && k.cedo
            ? 'He was already expecting your favourite side'
            : k.cedo
              ? 'He moved early and guessed the side'
              : J.agarra
                ? 'Weak and close to him'
                : cav
                  ? 'Finish the drawing within the time'
                  : q.f === 6 && sola.forca > 0.45
                    ? 'Drag slowly to chip it'
                    : sola.forca < 0.5
                      ? 'More power takes away his time'
                      : 'Closer to the corner he cannot reach'
          : r === 'fora'
            ? J.fora > 0.9
              ? 'The ball had already left the spot'
              : o[1] > TRAVE
                ? sola.forca > 0.88
                  ? 'Too much power hurts the aim'
                  : 'It went over'
                : 'It went wide'
            : r === 'marcador'
              ? 'Curve it or shoot over them'
              : r === 'tempo'
                ? 'Time ran out'
                : r === 'furou'
                  ? 'Release when the circles meet'
                  : '';
      if (r === 'defesa' && q.gol < 0) guarda.por('defesas', guarda.ler('defesas', 0) + 1);
      Som.uh();
      Som.clima(0.07);
      if (r === 'trave' && !calmo) treme = 2;
    }
    grito(t, g);
    hud();
    aviso('', s);
    $('vivo').textContent = t + ' ' + s;
  }
  /* depois do gol: comemoração do jogador (nas fases, a daquele dia quando se sabe qual foi) */
  const RESERVAS = [
    [10, '1c181'],
    [31, '3c175'],
    [21, '3r176'],
    [27, '2c184'],
    [6, '2t180'],
  ];
  /* todo mundo que vai aparecer na fase, da jogada à comemoração, fica pronto antes de a bola rolar. Sem isso, cada um era montado na hora de entrar na tela, e a imagem engasgava */
  function elenco() {
    const f = fest(),
      A = lc ? lc.A.map((a) => a.chave) : C ? [...atoresCena().map((a) => a.chave), `c:${kit()}#${C.d.de[1]}#${APAR()}`] : [],
      n = A.filter((a) => a[0] === 'c').length;
    Cena.prepara([
      golChave(),
      ...A,
      ...(f.res ? RESERVAS.slice(0, 10 - (f.esperam ? Math.min(3, n) : n)).map(([k, a]) => `r:${f.res}#${k}#${a}`) : []),
    ]);
  }
  const fest = () => (nFase() && HIST[fase].festa) || Regras.FESTA[jd.n] || { id: 'vibra' };
  /* aparência de quem lança nas fases com movimento, lida no vídeo */
  const APAR = () => ({ Elias: '3b173', Matheuzinho: '2t174L', Companheiro: '4r178' })[C.d.de[0]] || '2t176';
  function comemora() {
    const pos = es.fim ? [es.fim.pos[0], 0, es.fim.pos[1]] : [q.x, 0, q.z],
      a0 = es.ang,
      x = pos[0],
      z = Math.max(pos[2], 3.5);
    est = 'festa';
    te = 0;
    grito('');
    tarja(1);
    const f = fest(),
      l = x > 0 ? 1 : -1;
    aviso('', '');
    const c = (P.cel = {
      f,
      pos: [x, 0, z],
      de: a0,
      ang: a0,
      vira: l * Math.PI,
      lado: l * 0.35,
      corta: Math.abs(z - pos[2]) > 2 || !!es.desliza,
    });
    if (f.rota) {
      const u = f.rota[f.rota.length - 1],
        l = Math.sign(u[0]);
      c.rota = [...f.rota];
      c.camA = l * 0.6;
      c.dist = (W > H ? 7.4 : 9.5) + (f.id === 'deitado' ? 2.4 : 0);
      c.alto = 2.2;
      if (f.ini) {
        c.pos = [f.ini[0], 0, f.ini[1]];
        c.corta = true;
        c.de = c.ang = olha([f.rota[0][0] - f.ini[0], f.rota[0][1] - f.ini[1]]);
      }
    }
    /* a bandeirinha é a do escanteio: a corrida termina no lugar certo para o chute alcançar o mastro */
    if (f.id === 'bandeirinha') {
      const d = nor2([-l * 0.86, 0.5]);
      c.vira = 0;
      c.de = c.ang = olha([-d[0], -d[1]]);
      c.pos = [0, 0, 0];
      c.camA = -l * 0.5;
      const L = Math.hypot(...simula(c));
      c.mastro = [l * 34, 0];
      c.pos = [l * 34 + d[0] * (L + 0.95), 0, d[1] * (L + 0.95)];
      c.dist = W > H ? 6.4 : 8;
      c.alto = 1.8;
      c.corta = true;
    }
    c.fimP = simula(c);
    if (f.grupo) c.camA ??= c.angF + c.lado;
    /* companheiros correm para o artilheiro; em alguns gols os reservas entram também */
    const s = cenaS();
    let A = lc
      ? lc.A.filter((a) => a.lado === 'c').map((a) => ({ chave: a.chave, ...a.em(s), alt: a.alt }))
      : C
        ? [
            ...atoresCena()
              .filter((a) => a.chave[0] === 'c')
              .map((a) => ({ chave: a.chave, ...a.em(tCena()), alt: a.alt })),
            {
              chave: `c:${kit()}#${C.d.de[1]}#${APAR()}`,
              p: [...C.par.p],
              s: 0,
              f: 0,
              ang: Math.PI,
              alt: +APAR().slice(2, 5) / 100,
            },
          ]
        : [];
    if (f.ini)
      A = A.map((a, i) => ({
        ...a,
        p: [
          c.pos[0] - Math.sin(c.ang) * (3.4 + i * 1.5) + (i % 2 ? 0.9 : -0.5),
          c.pos[2] - Math.cos(c.ang) * (3.4 + i * 1.5) - 0.7 - (i % 2) * 0.9,
        ],
        s: 5,
        ang: c.ang,
      }));
    if (f.espera)
      A = A.map((a, i) => ({
        ...a,
        p: [c.fimP[0] - l * (9 + i * 1.6), c.fimP[1] + 7 + i * 1.3 - (i % 2) * 3.5],
        s: 0,
        ang: (l * Math.PI) / 2,
      }));
    if (f.res && f.esperam) A = A.slice(0, 3);
    if (f.res)
      RESERVAS.slice(0, 10 - A.length).forEach(([n, a], i) => {
        const r = c.fimP,
          s = f.rota ? Math.sign(r[0]) : l;
        A.push({
          chave: `r:${f.res}#${n}#${a}`,
          res: 1,
          p: f.rota ? [r[0] + s * (7 + i * 1.4), r[1] + 1.5 + i * 1.3] : [r[0] + s * (9 + i * 1.3), r[1] - 3 + i * 1.5],
          s: 3,
          f: i * 0.7,
          ang: -s * 1.5,
          alt: +a.slice(2) / 100,
        });
      });
    c.T = A.map((a, i) => ({ ...a, p: [...a.p], v: [0, 0], w: 0, i, n: A.length }));
    ensaia(c);
    Som.gol();
  }
  /* um passo da corrida de comemoração; simula() usa a mesma conta para saber onde ela termina */
  function correFesta(c, t, dt) {
    const r = Mov.FESTAS[c.f.id](t),
      g = lim(t / 0.45, 0, 1);
    if (c.f.grupo && c.T && t >= c.tp) {
      if (!/deitado|ajoelha/.test(c.f.id)) c.ang = vira(c.ang, c.camA, dt * 4);
      r.v = 0;
      return r;
    }
    if (c.rota) {
      const u = c.rota[0],
        d = [u[0] - c.pos[0], u[1] - c.pos[2]];
      if (Math.hypot(...d) < 1 && c.rota.length > 1) c.rota.shift();
      if (r.v > 0.4 && Math.hypot(...d) > 0.5) c.ang = vira(c.ang, olha(d), dt * 6);
      else c.ang = vira(c.ang, c.camA, dt * 3.5);
    } else if (r.volta) c.ang = vira(c.ang, c.camA, dt * 4);
    else if (!c.mastro) c.ang = c.de + c.vira * g * g * (3 - 2 * g);
    c.pos[0] += Math.sin(c.ang) * r.v * g * dt;
    c.pos[2] += Math.cos(c.ang) * r.v * g * dt;
    return r;
  }
  /* tp: hora em que ele para de correr e o encontro pode começar */
  function simula(c) {
    const s = { ...c, pos: [...c.pos], rota: c.rota && [...c.rota] },
      T = c.f.t0 || 9;
    let t = 0;
    for (; t < Math.min(T, 5); t += 1 / 60) {
      const r = correFesta(s, t, 1 / 60);
      if (!c.f.t0 && t > 1 && r.v < 0.9) break;
    }
    c.tp = c.f.t0 || t;
    c.angF = s.ang;
    return [s.pos[0], s.pos[2]];
  }
  const tCena = () => C.t + (C.d.pre || 0) + (est === 'conduz' || C.seg ? 0 : Math.max(0, cenaS() - sMira()));
  /* ---------- comemoração em grupo ----------
   Quem manda é o vídeo do gol: o artilheiro faz o gesto que fez naquele dia e o time chega em volta, cada um no seu lugar e com a sua reação (HIST[...].festa.time).
   Ninguém abraça ninguém por conta: os braços nunca procuram o corpo do outro. */
  const giroCurto = (a, b) => ((((b - a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
  /* lugares na roda: ângulo a partir das costas do artilheiro (vistas da câmera) e distância */
  const RODA = [
    [0.95, 1.3],
    [-0.95, 1.3],
    [0.12, 1.55],
    [1.55, 1.6],
    [-1.5, 1.65],
    [0.52, 2.2],
    [-0.42, 2.3],
    [1.15, 2.5],
    [-1.2, 2.55],
    [0, 2.95],
  ];
  const PERTO = {
    par: [
      [0.62, 2.5],
      [0.34, 2.75],
    ],
    joelho: [
      [0.85, 0.98],
      [-0.85, 0.98],
      [0, 1.05],
    ],
    curvo: [
      [1.5, 1.25],
      [-1.5, 1.3],
    ],
    cabeca: [
      [1.8, 1.75],
      [1.55, 2.55],
    ],
    frente: [
      [1.75, 1.35],
      [-1.8, 1.4],
      [2.1, 2.1],
      [-1.35, 2.2],
    ],
    junto: [
      [1.35, 1.15],
      [-1.35, 1.15],
    ],
    costas: [[0, 0.62]],
  };
  function ensaia(c) {
    const f = c.f,
      T = c.T,
      X = c.fimP;
    if (!T.length || !f.grupo) return;
    c.fimT = c.tp + (f.fica || 3);
    c.centro = X;
    const A = c.camA + Math.PI,
      vagos = [...T],
      quem = f.time || [],
      usa = {},
      livre = [...RODA],
      lugar = ([g, r]) => [X[0] + Math.sin(A + g) * r, Math.max(-6.2, X[1] + Math.cos(A + g) * r)]; // as placas ficam em -6,9
    quem.forEach((p) => {
      const i = (usa[p] = (usa[p] ?? -1) + 1),
        L = PERTO[p] && PERTO[p][i];
      if (!L || !vagos.length) return;
      const m = lugar(L);
      vagos.sort((a, b) => Math.hypot(a.p[0] - m[0], a.p[1] - m[1]) - Math.hypot(b.p[0] - m[0], b.p[1] - m[1]));
      const a = vagos.shift();
      a.papel = p;
      a.casa = m;
      a.ld = L[0] < 0 ? -1 : 1;
      const k = livre.findIndex((v) => Math.abs(v[0] - L[0]) < 0.35 && v[1] < 2);
      if (k >= 0) livre.splice(k, 1);
    });
    const re = quem.filter((p) => !PERTO[p]);
    if (f.id === 'ajoelha') livre.splice(0, livre.length, ...RODA.filter((v) => v[1] > 2));
    if (f.id === 'deitado') livre.splice(0, livre.length, ...RODA.map(([a, d]) => [a * 1.15, d + 0.75]));
    if (f.longe)
      livre.splice(0, livre.length, ...RODA.map(([a, d]) => [a, d + f.longe - 1.3]).filter((v) => Math.abs(v[0] - 0.48) > 0.4));
    livre.forEach((v) => {
      if (!vagos.length) return;
      const m = lugar(v);
      vagos.sort((a, b) => Math.hypot(a.p[0] - m[0], a.p[1] - m[1]) - Math.hypot(b.p[0] - m[0], b.p[1] - m[1]));
      const a = vagos.shift();
      a.casa = m;
      a.papel = a.papel || (re.length ? re[a.i % re.length] : 'palmas');
    });
    /* quem está longe demais para chegar a tempo começa mais perto, fora do quadro */
    T.forEach((a) => {
      if (!a.casa) return;
      if (f.esperam && a.res) {
        /* os reservas já estão no lugar e vêem o artilheiro chegar */ const e = [Math.sin(A + Math.PI), Math.cos(A + Math.PI)];
        a.p = [a.casa[0] - e[0] * 0.5, a.casa[1] - e[1] * 0.5];
        a.w = 1;
        return;
      }
      const d = [a.p[0] - a.casa[0], a.p[1] - a.casa[1]],
        l = Math.hypot(...d) || 1,
        m = a.papel === 'junto' ? 0 : Math.max(3, (c.tp + 0.3) * 4.6);
      if (a.papel === 'junto') {
        const F = [Math.sin(c.ang), Math.cos(c.ang)];
        a.p = [c.pos[0] - F[0] * (2 + a.i * 0.3) - F[1] * a.ld * 1.3, c.pos[2] - F[1] * (2 + a.i * 0.3) + F[0] * a.ld * 1.3];
        a.ang = c.ang;
        c.corta = true;
      } else if (l > m && !f.espera) {
        a.p = [a.casa[0] + (d[0] / l) * m, a.casa[1] + (d[1] / l) * m];
        c.corta = true;
      }
    });
  }
  function andaTurma(dt) {
    const c = P.cel,
      T = c.T;
    if (!T.length || !dt) return;
    const S = [c.pos[0], c.pos[2]],
      F = [Math.sin(c.ang), Math.cos(c.ang)],
      corre = te < c.tp - 0.8;
    for (const a of T) {
      a.p0 = [...a.p];
      let al = a.casa || a.p;
      const jun = a.papel === 'junto' && te < c.tp - 0.1,
        cos = a.papel === 'costas' && te < c.tp + 2.2;
      if (jun) al = [S[0] - F[0] * 0.45 - F[1] * a.ld * 1.15, S[1] - F[1] * 0.45 + F[0] * a.ld * 1.15];
      else if (cos) {
        const r = te < c.tp - 0.5 ? 1.7 : 0.62;
        al = [S[0] - F[0] * r, S[1] - F[1] * r];
      }
      const d = [al[0] - a.p[0], al[1] - a.p[1]],
        l = Math.hypot(...d) || 0.001;
      a.d = l;
      /* cada um sai no seu tempo, corre quando está longe e chega andando */
      const vm =
          te < ((a.papel !== 'par' && c.f.tarda) || c.f.espera || 0) + 0.12 + 0.07 * a.i
            ? 0
            : Math.min(jun || cos ? 8 : corre ? 6.6 : 5.4, l * (jun || cos ? 5 : 2.6)),
        e = 1 - Math.exp(-dt * 8);
      a.v = [mix(a.v[0], (d[0] / l) * vm, e), mix(a.v[1], (d[1] / l) * vm, e)];
      a.p[0] += a.v[0] * dt;
      a.p[1] += a.v[1] * dt;
    }
    const sep = (a, x, z, m, k) => {
      const dx = a.p[0] - x,
        dz = a.p[1] - z,
        l = Math.hypot(dx, dz) || 0.01;
      if (l < m) {
        a.p[0] += (dx / l) * (m - l) * k;
        a.p[1] += (dz / l) * (m - l) * k;
      }
    };
    for (const a of T) {
      if (a.papel !== 'costas') sep(a, ...S, 0.92, 0.25);
      for (const b of T) if (b !== a) sep(a, ...b.p, a.papel === 'costas' ? 0.5 : 0.85, 0.2);
    }
    for (const a of T) {
      a.p[1] = Math.max(-6.3, a.p[1]);
      const dx = [a.p[0] - a.p0[0], a.p[1] - a.p0[1]],
        m = Math.hypot(...dx),
        s = m / dt;
      a.s = mix(a.s || 0, s < 0.3 ? 0 : s, 1 - Math.exp(-dt * 12));
      a.f = (a.f || 0) + Mov.passos(m, a.s);
      a.ang = vira(
        a.ang,
        a.papel === 'costas' && a.s < 2 ? c.ang : a.s < 0.9 ? olha([S[0] - a.p[0], S[1] - a.p[1]]) : olha(a.v),
        dt * 9,
      );
      a.w = lim(a.w + (a.s < 0.9 && (a.d < 0.6 || te > 1.2) ? dt * 2.1 : -dt * 3), 0, 1);
      const J = /joelho|cabeca|par/.test(a.papel);
      a.jw = lim((a.jw || 0) + (J && a.d < 0.4 ? dt * 2.6 : -dt * 2.6), 0, 1);
    }
  }
  const CICLOS = ['palmas', 'punho', 'alto'];
  function turma() {
    const c = P.cel,
      o = [],
      cp = Cena.olho(),
      s = Lances.suave;
    for (const a of c.T) {
      if (Math.hypot(a.p[0] - cp[0], a.p[1] - cp[1]) < 2.2) continue;
      const w = s(a.w),
        J = s(a.jw || 0),
        pos = [a.p[0], 0, a.p[1]],
        m = 0.035 * Math.sin(te * 5 + a.i * 1.7) * w * (1 - J);
      let k = Mov.corpo(Mov.passada(a.f + te * 0.0, a.s || 0), pos, a.ang, a.alt, {
        olha: [c.pos[0], J > 0.5 || /ajoelha|deitado/.test(c.f.id) ? 0.9 : 1.5, c.pos[2]],
      });
      const g =
        { par: 'frente', joelho: 'frente', curvo: 'palmas', junto: 'abertos', costas: 'solto', frente: 'abertos' }[a.papel] ||
        a.papel;
      const pe = !/joelho|cabeca|par|curvo|costas|junto/.test(a.papel);
      if (a.papel === 'curvo') Mov.reclina(k, 0.34 * w);
      else if (m) Mov.reclina(k, m);
      if (!J && w > 0.02) {
        const b = te * 3.1 + a.i * 2.1;
        Mov.balanca(k, 0.045 * Math.sin(b) * w, (0.012 + 0.012 * Math.cos(b * 2)) * w);
      }
      if (J) k = Mov.ajoelha(k, pos, a.ang, J, a.papel === 'joelho' && a.i % 2 ? 'E' : 0);
      if (/joelho|par/.test(a.papel) && J) Mov.reclina(k, 0.22 * J, 0.05);
      /* cada um troca de gesto no seu tempo: chega, bate palmas, ergue o punho, pula */
      if (pe) {
        const G = [g, ...CICLOS.filter((x) => x !== g)],
          d = 1.25 + a.i * 0.11,
          x = Math.max(0, te - (a.t0 ||= te)) / d,
          i = x | 0,
          v = s((x - i - 0.62) / 0.38),
          A = G[i % G.length],
          B = G[(i + 1) % G.length],
          t = te + a.i * 0.37,
          h = (n) => (n === 'alto' ? 0.5 : n === 'punho' ? 0.22 : 0);
        Mov.reage(k, A, t, w);
        if (v > 0.01) Mov.reage(k, B, t, v * w);
        Mov.pula(k, te + a.i * 0.23, mix(h(A), h(B), v) * w);
      } else if (a.papel !== 'costas')
        Mov.reage(k, g, te + a.i * 0.37, a.papel === 'junto' ? w * 0.9 : /joelho|cabeca|par/.test(a.papel) ? J : w);
      else {
        /* Clayson pula nas costas do artilheiro, como no vídeo: sobe apoiado nos ombros e desce */
        const u = te - c.tp - 0.35,
          y = u > 0 && u < 0.62 ? 4.9 * u * (0.62 - u) : 0,
          b = s((u + 0.3) / 0.2) * (1 - s((u - 0.6) / 0.25));
        if (b)
          Mov.gesto(
            k,
            [[0.12, 0.1 + y * 0.2, 1], [-0.05, -0.35 - y, 0.94], b],
            [[0.12, 0.1 + y * 0.2, 1], [-0.05, -0.35 - y, 0.94], b],
          );
        if (y) Mov.sobe(k, y);
        else if (u > 0.9) Mov.reage(k, 'punho', te, s((u - 0.9) / 0.4));
      }
      Mov.confere(k, !J);
      o.push([a.chave, k]);
    }
    return o;
  }
  function andaFesta(dt) {
    const c = P.cel,
      r = correFesta(c, te, dt);
    c.fs = (c.fs || 0) + Mov.passos(r.v * dt, r.v);
    c.p = 1;
    c.r = r;
    andaTurma(dt);
    const x = c.pos[0],
      z = c.pos[2],
      m = [x, z],
      k = 1 - Math.exp(-dt * (te > c.tp ? 3 : 30));
    c.foco = c.foco ? [mix(c.foco[0], m[0], k), mix(c.foco[1], m[1], k)] : m;
  }
  /* passagem de TV entre a festa e o replay: três faixas cruzam a tela e a cena troca atrás delas */
  const corta = (f) => {
    if (cortina && cortina.fn) return;
    if (calmo) return f();
    cortina = { t: 0, fn: f };
  };
  function segue() {
    if (cortina && cortina.fn) return;
    if (est === 'fim-lance' && P.res === 'gol' && !P.cel && (nFase() || treino() || J.gaveta || P.gols % 3 === 0) && !calmo) {
      comemora();
      return;
    }
    if (est === 'festa' && nFase() && quadros.length > 9) {
      corta(() => {
        est = 'replay';
        te = 0;
        rep = quadros[0].tq;
        aviso('', 'Replay. Click to continue');
      });
      return;
    }
    if (nFase() && P.res === 'gol') fimFase();
    else if (!treino() && P.vidas <= 0) nFase() ? fimFase() : acaba();
    else novo();
  }
  const est3 = (n) => [0, 1, 2].map((i) => `<span class="es${i < n ? ' on' : ''}">★</span>`).join('');
  function acaba() {
    modo = 'fim';
    telas('fim');
    $('fimfase').hidden = true;
    $('fimjogo').hidden = false;
    $('fim').scrollTop = 0;
    Som.apito(3);
    const g = P.gols,
      tr = treino(),
      ch = jd.n + '|' + dif,
      rec = guarda.ler('rec2', {}),
      a = rec[ch] || 0,
      novoR = !tr && g > a;
    if (novoR) {
      rec[ch] = g;
      guarda.por('rec2', rec);
    }
    const gl = (n) => n + (n === 1 ? ' goal' : ' goals');
    $('fh').textContent = `${gl(g)} with ${jd.n}`;
    const m = jd.melhor;
    $('fp').textContent = tr
      ? P.chutes.length === 1
        ? 'You took 1 shot in practice.'
        : `You took ${P.chutes.length} shots in practice.`
      : (g > m[2]
          ? `More than the ${m[2]} he scored in ${m[0]}, his best year at the club.`
          : g === m[2]
            ? `The same as he scored in ${m[0]}, his best year at the club.`
            : `In ${m[0]}, his best year at the club, he scored ${m[2]} in ${m[1]} games.`) +
        (novoR && a
          ? ` Your record with him on ${D().n} was ${a}.`
          : a
            ? ` Your record with him on ${D().n} é ${Math.max(a, g)}.`
            : ` Difficulty: ${D().n}.`);
    const C = [...L.map((j) => ({ n: j.n, a: j.melhor[0], g: j.melhor[2] })), { n: 'You', g, v: 1 }].sort(
        (a, b) => b.g - a.g || (a.v ? 1 : -1),
      ),
      mx = Math.max(...C.map((c) => c.g));
    $('comp').innerHTML = C.map(
      (c) =>
        `<div class="tp${c.v ? ' v' : ''}"><span>${c.n}</span><i style="width:${Math.max(0.8, (c.g / mx) * 100)}%"></i><span>${c.g}${c.a ? ` in ${c.a}` : ''}</span></div>`,
    ).join('');
    const X = (x) => 220 + x * 46,
      Y = (y) => 176 - y * 46;
    let s = `<path d="M${X(-MEIO)} ${Y(0)}V${Y(TRAVE)}H${X(MEIO)}V${Y(0)}" fill="none" stroke="#fff" stroke-width="5"/><path d="M4 ${Y(0) + 2}H436" stroke="#858585"/>`,
      dn = 0;
    P.chutes.forEach((c) => {
      if (c.r === 't') return;
      const x = lim(X(c.x), 8, 432),
        y = lim(Y(c.y), 8, 172);
      if (c.r === 'd') dn++;
      s +=
        c.r === 'g'
          ? `<circle cx="${x}" cy="${y}" r="7" fill="#ff5265" stroke="#0c0c0c" stroke-width="1.5"/>`
          : c.r === 'd'
            ? `<circle cx="${x}" cy="${y}" r="6" fill="#0c0c0c" stroke="#fff" stroke-width="2"/>`
            : `<path d="M${x - 5} ${y - 5}l10 10m0-10l-10 10" stroke="#cfcfcf" stroke-width="2.5"/>`;
    });
    $('mapa').innerHTML = s;
    $('mapa').setAttribute('aria-label', `${g} goals, ${dn} saves and ${P.chutes.length - g - dn} other misses`);
    const tot = guarda.ler('defesas', 0);
    $('fc').textContent = tot ? `Cássio’s saves on this machine: ${tot}.` : '';
    {
      const i = HIST.findIndex((h) => h.n === jd.n);
      $('irfase').hidden = i < 0;
      $('irfase').textContent = `Play the goal by ${jd.n} in ${HIST[i]?.ano}`;
      $('irfase').onclick = () => intro(i);
    }
    $('fh').focus({ preventScroll: true });
  }
  /* ---------- fases ---------- */
  const estrelas = () => guarda.ler('stages.' + dif, {});
  function listaFases() {
    modo = 'fases';
    telas('fases');
    const e = estrelas(),
      t = Object.values(e).reduce((a, b) => a + b, 0);
    $('festot').textContent = `${t} of 30 stars on ${D().n}`;
    $('grade').innerHTML = HIST.map(
      (h, i) =>
        `<button type="button" data-i="${i}"><span class="px an">${h.ano}</span><span class="nm">${h.n}</span><span class="rv">${escudo(h.rival, 18)}${h.rival}, ${h.placar}</span><span class="ee" aria-label="${e[i] || 0} of 3 stars">${est3(e[i] || 0)}</span></button>`,
    ).join('');
    $('fases').scrollTop = 0;
  }
  $('grade').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) intro(+b.dataset.i);
  };
  function intro(i) {
    fase = i;
    modo = 'intro';
    telas('intro');
    const h = HIST[i];
    jd = L.find((j) => j.n === h.n);
    vestir(h.ano);
    $('it').textContent = `${h.n}, ${h.ano}`;
    $('ip').innerHTML =
      `${escudo('Corinthians', 18)}Corinthians ${h.placar} ${escudo(h.rival, 18)}${h.rival}. ${h.torneio}, ${h.onde}, ${h.data}.`;
    $('ix').textContent = `${h.txt} It came ${/'/.test(h.min) ? 'at ' + h.min.replace("'", ' minutes') : 'in the ' + h.min}.`;
    $('im').innerHTML =
      `<li>Score in up to three shots</li><li>${h.meta}</li><li>${h.cena && ctl !== 'toque' ? h.cena.meta2 : 'Score with the first shot'}</li>`;
    $('ic').hidden = !(h.cena && ctl !== 'toque');
    if (h.cena)
      $('ic').textContent =
        (DEDO
          ? 'In this stage the player runs: hold your finger on the grass to take him to the circle. '
          : 'In this stage the player runs: take him to the circle with the arrow keys or WASD. ') +
        (h.cena.segue
          ? 'He controls the ball and keeps running. Choose the corner and shoot before the goalkeeper gets there.'
          : DEDO
            ? 'Then tap Shoot.'
            : 'Then press space to aim.');
    $('ipasse').hidden = !Lances.DADOS[i].passe || calmo;
    $('ia').textContent = h.fonte[0];
    $('ia').href = h.fonte[1];
    $('ij').focus({ preventScroll: true });
  }
  function fimFase() {
    const h = HIST[fase],
      n = P.res === 'gol' ? P.estrelas : 0,
      e = estrelas();
    if (n > (e[fase] || 0)) {
      e[fase] = n;
      guarda.por('stages.' + dif, e);
    }
    modo = 'fim';
    telas('fim');
    $('fimjogo').hidden = true;
    $('fimfase').hidden = false;
    $('fim').scrollTop = 0;
    Som.apito(n ? 1 : 3);
    $('ff').innerHTML = est3(n);
    $('ft').textContent = n ? ['', 'Goal scored', 'Very good', 'Three stars'][n] : 'Not this time';
    $('fl').innerHTML = [
      [n > 0, 'Goal in up to three shots'],
      [n > 0 && P.ok, h.meta],
      [n > 0 && P.b2, h.cena && ctl !== 'toque' ? h.cena.meta2 : 'With the first shot'],
    ]
      .map(([o, t]) => `<li class="${o ? 'on' : ''}">${o ? '★' : '☆'} ${t}</li>`)
      .join('');
    $('fr').textContent = `In ${h.ano}: ${h.txt}${n && h.depois ? ' ' + h.depois : ''}`;
    $('fn').hidden = fase === 9;
    $('fn').textContent = fase < 9 ? `Next: ${HIST[fase + 1].n}, ${HIST[fase + 1].ano}` : '';
    $('ft').focus({ preventScroll: true });
  }
  $('ij').onclick = () => comeca('fases');
  $('iv').onclick = listaFases;
  $('irfases').onclick = listaFases;
  $('fd').onclick = () => comeca('fases');
  $('fn').onclick = () => intro(fase + 1);
  $('fv').onclick = listaFases;
  $('fm').onclick = () => menu();
  function menu() {
    modo = 'menu';
    q = null;
    C = null;
    P.cel = null;
    $('chutar').hidden = true;
    telas('menu');
    grito('');
    Som.clima(0.04);
    ficha();
  }
  function ficha() {
    const j = L[esc],
      r = Roupas[j.n];
    jd = j;
    vestir(r.ano);
    $('nome').textContent = j.n;
    const rec = guarda.ler('rec2', {})[j.n + '|' + dif];
    $('ano').textContent =
      `${r.alt.toFixed(2)} m. Number ${r.num} shirt, ${r.ano}. ${graf === 'epoca' ? 'Graphics of the time' : 'Chosen graphics'}: ${Cena.ERAS[Cena.era].n}.${rec ? ` Record: ${rec}.` : ''}`;
    $('at').innerHTML = [
      ['Accuracy', j.precisao, dois(j.media) + ' goals per game'],
      ['Power', j.potencia, `${j.melhor[2]} goals in ${j.melhor[0]}`],
      ['Spin', j.curva, dois(j.passe) + ' assists per game'],
      ['Composure', j.calma, j.jogos + ' games'],
    ]
      .map(([a, v, t]) => `<span>${a}</span><i><b style="width:${8 + v * 92}%"></b></i><span>${t}</span>`)
      .join('');
    if (!calmo) giroMenu = 6.6;
  }
  /* ---------- atualização ---------- */
  function passo(dt) {
    rel += dt;
    treme *= Math.exp(-dt * 7);
    if (treme < 0.2) treme = 0;
    for (const p of part) {
      p.t -= dt;
      p.v[1] -= (p.leve ? 0.5 : 9) * dt;
      for (let i = 0; i < 3; i++) p.p[i] += p.v[i] * dt;
      if (p.leve) p.p[0] += Math.sin(rel * 5 + p.p[2] * 9) * dt * 0.5;
      if (p.p[1] < 0) {
        p.p[1] = 0;
        p.v = [0, 0, 0];
      }
    }
    part = part.filter((p) => p.t > 0);
    if (cortina) {
      cortina.t += dt;
      if (cortina.t > 0.31 && cortina.fn) {
        const f = cortina.fn;
        cortina.fn = null;
        f();
      }
      if (cortina.t > 0.6) cortina = null;
    }
    if (pausa > 0) {
      pausa -= dt;
      return;
    }
    if (lancando()) {
      if (!lan) {
        lan = { t: 0, k: 0 };
        aviso(
          passeDe().txt,
          ultimoMouse ? 'Click when the marker reaches the circle' : 'Press space when the marker reaches the circle',
        );
      }
      lan.t += dt;
      te += dt * RITMO();
      if (cenaS() >= passeDe().s - 0.01) lanca(true);
    } else
      te +=
        dt *
        (lan && lan.res && est === 'chega' && passeDe()?.alto < 2
          ? 0.9 - 0.45 * lan.k
          : segue_() && est === 'corre'
            ? C.ritmo
            : 1);
    if (lan) lan.k = lim(lan.k + (lan.res ? -dt * 1.6 : dt * 2.4), 0, 1);
    if (est === 'chega') {
      if (lc) {
        const t = cenaS(),
          f = (Lances.DADOS[fase].fala || []).filter((f) => t >= f[0]).pop();
        if (f && f[1] !== falou && !(lan && t < passeDe().s + 1.2)) {
          falou = f[1];
          aviso('', falou);
        }
      }
      if (te > CHEGA()) {
        if (lc) aviso('Star: ' + HIST[fase].meta.toLowerCase(), q.tipo.dica);
        est = 'mira';
        te = 0;
        rolou = q.passe ? sMira() + q.passa / 2 : 0;
        prazo = treino() ? 1e9 : Regras.prazo(jd, q.d, D()) * (ctl === 'toque' ? 1.6 : 1);
      }
    } else if (est === 'mira') {
      if (!q.parada) {
        rolou += dt * lento();
        giro[1] += q.lado * dt * -9;
        if (arma && rolou >= q.passa / 2 - TR()) {
          const a = arma;
          chutar(...a);
          return;
        }
        if (rolou > q.passa + 0.1) return resultado('tempo');
      } else {
        if (cav) {
          const z = C.gk[1],
            n = Math.min(q.z - 4.4, z + dt * { facil: 0.7, normal: 1.1, dificil: 1.6 }[dif]);
          C.gv = (n - z) / Math.max(dt, 0.001);
          C.gp = (C.gp || 0) + Mov.passos(n - z, 1.4);
          C.gk[1] = n;
          q.gz = n;
          for (const m of C.def) {
            const d = [q.x - m.p[0], q.z - m.p[1]],
              l = Math.hypot(...d),
              v = l > 1.7 ? Math.min(0.9, (l - 1.7) * 1.2) : 0;
            m.p = [m.p[0] + (d[0] / l) * v * dt, m.p[1] + (d[1] / l) * v * dt];
            m.sp = mix(m.sp || 0, v, Math.min(1, dt * 6));
            m.passo += Mov.passos(m.sp * dt, m.sp);
            m.ang = vira(m.ang, olha(d), dt * 4);
          }
          if (cav.t0 != null && rel - cav.t0 > cav.T) {
            fechaCava();
            return;
          }
        } else if (segue_()) {
          if (miraCorrendo(dt)) return;
        } else if (C) fechaAngulo(dt);
        if (te > prazo) return resultado('tempo');
      }
      const v = dt * 2.6;
      if (tec.seg.has('ArrowLeft')) tec.x -= v * 1.5;
      if (tec.seg.has('ArrowRight')) tec.x += v * 1.5;
      if (tec.seg.has('ArrowUp')) tec.y += v;
      if (tec.seg.has('ArrowDown')) tec.y -= v;
      tec.x = lim(tec.x, -4.4, 4.4);
      tec.y = lim(tec.y, 0.12, 3.2);
      if (tec.on) {
        tec.f += dt / 0.85;
        if (tec.f > 1) tec.f = 1;
      }
      if (ctl === 'toque') {
        if (!eixo) tec.x = Math.sin(te * mix(1.7, 2.9, q.d)) * 4;
        else tec.y = 0.15 + (1 - Math.cos((te - eixo) * mix(2.2, 3.6, q.d))) * 1.4;
        tec.usa = true;
      }
    } else if (est === 'corre') {
      if (!q.parada) rolou += dt;
      if (segue_()) acompanha(dt);
      if (te >= TR()) contato();
    } else if (est === 'voo' || est === 'fim-lance') {
      if (segue_() && J) acompanha(dt);
      if (J) {
        acum += dt * 240;
        let n = Math.floor(acum);
        acum -= n;
        for (; n-- > 0; ) {
          J.passo(1 / 240);
          if (!J.dentro && J.p[2] > PLANO - 0.4) J.alto = Math.max(J.alto, J.p[1]);
          for (const e of J.ev.splice(0)) {
            if (e === 'trave' && J.traves) {
              Som.trave();
              if (!calmo) {
                treme = 2.5;
                pausa = 0.05;
              }
            }
            if (e === 'rede') Som.rede();
            if (e === 'luva') {
              Som.luva();
              if (!calmo) {
                pausa = 0.05;
                treme = 1.6;
              }
            }
            if (e === 'placa') Som.placa();
            if (e === 'quique') Som.quique();
          }
          if (est === 'voo' && J.res) resultado(J.res);
        }
        {
          const no = J.p[1] > 0.13 && J.s,
            w = no ? 0.5 : 3;
          giro[0] += J.v[2] * dt * w + (no ? J.s.v * dt * 2.4 : 0);
          giro[1] += -J.v[0] * dt * w - (no ? J.s.l * dt * 1.5 : 0);
        }
        rast.push([...J.p]);
        if (rast.length > (calmo ? 1 : 13) || (est === 'fim-lance' && rast.length)) rast.shift();
        camF = mix(camF, 1, 1 - Math.exp(-dt * (est === 'voo' ? 2.4 : 1.6)));
      }
      if (est === 'fim-lance') {
        if (te > (P.res === 'gol' ? 1.35 : 1.75)) segue();
      }
    } else if (est === 'festa') {
      andaFesta(dt);
      if (te > (P.cel.fimT || (P.cel.f.rota ? 6.8 : 3.8))) segue();
    } else if (est === 'conduz') passaCena(dt);
    else if (est === 'replay') {
      rep += dt * (deChuteira() ? 0.2 : 0.5);
      if (rep > quadros[quadros.length - 1].tq - 0.05) segue();
    }
  }
  /* ---------- fase com movimento: receber, conduzir, driblar e só então chutar ---------- */
  const VEL = () => ({ facil: [6.6, 4.3], normal: [6.3, 4.9], dificil: [6.1, 5.5] })[dif];
  function abreCena(d) {
    est = 'conduz';
    C = {
      d,
      p: [...d.ini],
      v: [0, 0],
      b: [d.de[2][0], R, d.de[2][1]],
      dono: 0,
      t: -(d.pre || 0),
      h: [0, -1],
      ang: Math.PI,
      passo: 0,
      def: d.def.map((a) => ({ p: [...a], v: [0, 0], ton: 0, ang: 0, passo: rnd() * 6, sp: 0 })),
      par: { p: [...d.de[2]], v: [0, 0] },
      gk: [0, 1],
      gv: 0,
      cam: [...d.ini],
      driblou: false,
      giro: [0, 0],
      alvo: null,
      pose: Poses.POSES.pronto,
      etapa: 0,
    };
    C.def0 = C.def;
    q = { ...q, x: d.ini[0], z: d.ini[1], marcadores: [], passe: 0, parada: true, gz: 1 };
    enquadra();
  }
  const olha = (v) => Math.atan2(v[0], v[1]),
    chega = (a, b, m) => {
      const d = [b[0] - a[0], b[1] - a[1]],
        l = Math.hypot(...d);
      return l <= m ? [...b] : [a[0] + (d[0] / l) * m, a[1] + (d[1] / l) * m];
    };
  const nor2 = (v) => {
    const l = Math.hypot(...v) || 1;
    return [v[0] / l, v[1] / l];
  };
  function vira(a, b, m) {
    let d = ((((b - a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    return a + lim(d, -m, m);
  }
  function passaCena(dt) {
    const c = C,
      d = c.d,
      [vm, vd] = VEL();
    if (c.dr) dt *= 0.8;
    else if (c.duelo && c.duelo.ok) dt *= { facil: 0.4, normal: 0.55, dificil: 0.8 }[dif] || 0.55;
    c.t += dt;
    if (c.dedo && c.tela) c.alvo = Cena.noChao(...c.tela);
    if (c.dono) c.td = (c.td || 0) + dt;
    /* direção pedida: teclas ou o ponto do gramado onde está o dedo ou o mouse */
    const F = [-cam0.ux, -cam0.uz],
      S = tec.seg,
      x = (S.has('ArrowRight') || S.has('d') ? 1 : 0) - (S.has('ArrowLeft') || S.has('a') ? 1 : 0),
      y = (S.has('ArrowUp') || S.has('w') ? 1 : 0) - (S.has('ArrowDown') || S.has('s') ? 1 : 0);
    let w = [F[0] * y - F[1] * x, F[1] * y + F[0] * x],
      l = Math.hypot(...w);
    if (preTV()) {
      w = [d.para[0] - c.p[0], d.para[1] - c.p[1]];
      l = Math.hypot(...w) * 1.7;
    } else if (c.seg || (d.segue && !c.dono && c.t > 0.6 * d.T && Math.hypot(d.para[0] - c.p[0], d.para[1] - c.p[1]) < 0.8)) {
      w = [d.rumo[0] - c.p[0], d.rumo[1] - c.p[1]];
      l = Math.hypot(...w);
    }
    /* lançamento: quem corre para o lado certo é levado até o ponto da queda, sem precisar acertar o ângulo na seta */
    if (
      !d.segue &&
      !c.dono &&
      !c.dedo &&
      l &&
      !preTV() &&
      c.t < d.T + 0.1 &&
      Math.hypot(d.para[0] - c.p[0], d.para[1] - c.p[1]) < 1.1
    ) {
      /* chegou antes da bola: espera ali, mesmo com a tecla apertada */ w = [d.para[0] - c.p[0], d.para[1] - c.p[1]];
      l = Math.hypot(...w);
      if (l < 0.12) l = 0;
    } else if (!c.dono && !c.dedo && l && !preTV()) {
      const g = nor2([d.para[0] - c.p[0], d.para[1] - c.p[1]]),
        k = nor2(w);
      if (g[0] * k[0] + g[1] * k[1] > 0.2) {
        w = [mix(k[0], g[0], 0.85), mix(k[1], g[1], 0.85)];
        l = Math.hypot(...w);
      }
    }
    if (!l && c.alvo) {
      w = [c.alvo[0] - c.p[0], c.alvo[1] - c.p[1]];
      l = Math.hypot(...w);
      if (l < 0.35) l = 0;
    }
    /* duelo do Ronaldo: ele leva a bola na direção do gol, o marcador fecha a frente e o toque na hora certa faz o corte */
    if (d.corta && c.dono && !c.dr) {
      if (!c.driblou) {
        const G = nor2([-c.p[0] * 0.35, -c.p[1]]),
          k = l ? [w[0] / l, w[1] / l] : null;
        c.duelo ||= { t: 0, ok: false };
        c.duelo.t += dt;
        if (c.duelo.ok && k && Math.abs(k[0] * G[1] - k[1] * G[0]) > 0.6) tentaCorte();
        w = G;
        l = 2.4;
      } else {
        const G = nor2([-c.p[0] * 0.35, -c.p[1]]);
        w = nor2([-Math.sign(c.p[0] || 1) * 0.75 + G[0], G[1]]);
        l = 1.9;
      }
    }
    const h0 = c.ang;
    if (!c.dr) {
      /* no lance contínuo ele dosa a corrida para chegar junto com a bola, em vez de esperar parado */ const vc =
          d.segue && !c.dono && c.t > -0.12 && c.t < d.T
            ? Math.min(vm, Math.max(3, Math.hypot(d.para[0] - c.p[0], d.para[1] - c.p[1]) / Math.max(0.12, d.T - 0.08 - c.t)))
            : vm * (c.dono ? 0.9 : 1),
        vv = l ? [(w[0] / l) * vc, (w[1] / l) * vc] : [0, 0],
        ac = Math.min(1, dt * (c.dono ? 6.5 : 8));
      c.v = [mix(c.v[0], vv[0], ac), mix(c.v[1], vv[1], ac)];
      c.p = [lim(c.p[0] + c.v[0] * dt, -24, 24), lim(c.p[1] + c.v[1] * dt, 2.2, 44)];
      const sp = Math.hypot(...c.v);
      if (sp > 0.6) c.ang = vira(c.ang, olha(c.v), dt * 9);
      else if (!c.dono) c.ang = vira(c.ang, olha([c.b[0] - c.p[0], c.b[2] - c.p[1]]), dt * 5);
      c.passo += Mov.passos(sp * dt, sp);
      c.sp = sp;
    }
    const sp = c.sp,
      H2 = [Math.sin(c.ang), Math.cos(c.ang)];
    /* bola: passe no ar ou no chão, depois conduzida */
    const b0 = [...c.b];
    if (c.dr) passaCorte(dt);
    else if (!c.dono && c.t < 0) {
      const pp = c.par,
        u = 1 + c.t / d.pre,
        al = [mix(d.vem[0], d.de[2][0], u), mix(d.vem[1], d.de[2][1], u)],
        h = nor2([d.de[2][0] - d.vem[0], d.de[2][1] - d.vem[1]]);
      pp.v = [(d.de[2][0] - d.vem[0]) / d.pre, (d.de[2][1] - d.vem[1]) / d.pre];
      pp.p = [al[0] - h[0] * 0.5, al[1] - h[1] * 0.5];
      const k = 0.12 * Math.abs(Math.sin(c.t * 6)) * Math.min(1, -c.t * 4);
      c.b = [al[0] + h[0] * k, R, al[1] + h[1] * k];
    } else if (!c.dono) {
      if (!c.saiu) {
        c.saiu = 1;
        if (d.pre) {
          Som.chute(0.3);
          aviso('', d.passos[0]);
        }
      }
      const s = c.t / d.T;
      if (s <= 1) c.b = [mix(d.de[2][0], d.para[0], s), R + 4 * d.h * s * (1 - s), mix(d.de[2][1], d.para[1], s)];
      else {
        const u = c.t - d.T,
          e = (1 - Math.exp(-u * 1.1)) / 1.1,
          dx = ((d.para[0] - d.de[2][0]) / d.T) * 0.42,
          dz = ((d.para[1] - d.de[2][1]) / d.T) * 0.42;
        c.b = [
          d.para[0] + dx * e,
          R + Math.abs(Math.sin(u * 5)) * 0.5 * Math.exp(-u * 1.6) * Math.min(1, d.h),
          d.para[1] + dz * e,
        ];
      }
      if (
        s > 0.5 &&
        c.b[1] < 1.15 &&
        Math.hypot(c.b[0] - c.p[0], c.b[2] - c.p[1]) < { facil: 1.6, normal: 1.35, dificil: 1.1 }[dif]
      ) {
        c.dono = 1;
        Som.chute(0.2);
        c.etapa = 1;
        aviso('', d.passos[1]);
        $('vivo').textContent = d.passos[1];
      } else if (u_(c) > 2.4) return perdeu('furou');
    } else {
      const al = [c.p[0] + H2[0] * (0.62 + sp * 0.06), c.p[1] + H2[1] * (0.62 + sp * 0.06)],
        k2 = Math.min(1, dt * 11);
      c.b = [mix(c.b[0], al[0], k2), mix(c.b[1], R, Math.min(1, dt * 9)), mix(c.b[2], al[1], k2)];
    }
    c.giro[0] += (c.b[2] - b0[2]) * 9;
    c.giro[1] -= (c.b[0] - b0[0]) * 9;
    /* mudança brusca de direção perto do marcador faz ele passar do ponto */
    c.curva = c.dr
      ? 0
      : (c.td > 0.18 ? c.curva || 0 : 0) * Math.exp(-dt * 4) +
        Math.abs(((((c.ang - h0 + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI);
    for (const m of c.def) {
      if (d.segue) {
        correAtras(m, dt);
        continue;
      }
      if (c.dr && c.dr.m === m) continue;
      if (d.corta) {
        if (marcaCorte(m, dt)) return;
        continue;
      }
      const db = Math.hypot(c.b[0] - m.p[0], c.b[2] - m.p[1]);
      m.ton = Math.max(0, m.ton - dt);
      if (
        c.dono &&
        c.td > 0.25 &&
        !m.ton &&
        db < { facil: 3.8, normal: 3.4, dificil: 3.1 }[dif] &&
        c.curva > { facil: 0.4, normal: 0.45, dificil: 0.5 }[dif] &&
        sp > 1.9
      ) {
        m.ton = { facil: 1.3, normal: 1.1, dificil: 0.85 }[dif];
        c.driblou = true;
        if (c.etapa < 2) {
          c.etapa = 2;
          aviso('He got past!', d.passos[2]);
        }
        elogia('What a dribble!');
      }
      const pre = c.dono
          ? [c.b[0] + c.v[0] * 0.28, c.b[2] + c.v[1] * 0.28 - 0.35]
          : [mix(c.p[0], d.para[0], 0.6), mix(c.p[1], d.para[1], 0.6) - 0.9],
        al = m.ton ? [m.p[0] + m.v[0], m.p[1] + m.v[1]] : pre,
        dv = [al[0] - m.p[0], al[1] - m.p[1]],
        dl = Math.hypot(...dv) || 1,
        vq =
          c.t < 0
            ? 1.2
            : m.ton
              ? 1.4
              : c.dono && c.td < 0.9 && db < 2.6
                ? vd * { facil: 0.42, normal: 0.62, dificil: 0.74 }[dif]
                : c.dono || db < 7
                  ? vd * (d.gana || 1)
                  : vd * 0.7,
        a2 = Math.min(1, dt * (m.ton ? 1.5 : 4.2));
      m.v = [mix(m.v[0], (dv[0] / dl) * Math.min(vq, dl * 3), a2), mix(m.v[1], (dv[1] / dl) * Math.min(vq, dl * 3), a2)];
      m.p[0] += m.v[0] * dt;
      m.p[1] += m.v[1] * dt;
      const sm = Math.hypot(...m.v);
      m.ang = vira(m.ang, sm > 0.7 ? olha(m.v) : olha([c.b[0] - m.p[0], c.b[2] - m.p[1]]), dt * 8);
      m.passo += Mov.passos(sm * dt, sm);
      m.sp = sm;
      if (
        c.dono &&
        c.td > { facil: 1.2, normal: 1, dificil: 0.8 }[dif] &&
        !m.ton &&
        db < { facil: 0.42, normal: 0.5, dificil: 0.6 }[dif]
      )
        return perdeu('marcador');
    }
    const [g0, g1] = [c.gk[0], c.gk[1]];
    if (c.dono && d.segue) saiGoleiro(dt);
    else {
      const sai = c.dono && c.b[2] < (d.saiEm || 23) ? d.sai : 1,
        ax = lim((c.b[0] * sai) / Math.max(4, c.b[2]), -5, 5);
      c.gk = chega(c.gk, [ax, Math.min(sai, Math.max(0.6, c.b[2] - 2.2))], d.vsai * dt);
      c.gv = mix(c.gv, Math.hypot(c.gk[0] - g0, c.gk[1] - g1) / Math.max(dt, 0.001), Math.min(1, dt * 10));
      c.gp = (c.gp || 0) + Mov.passos(c.gv * dt, Math.max(c.gv, 2.2));
    }
    if (Math.hypot(c.b[0] - c.gk[0], c.b[2] - c.gk[1]) < 1.15) return perdeu('defesa');
    const pp = c.par;
    if (c.t > (d.pre ? 0.1 : 0.35)) {
      pp.v = [mix(pp.v[0], 0, 0.02), mix(pp.v[1], d.pre ? -5.4 : -3, 0.05)];
      pp.p[1] = Math.max(d.pre ? 13 : 17, pp.p[1] + pp.v[1] * dt);
    }
    /* depois do corte, a câmera chega mais perto e o chute é oferecido sozinho */ if (d.corta) {
      const w = c.driblou || (c.dono && c.def.some((m) => Math.hypot(m.p[0] - c.p[0], m.p[1] - c.p[1]) < 4));
      c.zb = mix(c.zb ?? Math.max(9, c.cam[1] * 0.95), w ? 10.5 : Math.max(9, c.cam[1] * 0.95), Math.min(1, dt * 2.4));
      q.b = c.zb;
      if (c.driblou && !c.dr) {
        c.saida = (c.saida || 0) + dt;
        if (c.saida > 0.62) return miraCena();
      }
    }
    const kc = Math.min(1, dt * 3.2);
    c.cam = [mix(c.cam[0], c.dono ? c.p[0] : mix(c.p[0], d.para[0], 0.45), kc), mix(c.cam[1], c.p[1], kc)];
    q.x = c.cam[0];
    q.z = Math.max(7, c.cam[1]);
    enquadra();
    if (d.segue && c.dono && !c.seg && c.td > 0.1) return miraCena();
    if (c.t > 16) return perdeu('tempo');
  }
  const u_ = (c) => c.t - c.d.T;
  /* o corte do Ronaldo, lido no replay do gol: a bola chega ao pé, ele puxa para dentro com o pé direito por trás do marcador, gira o corpo, segura Fabão com o braço e sai do outro lado.
   Cada trilha é [tempo, metros para o lado do corte, metros na direção do gol], a partir do ponto em que ele começou o drible */
  const CORTE = {
    T: 1.12,
    eu: [
      [0, 0, 0],
      [0.28, 0.06, -0.06],
      [0.58, 0.62, -0.18],
      [0.85, 1.6, -0.04],
      [1.12, 2.7, 0.32],
    ],
    bola: [
      [0.1, 0.1, 0.46],
      [0.24, 0.32, 0.34],
      [0.42, 0.98, 0.1],
      [0.62, 1.6, -0.06],
      [0.85, 2.42, 0.12],
      [1.12, 3.36, 0.62],
    ],
    ele: [
      [0.2, -0.28, 0.86],
      [0.5, -0.42, 0.66],
      [0.8, -0.1, 0.62],
      [1.12, 0.75, 0.78],
    ],
  };
  /* como os marcadores do Ronaldo se movem: Fabão (o primeiro) espera à frente, fecha a distância e tenta a bola; o outro guarda o lado de dentro, perto de Elias */
  function marcaCorte(m, dt) {
    const c = C,
      d = c.d,
      G = nor2([-c.p[0] * 0.35, -c.p[1]]),
      dentro = -Math.sign(c.p[0] || 1),
      pri = c.def[0] === m,
      p0 = [...m.p];
    let al,
      vm = 5.6;
    if (!pri) al = [c.p[0] + G[0] * 5.2 + dentro * 4.6, c.p[1] + G[1] * 5.2];
    else if (!c.dono) {
      al = [d.para[0] + dentro * 0.5 + (0 - d.para[0]) * 0.1, d.para[1] - 3.9];
      vm = 4.4;
    } else if (c.driblou) {
      al = [c.p[0] - dentro * 1.5, c.p[1] + 0.5];
      vm = 2.6;
    } else {
      const u = c.duelo ? c.duelo.t : 0,
        T = { facil: 1.15, normal: 0.95, dificil: 0.75 }[dif] || 0.95,
        D0 = mix(3, 0.8, lim(u / T, 0, 1));
      al = [c.p[0] + G[0] * D0 + dentro * 0.28, c.p[1] + G[1] * D0];
      vm = 7;
      const db = Math.hypot(m.p[0] - c.p[0], m.p[1] - c.p[1]);
      if (c.duelo) {
        c.duelo.d = db;
        c.duelo.ok = db < 1.95;
        if (c.duelo.ok && !c.duelo.av) {
          c.duelo.av = 1;
          aviso('', 'Now: tap, or change direction, to cut inside');
        }
        if (c.duelo.ok) c.duelo.n = (c.duelo.n || 0) + dt;
        if (c.duelo.n > 0.55) {
          perdeu('marcador');
          return true;
        }
      }
    }
    const v = [(al[0] - m.p[0]) * 4, (al[1] - m.p[1]) * 4],
      l = Math.hypot(...v),
      k = l > vm ? vm / l : 1,
      a = Math.min(1, dt * 7);
    m.v = [mix(m.v[0], v[0] * k, a), mix(m.v[1], v[1] * k, a)];
    m.p = [m.p[0] + m.v[0] * dt, m.p[1] + m.v[1] * dt];
    const sm = Math.hypot(...m.v);
    m.sp = sm;
    m.passo += Mov.passos(sm * dt, sm);
    m.ang = vira(m.ang, olha([c.b[0] - m.p[0], c.b[2] - m.p[1]]), dt * 8);
    return false;
  }
  function tentaCorte() {
    const c = C;
    if (!c || !c.d.corta || !c.dono || c.driblou || c.dr) return false;
    if (c.duelo && c.duelo.ok) {
      cortaDentro(c.def[0]);
      return true;
    }
    aviso('', 'Wait for the defender to arrive');
    return true;
  }
  function cortaDentro(m) {
    const c = C,
      G = nor2([-c.p[0] * 0.35, -c.p[1]]),
      L0 = [G[1], -G[0]],
      s = Math.sign(-c.p[0] * L0[0]) || 1,
      L = [L0[0] * s, L0[1] * s],
      rel_ = (p) => {
        const d = [p[0] - c.p[0], p[1] - c.p[1]];
        return [d[0] * L[0] + d[1] * L[1], d[0] * G[0] + d[1] * G[1]];
      },
      ini = (p, T) => Lances.trilha([[0, ...rel_(p)], ...T]);
    c.dr = {
      u: 0,
      m,
      G,
      L,
      P: [...c.p],
      a0: olha(G),
      a1: c.ang,
      am: m.ang,
      esq: Math.sin(olha(G)) * L[1] - Math.cos(olha(G)) * L[0] < 0,
      eu: Lances.trilha(CORTE.eu),
      bola: ini([c.b[0], c.b[2]], CORTE.bola),
      ele: ini(m.p, CORTE.ele),
    };
    m.ton = 9;
    c.duelo.ok = false;
    c.driblou = true;
    c.etapa = 2;
    aviso('', '');
  }
  function passaCorte(dt) {
    const c = C,
      r = c.dr,
      m = r.m,
      u = (r.u = Math.min(CORTE.T, r.u + dt)),
      em = (f) => {
        const [a, b] = f(u);
        return [r.P[0] + r.L[0] * a + r.G[0] * b, r.P[1] + r.L[1] * a + r.G[1] * b];
      },
      d = Math.max(dt, 0.001),
      p = em(r.eu),
      b = em(r.bola),
      e = em(r.ele),
      b0 = [...c.b],
      vai = (a, b, w) => a + giroCurto(a, b) * w;
    c.v = [(p[0] - c.p[0]) / d, (p[1] - c.p[1]) / d];
    c.p = p;
    c.sp = Math.hypot(...c.v);
    c.passo += Mov.passos(c.sp * dt, c.sp);
    c.b = [b[0], mix(c.b[1], R, Math.min(1, dt * 12)), b[1]];
    c.giro[0] += (c.b[2] - b0[2]) * 9;
    c.giro[1] -= (c.b[0] - b0[0]) * 9;
    const lado = olha(r.L),
      s = Lances.suave;
    c.ang = vai(vai(vai(r.a1, r.a0, s(u / 0.16)), lado, s((u - 0.2) / 0.42)), r.a0, 0.32 * s((u - 0.8) / 0.32));
    m.v = [(e[0] - m.p[0]) / d, (e[1] - m.p[1]) / d];
    m.p = e;
    m.sp = Math.hypot(...m.v);
    m.passo += Mov.passos(m.sp * dt, m.sp);
    m.ang = vira(m.ang, olha([p[0] - e[0], p[1] - e[1]]), dt * 7);
    if (!r.fala && u > 0.6) {
      r.fala = 1;
      elogia('What a dribble!');
      Som.toque();
    }
    if (!r.som && u > 0.2) {
      r.som = 1;
      Som.chute(0.15);
    }
    if (u >= CORTE.T) {
      m.ton = 1.5;
      c.td = 0.4;
      c.curva = 0;
      c.saida = 0;
      c.dr = null;
      aviso('He got past!', c.d.passos[2]);
    }
  }
  /* braços do drible: Ronaldo protege a bola com o braço do lado do marcador, e o marcador tenta segurar */
  function bracoCorte(o, quem) {
    const r = C && C.dr;
    if (!r || est !== 'conduz') return o;
    const u = r.u,
      s = Lances.suave,
      e = r.esq;
    if (quem === 'eu') {
      const w = s((u - 0.12) / 0.2) * (1 - s((u - 0.95) / 0.17)),
        l = [[0.86, -0.36, -0.12], [0.72, -0.3, 0.5], w * 0.9],
        x = [[0.6, -0.68, 0.35], [0.45, -0.1, 0.88], w * 0.7];
      return Mov.gesto(o, e ? x : l, e ? l : x);
    }
    const w = s((u - 0.18) / 0.2) * (1 - s((u - 0.8) / 0.3)),
      l = [[0.2, -0.32, 0.92], [0.05, -0.12, 0.99], w * 0.85];
    return Mov.gesto(o, e ? l : null, e ? null : l);
  }
  function perdeu(r) {
    J = null;
    q.x = C.p[0];
    q.z = C.p[1];
    $('chutar').hidden = true;
    C.fora = 1;
    if (r === 'defesa') {
      P.vidas--;
      est = 'fim-lance';
      te = 0;
      P.res = r;
      P.chutes.push({ r: 't' });
      Som.uh();
      Som.luva();
      grito(golNome() + '!');
      hud();
      aviso('', 'Shoot before getting so close to him');
      return;
    }
    resultado(r);
    if (r === 'furou') aviso('', 'Run to the circle where the ball will land');
    if (r === 'marcador') aviso('', 'Change direction suddenly when he arrives');
  }
  /* ---------- a cavada do Ronaldo ----------
   O chute dele não é um arraste comum: é um desenho. O dedo passa por baixo da bola e sobe em arco por cima do goleiro até o gol.
   Seis marcas em ordem e um tempo para completar; quanto mais perto do desenho, melhor a bola sobe. O goleiro continua chegando. */
  let cav = null;
  function rotaCava() {
    if (cav.R) return cav.R;
    const pr = Cena.proj,
      a = pr(q.x, R, q.z),
      g = C.gk,
      k = pr(g[0], 2, g[1]),
      t = pr(cav.lado * 1.5, 1.3, 0),
      u = Math.min(H, W),
      s = Math.sign(t[0] - a[0]) || -1,
      P = [
        [a[0], a[1]],
        [a[0] - s * u * 0.085, a[1] + u * 0.03],
        [a[0] - s * u * 0.02, a[1] + u * 0.085],
        [a[0] + s * u * 0.075, a[1] - u * 0.02],
        [mix(a[0], k[0], 0.62), mix(a[1], k[1], 0.72)],
        [mix(k[0], t[0], 0.35), Math.max(H * 0.1, Math.min(k[1], t[1]) - u * 0.13)],
        [t[0], t[1]],
      ],
      o = [];
    for (let i = 0; i < P.length - 1; i++) {
      const b = P[Math.max(0, i - 1)],
        c = P[i],
        d = P[i + 1],
        e = P[Math.min(P.length - 1, i + 2)];
      for (let j = 0; j < 10; j++) {
        const v = j / 10,
          w = v * v,
          x = w * v;
        o.push(
          [0, 1].map(
            (n) =>
              0.5 *
              (2 * c[n] +
                (d[n] - b[n]) * v +
                (2 * b[n] - 5 * c[n] + 4 * d[n] - e[n]) * w +
                (3 * c[n] - b[n] - 3 * d[n] + e[n]) * x),
          ),
        );
      }
    }
    o.push(P[P.length - 1]);
    return { o, m: [10, 20, 30, 40, 50, 60].map((i) => o[i]), u, a };
  }
  function segueCava(p) {
    const c = cav,
      R = c.R;
    let d = 1e9;
    for (const v of R.o) d = Math.min(d, Math.hypot(v[0] - p[0], v[1] - p[1]));
    c.e += d / R.u;
    c.m++;
    while (c.n < 6 && Math.hypot(R.m[c.n][0] - p[0], R.m[c.n][1] - p[1]) < R.u * c.tol) {
      c.n++;
      Som.toque();
    }
    if (c.n === 6) fechaCava();
  }
  /* nota do desenho: marcas alcançadas e distância média até a linha */
  function fechaCava(nota) {
    const c = cav;
    if (!c || c.fim || est !== 'mira') return;
    c.fim = 1;
    const Q = (c.nota = nota ?? (c.n / 6) * (1 - lim(c.e / Math.max(1, c.m) / c.tol - 0.35, 0, 1) * 0.6));
    traco = null;
    const bom = { facil: 0.6, normal: 0.84, dificil: 0.93 }[dif] || 0.84;
    c.boa = Q >= bom;
    if (c.boa) q.osGol = encoberto(C.gk[0], C.gk[1], C.gp || 0);
    if (c.boa) chutar([c.lado * mix(1.1, 1.7, Q), 1.35], mix(0.4, 0.36, Q), 0, true);
    else if (Q >= bom * 0.7) chutar([c.lado * 1.1, 1], 0.47, 0, true);
    else chutar([c.lado * 0.5, 0.45], 0.6, 0, true);
  }
  /* Fábio Costa encoberto, como no vídeo: fica plantado, vira o corpo seguindo a bola e volta andando para o gol, já sem chance */
  const encoberto = (x, z, f) => {
    const s = Lances.suave;
    return (t) => {
      const u = Math.max(0, t),
        v = u < 0.45 ? 0 : 3.2 * s((u - 0.45) / 0.5) * (1 - 0.75 * s((u - 1.5) / 0.8)),
        an = u < 0.45 ? 0 : 2.6 * s((u - 0.45) / 1.3) + Math.max(0, u - 1.4) * 0.35,
        ang = Math.PI * 0.98 * s((u - 0.32) / 0.62) * (x > (q.x * z) / Math.max(1, q.z) ? 1 : -1),
        zz = Math.max(1.2, z - an),
        b = J && J.t >= u - 0.02 ? J.p : [x, 3, 0],
        o = Mov.corpo(Mov.passada(f + an / 0.8, v), [x, 0, zz], ang, Regras.ALT, { olha: b });
      const w = s((u - 0.12) / 0.2) * (1 - s((u - 0.75) / 0.3));
      if (w > 0.01) Mov.gesto(o, [[0.45, 0.5, 0.6], [0.2, 0.9, 0.3], w * 0.8], [[0.45, 0.5, 0.6], [0.2, 0.9, 0.3], w * 0.8]);
      const e = Regras.espera(x, z);
      return u < 0.3 ? Mov.funde(e, o, s(u / 0.3)) : o;
    };
  };
  function guiaCava() {
    const c = cav,
      R = rotaCava(),
      u = R.u,
      feito = c.n ? c.n * 10 : 0,
      te0 = c.t0 != null ? (rel - c.t0) / c.T : 0;
    risco(R.o, 'rgba(0,0,0,.45)', 9);
    risco(R.o, 'rgba(255,255,255,.92)', 3, [7, 8]);
    if (feito) risco(R.o.slice(0, feito + 1), VERM, 5);
    if (traco) {
      risco(traco.l, 'rgba(0,0,0,.4)', 8);
      risco(traco.l, '#ffd9de', 3.5);
    }
    R.m.forEach((m, i) => {
      const on = i < c.n,
        px = i === c.n;
      g2.beginPath();
      g2.arc(m[0], m[1], on ? 7 : px ? u * c.tol * (0.62 + 0.1 * Math.sin(rel * 9)) : 6, 0, 7);
      g2.fillStyle = on ? VERM : px ? 'rgba(255,82,101,.28)' : 'rgba(255,255,255,.9)';
      g2.fill();
      if (px) {
        g2.strokeStyle = VERM;
        g2.lineWidth = 3;
        g2.stroke();
      }
    });
    /* antes de começar, um ponto percorre o caminho; depois, o anel em volta da bola mostra o tempo que falta */
    if (c.t0 == null) {
      const i = ((rel * 0.75) % 1.25) * 60,
        m = R.o[Math.min(60, i | 0)];
      if (i <= 60) {
        g2.beginPath();
        g2.arc(m[0], m[1], 8, 0, 7);
        g2.fillStyle = '#fff';
        g2.fill();
        g2.strokeStyle = '#0c0c0c';
        g2.lineWidth = 2;
        g2.stroke();
      }
      etiqueta('Start here', R.a[0], R.a[1] + u * 0.15, false);
    } else {
      const r = u * 0.052;
      g2.lineWidth = 6;
      g2.strokeStyle = 'rgba(0,0,0,.45)';
      g2.beginPath();
      g2.arc(R.a[0], R.a[1], r, 0, 7);
      g2.stroke();
      g2.strokeStyle = te0 > 0.7 ? VERM : '#fff';
      g2.beginPath();
      g2.arc(R.a[0], R.a[1], r, -Math.PI / 2, -Math.PI / 2 + 6.2832 * lim(1 - te0, 0, 1));
      g2.stroke();
    }
  }
  /* lance contínuo (Yuri Alberto, 2025): do domínio ao toque ele não para. Enquanto o jogador escolhe o canto, a cena inteira corre em câmera lenta; ao soltar, o tempo volta ao normal e a mesma corrida termina no chute */
  const segue_ = () => !!(C && C.seg),
    LENTO = () => ({ facil: 0.34, normal: 0.45, dificil: 0.62 })[dif] || 0.45,
    TARDE = 4.9;
  function miraCorrendo(dt) {
    C.ritmo = mix(C.ritmo, LENTO(), 1 - Math.exp(-dt * 7));
    passaCena(dt * C.ritmo);
    if (est !== 'mira') return true;
    q.x = C.b[0];
    q.z = C.b[2];
    q.gx = C.gk[0];
    q.gz = Math.max(0.5, C.gk[1]);
    /* passou do ponto: a corrida segue e o goleiro fecha na bola */
    C.resta = Math.hypot(C.b[0] - C.gk[0], C.b[2] - C.gk[1]) - TARDE;
    C.resta0 ??= Math.max(0.1, C.resta);
    if (C.resta <= 0) {
      traco = null;
      est = 'conduz';
      aviso('', 'Shoot before getting so close to him');
    }
    return false;
  }
  /* solta o chute no meio da corrida: escolhe quanto ele ainda corre para as pernas chegarem ao chute no passo certo */
  function armaCorrida() {
    const c = C,
      al = Roupas[jd.n].alt,
      v = Math.max(3, c.sp),
      a = c.ang,
      F = [Math.sin(a), Math.cos(a)],
      e0 = Lances.solo('chute', { x: 0, z: 0 }, a, al, null, 1),
      g = Mov.le('chute', 0, 1),
      dif = (f) => {
        const p = Mov.passada(f, v);
        return [0, 7, 8, 10, 11].reduce((s, j) => s + 1 - Math.abs(p.q[j].reduce((a, w, i) => a + w * g.q[j][i], 0)), 0);
      };
    let m = 9,
      k = 0;
    for (let x = 0; x < 2; x += 0.05) {
      const w = dif(c.passo + x);
      if (w < m) {
        m = w;
        k = x;
      }
    }
    const Tp = lim(k / Mov.passos(v, v), 0.13, 0.5),
      T = Tp + e0.ct,
      r = [c.p[0] + F[0] * v * Tp, c.p[1] + F[1] * v * Tp];
    q.x = r[0] - e0.r0[0];
    q.z = r[1] - e0.r0[1];
    es = Lances.solo('chute', q, a, al, [[-T, ...c.p]], 1);
    es.finca = true;
    c.arr = { T, Tp, v, a, F, p0: [...c.p], f0: c.passo, k, b0: [...c.b], u: 0 };
    c.par.solto = 1;
    return -T;
  }
  /* depois de soltar o chute: jogador e bola seguem até o toque, a defesa e o goleiro continuam no mesmo lance, e a câmera acompanha e vai parando */
  function acompanha(dt) {
    const c = C,
      r = c.arr;
    c.ritmo = mix(c.ritmo, 1, 1 - Math.exp(-dt * 9));
    const d = est === 'corre' ? dt * c.ritmo : dt;
    c.t += d;
    for (const m of c.def) correAtras(m, d);
    if (est === 'corre') {
      const s = lim(cenaS() + r.T, 0, r.T),
        x = s / r.T,
        D = Math.hypot(q.x - r.b0[0], q.z - r.b0[2]) || 0.1,
        m0 = Math.min(2.6, (r.v * 1.15 * r.T) / D),
        m1 = 0.45,
        h = m0 * (x - 2 * x * x + x * x * x) + 3 * x * x - 2 * x * x * x + m1 * (x * x * x - x * x),
        b = [mix(r.b0[0], q.x, h), R, mix(r.b0[2], q.z, h)];
      c.giro[0] += (b[2] - c.b[2]) * 9;
      c.giro[1] -= (b[0] - c.b[0]) * 9;
      c.b = b;
      c.p = [r.p0[0] + r.F[0] * r.v * s, r.p0[1] + r.F[1] * r.v * s];
      saiGoleiro(d, lim((cenaS() + 0.42) / 0.3, 0, 1));
      q.gx = c.gk[0];
      q.gz = Math.max(0.5, c.gk[1]);
    }
    const x = q.x,
      z = q.z,
      kc = Math.min(1, dt * 3.2);
    c.cam = [mix(c.cam[0], c.p[0], kc), mix(c.cam[1], c.p[1], kc)];
    q.x = c.cam[0];
    q.z = Math.max(7, c.cam[1]);
    enquadra();
    q.x = x;
    q.z = z;
  }
  /* os zagueiros perseguem por dentro e por trás, como no lance: o lançamento saiu nas costas deles */
  function correAtras(m, dt) {
    const c = C,
      i = c.def0.indexOf(m),
      l = -Math.sign(c.p[0] || -1),
      al = [c.p[0] + l * (1.3 + 2 * i), c.p[1] + (i ? 0.5 : 2.5)],
      d = [al[0] - m.p[0], al[1] - m.p[1]],
      n = Math.hypot(...d) || 1,
      vm = Math.min(est === 'voo' || est === 'fim-lance' ? 2.4 : 6.2, n * 2.6),
      a = 1 - Math.exp(-dt * 3.4);
    m.ton = 0;
    m.v = [mix(m.v[0], (d[0] / n) * vm, a), mix(m.v[1], (d[1] / n) * vm, a)];
    m.p = [m.p[0] + m.v[0] * dt, m.p[1] + m.v[1] * dt];
    const s = (m.sp = Math.hypot(...m.v));
    m.passo += Mov.passos(s * dt, s);
    m.ang = vira(m.ang, s > 1.2 ? olha(m.v) : olha([c.b[0] - m.p[0], c.b[2] - m.p[1]]), dt * 7);
  }
  /* saída do goleiro: acelera, corre de verdade e freia. No instante do toque ele já está de frente, com os dois pés no chão, pronto para se jogar */
  function saiGoleiro(dt, freia = 0) {
    const c = C,
      d = c.d,
      tarde = c.seg && est === 'conduz',
      lz = tarde ? c.b[2] : d.sai,
      al = [lim((c.b[0] * lz) / Math.max(4, c.b[2]), -5, 5), lz],
      v = [al[0] - c.gk[0], al[1] - c.gk[1]],
      l = Math.hypot(...v),
      alvo = Math.min(d.vsai * (tarde ? 1.5 : 1), l * 3) * (1 - freia),
      a = 1 - Math.exp(-dt * (freia ? 14 : 5));
    c.gv = mix(c.gv, alvo, a);
    const n = Math.min(l, c.gv * dt);
    if (l > 1e-4) c.gk = [c.gk[0] + (v[0] / l) * n, c.gk[1] + (v[1] / l) * n];
    c.gp = (c.gp || 0) + Mov.passos(n, Math.max(c.gv, 2.2));
  }
  function miraCena() {
    if (est !== 'conduz') return;
    if (!C.dono) {
      aviso('', 'Control the ball first');
      return;
    }
    if (C.d.segue) {
      if (C.seg) return;
      C.seg = 1;
      C.ritmo = 1;
      C.dedo = 0;
      C.alvo = null;
      tec.seg.clear();
      q = { ...q, hc: R, parada: true, passe: 0, f: 4, tipo: TIPOS[4], marcadores: [], bloqueia: true };
      q.gol = fase;
      est = 'mira';
      te = 0;
      prazo = 1e9;
      cav = null;
      tec.x = 0;
      tec.y = 1;
      $('chutar').hidden = true;
      C.etapa = 3;
      aviso(
        'Star: ' + HIST[fase].meta.toLowerCase(),
        ultimoMouse ? 'He keeps running: drag from the ball to the goal and release' : '',
      );
      return;
    }
    const b = C.b;
    q = {
      ...q,
      x: b[0],
      z: b[2],
      hc: R,
      parada: true,
      passe: 0,
      f: HIST[fase].q.f === 6 ? 6 : 4,
      tipo: TIPOS[4],
      gz: Math.max(0.5, C.gk[1]),
      marcadores: C.def
        .filter((m) => m.p[1] < b[2] - 0.8)
        .map((m) => ({
          x: m.p[0],
          z: m.p[1],
          ossos: (t) => Mov.corpo(Mov.passada(m.passo, 0), [m.p[0], 0, m.p[1]], m.ang, 1.84),
        })),
    };
    if (!C.d.corta || HIST[fase].q.f !== 6) C.def = C.def.filter((m) => m.p[1] >= b[2] - 0.8);
    else q.marcadores = [];
    enquadra();
    q.gol = fase;
    {
      const a = lim(angQ() * 1, -2, 2),
        al = Roupas[jd.n].alt;
      const gp = q.f === 6 ? 'chutel' : 'chute',
        e0 = q.f === 6 ? 0 : 1;
      es = Lances.solo(gp, q, Math.atan2(-q.x * 0.75, -q.z), al, null, e0);
      const s = sMira(),
        yu = /^Yuri/.test(jd.n),
        /* a arrancada acelera, e o corpo não parte de parado para o chute */ meio = yu
          ? [0.15, 0.3, 0.45, 0.6, 0.75].map((x) => [
              s + 0.55 * x,
              ...[0, 1].map((i) => mix(C.p[i], es.r0[i], 0.3 * x + 0.7 * x * x)),
            ])
          : [];
      es = Lances.solo(gp, q, Math.atan2(-q.x * 0.75, -q.z), al, [[s, ...C.p], ...meio], e0);
      es.finca = yu;
    }
    est = 'mira';
    te = 0;
    prazo = Regras.prazo(jd, q.d, D()) * 0.75;
    cav =
      q.f === 6
        ? {
            T: { facil: 1.9, normal: 1.25, dificil: 0.85 }[dif] || 1.25,
            tol: { facil: 0.085, normal: 0.062, dificil: 0.047 }[dif] || 0.062,
            n: 0,
            e: 0,
            m: 0,
            lado: q.x > 0 ? -1 : 1,
          }
        : null;
    q.gx = C.gk[0];
    q.bloqueia = !cav;
    if (cav) {
      es.cava = 1;
      prazo = { facil: 7, normal: 5, dificil: 3.6 }[dif] || 5;
    }
    tec.x = 0;
    tec.y = 1;
    $('chutar').hidden = true;
    aviso(
      'Star: ' + HIST[fase].meta.toLowerCase(),
      cav
        ? ultimoMouse
          ? 'Draw the chip: under the ball and in an arc to the goal'
          : 'Chip: down arrow, up arrow and space'
        : ultimoMouse
          ? 'Drag from the ball to the goal and release'
          : 'Arrow keys aim, hold space and release',
    );
  }
  const zagaChave = (i) => {
    const z = Lances.DADOS[fase].zaga[i % 2];
    return `r:${Lances.DADOS[fase].kit}#${z[1]}#${z[2]}`;
  };
  function atoresCena() {
    const d = Lances.DADOS[fase];
    return (C.at ||= d.el.map(([nm, l, n, ap, pts]) => {
      const a = new Lances.Ator(nm, Lances.trilha(pts), 0, 7, [], Lances.aparencia(ap).alt);
      a.chave = `${l}:${l === 'c' ? kit() : d.kit}#${n}#${ap}`;
      a.mira(() => [C.d.para[0], R, C.d.para[1]]);
      return a;
    }));
  }
  /* na comemoração, quem está perto abre espaço e ninguém fica entre a câmera e o artilheiro */
  const abre2 = (p) => {
    const cp = Cena.olho();
    if (Math.hypot(p[0] - cp[0], p[1] - cp[1]) < 3.4) return null;
    const c = P.cel.pos,
      A = P.cel.ang + P.cel.lado,
      dx = p[0] - c[0],
      dz = p[1] - c[2],
      l = Math.hypot(dx, dz) || 1,
      f = l < 2.6 ? (2.6 - l) / l : 0,
      v = [dx * f, 0, dz * f],
      F = [Math.sin(A), Math.cos(A)],
      fr = (dx + v[0]) * F[0] + (dz + v[2]) * F[1],
      lt = Math.abs((dx + v[0]) * F[1] - (dz + v[2]) * F[0]);
    return fr > 0.3 && fr < 7 && lt < 2.2 + fr * 0.2 ? null : v;
  };
  const golVe = (o) => {
    if (est !== 'festa' || !P.cel || !o) return [[golChave(), o]];
    const r = abre2([o.q[0], o.q[2]]);
    return r ? [[golChave(), Mov.anda({ ...o }, r)]] : [];
  };
  /* longe da bola, cada um espia de vez em quando: o ataque olha o gol, a defesa olha o camisa 9 */
  const espia = (a, t, l, b) => {
    const e = a.em(t).p,
      d = Math.hypot(b[0] - e[0], b[2] - e[1]);
    if (d < 7 || t > -0.7) return b;
    const c = (t * 0.36 + a.nome.length * 0.173 + a.alt * 7) % 1,
      w = Lances.suave((c < 0 ? c + 1 : c) / 0.07) * (1 - Lances.suave(((c < 0 ? c + 1 : c) - 0.24) / 0.08)),
      g = l === 'c' ? [0, 1.2, 0] : lc ? [lc.Es.ator.em(t).p[0], 1.3, lc.Es.ator.em(t).p[1]] : b;
    return w ? b.map((v, i) => mix(v, g[i], w)) : b;
  };
  /* todos os outros jogadores em cena, com a reação depois do gol */
  /* quem levou o gol ou perdeu a chance: de pé, cabeça baixa, com as mãos na cintura ou os braços soltos */
  function desanimo(pos, ang, alt, i = 0) {
    const F = [Math.sin(ang), Math.cos(ang)],
      o = Mov.corpo(Mov.passada(0, 0), pos, ang, alt, { olha: [pos[0] + F[0] * 1.6, 0.2, pos[2] + F[1] * 1.6] });
    Mov.reclina(o, 0.07 + 0.015 * Math.sin(rel * 1.4 + i));
    return i % 3 === 1 ? Mov.reage(o, 'solto', rel, 1) : Mov.reage(o, 'cintura', rel + i, 1);
  }
  let ocultos = []; // quem some da frente da câmera do chute, mas aparece no replay
  function gente() {
    ocultos = [];
    const b = J ? J.p : bolaAgora(),
      o = [],
      gol = P.res === 'gol' && (est === 'fim-lance' || est === 'festa'),
      hum = (a, t, l) => {
        const e = a.em(t);
        let k = a.osso(t, gol ? b : espia(a, t, l, b));
        if (gol) {
          const w = lim((te - (l === 'c' ? 0.15 : 0.5) + (est === 'festa' ? 1.3 : 0)) / 0.4, 0, 1);
          if (w && e.s < 1.6) {
            if (l !== 'c') k = Mov.funde(k, desanimo([e.p[0], 0, e.p[1]], e.ang, a.alt, a.nome.length), w);
            else {
              const p = Mov.le('festa', (rel + a.nome.length * 0.13) % Mov.dur('festa'));
              k = Mov.funde(k, Mov.corpo(p, [e.p[0], 0, e.p[1]], e.ang, a.alt, { olha: b }), w);
            }
            /* 2017: os zagueiros do Vasco pediram toque no braço */ if (l !== 'c' && q.mao && a.nome.length % 2)
              Mov.reage(k, 'reclama', rel, w);
          }
        }
        return k;
      };
    if (est === 'festa' && P.cel.T) o.push(...turma());
    if (lc) {
      const s = cenaS();
      for (const a of lc.A) {
        if (est === 'festa' && P.cel.T && a.lado === 'c') continue;
        const p = a.em(s).p;
        if (est === 'festa') {
          const k = hum(a, s, a.lado),
            r = abre2(p);
          if (r) o.push([a.chave, Mov.anda(k, r)]);
        } else
          (est === 'chega' || Math.hypot(p[0] - cam0.pos[0], p[1] - cam0.pos[2]) > 4.6 ? o : ocultos).push([
            a.chave,
            hum(a, s, a.lado),
          ]);
      }
      return o;
    }
    if (!C)
      return q.marcadores.map((m, i) => [
        `r:${Lances.DADOS[q.riv ?? Math.max(0, q.gol)].kit}#${3 + i}#2c18${4 + i}`,
        Regras.ossosMarcador(m, J ? J.t : -1),
      ]);
    const d_ = C.d,
      t = tCena(),
      pp = C.par,
      sp = Math.hypot(...pp.v),
      al = 1.78,
      mk = (m, ch) => {
        if (C.dr && C.dr.m === m) {
          const u = C.dr.u,
            w = Lances.suave((u - 0.08) / 0.14) * (1 - Lances.suave((u - 0.42) / 0.22));
          return bracoCorte(
            Mov.corpo(
              Mov.mistura(Mov.passada(m.passo, m.sp || 0), Mov.le('estical', lim(u - 0.05, 0, 0.3), C.dr.esq ? 0 : 1), w * 0.7),
              [m.p[0], 0, m.p[1]],
              m.ang,
              1.84,
              { olha: b },
            ),
            'ele',
          );
        }
        const p =
          m.ton && !d_.corta && est === 'conduz'
            ? Mov.mistura(Mov.passada(m.passo, m.sp || 0), Mov.le('estical', 0.17, 0), lim(m.ton * 3, 0, 1) * 0.8)
            : Mov.passada(m.passo, est === 'conduz' || C.seg || (cav && est === 'mira') ? m.sp || 0 : 0);
        return Mov.corpo(p, [m.p[0], 0, m.p[1]], m.ang, 1.84, { olha: b });
      };
    pp.f = (pp.f || 0) + Mov.passos(sp * 0.016, sp);
    const lanca = Mov.toque('lanca')[0],
      u = C.t + lanca;
    let par = Mov.passada(pp.f, sp);
    if (u > -0.15 && u < Mov.dur('lanca') + 0.2)
      par = Mov.mistura(
        par,
        Mov.le('lanca', lim(u, 0, Mov.dur('lanca')), 1),
        Math.min(lim((Mov.dur('lanca') + 0.2 - u) / 0.2, 0, 1), lim((u + 0.15) / 0.15, 0, 1)),
      );
    const pa = C.t < 0.6 ? olha([C.d.para[0] - C.d.de[2][0], C.d.para[1] - C.d.de[2][1]]) : olha(pp.v);
    const fe = est === 'festa',
      ptv = preTV(),
      lon = (x, z) => {
        if (fe) return false;
        if (ptv) return true;
        const a = x - cam0.pos[0],
          b = z - cam0.pos[2],
          l = Math.hypot(a, b),
          fr = -a * cam0.ux - b * cam0.uz,
          lt = Math.abs(a * cam0.uz - b * cam0.ux);
        return l > 4.5 && !(fr < cam0.b - 1.2 && lt < 1.5);
      };
    naTela = lon;
    if (!fe)
      (lon(...pp.p) ? o : ocultos).push([
        `c:${kit()}#${C.d.de[1]}#${APAR()}`,
        Mov.corpo(par, [pp.p[0], 0, pp.p[1]], pa, al, { olha: b }),
      ]);
    if (!fe) {
      C.def0.forEach((m, i) => (lon(...m.p) ? o : ocultos).push([zagaChave(i), mk(m)]));
      for (const a of atoresCena()) (lon(...a.em(t).p) ? o : ocultos).push([a.chave, hum(a, t, a.chave[0])]);
    }
    return o;
  }
  /* companheiro que chega para o abraço ou bandeirinha que leva o chute */
  function extraFesta(f) {
    const c = P.cel,
      r = c.r;
    if (!r) return;
    const F = [Math.sin(c.ang), Math.cos(c.ang)],
      a = te < 1 ? 1 - te : 0;
    if (c.mastro) {
      const t = te - r.chuta;
      f.bandeira = [
        ...c.mastro,
        t > 0 ? 1.2 * Math.min(1, t * 16) * Math.exp(-t * 1.5) * Math.cos(t * 6.5) : 0,
        (c.angB ??= c.ang),
      ];
    }
    if (r.parceiro && !c.f.grupo) {
      const d = 0.46 + Math.max(0, 1.15 - te) * 4,
        { o: oo } = Mov.festeja(
          'abraco',
          te,
          te * 4.2,
          [c.pos[0] + F[0] * d + F[1] * 0.12, 0, c.pos[2] + F[1] * d - F[0] * 0.12],
          c.ang + Math.PI,
          1.76,
        );
      f.bonecos.push([`c:${kit()}#2#2c180`, oo]);
    }
  }
  /* ---------- corpos em cena ---------- */
  const ANG = () => Math.atan2(-cam0.ux, -cam0.uz);
  function atacante() {
    const alt = Roupas[jd.n].alt,
      b = J ? J.p : bolaAgora();
    if (C && (est === 'conduz' || (segue_() && est === 'mira') || (est === 'fim-lance' && !J))) {
      let p = Mov.passada(C.passo, C.sp || 0),
        a = C.ang;
      if (C.dr) {
        /* giro gravado com a bola no pé: o corpo vira 90 graus dentro do movimento */ const u = C.dr.u,
          x = lim((u - 0.14) / 0.5, 0, 1),
          w = Lances.suave((u - 0.02) / 0.14) * (1 - Lances.suave((u - 0.62) / 0.12));
        if (w > 0) {
          const g = Mov.le('vira90', x * Mov.dur('vira90'), C.dr.esq ? 1 : 0);
          if (u < 0.66) a = C.dr.a0;
          p = Mov.mistura(p, g, u < 0.66 ? w : 0);
        }
      }
      const co = bracoCorte(Mov.corpo(p, [C.p[0], 0, C.p[1]], a, alt, { olha: b }), 'eu');
      return est === 'fim-lance' ? Mov.funde(co, desanimo([C.p[0], 0, C.p[1]], a, alt), lim(te * 3, 0, 1)) : co;
    }
    const s = cenaS();
    let u = null,
      w = 1,
      bc = [q.x, q.hc, q.z];
    /* chute dentro da corrida: a passada chega ao primeiro quadro do chute já com as pernas na posição dele, e os dois se misturam por um instante */
    if (segue_() && C.arr && !P.cel) {
      const r = C.arr,
        x = s + r.T,
        m = 0.12;
      if (x < r.Tp + m) {
        const n = x / r.Tp,
          po = Mov.corpo(
            Mov.passada(r.f0 + r.k * n, r.v),
            [r.p0[0] + r.F[0] * r.v * x, 0, r.p0[1] + r.F[1] * r.v * x],
            r.a,
            alt,
            { olha: b },
          );
        es.apoia(po, x - r.Tp);
        if (x < r.Tp) return po;
        return Mov.funde(po, es.osso(s, x - r.Tp, bc, b, 1), Lances.suave((x - r.Tp) / m));
      }
    }
    if (J) {
      u = es.ct + J.t;
      bc = [J.q.x, J.q.hc, J.q.z];
    } else if (est === 'corre') {
      if (q.parada) {
        if (s >= -es.ct) u = s + es.ct;
      } else {
        const x = lim(te / TR(), 0, 1);
        u = es.ct - TR() + te;
        w = es.ct > TR() + 0.04 ? 1 : x;
        bc = bc.map((v, i) => mix(v, b[i], x));
      }
    } else if (s > -es.ct && (q.parada || est === 'mira')) {
      u = s + es.ct;
      if (!q.parada) {
        /* a bola vem de um passe: o golpe começa antes do toque, senão o atacante para e espera */ u = Math.min(u, es.ct + 0.04);
        w = 1 - Lances.suave(s / 0.18);
      }
    }
    let o = es.osso(s, u, bc, b, w);
    /* à espera da cobrança, o corpo respira em vez de congelar; some quando a corrida começa */
    if (!lc && !C && q.f === 0 && !q.mao && !calmo && !J) {
      const w = 1 - Lances.suave((s + es.ct) / 0.25);
      if (w > 0) o = Mov.reclina(o, (0.035 + 0.03 * Math.sin(rel * 2.1)) * w);
    }
    if (q.mao && u !== null) {
      const e = 1 - Math.min(1, Math.abs(u - es.ct) / 0.3);
      if (e > 0) {
        const m = o;
        o = { ...o };
        const pp = J ? [J.q.x, J.q.hc, J.q.z] : b;
        o.maD = o.maD.map((v, i) => mix(v, pp[i], e));
        o.coD = o.coD.map((v, i) => mix(v, (m.omD[i] + pp[i]) / 2, e * 0.7));
      }
    }
    if (est === 'fim-lance' || est === 'festa') {
      const f = es.fim || { pos: [q.x, q.z], v: 0 },
        ini = es.desliza ? 1.5 : P.res === 'gol' ? 0.25 : 0.5;
      if (P.cel) {
        const c = P.cel,
          k = c.p ? Mov.festeja(c.f.id, te, c.fs || 0, [c.pos[0], 0, c.pos[2]], c.ang, alt).o : o;
        return k;
      }
      if (J && J.t + es.ct > es.d + 0.1) {
        const x = lim((te - ini) / 0.35, 0, 1);
        if (x)
          o = Mov.funde(
            o,
            P.res === 'gol'
              ? Mov.corpo(Mov.le('festa', (te * 0.9) % Mov.dur('festa')), [f.pos[0], 0, f.pos[1]], es.ang, alt, {})
              : desanimo([f.pos[0], 0, f.pos[1]], es.ang, alt),
            x,
          );
        /* chance perdida: mãos na cabeça, como nos jogos de TV */ if (P.res !== 'gol')
          Mov.reage(o, 'cabeca', te, Lances.suave((te - ini - 0.1) / 0.35));
      }
    }
    return o;
  }
  /* goleiro à espera: fica parado na ponta dos pés. Para ir de lado, dá passos de verdade: um pé avança, o outro acompanha, e cada pé fica preso no chão enquanto apoia */
  const PASSO = 0.26;
  function naLinha(x, z, ang = 0, vx = 0) {
    const u = x / PASSO,
      i = Math.floor(u),
      r = u - i,
      f = [Lances.suave(r * 2), Lances.suave(r * 2 - 1)],
      an = lim(Math.abs(vx) / 0.5, 0, 1),
      pe = (n, l) => [-(PASSO * (i + f[n]) - x) + l * 0.27, 0.08 + 0.07 * an * Math.sin(Math.PI * f[n]), 0.04],
      b = calmo ? 0 : 0.012 + 0.012 * Math.sin(rel * 5.2);
    return Regras.espera(x, z, b + 0.02 * an, ang, { pe: pe(1, -1), pd: pe(0, 1) });
  }
  /* goleiro saindo do gol: corre de frente para a bola e baixa o corpo quando chega perto */
  function saiDoGol(c) {
    const v = c.gv || 0,
      ang = Math.atan2(c.b[0] - c.gk[0], c.b[2] - c.gk[1]),
      w = lim((v - 0.5) / 1.6, 0, 1),
      g = naLinha(c.gk[0], c.gk[1], ang * 0.6, v < 0.5 ? v : 0);
    if (!w) return g;
    const p = Mov.passada(c.gp || 0, Math.max(v, 2.2));
    return Mov.funde(g, Mov.corpo(p, [c.gk[0], 0, c.gk[1]], ang, Regras.ALT, { olha: c.b }), w);
  }
  /* na hora da mira, o goleiro continua fechando o ângulo: avança e acompanha a linha entre a bola e o gol */
  function fechaAngulo(dt) {
    const g = C.gk,
      z = Math.min(Math.max(g[1], q.z - 3.4), g[1] + dt * { facil: 0.5, normal: 0.8, dificil: 1.1 }[dif]),
      x = (q.x * z) / q.z,
      n = chega(g, [x, z], 1.6 * dt);
    const an = Math.hypot(n[0] - g[0], n[1] - g[1]);
    C.gv = mix(C.gv || 0, an / Math.max(dt, 0.001), 1 - Math.exp(-dt * 7));
    C.gp = (C.gp || 0) + Mov.passos(an, Math.max(C.gv, 2.2));
    C.gk = n;
    q.gx = n[0];
    q.gz = n[1];
  }
  let gx1 = null;
  function goleiroAgora() {
    const alt = Regras.ALT;
    if (C && (est === 'conduz' || (!J && (est === 'mira' || est === 'corre')))) return (C.gkO = saiDoGol(C));
    const s = cenaS();
    if (C && k && J && !q.osGol && J.t < 0.16 && C.gkO)
      return Mov.funde(C.gkO, Regras.ossosGoleiro(k, s), Lances.suave(J.t / 0.16));
    if (q.osGol) return q.osGol(s);
    const kr = pre ? pre.k : k && k.aprendeu && J && J.t < k.r ? k : null;
    if (kr) {
      if (s >= kr.r) return Regras.ossosGoleiro(kr, s);
      const x = Rede.linha(kr, s);
      return naLinha(x, q.gz, 0, (Rede.linha(kr, s + 0.03) - Rede.linha(kr, s - 0.03)) / 0.06);
    }
    const kx0 = k ? k.kx : (q.gx ?? lim(q.gz > 1 ? (q.x * q.gz) / q.z : (q.x / q.z) * 1.5, -1.4, 1.4));
    if (!k || (J && J.t < k.r)) {
      let x = kx0;
      if (lc && s < sMira() + 0.1) {
        const b = bolaAgora(),
          w = lim((s - sMira() + 1) / 0.9, 0, 1);
        x = mix(lim((b[0] / Math.max(5, b[2])) * 2.2, -1.6, 1.6), x, w * w * (3 - 2 * w));
      }
      const dt = gx1 ? rel - gx1.t : 0;
      if (!gx1 || dt < 0 || dt > 0.3) gx1 = { x, t: rel, v: 0 };
      else if (dt > 0) {
        const n = gx1.x + lim(x - gx1.x, -2.3 * dt, 2.3 * dt);
        gx1 = { x: n, t: rel, v: mix(gx1.v, (n - gx1.x) / dt, 0.4) };
      }
      return naLinha(k ? kx0 : gx1.x, q.gz, 0, k ? 0 : gx1.v);
    }
    let o = Regras.ossosGoleiro(k, J.t);
    if (est === 'fim-lance' || est === 'festa') {
      const w = lim((te - 1.1) / 0.5, 0, 1);
      if (w) {
        const p = [o.q[0], 0, Regras.zGoleiro(k, J.t)];
        o = Mov.funde(o, P.res === 'defesa' ? Mov.corpo(Mov.le('festa', (te * 0.9) % 1), p, 0, alt) : desanimo(p, 0, alt), w);
      }
    }
    return o;
  }
  /* ---------- desenho ---------- */
  /* nome sobre quem está com a bola e quem vai receber */
  function nomes(L) {
    const w = lim(W * 0.012 + 6, 12, 17);
    g2.font = `700 ${w}px Archivo,Arial,sans-serif`;
    g2.textAlign = 'center';
    g2.textBaseline = 'middle';
    for (const [n, p] of L) {
      if (n === '*' && elogio) continue;
      const t = n === '*' ? jd.n : n,
        s = Cena.proj(p[0], 2.25, p[1]);
      if (s[2] < 1 || s[0] < -40 || s[0] > W + 40 || s[1] < 0) continue;
      const l = g2.measureText(t).width + 14,
        h = w * 1.5,
        x = lim(s[0], l / 2 + 4, W - l / 2 - 4),
        y = Math.max(s[1] - h * 0.7, h);
      g2.fillStyle = n === '*' ? VERM : 'rgba(12,12,12,.82)';
      g2.beginPath();
      g2.roundRect(x - l / 2, y - h / 2, l, h, 4);
      g2.fill();
      g2.beginPath();
      g2.moveTo(x - 5, y + h / 2 - 0.5);
      g2.lineTo(x + 5, y + h / 2 - 0.5);
      g2.lineTo(x, y + h / 2 + 5);
      g2.fill();
      g2.fillStyle = n === '*' ? '#0c0c0c' : '#fff';
      g2.fillText(t, x, y + 1);
    }
    g2.textAlign = 'start';
    g2.textBaseline = 'alphabetic';
  }
  function risco(P, c, l = 3, tr) {
    g2.strokeStyle = c;
    g2.lineWidth = l;
    g2.lineCap = g2.lineJoin = 'round';
    g2.setLineDash(tr || []);
    g2.beginPath();
    P.forEach((p, i) => g2[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
    g2.stroke();
    g2.setLineDash([]);
  }
  function guiaPasse(k) {
    const g = geo(),
      pr = Cena.proj,
      m = zona(),
      res = lan.res,
      an = (x, z, r, c, l, ch) => {
        g2.beginPath();
        for (let i = 0; i <= 30; i++) {
          const s = pr(x + Math.cos((i / 30) * 6.2832) * r, 0.03, z + Math.sin((i / 30) * 6.2832) * r);
          g2[i ? 'lineTo' : 'moveTo'](s[0], s[1]);
        }
        if (ch) {
          g2.fillStyle = ch;
          g2.fill();
        }
        g2.strokeStyle = c;
        g2.lineWidth = l;
        g2.stroke();
      };
    g2.globalAlpha = k;
    const arco = (P) =>
        P.map((p, i) => pr(p[0], 0.12 + 4 * (passeDe().alto || 0) * (i / (P.length - 1)) * (1 - i / (P.length - 1)), p[1])),
      u = res ? lan.u : marca(),
      on = !res && Math.abs(u - g.u) * g.L <= m * 0.8;
    if (!res) {
      an(q.x, q.z, m, 'rgba(255,255,255,.9)', on ? 4 : 2, on ? 'rgba(251,75,95,.62)' : 'rgba(251,75,95,.34)');
      an(q.x, q.z, m * 0.5, '#fff', 2.5, on ? VERM : 'rgba(255,82,101,.6)');
    }
    const p = g.em(u),
      c = pr(p[0], 0.05, p[1]),
      r = Math.max(11, c[3] * 0.75) * (on ? 1.25 : 1);
    risco([pr(g.A[0], 0.03, g.A[1]), pr(g.B[0], 0.03, g.B[1])], 'rgba(255,255,255,.5)', 3);
    g2.lineWidth = Math.max(3, r * 0.22);
    for (const [cr, y] of [
      ['rgba(0,0,0,.55)', 2],
      ['#fff', 0],
    ]) {
      g2.strokeStyle = cr;
      g2.beginPath();
      g2.ellipse(c[0], c[1] + y, r, r * 0.5, 0, 0, 7);
      g2.stroke();
    }
    g2.fillStyle = '#fff';
    g2.beginPath();
    g2.ellipse(c[0], c[1], r * 0.35, r * 0.18, 0, 0, 7);
    g2.fill();
    risco(
      arco([...Array(21)].map((_, i) => [mix(g.o[0], p[0], i / 20), mix(g.o[1], p[1], i / 20)])),
      res ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.65)',
      2.5,
      [7, 8],
    );
    /* no Difícil não há aviso: só o círculo */
    if (!res && dif !== 'dificil') etiqueta(on ? 'NOW!' : 'Wait', c[0], c[1] - r - 16, on);
    g2.globalAlpha = 1;
  }
  /* elogio curto que sobe da cabeça do atacante */
  let topo = null;
  function falaElogio() {
    if (!elogio || !topo) return;
    const t = rel - elogio.em;
    if (t > 1.5 || t < 0) {
      elogio = null;
      return;
    }
    const s = Cena.proj(topo[0], topo[1], topo[2]);
    if (s[2] < 1) return;
    const h = lim(W * 0.03 + 10, 20, 40) * (calmo ? 1 : 1 + 0.35 * Math.exp(-t * 9) * Math.cos(t * 16)),
      x = lim(s[0], W * 0.2, W * 0.8),
      y = Math.max(h * 1.4, s[1] - h * 1.5 - t * 14);
    g2.globalAlpha = lim((1.5 - t) * 3, 0, 1);
    g2.font = `italic 800 ${h}px Archivo,Arial,sans-serif`;
    g2.textAlign = 'center';
    g2.textBaseline = 'middle';
    g2.lineJoin = 'round';
    g2.lineWidth = h * 0.28;
    g2.strokeStyle = '#0c0c0c';
    g2.strokeText(elogio.t, x, y);
    g2.fillStyle = '#fff';
    g2.fillText(elogio.t, x, y);
    g2.globalAlpha = 1;
    g2.textAlign = 'start';
    g2.textBaseline = 'alphabetic';
  }
  function falaCortina() {
    if (!cortina) return;
    const t = cortina.t / 0.6,
      i = H * 0.45;
    [
      ['#fff', 0],
      [VERM, 0.03],
      ['#0c0c0c', 0.06],
    ].forEach(([c, a], n) => {
      const u = lim((t - a) / (1 - 0.06), 0, 1),
        e = u,
        L = (W + i) * [1.22, 1.14, 1.02][n],
        x = mix(-L - i, W + i, e);
      g2.fillStyle = c;
      g2.beginPath();
      g2.moveTo(x + i, 0);
      g2.lineTo(x + i + L, 0);
      g2.lineTo(x + L, H);
      g2.lineTo(x, H);
      g2.fill();
    });
  }
  /* palavra ao lado da marca: diz quando esperar e quando soltar */
  function etiqueta(t, x, y, on) {
    if (!t) return;
    const h = on ? 19 : 15;
    g2.font = `700 ${h}px Archivo,Arial,sans-serif`;
    g2.textAlign = 'center';
    g2.textBaseline = 'middle';
    const w = g2.measureText(t).width + 16;
    g2.fillStyle = on ? VERM : 'rgba(12,12,12,.78)';
    g2.fillRect(x - w / 2, y - h * 0.75, w, h * 1.5);
    g2.fillStyle = '#fff';
    g2.fillText(t, x, y + 1);
  }
  function guias() {
    guiasDoLance();
    if (modo === 'jogo') {
      falaElogio();
      falaCortina();
    }
  }
  /* comandos do momento, sempre na tela */
  let teclaV = '';
  function teclas() {
    let l = [];
    if (modo === 'jogo' && !DEDO) {
      const S = '← → ↑ ↓';
      if (est === 'conduz') {
        if (!C.dono) l = [[S, 'run']];
        else if (!C.seg)
          l = C.d.corta
            ? [['space', 'cut']]
            : [
                [S, 'run'],
                ['space', 'aim'],
              ];
      } else if (lancando()) l = [['space', 'pass']];
      else if (est === 'mira' && cav) l = [['↓ ↑ space', 'chip']];
      else if (est === 'mira' || est === 'chega')
        l = [
          [S, 'aim'],
          ['space', 'hold and release'],
          ['A D', 'spin'],
        ];
      else if (est === 'replay' || est === 'festa') l = [['space', 'skip']];
    }
    const v = JSON.stringify(l);
    if (v === teclaV) return;
    teclaV = v;
    const e = $('teclas');
    e.hidden = !l.length;
    e.innerHTML = l
      .map(
        ([k, t]) =>
          `<span>${k
            .split(' ')
            .map((x) => `<kbd>${x}</kbd>`)
            .join('')} ${t}</span>`,
      )
      .join('');
  }
  function guiasDoLance() {
    teclas();
    g2.clearRect(0, 0, W, H);
    if (modo !== 'jogo' || est === 'festa') return;
    const pr = Cena.proj;
    if (est === 'chega' && lc) nomes(lc.quem(cenaS()));
    if (C && est === 'conduz' && !C.dono)
      nomes([
        [C.d.de[0], C.par.p],
        ['*', C.p],
      ]);
    if (C && est === 'conduz') {
      if (preTV()) return;
      const an = (x, z, r, c, l) => {
        g2.strokeStyle = c;
        g2.lineWidth = l;
        g2.beginPath();
        for (let i = 0; i <= 28; i++) {
          const s = pr(x + Math.cos((i / 28) * 6.2832) * r, 0.02, z + Math.sin((i / 28) * 6.2832) * r);
          g2[i ? 'lineTo' : 'moveTo'](s[0], s[1]);
        }
        g2.stroke();
      };
      an(C.p[0], C.p[1], 0.55, 'rgba(255,255,255,.85)', 2.5);
      if (!C.dono) {
        const s = lim(C.t / C.d.T, 0, 1);
        an(C.d.para[0], C.d.para[1], 0.5 + (1 - s) * 1.6, '#fff', 2.5);
        an(C.d.para[0], C.d.para[1], 0.5, VERM, 4);
      }
      if (C.d.corta && C.dono && !C.driblou) {
        /* anel do corte: fecha em volta da bola enquanto o marcador chega */ const u = C.duelo || {},
          s = lim(((u.d ?? 4) - 1.6) / 2, 0, 1),
          b = pr(C.b[0], R, C.b[2]);
        an(C.b[0], C.b[2], 0.42 + s * 1.7, u.ok ? VERM : '#fff', u.ok ? 5 : 3);
        an(C.b[0], C.b[2], 0.42, VERM, 4);
        if (dif !== 'dificil') etiqueta(u.ok ? 'CUT!' : 'Wait', b[0], b[1] + Math.max(26, b[3] * 0.7), u.ok);
      } else if (!C.driblou || !C.d.corta)
        for (const m of C.def)
          if (!m.ton && naTela(...m.p) && Math.hypot(m.p[0] - C.b[0], m.p[1] - C.b[2]) < 2.9) an(m.p[0], m.p[1], 0.6, VERM, 3);
      if (C.alvo && C.dedo) an(C.alvo[0], C.alvo[1], 0.22, 'rgba(255,255,255,.7)', 2);
      return;
    }
    if (est !== 'replay')
      for (const a of part) {
        const s = pr(...a.p),
          n = lim(s[3] * (a.leve ? 0.075 : 0.03), 1.5, 9);
        g2.fillStyle = a.c;
        g2.fillRect(s[0], s[1], n, a.leve ? n * (0.35 + 0.65 * Math.abs(Math.sin(rel * 7 + a.p[0] * 5))) : n);
      }
    if (lan && lan.k > 0 && est === 'chega' && passeDe()) {
      guiaPasse(lan.k);
      return;
    }
    if ((est !== 'mira' && est !== 'chega') || TV()) return;
    if (!q.parada) {
      const c = pr(q.x, q.hc, q.z),
        falta = Math.max(0, q.passa / 2 - TR() - (est === 'mira' ? rolou : 0)),
        r0 = Math.max(15, 0.24 * c[3]),
        r = r0 + ((falta * W) / q.passa) * 0.16,
        alvo_ = q.passa / 2 - TR(),
        ok = est === 'mira' && rolou > alvo_ - 0.32 * lento() && rolou < alvo_ + 0.07,
        cir = (r, c2, l) => {
          g2.strokeStyle = c2;
          g2.lineWidth = l;
          g2.beginPath();
          g2.ellipse(c[0], c[1], r, q.hc > 1 ? r : r * 0.5, 0, 0, 7);
          g2.stroke();
        };
      cir(r0, ok ? '#fff' : VERM, ok ? 6 : 4);
      if (est === 'mira' && rolou < q.passa / 2) cir(r, '#fff', 3);
      if (est === 'mira') {
        const jaFoi = rolou > q.passa / 2 - TR() + 0.12;
        etiqueta(
          ok ? 'NOW!' : jaFoi ? '' : arma ? 'Ready' : dif === 'facil' ? 'Aim' : 'Wait',
          c[0],
          c[1] - (q.hc > 1 ? r0 * 1.5 : r0 * 0.8) - 14,
          ok,
        );
      }
    }
    if (P.vidas < 3 && jogoTipo === 'desafio')
      for (const s of [-1, 1])
        risco(
          [
            [MEIO - 1, TRAVE],
            [MEIO - 1, TRAVE - 0.95],
            [MEIO, TRAVE - 0.95],
          ].map(([x, y]) => pr(s * x, y, 0)),
          VERM,
          2.5,
          [5, 5],
        );
    if (est !== 'mira') return;
    if (cav) {
      guiaCava();
      return;
    }
    const a = pr(...bolaAgora()),
      fo = traco ? traco.f : tec.on ? tec.f : 0;
    if (traco) {
      risco(traco.l, 'rgba(0,0,0,.45)', 8);
      risco(traco.l, VERM, 4.5);
    }
    if (tec.usa) {
      const c = pr(tec.x, tec.y, 0);
      g2.strokeStyle = 'rgba(0,0,0,.5)';
      for (const [cr, l] of [
        ['rgba(0,0,0,.5)', 6],
        [VERM, 3],
      ]) {
        g2.strokeStyle = cr;
        g2.lineWidth = l;
        g2.beginPath();
        g2.arc(c[0], c[1], 11, 0, 7);
        g2.moveTo(c[0] - 17, c[1]);
        g2.lineTo(c[0] - 6, c[1]);
        g2.moveTo(c[0] + 6, c[1]);
        g2.lineTo(c[0] + 17, c[1]);
        g2.moveTo(c[0], c[1] - 17);
        g2.lineTo(c[0], c[1] - 6);
        g2.moveTo(c[0], c[1] + 6);
        g2.lineTo(c[0], c[1] + 17);
        g2.stroke();
      }
      if (ctl !== 'toque' && tec.ef)
        risco(
          [...Array(17)].map((_, i) => {
            const t = i / 16;
            return pr(mix(q.x, tec.x, t) - tec.ef * 3.2 * t * (1 - t), mix(0, tec.y, t) + t * (1 - t) * 2, q.z * (1 - t));
          }),
          VERM,
          2.5,
          [6, 7],
        );
    }
    if (fo) {
      const x = lim(a[0] + 46, 10, W - 24),
        y = a[1] + 10,
        h = Math.min(120, H * 0.2);
      g2.fillStyle = 'rgba(0,0,0,.6)';
      g2.fillRect(x - 3, y - h - 3, 16, h + 6);
      g2.fillStyle = fo > 0.88 ? VERM : fo < 0.45 ? '#9fd0ff' : '#fff';
      g2.fillRect(x, y - h * fo, 10, h * fo);
      g2.fillStyle = VERM;
      g2.fillRect(x - 3, y - h * 0.88, 16, 2);
      g2.fillStyle = '#9fd0ff';
      g2.fillRect(x - 3, y - h * 0.45, 16, 2);
    }
    if (!treino() && q.parada) {
      const r = segue_() ? lim((C.resta ?? 1) / (C.resta0 || 1), 0, 1) : 1 - te / prazo,
        w = Math.min(W * 0.4, 320),
        x = (W - w) / 2;
      g2.fillStyle = 'rgba(0,0,0,.55)';
      g2.fillRect(x, H - 9, w, 6);
      g2.fillStyle = r < 0.3 ? VERM : '#fff';
      g2.fillRect(x, H - 9, w * r, 6);
    }
  }
  /* o replay desce até a chuteira só quando a bola é chutada do chão */
  const deChuteira = () =>
    est === 'replay' && q.hc < 0.4 && !q.mao && rep > -0.17 && rep < 0.1 && quadros.length > 0 && quadros[0].tq < -0.17;
  function desenha() {
    if (modo !== 'jogo' || !q) {
      const largo = W >= 760,
        n = jd.n,
        r = Roupas[n],
        lado = modo === 'menu';
      Cena.camera({
        pos: [0, 1.5, 16],
        alvo: [0, 0],
        f: ((largo ? H * 0.6 : H * 0.34) * 5) / 1.95,
        hor: largo ? H * 0.4 : H * 0.17,
        sx: largo ? -W * 0.25 : 0,
      });
      if (arr === null) giroMenu += ((calmo ? 0.3 : 0.3 + Math.sin(rel * 0.7) * 0.5) - giroMenu) * (calmo ? 1 : 0.09);
      Cena.desenha({
        t: calmo ? 1 : rel,
        led: led(jd),
        bola: [0.52, R, 11.3],
        giro: [0.4, 0.5],
        bonecos: [
          [n, Corpo.esqueleto({ ...Poses.POSES.solto }, [0, 0, 11], giroMenu, r.alt)],
          ['cassio', naLinha(1.4, 2.6)],
        ],
      });
      guias();
      return;
    }
    if (est === 'replay') {
      const i = quadros.findIndex((f) => f.tq >= rep),
        f = quadros[Math.max(0, i)],
        l = Math.sign(J.onde[0]) || 1;
      /* três câmeras: de lado, na altura da chuteira (EA FC) e de dentro da rede, olhando para o campo (FIFA Street) */
      const m = q.x > 2 ? -1 : 1,
        des = Lances.DADOS[fase].desliza;
      if (deChuteira())
        Cena.camera({
          pos: [q.x - 2.5 * m, 0.42, q.z - 0.9],
          alvo: [q.x, q.z],
          f: W > H ? H * 1.15 : W * 1.15,
          hor: H * 0.44,
          df: 2.6,
          dk: 1.15,
        });
      else if (rep < (des ? 0.3 : 0.13) && quadros[0].tq < 0) {
        const z = (des ? q.z - 0.5 : q.z + 0.3) + Math.max(0, -rep) * 4.4;
        Cena.camera({ pos: [q.x - 5.4 * m, 1.35, z - 1.1], alvo: [q.x, z], f: W * (W > H ? 0.86 : 1.6), hor: H * 0.42 });
      } else {
        /* a câmera fica atrás da rede, do lado em que a bola entra, e acompanha a bola */ const bx = J.onde[0],
          b = f.bola,
          vx = lim(bx * 0.8 - l * 0.7, -2.9, 2.9),
          z = Math.max(2.6, b[2]),
          t = lim(b[2] / 3, 0, 1);
        Cena.camera({
          pos: [vx, 0.85, -2.75],
          alvo: [mix(mix(vx, q.x, 0.3), b[0], 0.82 - 0.3 * t), z],
          f: W * (W > H ? 0.62 : 1.05),
          hor: H * 0.5,
          df: Math.max(2.2, Math.hypot(b[0] - vx, b[2] + 2.75)),
          dk: 0.6,
          rede: 0.42,
        });
      }
      Cena.desenha({ ...f, t: rel, festa: 1, gol: golTxt(), led: led(jd) });
      guias();
      return;
    }
    if (est === 'festa') {
      if (!P.cel.p) andaFesta(0);
      camFesta(P.cel);
    } else if (est === 'chega' && lc) camChega();
    else if (preTV()) camPre();
    else camera();
    const g = (est === 'fim-lance' || est === 'festa') && P.res === 'gol' && !calmo,
      at = atacante(),
      gk = goleiroAgora(),
      b = J ? [...J.p] : bolaAgora();
    const f = {
      bola: b,
      giro: [...giro],
      rastro: rast.length > 1 ? rast.map((a) => [...a]) : rastroPasse(),
      bolaE: TV() || preTV() ? 1.55 : 1,
      efeito: sola && Math.abs(sola.efeito) > 0.25,
      rede: J && J.rede ? { ...J.rede } : null,
      tb: J ? J.t : 0,
      bonecos: [[kit(), at], ...golVe(gk), ...gente()],
    };
    if (P.cel) extraFesta(f);
    if (!window.__semPe) {
      const pr =
        est === 'corre'
          ? Math.max(0.02, q.parada && q.f ? es.ct * 0.8 : TR() - te)
          : est === 'voo' && J && J.t < 0.12
            ? 0.001
            : 0;
      f.bonecos.forEach(([n, o], i) => Mov.planta(n, o, rel, i ? 0 : pr));
    }
    topo = [at.q[0], at.q[1] + 1.15, at.q[2]];
    Cena.desenha({
      ...f,
      t: calmo ? 1 : rel,
      festa: g,
      gol: g ? golTxt() : '',
      led: led(jd),
      foco:
        (est === 'chega' && TV()) || preTV()
          ? foco
          : est === 'festa'
            ? [P.cel.pos[0], P.cel.pos[2]]
            : C
              ? C.cam
              : [q.x * 0.4, q.z * 0.6],
    });
    guias();
    if (
      J
        ? est !== 'festa' && quadros.length < 420
        : (lc || C) && (est === 'mira' || est === 'corre') && cenaS() > -(nFase() && Lances.DADOS[fase].desliza ? 0.75 : 0.45)
    )
      quadros.push({ ...f, bonecos: [...f.bonecos, ...ocultos], tq: J ? J.t : cenaS() });
  }
  /* ---------- controles ---------- */
  const local = (e) => {
    const b = tela.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top];
  };
  const pula = () => {
    if (lancando()) {
      if (lan && lan.t > 0.25) lanca();
      return true;
    }
    const pp = passeDe();
    if (pp && est === 'chega' && !lan) {
      const t = pp.s - 0.21 - INI();
      if (te > 0.3 && te < t) te = t;
      return true;
    }
    if (est === 'chega' && lc && te > 0.3 && te < CHEGA() - 0.6) {
      te = CHEGA() - 0.6;
      return true;
    }
    if (est === 'replay' || (est === 'festa' && te > 0.3) || (est === 'fim-lance' && te > 0.7)) {
      segue();
      return true;
    }
  };
  tela.addEventListener('pointerdown', (e) => {
    if (modo === 'menu' || modo === 'intro') {
      arr = e.clientX;
      return;
    }
    if (modo !== 'jogo' || e.button) return;
    if (!DEDO) {
      e.preventDefault();
      if (est === 'replay' || est === 'festa') pula();
      return;
    }
    if (lancando()) {
      e.preventDefault();
      ultimoMouse = true;
    }
    if (pula()) return;
    if (ctl === 'toque') {
      trava();
      return;
    }
    ultimoMouse = true;
    if (est === 'conduz') {
      e.preventDefault();
      if (C.d.corta && C.dono) {
        tentaCorte();
        return;
      }
      try {
        tela.setPointerCapture(e.pointerId);
      } catch {}
      C.dedo = 1;
      C.tela = local(e);
      return;
    }
    if (est !== 'mira' && est !== 'chega') return;
    e.preventDefault();
    try {
      tela.setPointerCapture(e.pointerId);
    } catch {}
    traco = { l: [local(e)], t: [e.timeStamp], f: 0 };
    tec.usa = false;
    if (cav && est === 'mira') {
      const R = rotaCava(),
        p = local(e);
      if (cav.t0 != null) return;
      if (Math.hypot(p[0] - R.a[0], p[1] - R.a[1]) > Math.max(46, R.u * 0.13)) {
        traco = null;
        aviso('', 'Start the drawing at the ball');
        return;
      }
      cav.R = R;
      cav.t0 = rel;
    }
  });
  tela.addEventListener('pointermove', (e) => {
    if (arr !== null && modo !== 'jogo') {
      giroMenu += (e.clientX - arr) * 0.012;
      arr = e.clientX;
      return;
    }
    if (C && est === 'conduz' && C.dedo) {
      C.tela = local(e);
      return;
    }
    if (!traco) return;
    for (const v of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const p = local(v),
        u = traco.l[traco.l.length - 1];
      if (Math.hypot(p[0] - u[0], p[1] - u[1]) > 2) {
        if (cav && cav.t0 != null && est === 'mira') {
          for (let i = 1, n = Math.ceil(Math.hypot(p[0] - u[0], p[1] - u[1]) / 8); i <= n && traco; i++)
            segueCava([mix(u[0], p[0], i / n), mix(u[1], p[1], i / n)]);
          if (!traco) return;
        }
        traco.l.push(p);
        traco.t.push(v.timeStamp || e.timeStamp);
      }
    }
    if (cav) return;
    traco.f = forcaTraco(e.timeStamp);
  });
  function forcaTraco(t) {
    const l = traco.l,
      n = l.length;
    let d = 0,
      i = n - 1;
    while (i > 0 && t - traco.t[i - 1] < 280) {
      d += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
      i--;
    }
    const dt = Math.max(0.08, Math.min(0.28, (t - traco.t[Math.max(0, i)]) / 1000));
    return lim(0.32 + (d / Math.min(H, W * 1.3) / dt - 0.35) * 0.24, 0.28, 1);
  }
  /* o dedo está na tela; o caminho fica guardado em metros, no gramado. Perto da bola os primeiros pontos não contam */
  function solta(e) {
    arr = null;
    if (C) {
      C.dedo = 0;
      C.alvo = null;
    }
    if (!traco) return;
    if (cav && cav.t0 != null) {
      fechaCava();
      traco = null;
      return;
    }
    const T_ = traco,
      l = T_.l,
      a = l[0],
      f = forcaTraco(e.timeStamp);
    traco = null;
    if (est !== 'mira') return;
    let b = l[l.length - 1];
    const cd = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (cd < 30 || b[1] > a[1] - 14) {
      aviso('', 'Drag from the ball to the goal and release');
      return;
    }
    let dv = 0;
    const ux = (b[0] - a[0]) / cd,
      uy = (b[1] - a[1]) / cd;
    for (const p of l) {
      const s = (p[0] - a[0]) * uy * -1 + (p[1] - a[1]) * ux;
      if (Math.abs(s) > Math.abs(dv)) dv = s;
    }
    let ef = dv / cd;
    ef = Math.abs(ef) < 0.045 ? 0 : Math.sign(ef) * Math.min(1, (Math.abs(ef) - 0.03) * 6.5); // traço que abre à direita volta para a esquerda
    const base = Cena.proj(0, 0, 0)[1],
      curto = b[1] > base - 3;
    if (curto) {
      const s = (base - 6 - b[1]) / uy,
        p = [b[0] + ux * s, base - 6],
        sobe = lim((f - 0.5) * 1.6, 0, 1) * Cena.proj(0, 0, 0)[3] * 1.1;
      b = [p[0] + (ux * sobe) / -uy, p[1] - sobe];
    }
    const g = Cena.noGol(...b);
    if (curto && Math.abs(g[0]) > 3.5) g[0] = Math.sign(g[0]) * (3.5 + (Math.abs(g[0]) - 3.5) * 0.25);
    chutar([lim(g[0], -9, 9), lim(g[1], 0.12, 6)], f, ef, e.pointerType === 'mouse');
  }
  tela.addEventListener('pointerup', solta);
  tela.addEventListener('pointercancel', () => {
    traco = null;
    arr = null;
    if (C) C.alvo = null;
  });
  $('chutar').onclick = () => {
    miraCena();
    tela.focus({ preventScroll: true });
  };
  function trava() {
    if (est !== 'mira') return;
    Som.toque();
    if (!eixo) eixo = te || 0.001;
    else chutar([tec.x, tec.y], 0.72, 0);
  }
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('button,select,input,summary,a')) return;
    const n = e.key;
    if (modo !== 'jogo') {
      if (modo === 'menu' && e.target === tela) {
        if (n === 'ArrowRight') muda(1);
        if (n === 'ArrowLeft') muda(-1);
        if (n === 'Enter') comeca('desafio');
      }
      return;
    }
    if (n === 'Escape') {
      menu();
      return;
    }
    if (/^Arrow/.test(n) || n === ' ' || n === 'Enter') e.preventDefault();
    if (est === 'conduz' && /^[wasd]$/i.test(n)) {
      tec.seg.add(n.toLowerCase());
      return;
    }
    if (e.repeat) return;
    if (n === ' ' || n === 'Enter') {
      if (pula()) return;
      if (est === 'conduz') {
        ultimoMouse = false;
        if (!tentaCorte()) miraCena();
        return;
      }
      if (ctl === 'toque') {
        trava();
        return;
      }
    }
    if (ctl === 'toque') return;
    if (cav && est === 'mira') {
      if (n === 'ArrowDown' && !cav.kb) {
        cav.kb = 1;
        cav.R = rotaCava();
        cav.t0 = rel;
        cav.n = 2;
      } else if (n === 'ArrowUp' && cav.kb === 1) {
        cav.kb = 2;
        cav.n = 5;
      } else if (n === ' ' && cav.kb) fechaCava(cav.kb === 2 ? 0.9 : 0.3);
      return;
    }
    if (/^Arrow/.test(n)) {
      tec.seg.add(n);
      tec.usa = true;
    }
    if ((n === 'a' || n === 'A') && est === 'mira') {
      tec.ef = lim(tec.ef - 0.35, -1, 1);
      tec.usa = true;
    }
    if ((n === 'd' || n === 'D') && est === 'mira') {
      tec.ef = lim(tec.ef + 0.35, -1, 1);
      tec.usa = true;
    }
    if (n === ' ' && (est === 'mira' || est === 'chega')) {
      tec.on = true;
      tec.usa = true;
      tec.f = 0.25;
    }
  });
  addEventListener('keyup', (e) => {
    tec.seg.delete(e.key);
    tec.seg.delete(e.key.toLowerCase());
    if (e.key === ' ' && tec.on && modo === 'jogo') {
      tec.on = false;
      if (est === 'mira') chutar([tec.x, tec.y], tec.f, tec.ef, true);
    }
  });
  addEventListener('blur', () => {
    tec.seg.clear();
    tec.on = false;
  });
  const muda = (d) => {
    esc = (esc + d + 10) % 10;
    Som.toque();
    ficha();
  };
  $('ant').onclick = () => muda(-1);
  $('prox').onclick = () => muda(1);
  $('jogar').onclick = () => comeca('desafio');
  $('abrefases').onclick = () => {
    Som.abre();
    listaFases();
  };
  $('fechafases').onclick = () => menu();
  $('treinar').onclick = () => comeca('treino');
  $('denovo').onclick = () => comeca(jogoTipo, serie);
  $('trocar').onclick = () => {
    menu();
    $('jogar').focus({ preventScroll: true });
  };
  $('sair').onclick = () => {
    if (treino() && P.chutes.length) acaba();
    else nFase() ? listaFases() : menu();
  };

  $('quem').value = quem;
  $('quem').onchange = () => {
    quem = $('quem').value;
  };
  $('desafiarede').onclick = () => {
    Som.abre();
    quem = $('quem').value = 'rede';
    comeca('treino', 1);
  };
  if (!DEDO) ctl = 'arrasta';
  $('modoctl').hidden = !DEDO;
  $('semteclado').hidden = !DEDO;
  document.body.classList.toggle('teclado', !DEDO);
  for (const r of document.querySelectorAll('[name=ctl]')) {
    r.checked = r.value === ctl;
    r.onchange = () => {
      ctl = r.value;
    };
  }
  for (const r of document.querySelectorAll('[name=dif]')) {
    r.checked = r.value === dif;
    r.onchange = () => {
      dif = r.value;
      ficha();
    };
  }
  [
    'before 2001: few polygons, as on the first PlayStation',
    '2001 to 2004: rounded bodies and real shadow, as on the PlayStation 2',
    '2005 to 2009: more detail and late afternoon light',
    '2010 to 2015: high definition, cloth with folds and a 3D crowd',
    '2016 to 2026: reflected light, 3D grass and full resolution',
  ].forEach((x, i) => ([Cena.ERAS[i].n, Cena.ERAS[i].sub] = x.split(': ')));
  $('graf').innerHTML =
    '<option value="epoca">From the player’s era</option>' +
    Cena.ERAS.map((e, i) => `<option value="${i}">${e.n}: ${e.sub}</option>`).join('');
  $('graf').value = graf;
  $('graf').onchange = (e) => {
    graf = e.target.value;
    ficha();
  };
  $('tab').innerHTML = L.map(
    (j) =>
      `<tr><td>${j.n}</td><td>${Roupas[j.n].alt.toFixed(2)} m</td><td>${dois(j.media)}</td><td>${j.melhor[2]} <small>(${j.melhor[0]})</small></td><td>${dois(j.passe)}</td><td>${j.jogos}</td></tr>`,
  ).join('');
  $('tabf').innerHTML = HIST.map((h, i) => {
    const d = Lances.DADOS[i],
      nm = (l) =>
        d.el
          .filter((e) => e[1] === l && !/^(Defender|Full-back)/.test(e[0]))
          .map((e) => e[0])
          .join(', ');
    return `<tr><td>${h.n}</td><td>${h.placar} v ${escudo(h.rival, 18)}${h.rival}, ${h.data}<br><small>Corinthians: ${nm('c')}. ${h.rival}: ${[d.gol[0], ...(d.zaga || []).map((z) => z[0]), nm('r')].join(', ')}.</small></td><td><a href="${h.fonte[1]}">${h.fonte[0]}</a>${h.fonte2 ? `, <a href="${h.fonte2[1]}">${h.fonte2[0]}</a>` : ''}</td></tr>`;
  }).join('');
  $('tabc').innerHTML = L.map((j) => {
    const f = Regras.FESTA[j.n];
    return `<tr><td>${j.n}</td><td>${f.t ? f.t[0].toUpperCase() + f.t.slice(1) : 'Generic'}</td><td>${f.f ? `<a href="${f.f[1]}">${f.f[0]}</a>` : 'No source yet'}</td></tr>`;
  }).join('');
  /* ---------- ritmo ---------- */
  $('op').open = innerWidth >= 760;
  let ult = 0,
    visto = true;
  const io = new IntersectionObserver((e) => (visto = e[0].isIntersecting));
  io.observe(jogo);
  /* qualidade que se ajusta: se os quadros demoram, a cena é desenhada com menos pontos; se baixar não ajudar, volta ao que era */
  const Q = { n: 0, s: 0, nivel: 0, antes: 0, boas: 0, fim: false };
  function medeQuadro(ms) {
    if (ms > 400 || Q.fim) return;
    Q.s += ms;
    if (++Q.n < 50) return;
    const m = Q.s / Q.n;
    Q.n = Q.s = 0;
    if (Q.antes) {
      if (m > Q.antes * 0.93) {
        Q.nivel--;
        Cena.qualidade(Q.nivel);
        Q.fim = true;
        Q.antes = 0;
        medir();
        return;
      }
      Q.antes = 0;
    }
    if (m > 23 && Q.nivel < 3) {
      Q.antes = m;
      Q.nivel++;
      Q.boas = 0;
      Cena.qualidade(Q.nivel);
      medir();
    }
  }
  function quadro(t) {
    requestAnimationFrame(quadro);
    if (!visto || modo === 'fim' || modo === 'fases' || window.__parado || Cena.espera) {
      ult = t;
      return;
    }
    const dt = Math.min(0.05, (t - ult) / 1000);
    if (modo !== 'jogo' && t - ult < 30) return;
    if (modo === 'jogo') medeQuadro(t - ult);
    ult = t;
    if (modo === 'jogo') passo(dt);
    else rel += dt;
    if (modo !== 'fim' && modo !== 'fases') desenha();
  }
  const ro = new ResizeObserver(() => {
    medir();
    desenha();
  });
  ficha();
  medir();
  ro.observe(jogo);
  requestAnimationFrame(quadro);
  addEventListener('cena', () => desenha());
  document.fonts?.ready.then(() => {
    Cena.esquece('');
    desenha();
  });
  if (location.protocol === 'file:')
    window.__c9 = {
      cena: () => cenaS(),
      get cav() {
        return cav;
      },
      rotaCava,
      get e() {
        return { est, modo, P, q, J, k, te, sola, W, H, rolou, C };
      },
      miraCena,
      tentaCorte,
      lanca() {
        lanca();
      },
      get lan() {
        return lan && { ...lan, g: passeDe() && geo(), d: lancando() ? Math.abs(marca() - geo().u) * geo().L : 0 };
      },
      set lan(v) {
        lan = v;
      },
      set mouse(v) {
        ultimoMouse = v;
      },
      get cortina() {
        return cortina;
      },
      get rep() {
        return rep;
      },
      tec,
      passo,
      desenha,
      novo,
      chutar,
      comeca,
      listaFases,
      intro,
      menu,
      set fase(v) {
        fase = v;
      },
      set dif(v) {
        dif = v;
      },
      set q(v) {
        q = v;
        enquadra();
      },
    };
}
