/* pé de apoio e contato, com o corpo que aparece na tela. Uso: node apoio.js [p,0,1,...] [pasta do jogo]
   p = pênalti; 0 a 9 = fases. Mede a 240 quadros por segundo e imprime uma linha JSON por lance:
   desliza = quanto o bico do pé de apoio anda nos 50 ms antes de a bola sair (mm); depois = nos 50 ms seguintes (mm);
   folga = distância do pé (linha tornozelo-bico) ao centro da bola quando ela sai (cm);
   atraso = tempo entre o primeiro toque e a saída da bola (ms; null = o pé não encosta) */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'),
  [, , lista = 'p,0,1,2,3,4,7,8,9', pasta = require('path').resolve(__dirname, '../docs')] = process.argv,
  N = 240,
  TOCA = 0.16;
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
    }),
    p = await b.newPage({ viewport: { width: 640, height: 420 } });
  p.on('pageerror', (e) => console.error('ERRO', e.stack.slice(0, 300)));
  await p.addInitScript(() => {
    window.__parado = true;
  });
  await p.goto('file://' + pasta + '/index.html');
  await p.waitForTimeout(500);
  for (const id of lista.split(',')) {
    const r = await p.evaluate(
      ([id, N]) => {
        Cena.desenha = (f) => {
          window.F = f;
        };
        let s = 7;
        Math.random = () => {
          s = (s * 48271) % 2147483647;
          return s / 2147483647;
        };
        const c = __c9,
          i = +id,
          H = [];
        let hit = -1,
          Q;
        c.dif = 'facil';
        if (id === 'p') c.comeca('serie', 1);
        else {
          c.fase = i;
          c.comeca('fases');
        }
        for (let n = 0; n < N * 16; n++) {
          const e = c.e;
          if (c.lan && !c.lan.res && c.lan.t > 0.8 && Math.abs(c.lan.z - 12.6) < 1) c.lanca();
          if (e.est === 'conduz') {
            const C = e.C;
            if (!C.dono) C.alvo = C.t < C.d.T ? C.d.para : [C.b[0], C.b[2]];
            else {
              const D = C.def.filter((m) => !m.ton)[0],
                z = D && D.p[0] > C.p[0] ? -1 : 1;
              C.alvo =
                C.td > 0.35 && D && Math.hypot(D.p[0] - C.p[0], D.p[1] - C.p[1]) < (i === 3 ? 99 : 2.6)
                  ? [C.p[0] + z * 4, C.p[1] - (i === 3 ? 1.2 : 2)]
                  : [C.p[0] * 0.7, C.p[1] - 4];
              if (
                (C.b[2] < (i === 1 ? 12.5 : 14.5) && (i === 8 || i === 1)) ||
                (i === 3 && C.driblou && C.b[2] < 18) ||
                C.b[2] - C.gk[1] < 4.6
              )
                c.miraCena();
            }
          } else if (e.est === 'mira') {
            const q = e.q;
            if (q.parada ? e.te > 0.6 : e.rolou >= q.passa / 2 - 0.15)
              c.chutar([q.x > 0 ? -2.5 : 2.5, q.passe === 2 ? 1.2 : 0.5], 0.75, 0.2);
          }
          const a = c.e.est;
          c.passo(1 / N);
          c.desenha();
          const o = F.bonecos[0][1],
            bico = (l) => o['to' + l].map((v, j) => v + o['pf' + l][j] * 0.17 * o.k);
          H.push({ E: [...o.toE], D: [...o.toD], pE: bico('E'), pD: bico('D') });
          if (hit < 0 && H.length > N) H.shift();
          if (hit < 0 && a !== 'voo' && c.e.est === 'voo') {
            hit = H.length - 1;
            Q = [c.e.q.x, c.e.q.hc, c.e.q.z];
          }
          if (hit >= 0 && H.length - 1 - hit > N / 4) break;
        }
        return { H, hit, Q };
      },
      [id, N],
    );
    const { H, hit, Q } = r;
    if (hit < 0) {
      console.log(JSON.stringify({ lance: id, erro: 'não chutou' }));
      continue;
    }
    const seg = (a, b) => {
      const v = b.map((x, j) => x - a[j]),
        w = Q.map((x, j) => x - a[j]),
        t = Math.max(0, Math.min(1, (v[0] * w[0] + v[1] * w[1] + v[2] * w[2]) / (v[0] ** 2 + v[1] ** 2 + v[2] ** 2)));
      return Math.hypot(...a.map((x, j) => x + v[j] * t - Q[j]));
    };
    const dist = (l, j) => seg(H[j][l], H[j]['p' + l]),
      pe = dist('E', hit) < dist('D', hit) ? 'E' : 'D',
      ap = pe === 'E' ? 'D' : 'E',
      w = Math.round(N * 0.05);
    const anda = (a, z) => {
      let m = 0;
      for (let u = a; u <= z; u++)
        for (let v = u + 1; v <= z; v++)
          m = Math.max(m, Math.hypot(H[u]['p' + ap][0] - H[v]['p' + ap][0], H[u]['p' + ap][2] - H[v]['p' + ap][2]));
      return Math.round(m * 1000);
    };
    let toque = null;
    for (let j = Math.max(0, hit - N / 4); j <= hit; j++)
      if (dist(pe, j) < TOCA) {
        toque = j;
        break;
      }
    console.log(
      JSON.stringify({
        lance: id,
        pe,
        desliza: anda(hit - w, hit),
        depois: anda(hit, Math.min(H.length - 1, hit + w)),
        folga: +(dist(pe, hit) * 100).toFixed(1),
        atraso: toque === null ? null : Math.round(((hit - toque) / N) * 1000),
      }),
    );
  }
  await b.close();
})();
