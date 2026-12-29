/* maiores saltos de cada junta entre dois quadros (60 por segundo) no pênalti inteiro, por momento do lance: node penalti_saltos.js [pasta] */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const pasta = process.argv[2] || require('path').resolve(__dirname, '../docs');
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
    }),
    p = await b.newPage({ viewport: { width: 640, height: 420 } });
  p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 300)));
  await p.addInitScript(() => {
    window.__parado = true;
  });
  await p.goto(`file://${pasta}/index.html`);
  await p.waitForTimeout(400);
  console.log(
    JSON.stringify(
      await p.evaluate(() => {
        Cena.desenha = (f) => {
          window.F = f;
        };
        let s = 7;
        Math.random = () => {
          s = (s * 48271) % 2147483647;
          return s / 2147483647;
        };
        const c = __c9,
          R = {},
          N = ['q', 'cab', 'maE', 'maD', 'coE', 'coD', 'joE', 'joD', 'toE', 'toD'];
        c.dif = 'facil';
        c.comeca('serie', 1);
        let a = null,
          v = null,
          ea = '',
          nan = 0;
        for (let n = 0; n < 60 * 45 && c.e.modo === 'jogo'; n++) {
          const e = c.e;
          if (e.est === 'mira' && e.te > 0.5) c.chutar([((n % 3) - 1) * 2.6, 0.5 + (n % 2)], 0.75, 0.2);
          c.passo(1 / 60);
          if (!c.e.P) break;
          c.desenha();
          const B = F.bonecos[0],
            o = B[1],
            m = c.e.est;
          for (const j of N) if (!o[j].every(Number.isFinite)) nan++;
          if (a && ea === B[0]) {
            const w = {};
            for (const j of N) {
              w[j] = o[j].map((x, i) => x - a[j][i]);
              if (v) {
                /* aceleração: diferença entre dois passos seguidos */ const d = Math.hypot(...w[j].map((x, i) => x - v[j][i]));
                const k = (R[m] ||= {});
                if (!k[j] || d > k[j]) k[j] = +d.toFixed(3);
              }
            }
            v = w;
          } else v = null;
          a = {};
          for (const j of N) a[j] = [...o[j]];
          ea = B[0];
        }
        return { ...R, nan };
      }),
      null,
      0,
    ).replace(/\},/g, '},\n'),
  );
  await b.close();
})();
