/* a camisa pisca? Mede o brilho das costas do cobrador, quadro a quadro, com qualidade cheia (0) e reduzida (1 e 2). Uso: node pisca.js [pasta do jogo]
   vaivem = quanto o brilho sobe e desce de um quadro para o outro, em pontos de 0 a 255 (média e pior); até 1 de média ninguém vê */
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
  });
  await Promise.all(
    [0, 1, 2].map(async (ql) => {
      const p = await b.newPage({ viewport: { width: 960, height: 540 } });
      p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 300)));
      await p.addInitScript(() => {
        window.__parado = true;
      });
      await p.goto('file://' + pasta + '/index.html');
      await p.waitForTimeout(500);
      const r = await p.evaluate((ql) => {
        let s = 7,
          F,
          CA;
        Math.random = () => {
          s = (s * 48271) % 2147483647;
          return s / 2147483647;
        };
        const c = __c9,
          D0 = Cena.desenha,
          t = document.getElementById('tela'),
          L = [],
          R = Cena.ren,
          rr = R.render.bind(R),
          x = document.createElement('canvas'),
          g = x.getContext('2d', { willReadFrequently: true });
        x.width = x.height = 22;
        R.render = (sc, ca) => {
          let tem = false;
          sc.traverse((o) => {
            if (o.isSkinnedMesh) tem = true;
          });
          if (tem) CA = ca;
          return rr(sc, ca);
        };
        c.dif = 'facil';
        c.comeca('serie', 1);
        for (let n = 0; n < 720 && L.length < 32; n++) {
          const e = c.e;
          if (e.est === 'mira' && e.te > 0.7) c.chutar([2.5, 0.5], 0.75, 0.2);
          c.passo(1 / 60);
          const v = c.e.est === 'corre' || c.e.J ? c.cena() : -9;
          if (v < -0.5) continue;
          Cena.qualidade(ql);
          Cena.desenha = (f) => {
            F = f;
          };
          c.desenha();
          Cena.desenha = D0;
          c.desenha();
          const o = F.bonecos[0][1],
            m = new THREE.Vector3(...o.peito.map((a, i) => (a * 2 + o.q[i]) / 3)).project(CA);
          g.drawImage(
            t,
            Math.round(((m.x + 1) / 2) * t.width) - 11,
            Math.round(((1 - m.y) / 2) * t.height) - 11,
            22,
            22,
            0,
            0,
            22,
            22,
          );
          const d = g.getImageData(0, 0, 22, 22).data;
          let z = 0;
          for (let i = 0; i < d.length; i += 4) z += (d[i] + d[i + 1] + d[i + 2]) / 3;
          L.push(z / 484);
        }
        const V = [];
        for (let i = 2; i < L.length; i++) {
          const a = L[i - 1] - L[i - 2],
            b = L[i] - L[i - 1];
          V.push(a * b < 0 ? Math.min(Math.abs(a), Math.abs(b)) : 0);
        }
        return { qualidade: ql, vaivem: +(V.reduce((a, b) => a + b, 0) / V.length).toFixed(2), pior: +Math.max(...V).toFixed(1) };
      }, ql);
      console.log(JSON.stringify(r));
    }),
  );
  await b.close();
})();
