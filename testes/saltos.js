const PAGINA = process.env.JOGO || 'file://' + require('path').resolve(__dirname, '../docs/index.html');
/* mãos que saltam e cabeças que se atravessam nas comemorações: node saltos.js <fases> */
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
  for (const fase of process.argv[2].split(',').map(Number)) {
    const p = await b.newPage({ viewport: { width: 760, height: 480 } });
    p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 300)));
    await p.addInitScript(() => {
      window.__parado = true;
    });
    await p.goto(PAGINA);
    await p.waitForTimeout(400);
    console.log(
      fase,
      JSON.stringify(
        await p.evaluate((fase) => {
          let s = 11;
          Math.random = () => {
            s = (s * 48271) % 2147483647;
            return s / 2147483647;
          };
          const c = __c9;
          let ant = null,
            t0 = 0;
          const J = [],
            Q = [];
          let tot = 0;
          const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
          Cena.desenha = (f) => {
            if (c.e.est !== 'festa') {
              ant = null;
              return;
            }
            const m = new Map(f.bonecos.filter(([n]) => !/^r:(santos|sport|spfc|chelsea|vasco|palm)|^g:/.test(n)));
            tot++;
            for (const [n, o] of m) {
              const a = ant && ant.get(n);
              if (a)
                for (const k of ['maE', 'maD', 'cab']) {
                  const v = d(o[k], a[k]) - d(o.q, a.q);
                  if (v > 0.16) J.push([+c.e.te.toFixed(2), n, k, +v.toFixed(2)]);
                }
            }
            const L = [...m];
            if (c.e.te > 2)
              for (let i = 0; i < L.length; i++)
                for (let j = i + 1; j < L.length; j++) {
                  const v = d(L[i][1].cab, L[j][1].cab);
                  if (v < 0.19) Q.push([+c.e.te.toFixed(2), L[i][0], L[j][0], +v.toFixed(2)]);
                }
            ant = new Map(L.map(([n, o]) => [n, { maE: [...o.maE], maD: [...o.maD], cab: [...o.cab], q: [...o.q] }]));
          };
          c.fase = fase;
          c.dif = 'facil';
          c.comeca('fases');
          let F = 0;
          for (let i = 0; i < 60 * 400 && F < 1; i++) {
            const e = c.e;
            if (c.lan && !c.lan.res && c.lan.t > 0.8 && c.lan.d < 0.5) c.lanca();
            if (e.est === 'conduz') {
              const C = e.C;
              if (!C.dono) C.alvo = C.t < C.d.T ? C.d.para : [C.b[0], C.b[2]];
              else {
                const D = C.def.filter((m) => !m.ton)[0],
                  z = D && D.p[0] > C.p[0] ? -1 : 1;
                C.alvo =
                  C.td > 0.35 && D && Math.hypot(D.p[0] - C.p[0], D.p[1] - C.p[1]) < (fase === 3 ? 2.4 : 2.6)
                    ? [C.p[0] + z * 4, C.p[1] - (fase === 3 ? 1.2 : 2)]
                    : [C.p[0] * 0.7, C.p[1] - 4];
                if (C.b[2] < 14.5 || (fase === 3 && C.driblou && C.b[2] < 18) || C.b[2] - C.gk[1] < 4.6) c.miraCena();
              }
            } else if (e.est === 'mira') {
              const q = e.q;
              if (q.parada ? e.te > 0.6 : e.rolou >= q.passa / 2 - 0.15)
                c.chutar(
                  [
                    (q.x > 0 ? -1 : 1) * (1.6 + Math.random() * 1.4) * (Math.random() < 0.3 ? -1 : 1),
                    q.passe === 2 ? 0.6 + Math.random() : fase === 3 ? 1.2 + Math.random() * 0.6 : 0.4 + Math.random() * 0.6,
                  ],
                  fase === 3 ? 0.38 : 0.8,
                  fase === 3 ? 0 : 0.1,
                );
            }
            const a = c.e.est;
            (c.e.C && c.e.C.duelo && c.e.C.duelo.ok && c.tentaCorte(), c.passo(1 / 60));
            c.desenha();
            if (a === 'festa' && c.e.est !== 'festa') F++;
            if (c.e.modo !== 'jogo') c.comeca('fases');
          }
          return { quadros: tot, saltos: J.length, ex: J.slice(0, 5), cabecas: Q.length, exc: Q.slice(0, 2).concat(Q.slice(-2)) };
        }, fase),
      ),
    );
    await p.close();
  }
  await b.close();
})();
