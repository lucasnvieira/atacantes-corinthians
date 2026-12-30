/* Confere a pasta pronta para o Pages, servida em /camisa9/: nada quebrado, nada pedido a outros sites, fonte local e a partida abre.
   Uso: node testa_camisa9.js <pasta> [captura.png] */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'),
  fs = require('fs'),
  path = require('path');
const D = path.resolve(process.argv[2]);
const tipo = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
};

const s = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split(/[?#]/)[0]);
  if (!u.startsWith('/camisa9/')) {
    r.writeHead(404);
    return r.end();
  }
  const f = path.join(D, u.slice(9) || 'index.html');
  if (!f.startsWith(D) || !fs.existsSync(f)) {
    r.writeHead(404);
    return r.end();
  }
  r.writeHead(200, { 'content-type': tipo[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});

s.listen(0, async () => {
  const B = `http://127.0.0.1:${s.address().port}/camisa9/`,
    erros = [];
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  for (const pg of ['', 'index_en.html', 'bola.html', 'bola_en.html']) {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    p.on('pageerror', (e) => erros.push(pg + ' erro: ' + e.message));
    p.on('response', (r) => {
      if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) erros.push(pg + ' ' + r.status() + ' ' + r.url());
    });
    p.on('request', (r) => {
      if (!r.url().startsWith(B) && !/^(data|blob):/.test(r.url()) && !r.url().endsWith('favicon.ico'))
        erros.push(pg + ' pedido externo ' + r.url());
    });
    await p.goto(B + pg);
    await p.waitForTimeout(2500);
    if (!(await p.evaluate(() => [...document.fonts].some((f) => f.status === 'loaded')))) erros.push(pg + ' fonte não carregou');
    for (const im of await p.$$('img')) await im.scrollIntoViewIfNeeded().catch(() => {});
    await p.waitForTimeout(400);
    const q = await p.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
    if (q.length) erros.push('imagens ' + q);
    if (!pg) {
      await p.evaluate(() => scrollTo(0, 0));
      await (await p.$('.acoes .sim')).click();
      await p.waitForTimeout(3000);
      if (process.argv[3]) await p.screenshot({ path: process.argv[3] });
    }
    await p.close();
  }
  await b.close();
  s.close();
  console.log(erros.length ? erros.join('\n') : 'tudo certo');
  process.exit(erros.length ? 1 : 0);
});
