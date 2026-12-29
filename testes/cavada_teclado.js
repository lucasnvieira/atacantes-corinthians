const PAGINA = process.env.JOGO || 'file://' + require('path').resolve(__dirname, '../docs/index.html');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
(async () => {
  const b = await chromium.launch({
      executablePath: process.env.CHROME || undefined,
      args: ['--no-sandbox', '--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    }),
    p = await b.newPage({ viewport: { width: 640, height: 400 } });
  p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 400)));
  await p.addInitScript(() => {
    window.__parado = true;
  });
  await p.goto(PAGINA);
  await p.waitForTimeout(300);
  const an = (n, ate) =>
    p.evaluate(
      ([n, ate]) => {
        const c = __c9;
        for (let i = 0; i < n; i++) {
          c.passo(1 / 60);
          if (ate && c.e.est !== ate) break;
        }
        return [c.e.est, c.e.P && c.e.P.res];
      },
      [n, ate],
    );
  for (const dif of ['facil', 'normal', 'dificil']) {
    const r = {};
    for (let k = 0; k < 8; k++) {
      await p.evaluate((d) => {
        __c9.fase = 3;
        __c9.dif = d;
        __c9.comeca('fases');
      }, dif);
      await an(120);
      await p.keyboard.down('ArrowUp');
      await p.keyboard.down('ArrowLeft');
      let s = await an(400, 'conduz');
      await p.keyboard.up('ArrowUp');
      await p.keyboard.up('ArrowLeft');
      if (s[0] !== 'mira') {
        r[s.join()] = (r[s.join()] || 0) + 1;
        continue;
      }
      await an(10);
      for (const t of ['ArrowDown', 'ArrowUp', ' ']) {
        await p.keyboard.down(t);
        await an(6);
        await p.keyboard.up(t);
        await an(6);
      }
      for (let i = 0; i < 12 && !s[1]; i++) s = await an(30);
      r[s[1]] = (r[s[1]] || 0) + 1;
    }
    console.log(dif, JSON.stringify(r));
  }
  await b.close();
})();
