/* quantos jogadores diferentes passam pelo marcador: varia a distância, o ângulo e o lado do corte. node dribla.js [pasta] [fases] */
const [, , PASTA = require('path').resolve(__dirname, '../docs'), FS = '1,3,8'] = process.argv;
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
    FS.split(',').map(async (fase) => {
      const p = await b.newPage({ viewport: { width: 400, height: 240 } });
      p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 300)));
      await p.addInitScript(() => {
        window.__parado = true;
      });
      await p.goto('file://' + PASTA + '/index.html');
      await p.waitForTimeout(400);
      console.log(
        PASTA,
        'fase',
        +fase + 1,
        JSON.stringify(
          await p.evaluate((fase) => {
            const c = __c9,
              S = {};
            Cena.desenha = () => {};
            for (const dif of ['facil', 'normal', 'dificil']) {
              let ok = 0,
                n = 0;
              const M = {};
              for (const LD of [1.6, 2.2, 2.8, 3.4])
                for (const A of [50, 80])
                  for (const lado of ['longe', 'dentro'])
                    for (const volta of [0.35, 0.7]) {
                      c.fase = fase;
                      c.dif = dif;
                      c.comeca('fases');
                      let r = null,
                        H = null,
                        tc = 0;
                      for (let i = 0; i < 60 * 14 && !r; i++) {
                        const e = c.e;
                        if (e.est === 'conduz') {
                          const C = e.C;
                          if (!C.dono) C.alvo = C.t < C.d.T ? C.d.para : [C.b[0], C.b[2]];
                          else {
                            const gol = Math.atan2(C.p[0] * 0.35 - C.p[0], -C.p[1]);
                            const m = C.def
                              .filter((m) => !m.ton && m.p[1] < C.p[1] + 1.5)
                              .map((m) => [Math.hypot(m.p[0] - C.p[0], m.p[1] - C.p[1]), m])
                              .sort((a, b) => a[0] - b[0])[0];
                            tc -= 1 / 60;
                            if (tc <= 0) H = null;
                            if (!H && m && m[0] < LD && C.td > 0.25) {
                              const s = lado === 'longe' ? (m[1].p[0] > C.p[0] ? -1 : 1) : C.p[0] > 0 ? -1 : 1;
                              const a = gol - ((s * A * Math.PI) / 180) * -1 * -1;
                              H = [
                                Math.sin(Math.PI) * 0 +
                                  s * Math.sin((A * Math.PI) / 180) +
                                  Math.sin(gol) * Math.cos((A * Math.PI) / 180),
                                Math.cos(gol) * Math.cos((A * Math.PI) / 180),
                              ];
                              tc = volta;
                            }
                            const d = H || [Math.sin(gol), Math.cos(gol)];
                            C.alvo = [C.p[0] + d[0] * 4, C.p[1] + d[1] * 4];
                            if (C.b[2] < 15 || (C.driblou && C.b[2] < 18) || C.b[2] - C.gk[1] < 4.6) c.miraCena();
                          }
                        } else if (e.est === 'mira') r = 'chuta';
                        if (!r) {
                          c.passo(1 / 60);
                          if (c.e.est === 'fim-lance' || c.e.modo !== 'jogo') r = (c.e.P && c.e.P.res) || 'fim';
                        }
                      }
                      n++;
                      if (r === 'chuta') ok++;
                      else M[r] = (M[r] || 0) + 1;
                    }
              S[dif] =
                Math.round((100 * ok) / n) +
                '% ' +
                Object.entries(M)
                  .map((a) => a.join(' '))
                  .join(', ');
            }
            return S;
          }, +fase),
        ),
      );
      await p.close();
    }),
  );
  await b.close();
})();
