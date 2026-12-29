const PAGINA = process.env.JOGO || 'file://' + require('path').resolve(__dirname, '../docs/index.html');
/* procura números inválidos no tecido e no esqueleto: node nan.js <fases> <tentativas> */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const [, , fs = '1', N = '4'] = process.argv;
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
  for (const fase of fs.split(',')) {
    const p = await b.newPage({ viewport: { width: 760, height: 480 } });
    p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 400)));
    await p.addInitScript(() => {
      window.__parado = true;
    });
    await p.goto(PAGINA);
    await p.waitForTimeout(400);
    const r = await p.evaluate(
      ([fase, N]) => {
        let s = 11 * (fase + 3);
        Math.random = () => {
          s = (s * 48271) % 2147483647;
          return s / 2147483647;
        };
        const c = __c9,
          mau = {};
        let F = 0,
          T = 0;
        const D0 = Cena.desenha,
          ver = (o, tag) => {
            for (const k in o) {
              const v = o[k];
              if (Array.isArray(v) && v.some((x) => typeof x === 'number' && !isFinite(x))) mau[tag] = (mau[tag] || 0) + 1;
            }
          };
        Cena.desenha = (f) => {
          for (const [n, o] of f.bonecos || []) ver(o, c.e.est + ' ' + n);
          return 0;
        };
        c.fase = fase;
        c.dif = 'facil';
        c.comeca('fases');
        for (let i = 0; i < 60 * 400 && F < N; i++) {
          const e = c.e;
          if (c.lan && !c.lan.res && c.lan.t > 0.8 && c.lan.d < 0.5) c.lanca();
          if (e.est === 'conduz') {
            const C = e.C;
            if (!C.dono) C.alvo = C.t < C.d.T ? C.d.para : [C.b[0], C.b[2]];
            else {
              const D = C.def.filter((m) => !m.ton)[0],
                z = D && D.p[0] > C.p[0] ? -1 : 1;
              C.alvo =
                C.td > 0.35 && D && Math.hypot(D.p[0] - C.p[0], D.p[1] - C.p[1]) < (fase === 3 ? 99 : 2.6)
                  ? [C.p[0] + z * 4, C.p[1] - (fase === 3 ? 1.2 : 2)]
                  : [C.p[0] * 0.7, C.p[1] - 4];
              if (C.b[2] < 14.5 || (fase === 3 && C.driblou && C.b[2] < 18) || C.b[2] - C.gk[1] < 4.6) c.miraCena();
            }
          } else if (e.est === 'mira') {
            const q = e.q;
            if (q.parada ? e.te > 0.6 : e.rolou >= q.passa / 2 - 0.15)
              c.chutar([q.x > 0 ? -2.5 : 2.5, fase === 5 ? 2.1 : q.passe === 2 ? 1.2 : 0.5], 0.8, 0.1);
          }
          const a = c.e.est;
          c.passo([1 / 60, 1 / 144, 1 / 30, 0.004][i % 4]);
          c.desenha();
          if (a === 'festa' && c.e.est !== 'festa') {
            F++;
          }
          if ((a === 'festa' && c.e.est !== 'festa') || c.e.modo !== 'jogo') {
            T++;
            c.fase = fase;
            c.comeca('fases');
          }
        }
        return { F, T, mau: Object.entries(mau).slice(0, 40) };
      },
      [+fase, +N],
    );
    console.log(fase, JSON.stringify(r));
    await p.close();
  }
  await b.close();
})();
