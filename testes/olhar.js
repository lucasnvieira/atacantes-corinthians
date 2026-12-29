/* para onde o cobrador do pênalti olha e se o corpo dá trancos. Uso: node olhar.js [pasta do jogo]
   corrida = maior ângulo entre o olhar e a bola do início da corrida até o toque (graus); depois = o mesmo, de 0,3 a 0,9 s depois do toque;
   peito = ângulo do peito com o gol 0,6 s depois do toque; pico = maior velocidade do quadril (m/s); tranco = maior mudança de velocidade do quadril em 1/60 s (m/s) */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'),
  pasta = process.argv[2] || require('path').resolve(__dirname, '../docs');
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
  p.on('pageerror', (e) => console.error('ERRO', e.stack.slice(0, 300)));
  await p.addInitScript(() => {
    window.__parado = true;
  });
  await p.goto('file://' + pasta + '/index.html');
  await p.waitForTimeout(500);
  console.log(
    JSON.stringify(
      await p.evaluate(() => {
        let F,
          a = null,
          va = null,
          s = 7;
        Math.random = () => {
          s = (s * 48271) % 2147483647;
          return s / 2147483647;
        };
        Cena.desenha = (f) => {
          F = f;
        };
        const c = __c9,
          R = { corrida: 0, depois: 0, peito: null, pico: 0, tranco: 0 },
          rumo = (v) => Math.atan2(v[0], -v[2]),
          dif = (x, y) => (Math.abs(Math.atan2(Math.sin(x - y), Math.cos(x - y))) * 180) / Math.PI;
        c.dif = 'facil';
        c.comeca('serie', 1);
        for (let n = 0; n < 60 * 12; n++) {
          const e = c.e;
          if (e.est === 'mira' && e.te > 0.7) c.chutar([2.5, 0.5], 0.75, 0.2);
          c.passo(1 / 60);
          const t = c.e.est === 'corre' || c.e.J ? c.cena() : -9;
          if (t < -2) continue;
          if (t > 0.95) break;
          c.desenha();
          const o = F.bonecos[0][1],
            g = dif(rumo(o.olhar), rumo([F.bola[0] - o.cab[0], 0, F.bola[2] - o.cab[2]]));
          if (t > -0.7 && t < -0.02) R.corrida = Math.max(R.corrida, g);
          if (t > 0.3 && t < 0.9) R.depois = Math.max(R.depois, g);
          if (R.peito === null && t >= 0.6) R.peito = dif(rumo(o.F), 0);
          if (a && t > a.t + 0.001 && t < 0.6) {
            const v = Math.hypot(o.q[0] - a.q[0], o.q[2] - a.q[2]) / (t - a.t);
            R.pico = Math.max(R.pico, v);
            if (va !== null && t < -0.02) R.tranco = Math.max(R.tranco, Math.abs(v - va));
            va = v;
          }
          if (!a || t > a.t) a = { t, q: [...o.q] };
        }
        for (const k in R) R[k] = +R[k].toFixed(1);
        return R;
      }),
    ),
  );
  await b.close();
})();
