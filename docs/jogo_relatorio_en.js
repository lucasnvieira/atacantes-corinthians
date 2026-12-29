/* Relatório da aba do jogo: a bola, o braço e o goleiro, com figuras que usam a mesma física do jogo (Regras) */
(() => {
  const $ = (i) => document.getElementById(i),
    n1 = (v) => v.toFixed(1),
    P = (a) => a.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  /* ---------- a bola: com o ar do jogo e sem ar ---------- */
  function bola() {
    const v = +$('rv').value,
      g = +$('rg').value,
      A = (17 * Math.PI) / 180,
      G = 9.8,
      D = 30,
      c = { l: 0.9 * g, v: 0, n: 0, f: 0 },
      p = [0, 0.11, D],
      w = [0, v * Math.sin(A), -v * Math.cos(A)],
      ar = [],
      no = [];
    let t = 0;
    for (let i = 0; i <= 60; i++) {
      const z = D - (D * i) / 60,
        r = i ? Regras.voa(p, w, c, z) : [0, 0.11, 0];
      if (r[1] < 0.05 && i) break;
      ar.push([D - z, r[1], r[0]]);
      t = r[2];
    }
    for (let i = 0; i <= 60; i++) {
      const d = (D * i) / 60,
        s = d / (v * Math.cos(A)),
        y = 0.11 + v * Math.sin(A) * s - (G * s * s) / 2;
      if (y < 0.05 && i) break;
      no.push([d, y, 0]);
    }
    const X = (d) => 40 + d * 22,
      Y = (y) => 150 - y * 22,
      Z = (x) => 240 - x * 13,
      f = ar[ar.length - 1],
      h = no[no.length - 1];
    $('fbola').innerHTML =
      `<text x="40" y="16" class="tt">From the side</text><path d="M34 ${Y(0)}H714" class="ch"/><path d="M${X(D)} ${Y(0)}V${Y(2.44)}" class="gol"/><path d="${P(no.map((q) => [X(q[0]), Y(q[1])]))}" class="sem"/><path d="${P(ar.map((q) => [X(q[0]), Y(q[1])]))}" class="com"/><circle cx="${X(f[0])}" cy="${Y(f[1])}" r="5" class="bo"/> <text x="40" y="186" class="tt">From above</text><path d="M34 240H714" class="ch" stroke-dasharray="4 6"/><path d="M${X(D)} ${Z(-3.66)}V${Z(3.66)}" class="gol"/><path d="${P(ar.map((q) => [X(q[0]), Z(Math.max(-6, Math.min(6, q[2])))]))}" class="com"/><circle cx="${X(f[0])}" cy="${Z(f[2])}" r="5" class="bo"/>`;
    const chega = f[0] >= D - 0.1;
    $('tbola').innerHTML =
      `<b>${Math.round(v * 3.6)} km/h, ${g} turns per second.</b> ` +
      (chega
        ? `Over 30 m, the ball swerves <b>${n1(Math.abs(f[2]))} m</b> and takes ${n1(t)} s. `
        : `The ball touches the ground after ${n1(f[0])} m, with a swerve of <b>${n1(Math.abs(f[2]))} m</b>. `) +
      (h[0] >= D - 0.1
        ? `Without air, it would reach the goal ${n1(h[1])} m above the ground${chega ? `; with air, it arrives at ${n1(f[1])} m` : ''}.`
        : `Without air, it would land at ${n1(h[0])} m.`);
  }
  for (const i of ['rv', 'rg']) $(i).addEventListener('input', bola);
  /* ---------- o braço: ombro e mão parados, cotovelo livre no círculo ---------- */
  const H = [0.25, -0.2, 0.32],
    L1 = 0.31,
    L2 = 0.28,
    som = (a, b, k = 1) => a.map((v, i) => v + b[i] * k),
    pe = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0),
    uni = (a) => {
      const l = Math.hypot(...a);
      return a.map((v) => v / l);
    },
    vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function braco() {
    const g = (+$('rc').value * Math.PI) / 180,
      d = Math.hypot(...H),
      n = uni(H),
      a = (L1 * L1 - L2 * L2 + d * d) / (2 * d),
      r = Math.sqrt(L1 * L1 - a * a),
      b = [0, -1, 0],
      u = uni(som(b, n, -pe(b, n))),
      w = vet(n, u),
      C = n.map((v) => v * a),
      E = (x) => som(som(C, u, r * Math.cos(x)), w, -r * Math.sin(x)),
      pr = (p) => {
        const c = Math.cos(0.12),
          s = Math.sin(0.12);
        return [300 + (p[0] * c + p[2] * s) * 460, 130 - (p[1] - (-p[0] * s + p[2] * c) * 0.1) * 460];
      },
      R = [];
    for (let i = 0; i <= 48; i++) R.push(pr(E((i / 48) * 2 * Math.PI)));
    const e = E(g),
      q = pr(e),
      o = pr([0, 0, 0]),
      m = pr(H),
      q2 = (x) => pr(x),
      T = [
        [-0.03, 0.02, 0],
        [-0.33, 0.02, 0],
        [-0.29, -0.5, 0],
        [-0.07, -0.5, 0],
      ].map(q2),
      deg = ((((+$('rc').value + 180) % 360) + 360) % 360) - 180,
      dentro = e[0] < -0.05 && e[2] < 0.14,
      acima = (m[0] - o[0]) * (q[1] - o[1]) - (m[1] - o[1]) * (q[0] - o[0]) < 0,
      bom = deg >= -65 && deg <= 15 && !dentro;
    $('fbraco').innerHTML =
      `<path d="${P(T)}Z" class="corpo"/><circle cx="${q2([-0.18, 0.2, 0])[0]}" cy="${q2([-0.18, 0.2, 0])[1]}" r="44" class="corpo"/><path d="${P(
        [
          [-0.33, 0, 0],
          [-0.42, -0.26, 0.05],
          [-0.34, -0.45, 0.2],
        ].map(q2),
      )}" class="outro"/><path d="${P(R)}" class="roda"/><path d="${P([o, q, m])}" class="braco${bom ? '' : ' ruim'}"/><circle cx="${o[0]}" cy="${o[1]}" r="8" class="junta"/><circle cx="${q[0]}" cy="${q[1]}" r="8" class="junta"/><circle cx="${m[0]}" cy="${m[1]}" r="11" class="mao"/><text x="${m[0] + 18}" y="${m[1] + 5}" class="tt">hand, always here</text><text x="${q[0] + (acima ? 0 : -20)}" y="${q[1] + (acima ? -26 : 32)}" class="tt" text-anchor="${acima ? 'middle' : 'end'}">cotovelo</text>`;
    $('tbraco').textContent = dentro
      ? 'The elbow went into the trunk.'
      : bom
        ? 'Elbow low, close to the body: this is what appears in the video of the chip.'
        : deg < -65 && deg > -150
          ? 'Elbow high: possible, but nobody shoots like this.'
          : 'The hand is in the right place and the arm is wrong.';
  }
  $('rc').addEventListener('input', braco);
  /* ---------- o goleiro: defesas por região, antes e depois ---------- */
  const COL = ['centro', 'meio', 'canto'],
    LIN = ['alta', 'media', 'baixa'],
    NC = { centro: 'In the centre', meio: 'In between', canto: 'In the corner' },
    NL = { alta: 'High', media: 'Mid-height', baixa: 'Low' };
  function grade(id, F) {
    $(id).innerHTML =
      '<tr><td></td>' +
      COL.map((c) => `<th scope="col">${NC[c]}</th>`).join('') +
      '</tr>' +
      LIN.map(
        (l) =>
          `<tr><th scope="row">${NL[l]}</th>` +
          COL.map((c) => {
            const v = F[c + ' ' + l],
              n = v[0] + v[1],
              p = v[0] / n;
            return n < 10
              ? '<td class="pouco">few shots</td>'
              : `<td style="--p:${(p * 100).toFixed(0)}%${p > 0.55 ? ';color:#fff' : ''}">${Math.round(p * 100)}%</td>`;
          }).join('') +
          '</tr>',
      ).join('');
  }
  grade('gantes', CASSIO.antes);
  grade('gdepois', CASSIO.depois);
  /* ---------- a curva de aprendizado ---------- */
  {
    const S = [['h', 'saves', CASSIO.humano]],
      mx = Math.max(...S.flatMap((s) => s[2].map((p) => p[0]))),
      X = (x) => 44 + (x / mx) * 520,
      Y = (y) => 248 - y * 5.6;
    let o = '';
    for (let y = 0; y <= 40; y += 10)
      o += `<path d="M44 ${Y(y)}H564" class="gr"/><text x="36" y="${Y(y) + 5}" class="ei" text-anchor="end">${y}%</text>`;
    for (let x = 0; x <= mx; x += 40) o += `<text x="${X(x)}" y="272" class="ei" text-anchor="middle">${x}</text>`;
    o += `<text x="304" y="294" class="ei" text-anchor="middle">training rounds, 4,200 penalties in each one</text><path d="M44 ${Y(14.7)}H564" class="ref"/><text x="572" y="${Y(14.7) + 5}" class="ei">14.7%</text>`;
    S.forEach(([k, nome, D]) => {
      const f = D[D.length - 1];
      o += `<path d="${P(D.map((p) => [X(p[0]), Y(p[1])]))}" class="l${k}"/><text x="${X(f[0]) + 8}" y="${Y(f[1]) + 5}" class="tt">${f[1].toFixed(0)}%</text>`;
    });
    o += `<path id="cr" class="gr" d=""/>`;
    const s = $('fcurva');
    s.innerHTML = o;
    const dica = $('tcurva'),
      base = dica.innerHTML;
    s.addEventListener('pointermove', (e) => {
      const r = s.getBoundingClientRect(),
        x = ((e.clientX - r.left) / r.width) * 760,
        k = Math.max(0, Math.min(mx, ((x - 44) / 520) * mx)),
        v = (D) => D.reduce((a, b) => (Math.abs(b[0] - k) < Math.abs(a[0] - k) ? b : a));
      $('cr').setAttribute('d', `M${X(k)} 24V248`);
      dica.textContent = `Round ${Math.round(k)}: ` + S.map(([, n, D]) => `${v(D)[1].toFixed(0)}% ${n}`).join('; ') + '.';
    });
    s.addEventListener('pointerleave', () => {
      $('cr').setAttribute('d', '');
      dica.innerHTML = base;
    });
  }
  bola();
  braco(); /* ---------- a rede por dentro: um pênalti simulado e o que cada neurônio faz em cada instante ---------- */
  {
    const R = Regras,
      H = 24,
      NO = 11,
      OUT = 11,
      NE = [
        'constant',
        'time to the shot',
        'flight time',
        'shot taken?',
        'where he is',
        'sees the ball?',
        'side',
        'height',
        'doubt',
        'no. of shots',
        'last side',
      ],
      NS = [
        'wait',
        'step left',
        'step right',
        'left, low',
        'left, middle',
        'left, high',
        'right, low',
        'right, middle',
        'right, high',
        'go for the ball',
      ],
      FR = [
        'waits',
        'takes a step to the left',
        'takes a step to the right',
        'goes down to the left, low',
        'goes down to the left, at mid-height',
        'goes down to the left, high',
        'goes down to the right, low',
        'goes down to the right, at mid-height',
        'goes down to the right, high',
        'goes for the ball he saw',
      ],
      FIM = { defesa: 'Saved.', gol: 'Goal.', trave: 'Off the woodwork.', fora: 'Off target.' },
      B = [...document.querySelectorAll('#abasrede button')],
      L = R.elenco(T);
    let nivel = 'dificil',
      sem = 20,
      m,
      t = 0,
      ini = 0,
      raf = 0;
    const sorte = (s) => () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    function cria() {
      const r = sorte(sem),
        l = r() < 0.5 ? -1 : 1,
        meio = r() < 0.15,
        u = r(),
        alt = u < 0.52 ? 0.25 + r() * 0.4 : u < 0.72 ? 0.7 + r() * 0.7 : 1.65 + r() * 0.5,
        q = { f: 0, x: 0, z: 11, hc: R.R, gz: R.PLANO, lado: 1, marcadores: [], d: 0.6 },
        alvo = meio ? [(r() - 0.5) * 1.2, 0.6 + r() * 1.3] : [l * (R.MEIO - 0.25 - r() * 1.1), alt],
        c = R.chute(L[Math.floor(r() * 10)], q, { alvo, forca: 0.62 + r() * 0.3, efeito: 0 }, R.DIF.normal, r),
        hist = [...Array(Math.floor(r() * 8))].map(() => (r() < 0.5 ? -1 : 1)),
        fr = [],
        k = Rede.goleiro(nivel, c, hist, sorte(sem * 31), R, fr),
        J = new R.Jogada(q, c, k, r),
        bo = [[0, ...J.p]];
      let n = 0,
        fim = 0;
      while (n++ < 360) {
        J.passo(1 / 200);
        bo.push([J.t, ...J.p]);
        if (J.res && !fim) fim = J.t;
        if (fim && J.t > fim + 0.35) break;
      }
      m = { c, k, fr, bo, res: J.res, quando: fim, ate: bo[bo.length - 1][0], alvo: R.voa(c.p, c.v, c.c, R.PLANO) };
    }
    const pq = () => ($('fnet')?.clientWidth ?? 999) < 560;
    function campo() {
      const w = pq(),
        K = w ? 58 : 76,
        CX = w ? 230 : 380,
        VW = CX * 2,
        yh = w ? 96 : 122,
        C = 30,
        p = (x, y, z) => {
          const s = C / (C - z);
          return [CX + x * s * K, yh + (1.6 - y) * s * K, s];
        },
        g = (x, y) => p(x, y, 0),
        V = p(0, 0, 11)[1] + 24,
        f = [...m.fr].reverse().find((f) => f.t <= t + 1e-6) || m.fr[0],
        ult = m.fr[m.fr.length - 1],
        P = (a) => a.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
      let o = '';
      const a = g(-R.MEIO, 0),
        b = g(-R.MEIO, R.TRAVE),
        d = g(R.MEIO, R.TRAVE),
        e = g(R.MEIO, 0),
        id = 'cp' + (w ? 1 : 0);
      o += `<clipPath id="${id}"><rect x="${b[0]}" y="${b[1]}" width="${d[0] - b[0]}" height="${a[1] - b[1]}"/></clipPath><path d="M0 ${a[1]}H${VW}" class="ch"/>`;
      if (t <= ult.t + 0.04) {
        if (f.vb) {
          const c = g(f.vb[0], f.vb[1]);
          o += `<circle cx="${c[0]}" cy="${c[1]}" r="${Math.max(9, f.vb[2] * K)}" fill="var(--red)" opacity=".22"/>`;
        } else if (f.pi) {
          const s = Math.min(3.6, f.pi[1]),
            x0 = g(f.pi[0] - s, 0)[0],
            x1 = g(f.pi[0] + s, 0)[0];
          o += `<rect x="${x0}" y="${b[1]}" width="${x1 - x0}" height="${a[1] - b[1]}" fill="var(--red)" opacity="${(0.05 + 0.2 / (1 + s)).toFixed(2)}" clip-path="url(#${id})"/>`;
        }
      }
      o += `<path d="${P([a, b, d, e])}" class="gol"/>`;
      const x0 = t < m.k.r ? Rede.linha(m.k, Math.max(-0.5, t)) : 0,
        os = t < m.k.r ? R.espera(x0, 0) : R.ossosGoleiro(m.k, t),
        q = (v) => p(v[0], v[1], 0),
        li = (...v) => `<path d="${P(v.map(q))}"/>`,
        cb = q(os.cab);
      o += `<g fill="none" stroke="var(--ink)" stroke-width="${K * 0.11}" stroke-linecap="round" stroke-linejoin="round">${li(os.maE, os.coE, os.omE, os.omD, os.coD, os.maD)}${li(os.toE, os.joE, os.qdE, os.qdD, os.joD, os.toD)}<path d="${P([q(os.peito), q(os.q)])}" stroke-width="${K * 0.3}"/></g><circle cx="${cb[0]}" cy="${cb[1]}" r="${K * 0.13}" fill="var(--ink)"/>`;
      let i = 0;
      while (i < m.bo.length - 1 && m.bo[i + 1][0] <= t) i++;
      const v = t < 0 ? m.bo[0] : m.bo[i],
        s = p(v[1], v[2], Math.max(-1, v[3]));
      if (t > 0)
        o += `<path d="${P(
          m.bo
            .slice(0, i + 1)
            .filter((_, k) => k % 6 === 0)
            .map((v) => p(v[1], v[2], Math.max(-1, v[3]))),
        )}" class="sem"/>`;
      o += `<circle cx="${s[0]}" cy="${s[1]}" r="${(0.11 * K * s[2] * 1.25).toFixed(1)}" class="bo"/>`;
      const S = $('fpen');
      S.setAttribute('viewBox', `0 0 ${VW} ${V.toFixed(0)}`);
      S.innerHTML = o;
      const tt =
        t < -0.005 ? `${(-t).toFixed(2)} s before the shot` : t < 0.005 ? 'At the shot' : `${t.toFixed(2)} s after the shot`;
      $('rtempo').textContent = tt;
      const mai = f.p.indexOf(Math.max(...f.p)),
        dec = ult.j > 2 && t >= ult.t;
      $('tpen').innerHTML = dec
        ? `<b>He decided ${ult.t < -0.005 ? (-ult.t).toFixed(2) + ' s before the shot' : ult.t < 0.005 ? 'at the shot' : ult.t.toFixed(2) + ' s after the shot'}:</b> ${FR[ult.j]}. ${t >= m.quando && m.res ? `<b>${FIM[m.res] || 'Off target.'}</b>` : ''}`
        : t >= m.quando && m.res
          ? `He stood still. <b>${FIM[m.res] || 'Off target.'}</b>`
          : `For now, the most likely is: ${FR[mai]} (${Math.round(f.p[mai] * 100)}%). ${f.vb ? 'The circle is where he thinks the ball will arrive.' : 'The strip is the side that the kicker’s body suggests.'}`;
      rede(f, w, dec ? ult.j : -1);
    }
    function rede(f, w, fez) {
      const W = Rede.W[nivel],
        VW = w ? 460 : 760,
        VH = w ? 400 : 372,
        X = w ? [138, 206, 266, 322] : [200, 322, 440, 556],
        y = (i, n, m = 18) => m + ((VH - 2 * m) * (i + 0.5)) / n,
        YI = (i) => y(i, NO),
        YH = (i) => y(i, H, 6),
        YO = (i) => y(i, 10),
        o1 = NO * H + H,
        o2 = o1 + H * H + H;
      let o = '';
      const liga = (n, m, val, peso, x0, x1, ya, yb, top) => {
        const E = [];
        for (let i = 0; i < n; i++)
          for (let j = 0; j < m; j++) {
            const v = val[i] * peso(i, j);
            E.push([Math.abs(v), v, i, j]);
          }
        E.sort((a, b) => b[0] - a[0]);
        const M = E[0][0] || 1;
        return E.slice(0, top)
          .reverse()
          .map(
            ([a, v, i, j]) =>
              `<path d="M${x0} ${ya(i).toFixed(1)}L${x1} ${yb(j).toFixed(1)}" stroke="var(${v > 0 ? '--red' : '--ink'})" stroke-width="${(0.6 + (2.2 * a) / M).toFixed(1)}" opacity="${(0.12 + (0.7 * a) / M).toFixed(2)}"/>`,
          )
          .join('');
      };
      o +=
        liga(NO, H, f.x, (i, j) => W[i * H + j], X[0], X[1], YI, YH, 44) +
        liga(H, H, f.a, (i, j) => W[o1 + i * H + j], X[1], X[2], YH, YH, 56) +
        liga(H, 10, f.b, (i, j) => W[o2 + i * OUT + j], X[2], X[3], YH, YO, 44);
      const no = (x, y, v, r) =>
        `<circle cx="${x}" cy="${y.toFixed(1)}" r="${r}" fill="var(--bg)"/><circle cx="${x}" cy="${y.toFixed(1)}" r="${r}" fill="var(${v > 0 ? '--red' : '--ink'})" fill-opacity="${Math.min(1, Math.abs(v)).toFixed(2)}" stroke="var(--bar)"/>`;
      f.x.forEach(
        (v, i) => (o += no(X[0], YI(i), v, 6) + `<text x="${X[0] - 13}" y="${YI(i) + 5}" text-anchor="end">${NE[i]}</text>`),
      );
      f.a.forEach((v, i) => (o += no(X[1], YH(i), v, 5)));
      f.b.forEach((v, i) => (o += no(X[2], YH(i), v, 5)));
      f.p.forEach((v, i) => {
        const F = i === fez,
          x = X[3];
        o +=
          no(x, YO(i), v, 8) +
          (F ? `<circle cx="${x}" cy="${YO(i)}" r="12" fill="none" stroke="var(--red)" stroke-width="2.5"/>` : '') +
          `<text x="${x + 17}" y="${YO(i) + 5}" ${F ? 'style="font-weight:700"' : ''}>${NS[i]}</text>` +
          (w ? '' : `<rect x="${x + 112}" y="${YO(i) - 5}" width="${(v * 46).toFixed(1)}" height="10" fill="var(--red)"/>`) +
          `<text x="${VW - 2}" y="${YO(i) + 5}" text-anchor="end" ${v > 0.3 ? 'style="font-weight:700"' : ''}>${Math.round(v * 100)}%</text>`;
      });
      const S = $('fnet');
      S.style.setProperty('--f', w ? '15px' : '14px');
      S.setAttribute('viewBox', w ? `0 0 ${VW} ${VH}` : `60 0 700 ${VH}`);
      S.innerHTML = o;
    }
    const poe = (v) => {
        t = v;
        $('rt').value = Math.round(((t + 0.5) / (m.ate + 0.5)) * 100);
        campo();
      },
      para = () => {
        cancelAnimationFrame(raf);
        raf = 0;
        $('rplay').textContent = 'Play in slow motion';
      },
      toca = () => {
        if (raf) return para();
        ini = 0;
        $('rplay').textContent = 'Stop';
        let ant = 0;
        const de = t >= m.ate - 0.02 ? -0.5 : t,
          f = (T) => {
            ini ||= T;
            const v = de + ((T - ini) / 1000) * 0.24;
            if (T - ant > 32 || v >= m.ate) {
              ant = T;
              poe(Math.min(v, m.ate));
            }
            if (v >= m.ate) return para();
            raf = requestAnimationFrame(f);
          };
        raf = requestAnimationFrame(f);
      },
      novo = () => {
        para();
        cria();
        poe(m.fr[m.fr.length - 1].t);
      };
    B.forEach((b) =>
      b.addEventListener('click', () => {
        nivel = b.dataset.k;
        B.forEach((x) => x.setAttribute('aria-pressed', x === b));
        novo();
      }),
    );
    $('rplay').addEventListener('click', toca);
    $('rnovo').addEventListener('click', () => {
      sem++;
      novo();
      poe(-0.5);
      toca();
    });
    $('rt').addEventListener('input', (e) => {
      para();
      t = -0.5 + (e.target.value / 100) * (m.ate + 0.5);
      campo();
    });
    B.forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === nivel));
    novo();
    let la = 0;
    new ResizeObserver(() => {
      const v = pq();
      if (v !== la) {
        la = v;
        campo();
      }
    }).observe($('fnet'));
    $('fpeso').innerHTML = [
      ['Full network', 34.2],
      ['Without seeing the ball', 32.3],
      ['Without the previous shots', 34.1],
      ['Without the kicker’s body', 10.3],
    ]
      .map(
        ([n, v]) => `<div class="peso"><span>${n}</span><i style="width:${(v / 34.2) * 100}%"></i><b>${Math.round(v)}%</b></div>`,
      )
      .join('');
  }
  /* ---------- mapa do gol: onde o goleiro treinado defende ---------- */
  {
    const M = CASSIO.mapa,
      B = [...document.querySelectorAll('#abasmapa button')],
      X0 = 38,
      Y0 = 26,
      CW = 57,
      CH = 50,
      TX = {
        facil: 'Still early in the training, he goes down to both sides and covers only the lower part.',
        normal: 'The lower part is better protected, and the middle starts to be covered.',
        dificil:
          'At the end of the training, he saves about half of the low balls at the sides and of those that go down the middle at mid-height. In the top corners, almost nothing. The percentage is below the 34% of the test because, in it, more than half of the shots go low, where he is better.',
      };
    const mapa = (k) => {
      let o = '';
      M[k][1].forEach((v, i) => {
        const c = i % 12,
          l = Math.floor(i / 12),
          x = X0 + c * CW,
          y = Y0 + (4 - l) * CH,
          p = Math.min(1, v / 60);
        o += `<rect x="${x + 1}" y="${y + 1}" width="${CW - 2}" height="${CH - 2}" style="fill:color-mix(in srgb,var(--red) ${(p * 100).toFixed(0)}%,var(--rule))"/><text x="${x + CW / 2}" y="${y + CH / 2 + 6}" class="cel" ${p > 0.55 ? 'style="fill:#fff"' : ''}>${v}</text>`;
      });
      $('fmapa').innerHTML =
        o +
        `<path d="M${X0 - 5} ${Y0 + 5 * CH + 8}V${Y0 - 5}H${X0 + 12 * CW + 5}V${Y0 + 5 * CH + 8}" class="gol" style="stroke-width:8"/><path d="M0 ${Y0 + 5 * CH + 9}H760" class="ch"/><text x="${X0}" y="${Y0 + 5 * CH + 36}" class="ei">percentage of saves, seen by the kicker</text>`;
      $('tmapa').innerHTML = `<b>${M[k][0].toFixed(0)}% of saves with the shots spread over the whole goal.</b> ${TX[k]}`;
      B.forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
    };
    B.forEach((b) => b.addEventListener('click', () => mapa(b.dataset.k)));
    mapa('dificil');
  }
  /* ---------- silhueta do pênalti: TV e boneco ---------- */
  {
    const B = [...document.querySelectorAll('#abassil button')],
      Q = ['0.29 s before contact', '0.13 s before', 'at contact', '0.19 s after'],
      TX = {
        r2: 'A laboratory recording with no adjustment. The rhythm is human, but the body reaches the shot in another position.',
        r3: 'Another recording, with the body turned to the ball and the leg adjusted until the score stopped rising.',
        g: 'The trunk, the head and the arms follow the recording, and only the kicking leg keeps the adjustment.',
      },
      ve = (k) => {
        const v = SILHUETAS.v[k];
        $('fsil').innerHTML = Q.map(
          (q, i) =>
            `<figure><svg viewBox="0 0 136 128" role="img" aria-label="Silhuetas sobrepostas, ${q}"><path class="tv" d="${SILHUETAS.tv[i]}" fill-rule="evenodd"/><path class="bo" d="${v.d[i]}" fill-rule="evenodd"/></svg><figcaption><b>${v.n[i]}%</b>${q}</figcaption></figure>`,
        ).join('');
        $('tsil').innerHTML =
          `<b>${Math.round(v.n.reduce((a, b) => a + b, 0) / 4)}% overlap, on the average of four penalties.</b> ${TX[k]}`;
        B.forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
      };
    B.forEach((b) => b.addEventListener('click', () => ve(b.dataset.k)));
    ve('g');
    const s = setaChute($('fseta'), [-8, 5, 'D', 'b']);
    $('tseta').innerHTML =
      `<b>About ${s.d.toFixed(0)} metres, with ${s.ab.toFixed(0)} degrees of goal in sight.</b> From the penalty spot it is 37 degrees. The spot of the shot was estimated from the pitch lines, with an error of about 2 metres, and the red area is the region in which the ball went in.`;
  }
  /* ---------- o mesmo chute em cinco épocas ---------- */
  {
    const E = [
        ['First version', 'pixels, as in the video games of the 1980s and 1990s. It was already a shot by Yuri Alberto.'],
        ['Before 2001', 'few polygons, as on the first PlayStation. From here on, it is always the goal of the 2025 final.'],
        ['2001 to 2004', 'rounded bodies and shadow, as on the PlayStation 2.'],
        ['2005 to 2009', 'more detail on the shirt, the ball and the crowd.'],
        ['2010 to 2015', 'high definition, cloth with folds and a 3D crowd.'],
        ['2016 to 2026', 'reflected light, 3D grass and full resolution. It is the original look of this stage.'],
      ],
      r = $('re'),
      f = () => {
        const i = +r.value;
        $('fepoca').src = `epoca_${i}.jpg`;
        $('fepoca').alt = `${E[i][0]}: ${E[i][1]}`;
        r.setAttribute('aria-valuetext', E[i][0]);
        $('tepoca').innerHTML = `<b>${E[i][0]}:</b> ${E[i][1]}`;
      };
    r.addEventListener('input', f);
    r.addEventListener(
      'pointerdown',
      () =>
        E.forEach((_, i) => {
          new Image().src = `epoca_${i}.jpg`;
        }),
      { once: true },
    );
    f();
  }
})();
