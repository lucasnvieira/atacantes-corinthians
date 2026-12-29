/* a mão do goleiro encontra a bola? Cobra vários pênaltis e mede, nos que ele defende, a menor distância entre a mão e a superfície da bola e quando ela acontece. Uso: node defesa.js [pasta] [cobranças] [semente] */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const [, , pasta = require('path').resolve(__dirname, '../docs'), N = '40', S = '7'] = process.argv;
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
    p = await b.newPage({ viewport: { width: 480, height: 320 } });
  p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 300)));
  await p.addInitScript(() => {
    window.__parado = true;
  });
  await p.goto('file://' + pasta + '/index.html');
  await p.waitForTimeout(400);
  console.log(
    JSON.stringify(
      await p.evaluate(
        ([N, S]) => {
          let s = S;
          Math.random = () => {
            s = (s * 48271) % 2147483647;
            return s / 2147483647;
          };
          const c = __c9,
            R = {},
            D = [];
          c.dif = 'normal';
          let F;
          Cena.desenha = (f) => {
            F = f;
          };
          for (let i = 0; i < N; i++) {
            c.comeca('serie', 1);
            let H = [],
              chutou = 0,
              fim = 0;
            const gx = ((i % 8) - 3.5) * 0.85,
              gy = [0.25, 0.9, 1.6][i % 3];
            for (let n = 0; n < 6000; n++) {
              const e = c.e;
              if (e.est === 'mira' && e.te > 0.5 && !chutou) {
                c.chutar([gx, gy], 0.7, 0.05);
                chutou = 1;
              }
              c.passo(c.e.J && !c.e.P.res ? 1 / 960 : 1 / 120);
              const J = c.e.J;
              if (J) {
                c.desenha();
                const g = F.bonecos.find((x) => /cassio|^g/i.test(x[0]));
                const bo = F.bola || J.p;
                if (g && bo) {
                  const o = g[1],
                    sg = (A, B, r) => {
                      const v = B.map((x, j) => x - A[j]),
                        w = bo.map((x, j) => x - A[j]),
                        t = Math.max(
                          0,
                          Math.min(1, v.reduce((q, x, j) => q + x * w[j], 0) / v.reduce((q, x) => q + x * x, 1e-9)),
                        );
                      return Math.hypot(...A.map((x, j) => x + v[j] * t - bo[j])) - r - 0.11;
                    },
                    ponta = (l) => {
                      const d = o['ma' + l].map((v, j) => v - o['co' + l][j]),
                        k = Math.hypot(...d);
                      return o['ma' + l].map((v, j) => v + (d[j] / k) * 0.19);
                    },
                    m = Math.min(...['E', 'D'].map((l) => sg(o['ma' + l], ponta(l), 0.03))),
                    cp = Math.min(
                      sg(o.q, o.peito, 0.16),
                      ...['E', 'D'].flatMap((l) => [
                        sg(o['om' + l], o['co' + l], 0.05),
                        sg(o['co' + l], o['ma' + l], 0.045),
                        sg(o['qd' + l], o['jo' + l], 0.08),
                        sg(o['jo' + l], o['to' + l], 0.055),
                      ]),
                    );
                  H.push([J.t, Math.max(0, m), Math.max(0, cp)]);
                }
              }
              if (c.e.P.res) {
                if (++fim > 12) break;
              }
            }
            const res = c.e.P.res || '?';
            R[res] = (R[res] || 0) + 1;
            if (res === 'defesa' && H.length) {
              const m = H.reduce((a, x) => (x[1] < a[1] ? x : a));
              const q = H.reduce((a, x) => (x[2] < a[2] ? x : a));
              D.push([+(m[1] * 100).toFixed(1), +(q[2] * 100).toFixed(1)]);
            }
          }
          return { R, mao_e_corpo_cm: D.sort((a, b) => a[0] - b[0]) };
        },
        [+N, +S],
      ),
    ),
  );
  await b.close();
})();
