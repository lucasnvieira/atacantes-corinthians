const PAGINA = process.env.JOGO || 'file://' + require('path').resolve(__dirname, '../../docs/index.html');
/* filma uma fase com o jogo atual: node filma20.js <fase> ; procura uma semente que dá gol e grava c/r20_<fase>.mp4 */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'),
  { spawn } = require('child_process'),
  fase = +process.argv[2];
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: [
      '--no-sandbox',
      '--allow-file-access-from-files',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
    ],
  });
  const p = await b.newPage({ viewport: { width: 1280, height: 772 } });
  p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 300)));
  await p.addInitScript(() => {
    window.__parado = true;
    let s = 1;
    window.semente = (v) => (s = v);
    Math.random = () => {
      s = (s * 48271) % 2147483647;
      return s / 2147483647;
    };
  });
  await p.goto(PAGINA);
  await p.waitForTimeout(900);
  await p.evaluate(() => {
    window.tecla = (n, k) => dispatchEvent(new KeyboardEvent(n, { key: k, bubbles: true, cancelable: true }));
    window.auto = (i) => {
      const c = __c9,
        e = c.e,
        l = c.lan;
      if (l && !l.res && l.t > 0.5 && l.d < 0.3) c.lanca();
      if (e.est === 'conduz') {
        const C = e.C;
        if (!C.dono) C.alvo = C.t < C.d.T ? C.d.para : [C.b[0], C.b[2]];
        else if (i === 3) {
          if (C.duelo && C.duelo.n > 0.08) c.tentaCorte();
          C.alvo = [C.p[0] * 0.7, C.p[1] - 4];
          if ((C.driblou && !C.dr && C.b[2] < 19) || C.b[2] - C.gk[1] < 4.6) c.miraCena();
        } else {
          const m = C.def
              .filter((m) => !m.ton)
              .sort((x, y) => Math.hypot(x.p[0] - C.p[0], x.p[1] - C.p[1]) - Math.hypot(y.p[0] - C.p[0], y.p[1] - C.p[1]))[0],
            dd = m ? Math.hypot(m.p[0] - C.p[0], m.p[1] - C.p[1]) : 9,
            s = m && m.p[0] > C.p[0] ? -1 : 1;
          C.alvo = C.td > 0.35 && dd < 2.4 && i !== 8 ? [C.p[0] + s * 4, C.p[1] - 1.2] : [C.p[0] * 0.7, C.p[1] - 4];
          if (i !== 8 && (C.b[2] < 14.5 || C.b[2] - C.gk[1] < 4.6)) c.miraCena();
        }
      } else if (e.est === 'mira') {
        if (i === 3) {
          window.ct = (window.ct || 0) + 1;
          const K = ['ArrowDown', 'ArrowUp', ' '],
            n = Math.floor((ct - 14) / 12);
          if (ct >= 14 && n < 3) {
            if ((ct - 14) % 12 === 0) tecla('keydown', K[n]);
            if ((ct - 14) % 12 === 6) tecla('keyup', K[n]);
          } else if (n > 8 && n % 3 === 0 && (ct - 14) % 12 === 0) c.chutar([0.5, 1.6], 0.6, 0.1);
        } else {
          const q = e.q;
          if (i === 8 ? e.te > 1.1 : q.parada ? e.te > 0.6 : e.rolou >= q.passa / 2 - 0.15)
            c.chutar(A, q.f === 6 ? 0.4 : 0.78, 0.15);
        }
      }
    };
  });
  const alvo = [[2.3, 0.7], 0, 0, 0, [2.3, 0.6], [-2.3, 2.1], [2.4, 0.6], [-2.6, 0.5], [-2.5, 0.4], [2.4, 0.4]];
  const ach = await p.evaluate(
    ([i, al]) => {
      const c = __c9,
        D = Cena.desenha;
      Cena.desenha = () => {};
      try {
        for (let s = 11; s < 500; s += 7) {
          semente(s * 7919);
          window.ct = 0;
          window.A = al ? [al[0] * (1 - (s % 3) * 0.05), al[1]] : [(s % 2 ? 1 : -1) * 2.4, 0.6];
          c.fase = i;
          c.dif = 'facil';
          c.comeca('fases');
          let t = 0;
          while (t < 24 && c.e.modo === 'jogo') {
            auto(i);
            c.passo(1 / 60);
            t += 1 / 60;
            if (c.e.P && c.e.P.res) break;
          }
          if (c.e.P.res === 'gol') return [s, A];
        }
        return null;
      } finally {
        Cena.desenha = D;
      }
    },
    [fase, alvo[fase]],
  );
  console.log('semente', JSON.stringify(ach));
  if (!ach) {
    await b.close();
    return;
  }
  await p.evaluate(
    ([i, s, al]) => {
      window.ct = 0;
      window.A = al;
      semente(s * 7919);
      const c = __c9;
      c.fase = i;
      c.dif = 'facil';
      c.comeca('fases');
    },
    [fase, ach[0], ach[1]],
  );
  const f = spawn('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-f',
    'image2pipe',
    '-framerate',
    '30',
    '-i',
    '-',
    '-c:v',
    'libx264',
    '-crf',
    '17',
    '-pix_fmt',
    'yuv420p',
    '-vf',
    'scale=trunc(iw/2)*2:trunc(ih/2)*2',
    `c/r20_${fase}.mp4`,
  ]);
  let n = 0,
    L = [],
    u = '';
  const t0 = Date.now();
  for (; n < 750; n++) {
    const [d, m, est] = await p.evaluate((i) => {
      const c = __c9;
      for (let k = 0; k < 2; k++) {
        auto(i);
        c.passo(1 / 60);
      }
      c.desenha();
      const a = document.getElementById('tela'),
        b = window.__cc || (window.__cc = document.createElement('canvas'));
      b.width = a.width;
      b.height = a.height;
      const x = b.getContext('2d');
      x.drawImage(a, 0, 0);
      x.drawImage(document.getElementById('guia'), 0, 0, b.width, b.height);
      return [b.toDataURL('image/jpeg', 0.9), c.e.modo, c.e.est];
    }, fase);
    if (m !== 'jogo' || est === 'replay') break;
    if (est !== u) {
      L.push(`${est}:${(n / 30).toFixed(2)}`);
      u = est;
    }
    f.stdin.write(Buffer.from(d.split(',')[1], 'base64'));
  }
  f.stdin.end();
  await new Promise((r) => f.on('close', r));
  console.log(fase, n, 'q', ((Date.now() - t0) / n) | 0, 'ms', L.join(' '));
  await b.close();
})();
