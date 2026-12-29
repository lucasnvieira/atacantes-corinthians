const PAGINA = process.env.JOGO || 'file://' + require('path').resolve(__dirname, '../docs/index.html');
/* maiores saltos de junta entre dois quadros (m em 1/60 s), por jogador e estado */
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
    console.log(
      i,
      await p.evaluate((i) => {
        if (!window.__d) {
          window.__d = 1;
          Cena.desenha = (f) => {
            window.F = f;
          };
        }
        let s = 7;
        Math.random = () => {
          s = (s * 48271) % 2147483647;
          return s / 2147483647;
        };
        const c = __c9;
        c.fase = i;
        c.dif = 'facil';
        c.comeca('fases');
        let ant = {},
          R = {},
          pe = '';
        for (let n = 0; n < 60 * 16 && c.e.modo === 'jogo'; n++) {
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
          c.passo(1 / 60);
          c.desenha();
          const est = c.e.est;
          for (const [k, o] of F.bonecos) {
            const a = ant[k];
            if (a)
              for (const j of ['q', 'cab', 'maE', 'maD', 'toE', 'toD']) {
                const d = Math.hypot(...o[j].map((v, x) => v - a[j][x]));
                if (d > 0.33) {
                  const ch = k.split('#').slice(0, 2).join('#') + ' ' + pe + '>' + est;
                  if (!R[ch] || R[ch][0] < d) R[ch] = [+d.toFixed(2), j, +(n / 60).toFixed(2)];
                }
              }
            ant[k] = Object.fromEntries(['q', 'cab', 'maE', 'maD', 'toE', 'toD'].map((j) => [j, [...o[j]]]));
          }
          for (const k in ant) if (!F.bonecos.some((b) => b[0] === k)) delete ant[k];
          pe = est;
        }
        return Object.entries(R)
          .map(([k, v]) => k + ' ' + v.join(' '))
          .join(' | ');
      }, i),
    );
  await b.close();
})();
