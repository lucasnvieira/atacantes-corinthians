const PAGINA = process.env.JOGO || 'file://' + require('path').resolve(__dirname, '../docs/index.html');
/* passe por tempo nas quatro fases: toque na hora, espaço na hora, toque cedo e nada. node modos.js */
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
    [2, 4, 7, 9].map(async (f) => {
      const p = await b.newPage({ viewport: { width: 390, height: 700 } });
      p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 300)));
      await p.addInitScript(() => {
        window.__parado = true;
      });
      await p.goto(PAGINA);
      await p.waitForTimeout(400);
      console.log(
        'fase',
        f + 1,
        JSON.stringify(
          await p.evaluate((f) => {
            Cena.desenha = () => {};
            const c = __c9,
              cv = document.getElementById('tela'),
              S = {};
            let s = 5;
            Math.random = () => {
              s = (s * 48271) % 2147483647;
              return s / 2147483647;
            };
            for (const dif of ['facil', 'normal', 'dificil'])
              for (const modo of ['toque', 'espaco', 'cedo', 'nada']) {
                c.fase = f;
                c.dif = dif;
                c.comeca('fases');
                let fez = 0,
                  r = '?',
                  res = null,
                  tm = 0;
                for (let i = 0; i < 60 * 30; i++) {
                  const e = c.e,
                    l = c.lan;
                  if (l && !l.res) {
                    tm += 1 / 60;
                    if (!fez && (modo === 'cedo' ? l.t > 0.2 : l.t > 0.5 && l.d < 0.35) && modo !== 'nada') {
                      fez = 1;
                      if (modo === 'espaco') dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
                      else {
                        const q = cv.getBoundingClientRect();
                        cv.dispatchEvent(
                          new PointerEvent('pointerdown', {
                            clientX: q.left + q.width / 2,
                            clientY: q.top + q.height / 2,
                            pointerId: 1,
                            bubbles: true,
                            cancelable: true,
                            button: 0,
                          }),
                        );
                      }
                    }
                  }
                  if (l && l.res) res = l.res;
                  if (e.est === 'mira') {
                    r = 'chega ao chute';
                    break;
                  }
                  if (e.est === 'fim-lance') {
                    r = 'perdeu: ' + e.P.res;
                    break;
                  }
                  c.passo(1 / 60);
                }
                S[dif + ' ' + modo] = [typeof res === 'object' ? JSON.stringify(res) : res, r, +tm.toFixed(1)].join(' | ');
              }
            return S;
          }, f),
          null,
          1,
        ),
      );
      await p.close();
    }),
  );
  await b.close();
})();
