/* silhueta do cobrador vista pela câmera da TV: node silhueta.js <pasta do jogo> <cameras.json> <saida.json> <tempos em ms, separados por vírgula>
   câmera = [x,y,z, giro, inclinação, tombo, zoom] de scripts/camera_tv.py. Sai um recorte de 260 x 220 pontos por câmera e por tempo, em volta da marca do pênalti */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'),
  fs = require('fs');
(async () => {
  const [, , pasta, cams, sai, tempos] = process.argv,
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
    p = await b.newPage({ viewport: { width: 640, height: 480 } });
  p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 400)));
  await p.addInitScript(() => {
    window.__parado = true;
  });
  await p.goto(`file://${pasta}/index.html`);
  await p.waitForTimeout(500);
  const r = await p.evaluate(
    ([cams, T]) => {
      let s = 7;
      Math.random = () => {
        s = (s * 48271) % 2147483647;
        return s / 2147483647;
      };
      const c = __c9,
        D0 = Cena.desenha;
      c.dif = 'facil';
      c.comeca('serie', 1);
      let ult = null,
        k = 0;
      const out = {},
        R = Cena.ren;
      for (const n in cams) out[n] = {};
      const recorta = (f, ns, tm) => {
        const rr = R.render.bind(R),
          saida = {};
        let feito = false;
        R.render = (sc, ca) => {
          if (!feito) {
            let tem = false;
            sc.traverse((o) => {
              if (o.isSkinnedMesh) tem = true;
            });
            if (tem) {
              feito = true;
              const vis = sc.children.map((o) => o.visible);
              sc.children.forEach((o) => {
                let sk = false;
                o.traverse((q) => {
                  if (q.isSkinnedMesh) sk = true;
                });
                o.visible = o.visible && sk;
              });
              const fundo = sc.background,
                nev = sc.fog;
              sc.background = new THREE.Color(0);
              sc.fog = null;
              const esc = [];
              sc.traverse((o) => {
                if (o.isMesh && o.material && o.material.transparent && o.material.depthWrite === false) {
                  esc.push([o, o.visible]);
                  o.visible = false;
                }
              });
              sc.overrideMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false });
              for (const n of ns) saida[n] = um(f, n, tm, sc, rr);
              sc.overrideMaterial = null;
              sc.background = fundo;
              sc.fog = nev;
              esc.forEach(([o, v]) => (o.visible = v));
              sc.children.forEach((o, j) => (o.visible = vis[j]));
            }
          }
          return rr(sc, ca);
        };
        D0(f);
        R.render = rr;
        return saida;
      };
      const um = (f, n, tm, sc, rr) => {
        const v = cams[n],
          [x, y, z, g, i, t, zo] = v,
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
          };
        const m = pr([0, 0.11, 11]),
          W = 260,
          H = 220,
          x0 = Math.round(m[0] - 130),
          y0 = Math.round(m[1] - 150),
          cam = new THREE.PerspectiveCamera((2 * Math.atan(540 / (zo * 1000)) * 180) / Math.PI, 16 / 9, 1, 400);
        cam.position.set(x, y, z);
        cam.up.set(...u);
        cam.lookAt(x + F[0], y + F[1], z + F[2]);
        cam.setViewOffset(1920, 1080, x0, y0, W, H);
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld(true);
        const al = new THREE.WebGLRenderTarget(W * 3, H * 3);
        R.setRenderTarget(al);
        R.setClearColor(0, 1);
        R.clear();
        rr(sc, cam);
        const px = new Uint8Array(W * H * 36);
        R.readRenderTargetPixels(al, 0, 0, W * 3, H * 3, px);
        R.setRenderTarget(null);
        al.dispose();
        /* a bola só entra no recorte perto do toque, como no vídeo */
        const M = new Uint8Array(W * H),
          bo = pr(f.bola),
          br = tm > -200 && tm <= 5 ? bo[1] - pr([f.bola[0], f.bola[1] + 0.11, f.bola[2]])[1] : 0;
        for (let a = 0; a < H; a++)
          for (let q = 0; q < W; q++) {
            let v = 0;
            for (let e = 0; e < 3; e++)
              for (let h = 0; h < 3; h++) if (px[(((H - 1 - a) * 3 + e) * W * 3 + q * 3 + h) * 4] > 127) v++;
            if (v >= 5 || Math.hypot(q + 0.5 + x0 - bo[0], a + 0.5 + y0 - bo[1]) < br) M[a * W + q] = 1;
          }
        return { m: Array.from(M).join(''), o: [x0, y0] };
      };
      for (let n = 0; n < 240 * 9 && k < T.length; n++) {
        const e = c.e;
        if (e.est === 'mira' && e.te > 0.5) c.chutar([2.5, 0.5], 0.75, 0.2);
        c.passo(1 / 240);
        Cena.desenha = (f) => {
          ult = f;
        };
        c.desenha();
        const t = c.e.est === 'corre' || c.e.J ? c.cena() : -9;
        if (t > -3 && t >= T[k] / 1000 - 1e-4) {
          const f = { ...ult, bonecos: ult.bonecos.slice(0, 1), foco: null };
          const r = recorta(f, Object.keys(cams), T[k]);
          for (const n in cams) out[n][T[k]] = r[n];
          k++;
        }
        Cena.desenha = D0;
      }
      return out;
    },
    [JSON.parse(fs.readFileSync(cams)), tempos.split(',').map(Number)],
  );
  fs.writeFileSync(sai, JSON.stringify(r));
  console.log(
    Object.keys(r)
      .map((k) => k + ':' + Object.keys(r[k]).length)
      .join(' '),
  );
  await b.close();
})();
