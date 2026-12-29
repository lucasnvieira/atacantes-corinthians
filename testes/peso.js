const PAGINA = process.env.JOGO || 'file://' + require('path').resolve(__dirname, '../docs/index.html');
/* pico de desenho por fase, da abertura à comemoração: node peso.js <fases> */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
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
  for (const i of process.argv[2].split(',').map(Number)) {
    const p = await b.newPage({ viewport: { width: i % 2 ? 900 : 390, height: i % 2 ? 506 : 700 } });
    p.on('pageerror', (e) => console.log('ERRO', i, e.stack.slice(0, 300)));
    await p.addInitScript(() => {
      window.__parado = true;
    });
    await p.goto(PAGINA);
    await p.waitForTimeout(500);
    const r = await p.evaluate((i) => {
      const c = __c9;
      c.fase = i;
      c.dif = 'facil';
      c.comeca('fases');
      let M = {},
        t = 0;
      const m = () => {
        const x = Cena.conta(c.desenha),
          k = c.e.est,
          a = (M[k] ||= [0, 0]);
        a[0] = Math.max(a[0], x.calls);
        a[1] = Math.max(a[1], (x.triangles / 1e3) | 0);
      };
      for (let n = 0; n < 60 * 16 && c.e.modo === 'jogo'; n++) {
        const e = c.e;
        if (e.est === 'conduz') {
          const C = e.C;
          if (!C.dono) C.alvo = C.t < C.d.T ? C.d.para : [C.b[0], C.b[2]];
          else {
            const D = C.def.filter((m) => !m.ton)[0],
              s = D && D.p[0] > C.p[0] ? -1 : 1;
            C.alvo = C.td > 0.35 ? [C.p[0] + s * 4, C.p[1] - 1.2] : [C.p[0] * 0.7, C.p[1] - 4];
            if (
              (C.b[2] < (i == 1 ? 12.5 : 14.5) && (i == 8 || i == 1)) ||
              (i == 3 && C.driblou && C.b[2] < 18) ||
              C.b[2] - C.gk[1] < 4.6
            )
              c.miraCena();
          }
        } else if (e.est === 'mira') {
          const q = e.q;
          if (q.parada ? e.te > 0.6 : e.rolou >= q.passa / 2 - 0.15)
            c.chutar([q.x > 0 ? -2.5 : 2.5, q.passe === 2 ? 1.2 : 0.5], 0.75, 0.2);
        }
        (c.e.C && c.e.C.duelo && c.e.C.duelo.ok && c.tentaCorte(), c.passo(1 / 60));
        if (n % 40 === 5) m();
      }
      return JSON.stringify(M);
    }, i);
    console.log(i, r);
    await p.close();
  }
  await b.close();
})();
