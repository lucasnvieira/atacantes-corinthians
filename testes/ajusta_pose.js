/* procura pequenos giros de tronco, cabeça, braços e perna de chute que aproximam a silhueta do jogo da do vídeo.
   node ajusta_pose.js <pasta> <cameras.json> <alvo.json> <saida.json> <momentos ms> [inicio.json]
   O arquivo de início é a rodada anterior já suavizada no tempo: afastar-se dela também custa, para o movimento não tremer. Cada giro tem um custo, para a pose não se afastar da captura sem ganho claro. A perna de apoio e, no toque, a de chute não mudam */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'),
  fs = require('fs');
(async () => {
  const [, , pasta, cams, alvo, sai, mom, ini] = process.argv,
    b = await chromium.launch({
      executablePath: process.env.CHROME || undefined,
      args: [
        '--no-sandbox',
        '--allow-file-access-from-files',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
      ],
    }),
    p = await b.newPage({ viewport: { width: 320, height: 240 } });
  p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 400)));
  await p.addInitScript(() => {
    window.__parado = true;
    window.__semPe = 1;
  });
  await p.goto(`file://${pasta}/index.html`);
  await p.waitForTimeout(400);
  const r = await p.evaluate(
    ([cams, alvo, T, ini]) => {
      let s = 7;
      Math.random = () => {
        s = (s * 48271) % 2147483647;
        return s / 2147483647;
      };
      const c = __c9,
        D0 = Cena.desenha,
        R = Cena.ren,
        W = 260,
        H = 220,
        LIVRE = [
          [1, 0],
          [1, 1],
          [1, 2],
          [2, 0],
          [2, 1],
          [3, 0],
          [3, 1],
          [4, 0],
          [5, 0],
          [5, 1],
          [6, 0],
          [10, 0],
          [10, 1],
          [11, 0],
        ],
        LIM = { 1: 22, 2: 25, 3: 55, 4: 45, 5: 55, 6: 45, 10: 25, 11: 30 };
      const qm = (a, b) => [
        a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
        a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
        a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
        a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
      ];
      let G = null;
      const le = Mov.le;
      Mov.le = (n, t, e) => {
        const p = le(n, t, e);
        if (n !== 'penalti' || !G) return p;
        const q = p.q.slice();
        for (let j = 0; j < 13; j++)
          if (G[j]) {
            const v = G[j].map((x) => (x * Math.PI) / 180),
              a = Math.hypot(...v) || 1e-9,
              k = Math.sin(a / 2) / a;
            q[j] = qm(q[j], [v[0] * k, v[1] * k, v[2] * k, Math.cos(a / 2)]);
          }
        return { r: p.r, q };
      };
      const V = {},
        A = {};
      for (const n in cams) {
        const [x, y, z, g, i, t, zo] = cams[n],
          F = [Math.sin(g) * Math.cos(i), Math.sin(i), -Math.cos(g) * Math.cos(i)],
          r0 = [Math.cos(g), 0, Math.sin(g)],
          u0 = [r0[1] * F[2] - r0[2] * F[1], r0[2] * F[0] - r0[0] * F[2], r0[0] * F[1] - r0[1] * F[0]],
          r = r0.map((a, j) => a * Math.cos(t) + u0[j] * Math.sin(t)),
          u = u0.map((a, j) => a * Math.cos(t) - r0[j] * Math.sin(t)),
          pr = (q) => {
            const d = [q[0] - x, q[1] - y, q[2] - z],
              e = d[0] * F[0] + d[1] * F[1] + d[2] * F[2];
            return [
              960 + (zo * 1000 * (d[0] * r[0] + d[1] * r[1] + d[2] * r[2])) / e,
              540 - (zo * 1000 * (d[0] * u[0] + d[1] * u[1] + d[2] * u[2])) / e,
            ];
          },
          m = pr([0, 0.11, 11]),
          x0 = Math.round(m[0] - 130),
          y0 = Math.round(m[1] - 150),
          cam = new THREE.PerspectiveCamera((2 * Math.atan(540 / (zo * 1000)) * 180) / Math.PI, 16 / 9, 1, 400);
        cam.position.set(x, y, z);
        cam.up.set(...u);
        cam.lookAt(x + F[0], y + F[1], z + F[2]);
        cam.setViewOffset(1920, 1080, x0, y0, W, H);
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld(true);
        V[n] = { pr, x0, y0, cam };
        A[n] = {};
        for (const t of T) {
          const M = Uint8Array.from(alvo[n][t], Number);
          let q = 0;
          for (const v of M) q += v;
          A[n][t] = { M, q };
        }
      }
      const al = new THREE.WebGLRenderTarget(W, H, { samples: 0 }),
        px = new Uint8Array(W * H * 4),
        branco = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false }),
        rr = R.render.bind(R);
      const notas = (f, t) => {
        let N = null;
        R.render = (sc) => {
          if (N) return;
          let tem = false;
          sc.traverse((o) => {
            if (o.isSkinnedMesh) tem = true;
          });
          if (!tem) return;
          const vis = sc.children.map((o) => o.visible);
          sc.children.forEach((o) => {
            let sk = false;
            o.traverse((q) => {
              if (q.isSkinnedMesh) sk = true;
            });
            o.visible = o.visible && sk;
          });
          const fu = sc.background,
            nev = sc.fog,
            sm = R.shadowMap.enabled;
          R.shadowMap.enabled = false;
          sc.background = new THREE.Color(0);
          sc.fog = null;
          const esc = [];
          sc.traverse((o) => {
            if (o.isMesh && o.material && o.material.transparent && o.material.depthWrite === false) {
              esc.push([o, o.visible]);
              o.visible = false;
            }
          });
          sc.overrideMaterial = branco;
          N = {};
          for (const n in V) {
            const v = V[n];
            R.setRenderTarget(al);
            R.setClearColor(0, 1);
            R.clear();
            rr(sc, v.cam);
            R.readRenderTargetPixels(al, 0, 0, W, H, px);
            R.setRenderTarget(null);
            const bo = v.pr(f.bola),
              br = t > -200 && t <= 5 ? bo[1] - v.pr([f.bola[0], f.bola[1] + 0.11, f.bola[2]])[1] : 0;
            let P = [],
              sx = 0,
              sy = 0;
            for (let a = 0; a < H; a++)
              for (let q = 0; q < W; q++)
                if (
                  px[((H - 1 - a) * W + q) * 4] > 127 ||
                  (br && Math.hypot(q + 0.5 + v.x0 - bo[0], a + 0.5 + v.y0 - bo[1]) < br)
                ) {
                  P.push(q, a);
                  sx += q;
                  sy += a;
                }
            const k = P.length / 2,
              al2 = A[n][t];
            let m = 0;
            const mx = Math.round(130 - sx / k),
              my = Math.round(110 - sy / k);
            for (let dy = -8; dy <= 8; dy += 2)
              for (let dx = -8; dx <= 8; dx += 2) {
                let i = 0;
                for (let j = 0; j < P.length; j += 2) {
                  const X = P[j] + mx + dx,
                    Y = P[j + 1] + my + dy;
                  if (X >= 0 && X < W && Y >= 0 && Y < H && al2.M[Y * W + X]) i++;
                }
                const u = i / (k + al2.q - i);
                if (u > m) m = u;
              }
            N[n] = m;
          }
          sc.overrideMaterial = null;
          sc.background = fu;
          sc.fog = nev;
          R.shadowMap.enabled = sm;
          esc.forEach(([o, v]) => (o.visible = v));
          sc.children.forEach((o, j) => (o.visible = vis[j]));
        };
        D0(f);
        R.render = rr;
        return N;
      };
      c.dif = 'facil';
      c.comeca('serie', 1);
      let ult = null,
        k = 0;
      const out = {};
      Cena.desenha = (f) => {
        ult = f;
      };
      for (let n = 0; n < 240 * 9 && k < T.length; n++) {
        const e = c.e;
        if (e.est === 'mira' && e.te > 0.5) c.chutar([2.5, 0.5], 0.75, 0.2);
        c.passo(1 / 240);
        const t = c.e.est === 'corre' || c.e.J ? c.cena() : -9;
        if (!(t > -3 && t >= T[k] / 1000 - 1e-4)) continue;
        const tk = T[k];
        const g = ini && ini[tk] ? JSON.parse(JSON.stringify(ini[tk])) : {};
        const val = () => {
          G = g;
          c.desenha();
          const f = { ...ult, bonecos: ult.bonecos.slice(0, 1), foco: null },
            N = notas(f, tk);
          const I = (ini && ini[tk]) || {};
          let custo = 0;
          for (const j in g)
            g[j].forEach((v, x) => {
              custo += ini ? 0.4 * v * v + 1.6 * (v - (I[j] || [0, 0, 0])[x]) ** 2 : v * v;
            });
          const m = (N[46] + N[85] + N[68] + 2 * N[41]) / 5;
          return [m - custo * 1e-5, N, m];
        };
        G = null;
        let at = val();
        const antes = at[1];
        let me = at[0];
        for (const passo of ini ? [10, 5, 2.5] : [20, 10, 5, 18, 8, 4]) {
          for (const [j, x] of LIVRE) {
            if (tk === 0 && j >= 10) continue;
            g[j] ||= [0, 0, 0];
            for (const d of [passo, -passo]) {
              let foi = false;
              for (;;) {
                const v = g[j][x];
                if (Math.abs(v + d) > LIM[j]) break;
                g[j][x] = v + d;
                const r = val();
                if (r[0] > me + 4e-4) {
                  me = r[0];
                  at = r;
                  foi = true;
                } else {
                  g[j][x] = v;
                  break;
                }
              }
              if (foi) break;
            }
          }
        }
        out[tk] = { g, antes, depois: at[1] };
        k++;
      }
      return out;
    },
    [
      JSON.parse(fs.readFileSync(cams)),
      JSON.parse(fs.readFileSync(alvo)),
      mom.split(',').map(Number),
      ini ? JSON.parse(fs.readFileSync(ini)) : null,
    ],
  );
  fs.writeFileSync(sai, JSON.stringify(r));
  for (const t in r)
    console.log(
      t,
      'antes',
      Object.values(r[t].antes)
        .map((x) => x.toFixed(2))
        .join(' '),
      'depois',
      Object.values(r[t].depois)
        .map((x) => x.toFixed(2))
        .join(' '),
      JSON.stringify(r[t].g),
    );
  await b.close();
})();
