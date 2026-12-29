/* ângulos das juntas de todos os jogadores do Corinthians nas comemorações, contra os limites do corpo: node juntas.js <fase> [pasta] [saida.json] */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const [, , fase, pasta = require('path').resolve(__dirname, '../docs'), saida] = process.argv;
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
  const p = await b.newPage({ viewport: { width: 760, height: 480 } });
  p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 300)));
  await p.addInitScript(() => {
    window.__parado = true;
  });
  await p.goto('file://' + pasta + '/index.html');
  await p.waitForTimeout(400);
  const R = await p.evaluate((fase) => {
    let s = 11;
    Math.random = () => {
      s = (s * 48271) % 2147483647;
      return s / 2147483647;
    };
    const c = __c9,
      sub = (a, b) => a.map((v, i) => v - b[i]),
      dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      nor = (a) => {
        const l = Math.hypot(...a) || 1;
        return a.map((v) => v / l);
      },
      gr = (x) => (x * 180) / Math.PI,
      ac = (x) => gr(Math.acos(Math.max(-1, Math.min(1, x))));
    const LIM = { ombroAtras: 45, cotovelo: 148, joelho: 150, tronco: 80, quadrilAtras: 35, pescoco: 34, rosto: 75 },
      pior = {},
      fora = {},
      cru = [];
    let tot = 0,
      quando = {};
    const mede = (n, o) => {
        const F = nor(
            sub(
              o.F,
              o.up.map((v) => v * dot(o.F, o.up)),
            ),
          ),
          r = {};
        for (const [l, sg] of [
          ['E', -1],
          ['D', 1],
        ]) {
          const a = nor(sub(o['co' + l], o['om' + l])),
            f = nor(sub(o['ma' + l], o['co' + l])),
            x = nor(sub(o['jo' + l], o['qd' + l])),
            y = nor(sub(o['to' + l], o['jo' + l]));
          /* quanto o braço passa para trás do plano do tronco */
          r['ombroAtras' + l] = gr(Math.asin(Math.max(-1, Math.min(1, -dot(a, F)))));
          r['abre' + l] = gr(Math.asin(Math.max(-1, Math.min(1, sg * dot(a, o.D)))));
          r['cotovelo' + l] = ac(dot(a, f));
          r['joelho' + l] = ac(dot(x, y));
          r['quadrilAtras' + l] = gr(Math.asin(Math.max(-1, Math.min(1, -dot(x, o.Fq)))));
          r['eleva' + l] = ac(
            dot(
              a,
              o.up.map((v) => -v),
            ),
          );
        }
        r.tronco = ac(o.up[1]);
        {
          /* pescoço: linha do alto do peito até a cabeça contra a linha do tronco */ const B = o.peito.map(
            (v, i) => v + o.up[i] * 0.13 * (o.k || 1),
          );
          r.pescoco = ac(dot(nor(sub(o.cab, B)), o.up));
          r.rosto = ac(dot(nor(o.olhar), o.F));
        }
        return r;
      },
      seg = (p, a, b) => {
        const d = sub(b, a),
          t = Math.max(0, Math.min(1, dot(sub(p, a), d) / dot(d, d)));
        return Math.hypot(
          ...sub(
            p,
            a.map((v, i) => v + d[i] * t),
          ),
        );
      };
    Cena.desenha = (f) => {
      if (c.e.est !== 'festa') return;
      tot++;
      const L = f.bonecos.filter(([n]) => !/^r:(santos|sport|spfc|chelsea|vasco|palm)|^g:/.test(n));
      for (const [n, o] of L) {
        const r = mede(n, o);
        for (const k in r) {
          const b = k.replace(/[ED]$/, '');
          if (!(b in LIM) && b !== 'eleva') continue;
          if (!(pior[b] > r[k])) {
            pior[b] = +r[k].toFixed(0);
            quando[b] = n + ' ' + c.e.te.toFixed(2);
            if (b === 'ombroAtras')
              window.__q = {
                t: c.e.te,
                quem: n,
                b: L.map(([n, o]) => [
                  n,
                  Object.fromEntries(
                    [
                      'q',
                      'peito',
                      'cab',
                      'omE',
                      'omD',
                      'coE',
                      'coD',
                      'maE',
                      'maD',
                      'qdE',
                      'qdD',
                      'joE',
                      'joD',
                      'toE',
                      'toD',
                      'F',
                      'up',
                      'D',
                    ].map((k) => [k, o[k].map((v) => +v.toFixed(3))]),
                  ),
                ]),
              };
          }
          if (r[k] > (b === 'ombroAtras' && r['abre' + k.slice(-1)] < 27 ? 62 : LIM[b])) fora[b] = (fora[b] || 0) + 1;
        }
      }
      /* mão de um dentro do tronco do outro; cabeças coladas */
      for (const [n, o] of L)
        for (const [m, q] of L)
          if (m !== n) {
            for (const l of ['E', 'D']) {
              const d = seg(
                o['ma' + l],
                q.q,
                q.peito.map((v, i) => v + q.up[i] * 0.05),
              );
              if (d < 0.1) {
                fora.maoDentro = (fora.maoDentro || 0) + 1;
                if (!(pior.maoDentro < d)) {
                  pior.maoDentro = +d.toFixed(3);
                  quando.maoDentro = n + ' em ' + m + ' ' + c.e.te.toFixed(2);
                }
              }
            }
            const d = Math.hypot(...sub(o.cab, q.cab));
            if (d < 0.2 && n < m) {
              fora.cabecas = (fora.cabecas || 0) + 1;
              quando.cabecas = n + ' ' + m + ' ' + c.e.te.toFixed(2);
            }
          }
      if (tot % 15 === 0)
        cru.push({
          t: +c.e.te.toFixed(2),
          b: L.map(([n, o]) => [
            n,
            Object.fromEntries(
              [
                'q',
                'peito',
                'cab',
                'omE',
                'omD',
                'coE',
                'coD',
                'maE',
                'maD',
                'qdE',
                'qdD',
                'joE',
                'joD',
                'toE',
                'toD',
                'F',
                'up',
              ].map((k) => [k, o[k].map((v) => +v.toFixed(3))]),
            ),
          ]),
        });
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
    return { r: { quadros: tot, pior, quando, fora }, cru, pico: window.__q };
  }, +fase);
  console.log(fase, JSON.stringify(R.r));
  if (saida) require('fs').writeFileSync(saida, JSON.stringify({ cru: R.cru, pico: R.pico }));
  await b.close();
})();
