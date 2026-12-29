const PAGINA = process.env.JOGO || 'file://' + require('path').resolve(__dirname, '../docs/index.html');
/* distância entre a bola e o corpo (pé, cabeça ou mão) no instante do contato, com o corpo que aparece na tela */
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
  const p = await b.newPage({ viewport: { width: 640, height: 420 } });
  p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 300)));
  await p.addInitScript(() => {
    window.__parado = true;
  });
  await p.goto(PAGINA);
  await p.waitForTimeout(500);
  for (const i of process.argv[2].split(',').map(Number))
    for (const sem of [1, 0])
      console.log(
        i,
        sem ? 'sem' : 'com',
        await p.evaluate(
          ([i, sem]) => {
            window.__semPe = sem;
            Cena.desenha = (f) => {
              window.F = f;
            };
            let s = 7;
            Math.random = () => {
              s = (s * 48271) % 2147483647;
              return s / 2147483647;
            };
            const c = __c9;
            c.fase = i;
            c.dif = 'facil';
            c.comeca('fases');
            for (let n = 0; n < 60 * 16; n++) {
              const e = c.e;
              if (c.lan && !c.lan.res && c.lan.t > 0.8 && Math.abs(c.lan.z - 12.6) < (window.erraPasse || 1)) c.lanca();
              if (e.est === 'conduz') {
                const C = e.C;
                if (!C.dono) C.alvo = C.t < C.d.T ? C.d.para : [C.b[0], C.b[2]];
                else {
                  const D = C.def.filter((m) => !m.ton)[0],
                    z = D && D.p[0] > C.p[0] ? -1 : 1;
                  C.alvo =
                    C.td > 0.35 && D && Math.hypot(D.p[0] - C.p[0], D.p[1] - C.p[1]) < (i == 3 ? 99 : 2.6)
                      ? [C.p[0] + z * 4, C.p[1] - (i == 3 ? 1.2 : 2)]
                      : [C.p[0] * 0.7, C.p[1] - 4];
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
              const a = c.e.est;
              c.passo(1 / 60);
              c.desenha();
              if (a !== 'voo' && c.e.est === 'voo') {
                const o = F.bonecos[0][1],
                  b = [c.e.q.x, c.e.q.hc, c.e.q.z],
                  d = (n) => Math.hypot(...o[n].map((v, j) => v - b[j])).toFixed(2);
                return `pé ${Math.min(d('toE'), d('toD'))} cabeça ${d('cab')} mão ${Math.min(d('maD'), d('maE'))}`;
              }
            }
          },
          [i, sem],
        ),
      );
  await b.close();
})();
