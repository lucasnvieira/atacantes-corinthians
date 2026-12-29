const PAGINA = process.env.JOGO || 'file://' + require('path').resolve(__dirname, '../docs/index.html');
// tempo para mirar, resultado e continuidade em várias tentativas
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
(async () => {
  const b = await chromium.launch({
      executablePath: process.env.CHROME || undefined,
      args: ['--no-sandbox', '--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    }),
    p = await b.newPage({ viewport: { width: 900, height: 600 } });
  p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 400)));
  await p.addInitScript(() => {
    window.__parado = true;
  });
  await p.goto(PAGINA);
  await p.waitForTimeout(400);
  console.log(
    await p.evaluate(() => {
      const N = 120,
        c = __c9,
        out = [];
      Cena.desenha = () => {};
      let s = 7;
      Math.random = () => {
        s = (s * 48271) % 2147483647;
        return s / 2147483647;
      };
      for (const dif of ['facil', 'normal', 'dificil']) {
        const R = {};
        let tm = [],
          vmin = 99,
          qz = [],
          dg = [];
        for (let i = 0; i < 26; i++) {
          c.dif = dif;
          c.fase = 8;
          c.comeca('fases');
          const esp = i < 2 ? 99 : 0.5 + (i % 5) * 0.4;
          let tMira = 0,
            fim = '';
          for (let n = 0; n < N * 20; n++) {
            const e = c.e;
            if (e.est === 'conduz' && !e.C.dono) e.C.alvo = e.C.d.para;
            if (e.est === 'mira') {
              tMira += 1 / N;
              if (e.te > 0.5) vmin = Math.min(vmin, e.C.sp);
              if (e.te > esp) c.chutar([(i % 2 ? 1 : -1) * (2.4 + (i % 3) * 0.4), 0.4], 0.8, 0);
            }
            const a = e.est;
            c.passo(1 / N);
            if (a !== 'voo' && c.e.est === 'voo') {
              const E = c.e;
              qz.push(E.q.z);
              dg.push(Math.hypot(E.q.x - E.q.gx, E.q.z - E.q.gz));
            }
            if (c.e.est === 'fim-lance') {
              fim = c.e.P.res;
              break;
            }
          }
          if (i < 2) tm.push(tMira.toFixed(2));
          else R[fim] = (R[fim] || 0) + 1;
          if (i < 2) R['sem chutar: ' + fim] = 1;
        }
        out.push(
          dif +
            ' tempo de mira ' +
            tm +
            ' | ' +
            JSON.stringify(R) +
            ' | menor velocidade na mira ' +
            vmin.toFixed(1) +
            ' | chute de z ' +
            Math.min(...qz).toFixed(1) +
            ' a ' +
            Math.max(...qz).toFixed(1) +
            ' | goleiro a ' +
            Math.min(...dg).toFixed(1) +
            ' a ' +
            Math.max(...dg).toFixed(1),
        );
      }
      return out.join('\n');
    }),
  );
  await b.close();
})();
