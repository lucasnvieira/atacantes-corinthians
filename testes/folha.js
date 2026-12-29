const PAGINA = process.env.JOGO || 'file://' + require('path').resolve(__dirname, '../docs/index.html');
/* folha de quadros: node folha.js <fase> <saida.png> <t1,t2,...> [era]  (segundos de jogo desde o início da fase) */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const [, , fase, saida, ts, alvo = '', LL = '640'] = process.argv;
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
  const W = +LL,
    H = ((W * 9) / 16) | 0;
  const p = await b.newPage({ viewport: { width: Math.max(W, 760), height: H + 52 } });
  let er = 0;
  p.on('pageerror', (e) => {
    if (er++ < 3) console.log('ERRO', e.stack.slice(0, 400));
  });
  await p.addInitScript(() => {
    window.__parado = true;
  });
  await p.goto(PAGINA);
  await p.waitForTimeout(600);
  const T = ts.split(',').map(Number);
  const out = await p.evaluate(
    ([i, T, alvo]) => {
      const c = __c9;
      c.fase = +i;
      c.dif = 'facil';
      c.comeca('fases');
      const A = alvo ? JSON.parse(alvo) : null,
        auto = () => {
          const e = c.e;
          if (c.lan && !c.lan.res && c.lan.t > 0.8 && Math.abs(c.lan.z - 12.6) < (window.erraPasse || 1)) c.lanca();
          if (e.est === 'conduz') {
            const C = e.C;
            if (!C.dono) C.alvo = C.t < C.d.T ? C.d.para : [C.b[0], C.b[2]];
            else {
              const m = C.def
                  .filter((m) => !m.ton)
                  .sort((x, y) => Math.hypot(x.p[0] - C.p[0], x.p[1] - C.p[1]) - Math.hypot(y.p[0] - C.p[0], y.p[1] - C.p[1]))[0],
                dd = m ? Math.hypot(m.p[0] - C.p[0], m.p[1] - C.p[1]) : 9,
                s = m && m.p[0] > C.p[0] ? -1 : 1;
              C.alvo = C.td > 0.35 && dd < 2.4 ? [C.p[0] + s * 4, C.p[1] - 1.2] : [C.p[0] * 0.7, C.p[1] - 4];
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
              c.chutar(A || [q.x > 0 ? -2.5 : 2.5, q.passe === 2 ? 1.2 : 0.5], q.f === 6 ? 0.36 : 0.75, q.f === 6 ? 0 : 0.2);
          }
        };
      const R = [];
      let t = 0,
        k = 0,
        ms = 0;
      while (k < T.length && t < 60) {
        auto();
        c.passo(1 / 60);
        t += 1 / 60;
        if (t >= T[k]) {
          const a = performance.now();
          c.desenha();
          ms = performance.now() - a;
          const t2 = document.getElementById('tela'),
            cc = document.createElement('canvas');
          cc.width = t2.width;
          cc.height = t2.height;
          const x = cc.getContext('2d');
          x.drawImage(t2, 0, 0);
          x.drawImage(document.getElementById('guia'), 0, 0, cc.width, cc.height);
          const av = document.getElementById('fase');
          if (av && !av.hidden) {
            x.fillStyle = '#000a';
            x.fillRect(0, 0, cc.width, 22);
            x.fillStyle = '#fff';
            x.font = '16px Arial';
            x.fillText(av.textContent, 8, 16);
          }
          R.push([cc.toDataURL('image/jpeg', 0.88), c.e.est + ' ' + T[k] + 's ' + (c.e.P.res || '')]);
          k++;
          if (c.e.modo !== 'jogo') break;
        }
      }
      return R;
    },
    [fase, T, alvo],
  );
  const cols = Math.min(3, out.length);
  await p.setViewportSize({ width: cols * W, height: Math.ceil(out.length / cols) * (H + 18) });
  await p.setContent(
    `<style>*{margin:0;font:13px Arial}div{float:left;width:${W}px;height:${H + 18}px}img{width:${W}px;height:${H}px;display:block;object-fit:contain}</style>` +
      out.map(([d, t]) => `<div><img src="${d}">${t}</div>`).join(''),
  );
  await p.screenshot({ path: saida });
  await b.close();
})();
