const PAGINA = process.env.JOGO || 'file://' + require('path').resolve(__dirname, '../docs/index.html');
// joga a fase 8 só com o teclado e fotografa a tela. node teclas.js <fase>
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
(async () => {
  const fase = +(process.argv[2] || 8);
  const b = await chromium.launch({
      executablePath: process.env.CHROME || undefined,
      args: ['--no-sandbox', '--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    }),
    p = await b.newPage({ viewport: { width: 1100, height: 680 } });
  p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 400)));
  await p.addInitScript(() => {
    window.__parado = true;
  });
  await p.goto(PAGINA);
  await p.waitForTimeout(500);
  const anda = (n, ate) =>
    p.evaluate(
      ([n, ate]) => {
        const c = __c9;
        for (let i = 0; i < n; i++) {
          c.passo(1 / 60);
          if (ate && c.e.est !== ate) break;
        }
        c.desenha();
        return [
          c.e.est,
          c.e.P && c.e.P.res,
          document.getElementById('teclas').textContent,
          document.getElementById('fase').textContent,
        ];
      },
      [n, ate],
    );
  if (fase === 8) {
    await p.evaluate(() => __c9.desenha());
    await p.screenshot({ path: `${require('os').tmpdir()}/t_menu.png` });
  }
  const R = {};
  for (const teclas of [['ArrowUp'], ['ArrowUp', 'ArrowLeft'], []]) {
    let ok = 0,
      s;
    for (let k = 0; k < 4; k++) {
      await p.evaluate((f) => {
        __c9.fase = f;
        __c9.dif = 'normal';
        __c9.comeca('fases');
      }, fase);
      await anda(110);
      for (const t of teclas) await p.keyboard.down(t);
      s = await anda(400, 'conduz');
      for (const t of teclas) await p.keyboard.up(t);
      if (s[0] === 'mira') {
        ok++;
        if (!R.foto) {
          R.foto = 1;
          await p.keyboard.down('ArrowRight');
          await anda(20);
          await p.keyboard.up('ArrowRight');
          await p.keyboard.down(' ');
          await anda(24);
          await p.screenshot({ path: `${require('os').tmpdir()}/t_mira${fase}.png` });
          await p.keyboard.up(' ');
          s = await anda(300, 'corre');
          s = await anda(200, 'voo');
        }
      }
    }
    console.log(teclas.join('+') || 'nada', ok + '/4', JSON.stringify(s));
  }
  await b.close();
})();
