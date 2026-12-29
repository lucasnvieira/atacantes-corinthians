/* Joga as fases e os modos na versão em inglês e junta tudo que aparece na tela, para achar português esquecido. Uso: node jogo_en.js <página> <fase inicial> <fase final> (10 = desafio, 11 = treino) */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const [, , U, A, B] = process.argv;
(async () => {
  const n = await chromium.launch({ executablePath: process.env.CHROME || undefined }),
    p = await n.newPage({ viewport: { width: 800, height: 500 } }),
    er = [];
  p.on('pageerror', (e) => er.push(e.message));
  await p.addInitScript(() => {
    const S = (window.VISTO = new Set()),
      g = (t) => {
        t = String(t).replace(/\s+/g, ' ').trim();
        if (/[a-zà-ú]{2}/i.test(t)) S.add(t);
      };
    for (const f of ['fillText', 'strokeText']) {
      const o = CanvasRenderingContext2D.prototype[f];
      CanvasRenderingContext2D.prototype[f] = function (t, ...a) {
        g('▣ ' + t);
        return o.call(this, t, ...a);
      };
    }
    new MutationObserver((m) => {
      for (const x of m) {
        const e = x.target.nodeType === 3 ? x.target.parentElement : x.target;
        if (e && e.closest?.('#jogo') && !e.closest('script')) g(e.textContent);
      }
    }).observe(document, { subtree: true, childList: true, characterData: true });
  });
  await p.goto('file://' + require('path').resolve(U));
  await p.waitForFunction(() => document.getElementById('nome').textContent, null, { timeout: 40000 });
  await p
    .evaluate(() => {
      const o = requestAnimationFrame;
      Cena.qualidade?.(0);
    })
    .catch(() => {});
  for (let i = +A; i <= +B; i++) {
    await p.evaluate((i) => {
      const c = (q) => document.querySelector(q).click();
      if (i < 10) {
        c('#abrefases');
        c(`#grade [data-i="${i}"]`);
        c('#ij');
      } else c(i === 10 ? '#jogar' : '#treinar');
    }, i);
    for (let k = 0; k < 9; k++) {
      await p.keyboard.down(['ArrowUp', 'ArrowRight', 'ArrowLeft'][k % 3]);
      await p.waitForTimeout(350);
      await p.keyboard.up(['ArrowUp', 'ArrowRight', 'ArrowLeft'][k % 3]);
      await p.keyboard.down('Space');
      await p.waitForTimeout(500);
      await p.keyboard.up('Space');
    }
    await p.evaluate(() => {
      const s = document.querySelector('#sair');
      s.click();
    });
    await p.waitForTimeout(300);
  }
  const v = await p.evaluate(() => [...VISTO]);
  console.log(JSON.stringify({ er, v }));
  await n.close();
})();
