const PAGINA = process.env.JOGO || 'file://' + require('path').resolve(__dirname, '../docs/index.html');
/* taxa de sucesso de um jogador automático simples nas fases com movimento */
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
  await Promise.all(
    (process.argv[2] || '3,8')
      .split(',')
      .map(Number)
      .map(async (a) => {
        const p = await b.newPage({ viewport: { width: 900, height: 560 } });
        p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 400)));
        await p.addInitScript(() => {
          window.__parado = true;
        });
        await p.goto(PAGINA);
        await p.waitForTimeout(800);
        for (const d of ['facil', 'normal', 'dificil'])
          console.log(
            a,
            d,
            await p.evaluate(
              ([a, d]) => {
                const c = __c9;
                c.dif = d;
                const R = {};
                const n = (k) => (R[k] = (R[k] || 0) + 1);
                for (let j = 0; j < 30; j++) {
                  c.fase = a;
                  c.comeca('fases');
                  let i = 0;
                  const lado = Math.sign(c.e.C.d.para[0]) || 1,
                    at = 0.15 + 0.25 * Math.random();
                  let f = 0,
                    ang = 0;
                  while (c.e.est === 'conduz' && i++ < 900) {
                    const C = c.e.C;
                    if (!(i % Math.round(at * 60))) f = (Math.random() - 0.5) * 1.2;
                    if (!C.dono)
                      C.alvo =
                        C.t < at
                          ? null
                          : [C.t < C.d.T ? C.d.para[0] + f * 0.4 : C.b[0], C.t < C.d.T ? C.d.para[1] + f * 0.4 : C.b[2]];
                    else {
                      const m = C.def
                          .filter((m) => !m.ton)
                          .sort(
                            (x, y) => Math.hypot(x.p[0] - C.p[0], x.p[1] - C.p[1]) - Math.hypot(y.p[0] - C.p[0], y.p[1] - C.p[1]),
                          )[0],
                        dd = m ? Math.hypot(m.p[0] - C.p[0], m.p[1] - C.p[1]) : 9;
                      const s = m && m.p[0] > C.p[0] ? -1 : 1;
                      C.alvo = C.td > 0.35 && dd < 2.4 ? [C.p[0] + s * 4, C.p[1] - 1.2] : [C.p[0] * 0.7, C.p[1] - 4];
                      if (
                        (C.b[2] < (a === 1 ? 12.5 : 14.5) && (a === 8 || a === 1)) ||
                        (a === 3 && C.driblou && C.b[2] < 18) ||
                        C.b[2] - C.gk[1] < 4.6
                      ) {
                        c.miraCena();
                      }
                    }
                    (c.e.C && c.e.C.duelo && c.e.C.duelo.ok && c.tentaCorte(), c.passo(1 / 60));
                  }
                  if (c.e.est !== 'mira') {
                    n(c.e.P.res + (c.e.C.driblou ? '_dep' : '') + ' td' + Math.round((c.e.C.td || 0) * 2) / 2);
                    continue;
                  }
                  n(c.e.C.driblou ? 'mirou+drible' : 'mirou');
                }
                return JSON.stringify(R);
              },
              [a, d],
            ),
          );
      }),
  );
  await b.close();
})();
