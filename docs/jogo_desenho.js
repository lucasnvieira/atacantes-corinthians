/* Camisa 9: cena em 3D (Three.js, licença MIT). O mesmo lance é desenhado em quatro épocas de videogame.
   Corpos: MakeHuman (CC0), em jogo_molde.js. O resto é gerado por código. Nenhum escudo ou patrocinador. */
const Cena = (() => {
  const { MEIO, TRAVE, FUNDO, R, lim, mix } = Regras,
    { add, sub, nor, cru, dot } = Corpo,
    V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  const ERAS = [
    {
      n: 'antes de 2001',
      sub: 'poucos polígonos, como no primeiro PlayStation',
      linhas: 240,
      seg: 6,
      luz: 2.5,
      amb: 2.1,
      ceu: ['#3f7fd0', '#a9cfee'],
      grama: ['#4b8a40', '#407a37'],
      sat: 0.95,
    },
    {
      n: '2001 a 2004',
      sub: 'corpos redondos e sombra real, como no PlayStation 2',
      linhas: 448,
      seg: 14,
      luz: 2.4,
      amb: 2,
      ceu: ['#4b86c6', '#c4dcec'],
      grama: ['#52893f', '#467a37'],
      sat: 0.94,
      sombra: 1,
    },
    {
      n: '2005 a 2009',
      sub: 'mais detalhe e luz de fim de tarde',
      linhas: 600,
      seg: 18,
      luz: 2.6,
      amb: 1.75,
      ceu: ['#4a76ad', '#e6cfa6'],
      grama: ['#50853f', '#447636'],
      sat: 0.92,
      sombra: 1,
    },
    {
      n: '2010 a 2015',
      sub: 'alta definição, tecido com dobras e torcida em 3D',
      linhas: 900,
      seg: 26,
      luz: 2.6,
      amb: 1.4,
      ceu: ['#070b16', '#16233c'],
      grama: ['#487a38', '#3a672d'],
      sat: 0.86,
      sombra: 1,
      noite: 1,
    },
    {
      n: '2016 a 2026',
      sub: 'luz refletida, grama em 3D e resolução cheia',
      linhas: 1440,
      seg: 36,
      luz: 2.45,
      amb: 0.8,
      ceu: ['#05070d', '#131a28'],
      grama: ['#4a7040', '#3e6236'],
      sat: 0.95,
      sombra: 1,
      noite: 1,
    },
  ];
  const eraDoAno = (a) => (a < 2005 ? 1 : a < 2010 ? 2 : a < 2016 ? 3 : 4);
  let ren,
    cv,
    W = 1,
    H = 1,
    rw = 1,
    rh = 1,
    cena,
    band,
    cam3,
    alvo,
    tela2,
    cenaF,
    camF,
    era = 0,
    E = ERAS[0],
    cam = {},
    grupo,
    bonecos = {},
    snap = { value: null },
    uT = { value: 0 },
    uP = { value: 0 },
    bola,
    rast = [],
    redeM,
    led,
    ledT,
    ledTxt = '',
    sol,
    manchas = [],
    torc,
    poseT = 0,
    anis = 1,
    quali = 0,
    fios = null,
    conta = 0,
    cantos = [],
    papel = null,
    telao = null,
    golOn = 0;
  THREE.ColorManagement.enabled = false;
  function abrir(c) {
    cv = c;
    ren = new THREE.WebGLRenderer({ canvas: c, antialias: false, powerPreference: 'high-performance' });
    ren.outputColorSpace = THREE.LinearSRGBColorSpace;
    ren.shadowMap.type = THREE.PCFSoftShadowMap;
    anis = Math.min(4, ren.capabilities.getMaxAnisotropy());
    cam3 = new THREE.PerspectiveCamera(40, 1, 0.1, 300);
    camF = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    cenaF = new THREE.Scene();
    tela2 = new THREE.ShaderMaterial({
      uniforms: {
        t: { value: null },
        z: { value: null },
        fo: { value: new THREE.Vector2() },
        r: { value: new THREE.Vector2() },
        e: { value: 0 },
        s: { value: 1 },
      },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      depthTest: false,
      /* fo: distância do foco e força do desfoque, como a lente de uma câmera de perto. Só entra nas cenas de perto */
      fragmentShader: `uniform sampler2D t,z;uniform vec2 fo;
  float dist(vec2 p){return 30./(300.-texture2D(z,p).x*299.9);}
  float raio(float d){return clamp((d>fo.x?d-fo.x-.9:(fo.x-d-.9)*1.4)/d,0.,1.)*fo.y;}
  uniform vec2 r;uniform float e,s;varying vec2 u;
  float b4(vec2 p){vec2 q=mod(p,4.);float a=mod(q.x+q.y*2.,4.);return fract((mod(q.x,2.)*2.+mod(q.y,2.)*3.+floor(q.x/2.)*.5+floor(q.y/2.)*.75)*.25+a*.0625);}
  void main(){vec3 c=texture2D(t,u).rgb;vec2 px=1./r;
   if(fo.y>0.){float d0=dist(u),r0=raio(d0),n=1.,ru=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)*6.28;
    for(int i=1;i<=28;i++){float f=float(i),q=sqrt(f/28.)*fo.y,a=f*2.39996+ru*.12;vec2 p=u+vec2(cos(a)*px.x*r.y,sin(a))*q;float d=dist(p),k=raio(d);if(d>d0)k=min(k,r0);float w=smoothstep(q-.0015,q+.0005,k);c+=texture2D(t,p).rgb*w;n+=w;}c/=n;}
   if(e>.5&&e<2.5)c=c*.5+.25*(texture2D(t,u+vec2(px.x*.8,0.)).rgb+texture2D(t,u-vec2(px.x*.8,0.)).rgb);
   if(e>2.5){vec3 g=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*.5236,k=mod(float(i),2.)<.5?.012:.026;vec3 q=texture2D(t,u+vec2(cos(a)*r.y/r.x,sin(a))*k).rgb;g+=max(q-.86,0.);}c+=g/12.*(e<3.5?1.1:.42);}
   float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,s);
   if(e<.5){vec2 p=floor(u*r);c=floor(c*23.+b4(p))/23.;}
   if(e>3.5){c=mix(c,c*c*(3.-2.*c),.25);vec2 d=u-.5;c*=1.-dot(d,d)*.35;}
   gl_FragColor=vec4(c,1.);}`,
    });
    cenaF.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), tela2));
  }
  function tamanho(w, h, dpr) {
    W = w;
    H = h;
    ren.setPixelRatio(1);
    const p = Math.min(dpr || 1, w < 760 ? 1.75 : 1.5);
    ren.setSize(Math.round(w * p), Math.round(h * p), false);
    const menor = Math.min(w, h),
      alt = Math.min(h * p, (E.linhas * h) / Math.max(menor, h * 0.62));
    rh = Math.max(120, Math.round(alt * [1, 0.8, 0.64, 0.5][quali]));
    rw = Math.max(120, Math.round((rh * w) / h));
    alvo?.dispose();
    alvo = new THREE.WebGLRenderTarget(rw, rh, {
      minFilter: era ? THREE.LinearFilter : THREE.NearestFilter,
      magFilter: era ? THREE.LinearFilter : THREE.NearestFilter,
      samples: era > 2 ? 4 : era ? 2 : 0,
    });
    if (era > 1) alvo.depthTexture = new THREE.DepthTexture(rw, rh, THREE.UnsignedIntType);
    tela2.uniforms.t.value = alvo.texture;
    tela2.uniforms.z.value = alvo.depthTexture;
    tela2.uniforms.r.value.set(rw, rh);
    tela2.uniforms.e.value = era;
    tela2.uniforms.s.value = E.sat;
    snap.value = new THREE.Vector2(rw / 2, rh / 2);
  }
  /* ---------- câmera com lente deslocada: o horizonte fica onde a tela pede ---------- */
  function camera(o) {
    const dx = o.alvo[0] - o.pos[0],
      dz = o.alvo[1] - o.pos[2],
      l = Math.hypot(dx, dz);
    cam = {
      x: o.pos[0],
      y: o.pos[1],
      z: o.pos[2],
      dx: dx / l,
      dz: dz / l,
      f: o.f,
      hor: o.hor + (o.sy || 0),
      cx: W / 2 + (o.sx || 0),
      df: o.df || 0,
      dk: o.dk || 1,
      rede: o.rede || 1,
    };
    cam3.position.set(cam.x, cam.y, cam.z);
    cam3.lookAt(cam.x + cam.dx, cam.y, cam.z + cam.dz);
    const n = 0.1 / cam.f;
    cam3.projectionMatrix.makePerspective(-cam.cx * n, (W - cam.cx) * n, cam.hor * n, -(H - cam.hor) * n, 0.1, 300);
    cam3.projectionMatrixInverse.copy(cam3.projectionMatrix).invert();
  }
  function proj(x, y, z) {
    const a = x - cam.x,
      b = z - cam.z,
      zr = a * cam.dx + b * cam.dz,
      xr = -a * cam.dz + b * cam.dx,
      k = cam.f / Math.max(0.2, zr);
    return [cam.cx + xr * k, cam.hor - (y - cam.y) * k, zr, k];
  }
  function noGol(sx, sy) {
    const a = (sx - cam.cx) / cam.f,
      b = -(sy - cam.hor) / cam.f,
      vx = cam.dx - cam.dz * a,
      vz = cam.dz + cam.dx * a,
      t = -cam.z / vz;
    return [cam.x + vx * t, cam.y + b * t];
  }
  function noChao(sx, sy) {
    const a = (sx - cam.cx) / cam.f,
      b = Math.max(0.02, (sy - cam.hor) / cam.f),
      t = cam.y / b;
    return [cam.x + (cam.dx - cam.dz * a) * t, cam.z + (cam.dz + cam.dx * a) * t];
  }
  /* ---------- materiais e texturas ---------- */
  const treme = (m) => {
    m.onBeforeCompile = (s) => {
      s.uniforms.uSnap = snap;
      s.vertexShader =
        'uniform vec2 uSnap;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nvec4 qq=gl_Position;qq.xy=floor(qq.xy/qq.w*uSnap+.5)/uSnap*qq.w;gl_Position=qq;',
        );
    };
    return m;
  };
  function mat(o, rug = 0.8) {
    if (era === 0) return treme(new THREE.MeshLambertMaterial({ flatShading: true, ...o }));
    if (era === 1) return new THREE.MeshLambertMaterial(o);
    if (era < 4)
      return new THREE.MeshPhongMaterial({
        shininess: rug < 0.65 ? 36 : 9,
        specular: rug < 0.65 ? (era === 3 ? 0x3a3a3a : 0x222222) : 0x141414,
        ...o,
      });
    return new THREE.MeshStandardMaterial({ roughness: rug, metalness: 0, ...o });
  }
  function tex(w, h, f, rep) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if (era === 0) {
      t.magFilter = THREE.NearestFilter;
      t.minFilter = THREE.NearestMipmapNearestFilter;
    } else t.anisotropy = anis;
    if (rep) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(...rep);
    }
    return t;
  }
  let sem = 7;
  const alea = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const faixas = (L, n = 64) =>
    tex(1, n, (g) =>
      L.forEach(([a, c], i) => {
        g.fillStyle = c;
        const b = L[i + 1] ? L[i + 1][0] : 1;
        g.fillRect(0, (1 - b) * n, 1, (b - a) * n + 1);
      }),
    );
  const mancha = () =>
    tex(64, 64, (g, w) => {
      const d = g.createRadialGradient(32, 32, 2, 32, 32, 31);
      d.addColorStop(0, 'rgba(0,0,0,.75)');
      d.addColorStop(0.6, 'rgba(0,0,0,.42)');
      d.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = d;
      g.fillRect(0, 0, w, w);
    });
  /* ---------- formas ---------- */
  function tubo(P, seg, k = 1) {
    const g = new THREE.LatheGeometry(
        P.map(([y, r]) => new THREE.Vector2(Math.max(0.0005, r * k), y * k)),
        seg,
      ),
      u = g.attributes.uv,
      p = g.attributes.position,
      a = P[0][0] * k,
      b = P[P.length - 1][0] * k;
    for (let i = 0; i < u.count; i++) u.setY(i, (p.getY(i) - a) / (b - a));
    return g;
  }
  function casca(A, seg, quina = 0.82, dob = 0) {
    // une anéis elípticos: [altura, meia largura, meia profundidade, avanço]
    const p = [],
      uv = [],
      ix = [],
      y0 = A[0][0],
      y1 = A[A.length - 1][0],
      s = (v) => Math.sign(v) * Math.abs(v) ** quina;
    A.forEach(([y, w, d, z = 0]) => {
      for (let i = 0; i <= seg; i++) {
        const t = (i / seg - 0.25) * 6.28319,
          o = 1 + dob * Math.sin(t * 5 + y * 31) * Math.sin(y * 19 + t * 3);
        p.push(s(Math.sin(t)) * w * o, y, s(Math.cos(t)) * d * o + z);
        uv.push(i / seg, (y - y0) / (y1 - y0));
      }
    });
    for (let j = 0; j < A.length - 1; j++)
      for (let i = 0; i < seg; i++) {
        const a = j * (seg + 1) + i,
          b = a + seg + 1;
        ix.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    const n = g.attributes.normal;
    for (let j = 0; j < A.length; j++) {
      const a = j * (seg + 1),
        b = a + seg,
        v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z);
      n.setXYZ(b, v.x, v.y, v.z);
    }
    return g;
  }
  const esfera = (r, s) => new THREE.SphereGeometry(r, s, Math.max(4, (s * 0.7) | 0));
  /* relevo do tecido e fios de cabelo */
  let texDobras = null,
    texDobrasEra = -1;
  function dobras() {
    if (texDobras && texDobrasEra === era) return texDobras;
    texDobrasEra = era;
    return (texDobras = tex(512, 256, (g, w, h) => {
      g.fillStyle = '#808080';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        const x = alea() * w,
          y = (0.3 + alea() * 0.65) * h,
          c = alea() < 0.5 ? '0,0,0' : '255,255,255';
        for (const [l, a] of [
          [16, 0.05],
          [9, 0.07],
          [4, 0.09],
        ]) {
          g.strokeStyle = `rgba(${c},${a})`;
          g.lineWidth = l;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x + (((i * 37) % 50) - 25), y + 16, x + (((i * 53) % 70) - 35), y + 24 + ((i * 29) % 34));
          g.stroke();
        }
      }
      if (era > 3)
        for (let y = 0; y < h; y += 3)
          for (let x = 0; x < w; x += 3) {
            g.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.035)';
            g.fillRect(x, y, 2, 2);
          }
    }));
  }
  const texPelo = (c) =>
    tex(256, 128, (g, w, h) => {
      g.fillStyle = c;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const x = alea() * w,
          y = alea() * h;
        g.strokeStyle = alea() < 0.6 ? 'rgba(0,0,0,.28)' : 'rgba(255,235,210,.13)';
        g.lineWidth = 0.8 + alea();
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (alea() - 0.5) * 5, y + 9 + alea() * 14);
        g.stroke();
      }
    });
  const Y = new THREE.Vector3(0, 1, 0),
    M4 = new THREE.Matrix4(),
    v1 = new THREE.Vector3(),
    v2 = new THREE.Vector3(),
    v3 = new THREE.Vector3();
  /* ---------- jogador: malha única com pele, roupa e cabelo presos a 15 ossos (corpos em jogo_molde.js) ---------- */
  const OSSOS = ['quad', 'tronco', 'cab', 'bE', 'bD', 'aE', 'aD', 'mE', 'mD', 'cE', 'cD', 'kE', 'kD', 'pE', 'pD'],
    JUNTA = ['q', 'peito', 'cab', 'omE', 'omD', 'coE', 'coD', 'maE', 'maD', 'qdE', 'qdD', 'joE', 'joD', 'toE', 'toD'];
  const MO = (() => {
    const b = (s, T) => {
        if (typeof s !== 'string') return s;
        const a = atob(s),
          u = new Uint8Array(a.length);
        for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i);
        return new T(u.buffer);
      },
      uv = Float32Array.from(b(MOLDE.uv, Uint16Array), (v) => v / 32767.5),
      R = {};
    for (const k in MOLDE.r) R[k] = new THREE.Vector3(...MOLDE.r[k]);
    const d = (a, c) => R[c].clone().sub(R[a]).normalize();
    return {
      b,
      uv,
      wi: b(MOLDE.wi, Uint8Array),
      ww: b(MOLDE.ww, Uint8Array),
      af: b(MOLDE.af, Uint8Array),
      ix: b(MOLDE.ix, Uint16Array),
      R,
      inv: JUNTA.map((j) => new THREE.Matrix4().makeTranslation(-R[j].x, -R[j].y, -R[j].z)),
      dir: {
        bE: d('omE', 'coE'),
        bD: d('omD', 'coD'),
        aE: d('coE', 'maE'),
        aD: d('coD', 'maD'),
        cE: d('qdE', 'joE'),
        cD: d('qdD', 'joD'),
        kE: d('joE', 'toE'),
        kD: d('joD', 'toD'),
      },
    };
  })();
  const NIVEL = () => 4 - era; // malha mais leve nas épocas antigas
  /* traços do rosto: pequenos ajustes na malha, em metros ou proporção. Os olhos ficam no lugar */
  const gs = (v, c, l) => Math.exp(-(((v - c) / l) ** 2)),
    sv = (a, b, v) => {
      const t = lim((v - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
  function esculpe(p, r) {
    const t = r.rosto || {},
      c = r.porte || {},
      T = (k) => t[k] || 0;
    MOLDE.partes.forEach((q) => {
      const cab = q.n === 'cabeca' || q.n === 'cabelo';
      for (let i = q.v; i < q.v + q.c; i++) {
        let x = p[i * 3],
          y = p[i * 3 + 1],
          z = p[i * 3 + 2];
        const s = Math.sign(x),
          ax = Math.abs(x);
        if (cab) {
          const f = sv(0.02, 0.07, z),
            pe = sv(1.535, 1.565, y);
          x *= 1 + T('maxilar') * (1 - sv(1.6, 1.655, y)) * pe * sv(-0.02, 0.03, z);
          x *= 1 + T('largo') * pe;
          const b = gs(ax, 0.05, 0.024) * gs(y, 1.622, 0.024) * f;
          x += s * T('bochecha') * b;
          z += T('bochecha') * b * 0.8;
          y -= T('queixo') * (1 - sv(1.555, 1.6, y)) * pe * f;
          z += T('mento') * gs(y, 1.562, 0.016) * gs(x, 0, 0.024) * f;
          const n = gs(y, 1.632, 0.02) * sv(0.12, 0.14, z) * (1 - sv(0.024, 0.034, ax));
          x *= 1 + T('nariz') * n;
          z += T('narina') * gs(y, 1.636, 0.014) * gs(x, 0, 0.014) * sv(0.13, 0.15, z);
          const m = gs(y, 1.601, 0.014) * sv(0.1, 0.125, z) * (1 - sv(0.034, 0.046, ax));
          x *= 1 + T('boca') * m;
          z += T('labio') * m * gs(x, 0, 0.026);
          y += (y - 1.601) * T('labioA') * m;
          z += T('testa') * gs(y, 1.725, 0.028) * f;
          x += s * T('orelha') * sv(0.068, 0.082, ax) * gs(y, 1.662, 0.03) * (1 - sv(0.05, 0.08, z));
          y += T('alto') * sv(1.71, 1.785, y);
          x *= 1 + T('pescoco') * (1 - sv(1.52, 1.57, y));
        } else if (q.n === 'camisa' || q.n === 'manga') x += s * (c.ombro || 0) * sv(0.09, 0.17, ax);
        p[i * 3] = x;
        p[i * 3 + 1] = y;
        p[i * 3 + 2] = z;
      }
    });
    return p;
  }
  /* corpo mais forte ou mais seco: a pele e a roupa saem ou entram pela normal. porte.perfil muda só uma altura do corpo: por parte, pares [altura no molde, metros], medidos numa foto */
  /* terceiro valor, quando existe: a medida de frente para trás, separada da largura */
  const perfil = (L, y, j = 1) => {
    const V = (q) => q[j] ?? q[1];
    if (y <= L[0][0]) return V(L[0]);
    for (let i = 1; i < L.length; i++)
      if (y <= L[i][0]) return mix(V(L[i - 1]), V(L[i]), (y - L[i - 1][0]) / (L[i][0] - L[i - 1][0]));
    return V(L[L.length - 1]);
  };
  const GROSSO = { camisa: 'tronco', calcao: 'coxa', perna: 'coxa', manga: 'braco', braco: 'braco', meia: 'canela' };
  /* formas da mão (jogo_molde.js): para cada uma, quanto cada vértice anda a partir da mão aberta e a normal nova. Feitas uma vez e usadas por todos */
  let FMAO = null;
  function formasMao() {
    if (FMAO) return FMAO;
    const q = MOLDE.partes.find((p) => p.n === 'mao'),
      B = Float32Array.from(MO.b(MOLDE.j.marcador.p, Int16Array), (v) => v / 15000).subarray(q.v * 3, (q.v + q.c) * 3),
      id = [],
      mp = new Map();
    for (let i = 0; i < q.c; i++) {
      const k = [0, 1, 2].map((j) => Math.round(B[i * 3 + j] * 2e3)).join('|');
      if (!mp.has(k)) mp.set(k, mp.size);
      id[i] = mp.get(k);
    }
    FMAO = {};
    for (const f in MOLDE.maos.formas) {
      const d = Float32Array.from(MO.b(MOLDE.maos.formas[f], Int16Array), (v) => v / 15000),
        P = B.map((v, i) => v + d[i]),
        ac = new Float32Array(mp.size * 3),
        n = new Float32Array(q.c * 3),
        [a, t] = q.l[0];
      for (let i = a; i < a + t; i += 3) {
        const V = [0, 1, 2].map((j) => MO.ix[i + j]),
          e = [0, 1, 2].map((j) => P[V[1] * 3 + j] - P[V[0] * 3 + j]),
          g = [0, 1, 2].map((j) => P[V[2] * 3 + j] - P[V[0] * 3 + j]),
          m = cru(e, g);
        for (const v of V) for (let j = 0; j < 3; j++) ac[id[v] * 3 + j] += m[j];
      }
      for (let i = 0; i < q.c; i++) {
        const a = id[i] * 3,
          l = Math.hypot(ac[a], ac[a + 1], ac[a + 2]) || 1;
        for (let j = 0; j < 3; j++) n[i * 3 + j] = ac[a + j] / l;
      }
      FMAO[f] = { d, n };
    }
    return FMAO;
  }
  /* direções da mão em repouso: dedo indicador, palma e o terceiro eixo */
  const BMAO = (() => {
    const o = {};
    for (const s of ['E', 'D']) {
      const v = MOLDE.maos.v[s],
        f = new THREE.Vector3(...v.f).normalize(),
        n = new THREE.Vector3(...v.n);
      n.addScaledVector(f, -n.dot(f)).normalize();
      o[s] = new THREE.Quaternion()
        .setFromRotationMatrix(new THREE.Matrix4().makeBasis(n, f, new THREE.Vector3().crossVectors(n, f)))
        .invert();
    }
    return o;
  })();
  function engrossa(p, n, c) {
    c = { ...c, canela: (c.coxa || 0) + 0.001 };
    MOLDE.partes.forEach((q) => {
      const e = c[GROSSO[q.n]];
      if (e) for (let i = q.v * 3; i < (q.v + q.c) * 3; i++) p[i] += n[i] * e;
      const L = c.perfil?.[q.n];
      if (L)
        for (let i = q.v; i < q.v + q.c; i++) {
          const y = p[i * 3 + 1];
          p[i * 3] += n[i * 3] * perfil(L, y);
          p[i * 3 + 2] += n[i * 3 + 2] * perfil(L, y, 2);
        }
    });
  }
  /* a camisa cai do peito como pano, sem copiar o relevo do corpo: o meio da frente é alisado e nunca entra na pele */
  function alisaPeito(p) {
    const q = MOLDE.partes[0],
      F = [];
    for (let i = q.v; i < q.v + q.c; i++) {
      const x = p[i * 3],
        y = p[i * 3 + 1],
        z = p[i * 3 + 2];
      if (z > 0.0 && y > 1.02 && y < 1.5 && Math.abs(x) < 0.2) F.push([x, y, z, i]);
    }
    const w = ([x, y, z]) => sv(1.1, 1.2, y) * (1 - sv(1.38, 1.45, y)) * sv(0.015, 0.06, z) * (1 - sv(0.125, 0.165, Math.abs(x))),
      N = F.map((a) => {
        const k = w(a);
        if (!k) return a[2];
        /* plano ajustado aos vizinhos: alisa sem achatar a curva do tronco */ let S = 0,
          X = 0,
          Y = 0,
          Z = 0,
          A = [];
        for (const b of F) {
          const dx = (b[0] - a[0]) / 0.045,
            dy = (b[1] - a[1]) / 0.06,
            g = Math.exp(-dx * dx - dy * dy);
          if (g < 0.01) continue;
          S += g;
          X += g * b[0];
          Y += g * b[1];
          Z += g * b[2];
          A.push([g, b]);
        }
        X /= S;
        Y /= S;
        Z /= S;
        let xx = 1e-9,
          xy = 0,
          yy = 1e-9,
          xz = 0,
          yz = 0;
        for (const [g, b] of A) {
          const u = b[0] - X,
            v = b[1] - Y,
            c = b[2] - Z;
          xx += g * u * u;
          xy += g * u * v;
          yy += g * v * v;
          xz += g * u * c;
          yz += g * v * c;
        }
        const D = xx * yy - xy * xy || 1e-9;
        return mix(a[2], Z + ((xz * yy - yz * xy) / D) * (a[0] - X) + ((yz * xx - xz * xy) / D) * (a[1] - Y) + 0.006, k);
      });
    F.forEach((a, i) => (p[a[3] * 3 + 2] = N[i]));
    return p;
  }
  function moldeDe(nome, r = {}) {
    const p = alisaPeito(
        esculpe(
          Float32Array.from(MO.b((MOLDE.j[nome] || MOLDE.j.marcador).p, Int16Array), (v) => v / 15000),
          r,
        ),
      ),
      n = new Float32Array(p.length),
      mp = new Map(),
      id = new Uint32Array(p.length / 3),
      ac = [];
    MOLDE.partes.forEach((q, g) => {
      const gr = g < 3 ? 0 : g === 9 ? 8 : g;
      for (let i = q.v; i < q.v + q.c; i++) {
        const k =
          gr + '|' + Math.round(p[i * 3] * 2e3) + '|' + Math.round(p[i * 3 + 1] * 2e3) + '|' + Math.round(p[i * 3 + 2] * 2e3);
        let c = mp.get(k);
        if (c === undefined) {
          c = ac.length / 3;
          mp.set(k, c);
          ac.push(0, 0, 0);
        }
        id[i] = c;
      }
      if (g === 9) return;
      const [a, t] = q.l[Math.min(NIVEL(), 1)];
      for (let i = a; i < a + t; i += 3) {
        const [A, B, C] = [0, 1, 2].map((j) => MO.ix[i + j] + q.v),
          e = [0, 1, 2].map((j) => p[B * 3 + j] - p[A * 3 + j]),
          f = [0, 1, 2].map((j) => p[C * 3 + j] - p[A * 3 + j]),
          m = cru(e, f);
        for (const v of [A, B, C]) for (let j = 0; j < 3; j++) ac[id[v] * 3 + j] += m[j];
      }
    });
    for (let i = 0; i < id.length; i++) {
      const a = id[i] * 3,
        l = Math.hypot(ac[a], ac[a + 1], ac[a + 2]) || 1;
      for (let j = 0; j < 3; j++) n[i * 3 + j] = ac[a + j] / l;
    }
    if (r.porte) engrossa(p, n, r.porte);
    return { p, n };
  }
  /* luz de contorno: separa o jogador do gramado, como os refletores de um estádio */
  /* pano: a barra da camisa e a boca do calção balançam com a velocidade do jogador; tudo no vértice, sem custo por quadro no processador */
  const contra = (m, pano) => {
    if (pano && era > 1) m.customProgramCacheKey = () => 'pano' + (era > 2);
    if (era > 2 || (pano && era > 1))
      m.onBeforeCompile = (s) => {
        if (pano) {
          s.uniforms.uPano = pano;
          s.vertexShader =
            'uniform vec4 uPano;\n' +
            s.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\nfloat pb=uPano.w>.5?1.-smoothstep(.88,1.3,position.y):1.-smoothstep(.6,.95,position.y),pa=atan(position.x,position.z);float po=.5+.5*sin(pa*3.+position.y*16.-uPano.y)*cos(pa*2.-position.y*7.+uPano.y*.63);transformed+=normal*pb*uPano.x*(.014*po+.022*max(0.,-normal.z)*(.6+.4*sin(uPano.y*1.3+position.y*11.)));',
            );
        }
        if (pano)
          s.fragmentShader = s.fragmentShader.replace(
            '#include <opaque_fragment>',
            'if(!gl_FrontFacing)outgoingLight*=.2;/* avesso do pano */\n#include <opaque_fragment>',
          );
        if (era < 3) return;
        s.fragmentShader = s.fragmentShader.replace(
          '#include <opaque_fragment>',
          'float bq=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),2.6);outgoingLight+=bq*(.16+.34*max(0.,normal.y))*(diffuseColor.rgb*.7+.3);\n#include <opaque_fragment>',
        );
      };
    return m;
  };
  class Boneco {
    constructor(r, nome) {
      const k = (this.k = (r.alt || 1.8) / 1.8),
        g = (this.g = new THREE.Group()),
        fino = era > 2,
        { p, n } = moldeDe(nome, r),
        R = MO.R,
        NV = era && !r.sec ? Math.min(1, NIVEL()) : Math.min(4, NIVEL() + (r.sec && era > 0 ? 1 : 0));
      this.r = r;
      this.pano = { value: new THREE.Vector4(0, 0, 0, 1) };
      this.pano2 = { value: new THREE.Vector4(0, 0, 0, 0) };
      this.ossos = OSSOS.map(() => {
        const b = new THREE.Bone();
        b.matrixAutoUpdate = false;
        g.add(b);
        return b;
      });
      const esq = new THREE.Skeleton(this.ossos, MO.inv),
        I = new THREE.Matrix4();
      const lado = 2 ** (era === 0 ? 7 : era === 1 ? 8 : era === 2 ? 9 : r.sec ? 9 : 10),
        pano = fino ? { bumpMap: dobras(), bumpScale: era > 3 ? 1.5 : 1 } : {},
        dois = { side: THREE.DoubleSide },
        tomP = fino ? { bumpMap: poros(), bumpScale: 0.35 } : {},
        PB = (m) => {
          if (m.isMeshPhongMaterial) {
            m.shininess = 16;
            m.specular.setHex(0x1c1613);
          }
          return m;
        },
        pele = PB(mat({ color: r.pele, ...tomP }, 0.7)),
        sombra = (o) => {
          o.castShadow = !!E.sombra;
          o.receiveShadow = era > 1;
          return o;
        };
      const M = {
        camisa: () => mat({ map: tex(lado, lado / 2, (x, w, h) => pintaCamisa(x, w, h, r)), ...pano, ...dois }, 0.85),
        manga: () => mat({ map: faixas(r.manga, era ? 128 : 32), ...pano, ...dois }, 0.85),
        calcao: () =>
          mat(
            {
              ...(r.lista
                ? {
                    map: tex(256, 4, (x, w, h) => {
                      x.fillStyle = r.calcao;
                      x.fillRect(0, 0, w, h);
                      x.fillStyle = r.lista;
                      x.fillRect(0, 0, w * 0.065, h);
                    }),
                  }
                : { color: r.calcao }),
              ...pano,
              ...dois,
              polygonOffset: true,
              polygonOffsetFactor: 1.5,
              polygonOffsetUnits: 60,
            },
            0.85,
          ),
        braco: () =>
          r.manga2
            ? mat({ color: r.manga2, ...pano }, 0.85)
            : r.tatu
              ? PB(mat({ map: tex(512, 512, (x, w, h) => pintaTatu(x, w, h, r)), ...tomP }, 0.7))
              : pele,
        mao: () => (r.luva ? mat({ color: r.luva }, 0.7) : pele),
        perna: () =>
          r.alta
            ? mat(
                {
                  map: tex(8, 512, (x, w, h) => {
                    const Y = (v) => h - ((v - 0.3) / 0.4) * h;
                    x.fillStyle = r.pele;
                    x.fillRect(0, 0, w, h);
                    x.fillStyle = r.meia;
                    x.fillRect(0, Y(r.alta), w, h);
                    x.fillStyle = 'rgba(20,22,28,.16)';
                    x.fillRect(0, Y(r.alta - 0.012), w, 3);
                    x.fillRect(0, Y(r.alta - 0.018), w, 2);
                  }),
                },
                0.92,
              )
            : pele,
        meia: () =>
          mat(
            {
              map: faixas(
                [
                  [0, r.meia],
                  [0.035, r.meia2 || r.meia],
                  [0.13, r.meia],
                ],
                128,
              ),
              ...dois,
            },
            0.92,
          ),
        cabeca: () =>
          PB(
            mat(
              {
                map: tex(
                  r.sec && era > 1 ? 512 : [128, 512, 1024, 1024, 2048][era],
                  r.sec && era > 1 ? 256 : [64, 256, 512, 512, 1024][era],
                  (x, w, h) => pintaRosto(x, w, h, r),
                ),
                ...tomP,
              },
              0.7,
            ),
          ),
        cabelo: () => mat(era > 1 ? { map: texPelo(r.hc), ...dois } : { color: r.hc, ...dois }, 0.9),
      };
      M.mangal = M.manga;
      const cab = r.cabelo,
        est = PELO[cab],
        grosso = { curto: 0.0075, topete: 0.008, longo: 0.016, coque: 0.008, faixa: 0.011, capacete: 0.012 }[cab] || est?.g || 0,
        topo = R.cab.y + 0.1;
      for (const q of MOLDE.partes) {
        const nm = q.n;
        if (nm === (r.longa ? 'manga' : 'mangal') || (nm === 'cabelo' && !grosso) || (nm === 'braco' && r.longa)) continue;
        const f = (a, d) => a.subarray(q.v * d, (q.v + q.c) * d);
        let P = f(p, 3);
        if (nm === 'cabelo' && est)
          this.raizes = { P: P.slice(), N: f(n, 3).slice(), ix: MO.ix.slice(...(([a, t]) => [a, a + t])(q.l[1])) };
        if (nm === 'cabelo') {
          P = P.slice();
          const N = f(n, 3);
          for (let i = 0; i < q.c; i++) {
            const x = P[i * 3],
              y = P[i * 3 + 1],
              z = P[i * 3 + 2],
              ff = lim((z - 0.02) / 0.08, 0, 1) * lim((y - topo + 0.05) / 0.04, 0, 1);
            let e = grosso * (0.12 + (0.88 * MO.af[q.v + i]) / 255);
            if (est) e *= est.v?.(Math.abs(x), y, z) ?? 1;
            if (cab === 'topete') e += 0.03 * ff * (1 - Math.abs(x) / 0.09);
            if (fino) e *= 1 + 0.13 * Math.sin(x * 190 + z * 140) * Math.sin(z * 230 - y * 170);
            for (let j = 0; j < 3; j++) P[i * 3 + j] += N[i * 3 + j] * e;
          }
        }
        const geo = new THREE.BufferGeometry(),
          [a, t] = q.l[NV];
        geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
        geo.setAttribute('normal', new THREE.BufferAttribute(f(n, 3).slice(), 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(f(MO.uv, 2).slice(), 2));
        geo.setAttribute('skinIndex', new THREE.BufferAttribute(f(MO.wi, 4).slice(), 4));
        geo.setAttribute('skinWeight', new THREE.BufferAttribute(f(MO.ww, 4).slice(), 4, true));
        {
          const nl = NV,
            [a2, t2] = q.l[Math.min(4, Math.max(3, nl))],
            perto = new THREE.BufferAttribute(MO.ix.slice(a, a + t), 1);
          if (nm === 'cabelo' && est?.so) {
            const F = (P) => {
              const o = [];
              for (let i = 0; i < perto.count; i += 3) {
                const c = [0, 1, 2].map((k) => [0, 1, 2].reduce((s, j) => s + P[perto.getX(i + j) * 3 + k] / 3, 0));
                if (est.so(Math.abs(c[0]), c[1], c[2])) o.push(perto.getX(i), perto.getX(i + 1), perto.getX(i + 2));
              }
              return new THREE.BufferAttribute(new Uint16Array(o), 1);
            };
            const cx = F(P);
            geo.setIndex(cx);
            (this.det ||= []).push({ geo, perto: cx, longe: cx });
          } else {
            geo.setIndex(perto);
            (this.det ||= []).push({
              geo,
              perto,
              longe: era > 1 && nl < 3 ? new THREE.BufferAttribute(MO.ix.slice(a2, a2 + t2), 1) : perto,
            });
          }
        }
        if (nm === 'cabelo') geo.computeVertexNormals();
        if (nm === 'mao' && era)
          this.mao = { geo, P0: P.slice(), N0: geo.attributes.normal.array.slice(), w: { E: {}, D: {} }, c: q.c };
        if (nm === 'perna' && r.alta) {
          const U = geo.attributes.uv;
          for (let i = 0; i < q.c; i++) U.setXY(i, 0.5, lim((P[i * 3 + 1] - 0.3) / 0.4, 0.002, 0.998));
        }
        if ((nm === 'calcao' && r.lista) || (nm === 'braco' && r.tatu)) {
          const U = geo.attributes.uv,
            ca = nm === 'calcao';
          for (let i = 0; i < q.c; i++) {
            const x = P[i * 3],
              y = P[i * 3 + 1],
              z = P[i * 3 + 2];
            if (ca)
              U.setXY(
                i,
                Math.acos(lim((Math.abs(x) - 0.09) / Math.max(0.02, Math.hypot(Math.abs(x) - 0.09, z - 0.02)), -1, 1)) / Math.PI,
                0.5,
              );
            else
              U.setXY(
                i,
                (x < 0 ? 0.5 : 0) +
                  0.25 +
                  0.24 * Math.sin(Math.atan2(y - 1.35 + 0.75 * (Math.abs(x) - 0.2), z - 0.3 * (Math.abs(x) - 0.3) - 0.02)),
                lim((Math.abs(x) - 0.27) / 0.29, 0, 1),
              );
          }
        }
        const m = sombra(
          new THREE.SkinnedMesh(geo, contra(M[nm](), nm === 'camisa' ? this.pano : nm === 'calcao' ? this.pano2 : null)),
        );
        if (r.sec && /^(mao|cabelo)$/.test(nm)) m.castShadow = false;
        m.frustumCulled = false;
        m.bind(esq, I);
        g.add(m);
      }
      /* chuteiras: rígidas, presas ao pé */
      this.pes = ['E', 'D'].map(() => {
        const c = mat({ color: r.chuteira }, 0.34),
          L = [
            [-0.075, 0, 0, 0.05],
            [-0.073, 0.032, 0.12, 0.055],
            [-0.062, 0.041, 0.142, 0.064],
            [-0.035, 0.043, 0.14, 0.064],
            [-0.008, 0.042, 0.122, 0.05],
            [0.022, 0.039, 0.08, 0.018],
            [0.05, 0.041, 0.052, -0.004],
            [0.082, 0.043, 0.047, -0.006],
          ]
            .map((a) => a.map((v) => v * k))
            .map((a, i) => (r.cano && i > 5 ? [a[0] * r.cano, a[1] * (i > 6 ? 0.86 : 1), a[2] * (i > 6 ? 0.9 : 1), a[3]] : a)),
          s = new THREE.Group(),
          o = sombra(new THREE.Mesh(casca(L, Math.max(8, E.seg), 1), c));
        o.material.side = THREE.DoubleSide;
        s.add(o);
        if (fino) {
          const z = sombra(
            new THREE.Mesh(
              casca(
                [
                  [-0.079, 0.036, 0.138, 0.064],
                  [-0.066, 0.0425, 0.146, 0.065],
                ].map((a) => a.map((v) => v * k)),
                E.seg,
                1,
              ),
              mat({ color: '#f4f4f2' }, 0.5),
            ),
          );
          z.castShadow = false;
          (this.mi ||= []).push(z);
          s.add(z);
        }
        g.add(s);
        return s;
      });
      if (r.capitao && era) {
        const b = new THREE.Group();
        b.matrixAutoUpdate = false;
        const m = sombra(
          new THREE.Mesh(
            new THREE.CylinderGeometry(1, 1, 1, 16, 1, true),
            mat(
              {
                map: faixas(
                  [
                    [0, '#17171a'],
                    [0.36, '#f3f3f1'],
                    [0.62, '#17171a'],
                  ],
                  32,
                ),
                ...dois,
              },
              0.85,
            ),
          ),
        );
        m.castShadow = false;
        const d = MO.dir.bE;
        m.quaternion.setFromUnitVectors(Y, d);
        m.position.copy(d).multiplyScalar(0.155);
        m.scale.set(0.076, 0.045, 0.076);
        b.add(m);
        g.add(b);
        this.faixaCap = b;
      }
      /* fundo escuro sob a gola, para não se ver o gramado entre a camisa e o pescoço */
      if (era && !r.sec) {
        const b = new THREE.Group(),
          m = new THREE.Mesh(
            new THREE.SphereGeometry(1, 16, 8, 0, 6.2832, 0, 1.6),
            mat({ color: new THREE.Color(r.pele).multiplyScalar(0.86) }, 0.95),
          );
        b.matrixAutoUpdate = false;
        m.position.set(0, 1.405 - R.peito.y, -0.004 - R.peito.z);
        m.scale.set(0.115, 0.078, 0.06);
        b.add(m);
        g.add(b);
        this.fundo = b;
      }
      /* cabeça: olhos e complementos do cabelo */
      const cb = (this.cab = new THREE.Group());
      cb.matrixAutoUpdate = false;
      g.add(cb);
      const S = E.seg,
        na = (geo, m, x = 0, y = 0, z = 0) => {
          const o = sombra(new THREE.Mesh(geo, m));
          o.position.set(x, y, z);
          cb.add(o);
          return o;
        },
        pelo = mat(era > 1 ? { map: texPelo(r.hc) } : { color: r.hc }, 0.9);
      if (era)
        for (const o of (MOLDE.j[nome] || MOLDE.j.marcador).o) {
          const m = na(
            new THREE.SphereGeometry(o[3] * 0.985, Math.max(10, (S * 0.6) | 0), Math.max(8, (S * 0.5) | 0)),
            mat(
              {
                map: tex(256, 128, (x, w, h) => {
                  pintaOlho(x, w, h);
                  palpebra(x, w, h, r.pele);
                }),
              },
              0.2,
            ),
            o[0] * (1 + (r.rosto?.olhos || 0)) - R.cab.x,
            o[1] - R.cab.y,
            o[2] - R.cab.z,
          );
          m.rotation.y = -Math.sign(o[0]) * 0.03;
          m.castShadow = false;
          (this.olhos ||= []).push(m);
          (this.mi ||= []).push(m);
        }
      if (est?.m && era) {
        const o = na(
          mechas(this.raizes, est, R.cab, r.sec ? 0.38 : era > 2 ? 1 : 0.8),
          mat({ map: texMecha(r.hc, r.hcp || r.hc), side: THREE.DoubleSide }, 0.95),
        );
        o.castShadow = false;
        if (!est.sempre) (this.mi ||= []).push(o);
      }
      if (r.tiara) {
        const o = na(
          new THREE.CylinderGeometry(1, 1.015, r.elastica ? 0.036 : 0.032, Math.max(14, S), 1, true),
          mat({ color: r.tiara, ...dois }, 0.9),
          0,
          r.elastica ? 0.044 : 0.055,
          0.003,
        );
        o.scale.set(0.084, 1, 0.1115);
        o.rotation.x = 0.12;
        const tr = mat({ color: r.tiara, ...dois }, 0.9);
        if (!r.elastica)
          for (const s of [-1, 1]) {
            const a = na(new THREE.PlaneGeometry(0.016, 0.075), tr, s * 0.012, 0.0, -0.112);
            a.rotation.set(0.18, 0, s * 0.22);
            a.castShadow = false;
          }
        if (!r.elastica) na(esfera(0.011, 8), tr, 0, 0.036, -0.108);
      }
      if (cab === 'capacete') {
        const o = na(
          new THREE.SphereGeometry(1, Math.max(10, S), 8, 0, 6.2832, 0, 1.45),
          mat({ color: 0x17171a, ...dois }, 0.7),
          0,
          0.028,
          -0.012,
        );
        o.scale.set(0.098, 0.102, 0.122);
        o.rotation.x = -0.22;
      }
      if (cab === 'coque') {
        const o = na(esfera(1, Math.max(8, (S * 0.6) | 0)), pelo, 0, 0.085, -0.088);
        o.scale.set(0.036, 0.034, 0.034);
      }
      if (cab === 'faixa') {
        const o = na(
          new THREE.CylinderGeometry(1, 1.02, 0.03, Math.max(12, S), 1, true),
          mat({ color: r.faixa || '#f4f4f4', ...dois }, 0.9),
          0,
          0.058,
          -0.012,
        );
        o.scale.set(0.087, 1, 0.113);
        o.rotation.x = 0.12;
      }
      if (cab === 'longo') {
        const nu = Math.max(8, (S * 0.7) | 0),
          nv = era > 1 ? 9 : 4,
          P = [],
          U = [],
          X = [];
        for (let j = 0; j <= nv; j++)
          for (let i = 0; i <= nu; i++) {
            const a = mix(1.62, 6.2832 - 1.62, i / nu),
              t = j / nv,
              y = mix(0.05, -0.135 + 0.02 * Math.abs(Math.sin(a)), t),
              on = fino ? 0.004 * Math.sin(a * 19) * t : 0,
              rx = mix(0.094, 0.082 + 0.02 * t, t) + on,
              rz = mix(0.112, 0.09, t) + on;
            P.push(Math.sin(a) * rx, y, Math.cos(a) * rz - 0.014);
            U.push((i / nu) * 1.5, 1 - t);
          }
        for (let j = 0; j < nv; j++)
          for (let i = 0; i < nu; i++) {
            const a = j * (nu + 1) + i,
              b = a + nu + 1;
            X.push(a, b, a + 1, b, b + 1, a + 1);
          }
        const q = new THREE.BufferGeometry();
        q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
        q.setIndex(X);
        q.computeVertexNormals();
        const m = pelo.clone();
        m.side = THREE.DoubleSide;
        na(q, m);
      }
      this.manchas = [0, 1].map(() => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({ map: mapaMancha, transparent: true, depthWrite: false, opacity: E.sombra ? 0.4 : 0.8 }),
        );
        m.rotation.x = -Math.PI / 2;
        m.renderOrder = 1;
        g.add(m);
        return m;
      });
    }
    giro(up, fr, q = new THREE.Quaternion()) {
      v2.set(...up);
      v3.set(...fr);
      v3.addScaledVector(v2, -v2.dot(v3)).normalize();
      v1.crossVectors(v2, v3);
      return q.setFromRotationMatrix(M4.makeBasis(v1, v2, v3));
    }
    /* de longe, malha leve e sem olhos nem solado: na câmera de TV ninguém vê a diferença */
    longe(l) {
      if (l === this.lg) return;
      this.lg = l;
      for (const d of this.det) d.geo.setIndex(l ? d.longe : d.perto);
      for (const m of this.mi || []) m.visible = !l;
      if (E.sombra && this.r.sec) for (const p of this.pes) p.children[0].castShadow = !l;
      if (E.sombra) this.manchas[1].visible = !l;
    }
    osso(i, p, q) {
      const m = this.ossos[i].matrix;
      m.compose(v1.set(...p), q, v2.setScalar(this.k));
      this.ossos[i].matrixWorldNeedsUpdate = true;
    }
    /* dedos: cada mão caminha até a forma pedida (o.fmE, o.fmD) em cerca de um décimo de segundo */
    dedos(o) {
      const m = this.mao;
      if (!m || this.lg) return;
      const t = uT.value,
        k = m.t == null || t < m.t || t - m.t > 0.3 ? 1 : 1 - Math.exp(-(t - m.t) * 16);
      m.t = t;
      let muda = false;
      for (const s of ['E', 'D']) {
        const q = o['fm' + s] || (this.r.luva ? 'aberta' : 'solta');
        for (const f of ['solta', 'dedo', 'punho']) {
          const a = m.w[s][f] || 0,
            b = q === f ? 1 : 0,
            v = Math.abs(b - a) < 0.02 ? b : a + (b - a) * k;
          if (v !== a) {
            m.w[s][f] = v;
            muda = true;
          }
        }
      }
      if (!muda) return;
      const F = formasMao(),
        P = m.geo.attributes.position,
        N = m.geo.attributes.normal,
        p = P.array,
        n = N.array;
      p.set(m.P0);
      n.set(m.N0);
      for (const s of ['E', 'D'])
        for (const f in F) {
          const w = m.w[s][f];
          if (!w) continue;
          const d = F[f].d,
            e = F[f].n;
          for (let i = 0; i < m.c; i++) {
            if (m.P0[i * 3] > 0 !== (s === 'E')) continue;
            for (let j = i * 3; j < i * 3 + 3; j++) {
              p[j] += d[j] * w;
              n[j] += (e[j] - m.N0[j]) * w;
            }
          }
        }
      P.needsUpdate = N.needsUpdate = true;
    }
    /* força do balanço: segue a velocidade do quadril, com atraso, e a fase anda com ela */
    vento(o) {
      if (!isFinite(o.q[0] + o.q[1] + o.q[2])) return;
      const t = uT.value,
        a = this.vt,
        dt = a ? t - a[0] : 0;
      if (a && dt > 0 && dt < 0.25) {
        const v = Math.hypot(o.q[0] - a[1], (o.q[1] - a[2]) * 1.5, o.q[2] - a[3]) / dt,
          p = this.pano.value,
          e = 1 - Math.exp(-dt * 6);
        p.x = mix(p.x, lim(v / 7, 0, 1.15), e);
        p.y = (p.y + dt * (5 + Math.min(v, 8) * 1.6)) % 628.3185;
        this.pano2.value.x = p.x;
        this.pano2.value.y = p.y;
      }
      if (!a || dt) this.vt = [t, ...o.q];
    }
    poe(o) {
      this.vento(o);
      this.dedos(o);
      if (this.olhos && !!this.fechado !== !!o.fecha) {
        this.fechado = !!o.fecha;
        for (const m of this.olhos) m.rotation.y += this.fechado ? Math.PI : -Math.PI;
      }
      const up2 = o.upq || nor(add(o.up, [0, 1, 0], 0.8)),
        Q = this.giro(up2, o.Fq || o.F),
        T = this.giro(o.up, o.F),
        C = this.giro(o.up, o.olhar);
      this.osso(0, o.q, Q);
      this.osso(1, o.peito, T);
      this.osso(2, o.cab, C);
      this.cab.matrix.copy(this.ossos[2].matrix);
      this.cab.matrixWorldNeedsUpdate = true;
      /* cada membro segue o anterior pelo menor giro possível, para o tecido não torcer */
      const segue = (nm, pai, a, b) => {
        const d0 = v3.copy(MO.dir[nm]).applyQuaternion(pai),
          d1 = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(),
          q = new THREE.Quaternion().setFromUnitVectors(d0, d1).multiply(pai);
        this.osso(OSSOS.indexOf(nm), a, q);
        return q;
      };
      ['E', 'D'].forEach((n, i) => {
        const om = o['om' + n],
          co = o['co' + n],
          ma = o['ma' + n],
          qd = o['qd' + n],
          jo = o['jo' + n],
          to = o['to' + n],
          b = segue('b' + n, T, om, co),
          a = segue('a' + n, b, co, ma);
        {
          const dm = o['dm' + n];
          const hq = o['h' + n];
          let qm = dm
            ? new THREE.Quaternion()
                .setFromUnitVectors(v3.copy(MO.dir['a' + n]).applyQuaternion(a), new THREE.Vector3(...dm))
                .multiply(a)
            : a;
          if (hq) {
            /* mão orientada: direção do indicador e da palma no mundo */ const f = new THREE.Vector3(...hq.f).normalize(),
              p = new THREE.Vector3(...hq.n);
            p.addScaledVector(f, -p.dot(f)).normalize();
            const w = new THREE.Quaternion().setFromRotationMatrix(M4.makeBasis(p, f, v1.crossVectors(p, f))).multiply(BMAO[n]);
            qm = qm.clone().slerp(w, hq.w);
          }
          this.osso(7 + i, ma, qm);
        }
        const c = segue('c' + n, Q, qd, jo),
          k = segue('k' + n, c, jo, to);
        const sh = nor(sub(to, jo)),
          ergue = lim((to[1] - 0.12) * 4, 0, 1),
          pf = sub(
            o.F,
            sh.map((c) => c * dot(o.F, sh)),
          ),
          fr = nor(add(pf, sh, mix(0.06, 0.75, ergue))),
          cima = Math.abs(dot(sh, [0, 1, 0])) > 0.6 && !ergue ? [0, 1, 0] : sh.map((c) => -c),
          P = this.pes[i];
        this.osso(13 + i, to, k);
        if (o['pf' + n]) this.giro(o['pu' + n], o['pf' + n], P.quaternion);
        else this.giro(cima, fr, P.quaternion);
        P.position.set(...to);
      });
      if (this.fundo) {
        this.fundo.matrix.copy(this.ossos[1].matrix);
        this.fundo.matrixWorldNeedsUpdate = true;
      }
      if (this.faixaCap) {
        this.faixaCap.matrix.copy(this.ossos[3].matrix);
        this.faixaCap.matrixWorldNeedsUpdate = true;
      }
      const pa = [o.toE, o.toD];
      this.manchas.forEach((m, i) => {
        const a = i ? o.q : [(pa[0][0] + pa[1][0]) / 2, 0, (pa[0][2] + pa[1][2]) / 2],
          h = i ? lim(1.2 - o.q[1] * 0.4, 0.4, 1) : 1;
        m.position.set(a[0], 0.012 + i * 0.002, a[2]);
        m.scale.set(1.05 * h, 0.7 * h, 1);
      });
    }
  }
  let mapaMancha;
  /* ---------- cabelo: cada estilo diz a espessura da base (g, v), onde a base existe (so) e como nascem as mechas (m) ---------- */
  /* x já vem sem sinal; y e z em metros no molde (olhos em 1,676; topo em 1,786; testa em z .13) */
  const PELO = {
    /* Tévez 2005: preto, cacheado e curto, testa à mostra */
    encaracolado: {
      g: 0.0125,
      v: (x, y, z) => mix(0.55, 1.15, sv(1.69, 1.75, y)) * (1 - 0.45 * sv(0.085, 0.11, z)),
      n: 640,
      m: (x, y, z, a) =>
        y < 1.665 && z > -0.02
          ? null
          : {
              c: (y > 1.735 ? 0.021 : 0.013) + a() * 0.009,
              l: 0.0085,
              p: 0.55,
              d: [(a() - 0.5) * 1.1, (y > 1.73 ? 0.35 : -0.35) + (a() - 0.5) * 0.8, (a() - 0.25) * 0.9],
              q: -0.35,
              s: 1.15,
            },
    },
    /* Herrera 2008: preto, liso e desarrumado, com a franja jogada para um lado e as orelhas aparecendo */
    solto: {
      g: 0.0125,
      v: (x, y, z) => mix(0.45, 1.35, sv(1.69, 1.755, y)),
      n: 520,
      m: (x, y, z, a, sx) => {
        const f = sv(0.045, 0.105, z),
          l = 1 - sv(1.715, 1.745, y);
        if (y < 1.66 && z > -0.03) return null;
        if (l > 0.6) return { c: 0.02 + a() * 0.01, l: 0.0095, p: 0.8, d: [(a() - 0.5) * 0.3, -1, -0.75], q: -0.3, s: 0.25 };
        return {
          c: mix(0.03, 0.05, f) * (0.7 + a() * 0.5),
          l: 0.0105,
          p: 0.8,
          d: [(0.95 * f + 0.15) * sx + (a() - 0.5) * 0.5, mix(-0.25, 0.12, f) + (a() - 0.5) * 0.35, mix(-0.45, 0.62, f)],
          q: -0.35 - 0.65 * f,
          s: 0.4,
        };
      },
    },
    /* Guerrero 2012: lados raspados e topo escuro penteado para trás e para o lado */
    lateral: {
      g: 0.0115,
      so: (x, y, z) => x < 0.06 && y > 1.732,
      v: (x, y, z) => 0.75 + 0.7 * sv(0.0, 0.09, z),
      n: 420,
      m: (x, y, z, a, sx) =>
        x > 0.058 || y < 1.738
          ? null
          : {
              c: 0.03 + a() * 0.012,
              l: 0.01,
              p: 0.8,
              d: [-0.85 * sx + (a() - 0.5) * 0.25, 0.45 * sv(0.03, 0.1, z) + 0.05, -0.55 + (a() - 0.5) * 0.2],
              q: -0.35,
              s: 0.22,
            },
    },
    /* Jô 2017: lados baixos e cachos em pé no topo */
    cachinho: {
      g: 0.013,
      so: (x, y, z) => x < 0.066 && y > 1.73,
      v: (x, y, z) => 1 + 0.35 * sv(1.75, 1.785, y),
      n: 560,
      m: (x, y, z, a) =>
        x > 0.064 || y < 1.735
          ? null
          : { c: 0.018 + a() * 0.013, l: 0.007, d: [(a() - 0.5) * 0.9, 0.85, (a() - 0.5) * 0.9], q: 0, s: 1.25 },
    },
    /* Yuri Alberto 2025: lados em degradê e topo penteado para a frente e para cima */
    degrade: {
      g: 0.012,
      so: (x, y, z) => y > 1.722 && x < 0.07,
      v: (x, y, z) => 0.7 + 0.9 * sv(0.02, 0.1, z) * (x < 0.05),
      n: 340,
      m: (x, y, z, a) => {
        if (x > 0.062 || y < 1.735) return null;
        const f = sv(0.03, 0.11, z);
        return {
          c: 0.02 + 0.012 * f + a() * 0.007,
          l: 0.0105,
          p: 0.72,
          d: [(a() - 0.4) * 0.5, 0.35 + 0.6 * f, 0.75 - 0.1 * f],
          q: -0.35,
          s: 0.5,
        };
      },
    },
    /* Yuri Alberto, pelas fotos: castanho-escuro, topo cheio e ondulado que cai para a frente e para o lado, laterais curtas e nuca aparada */
    ondulado: {
      g: 0.0115,
      v: (x, y, z) =>
        mix(0.42, 1.35, sv(1.7, 1.76, y)) *
        mix(0.55, 1, sv(1.6, 1.66, y)) *
        (1 - 0.3 * sv(0.055, 0.075, x) * sv(1.7, 1.73, y)) *
        (1 - 0.85 * sv(1.725, 1.695, y) * sv(0.0, 0.03, z)),
      n: 560,
      m: (x, y, z, a) => {
        const f = sv(0.02, 0.11, z),
          l = 1 - sv(1.722, 1.75, y);
        if (y < 1.63 || (l > 0.45 && z > -0.005)) return null;
        if (l > 0.5) return { c: 0.01 + a() * 0.003, l: 0.008, p: 0.85, d: [-0.12, -1, -0.55], q: -0.1, s: 0.18 };
        return {
          c: 0.034 + a() * 0.014 - 0.012 * l,
          l: 0.0145,
          p: 0.55,
          d: [
            0.1 + (a() - 0.5) * 0.4 - 0.7 * sv(0.035, 0.065, x),
            0.26 + 0.22 * f - 0.35 * l - 0.55 * sv(0.04, 0.068, x),
            0.5 + 0.4 * f,
          ],
          q: -0.5 - 0.45 * f,
          s: 0.42,
        };
      },
    },
    /* Luizão 2001: curto, com a frente levemente levantada */
    penteado: {
      g: 0.0085,
      v: (x, y, z) => 1 + 0.5 * sv(0.06, 0.11, z) * (x < 0.05),
      n: 340,
      m: (x, y, z, a) => {
        const f = sv(0.05, 0.11, z),
          l = sv(0.045, 0.066, x);
        return z < -0.02 || l > 0.8
          ? null
          : {
              c: 0.015 + 0.009 * f + a() * 0.005,
              l: 0.0105,
              p: 0.7,
              d: [(a() - 0.5) * 0.25 - 0.12, -0.1 + 0.55 * f - 0.4 * l, 0.8 - 0.3 * l],
              q: -0.45,
              s: 0.2,
            };
      },
    },
    /* Ronaldo 2009: castanho, crespo e curto, testa alta */
    crespo: {
      g: 0.0125,
      so: (x, y, z) => !(z > 0.085 && y < 1.748),
      v: (x, y, z) => mix(0.5, 1.1, sv(1.69, 1.75, y)),
      n: 700,
      m: (x, y, z, a) =>
        (y < 1.68 && z > -0.02) || (z > 0.085 && y < 1.752)
          ? null
          : {
              c: 0.007 + a() * 0.006,
              l: 0.0072,
              p: 0.5,
              d: [(a() - 0.5) * 1.3, (a() - 0.4) * 1.1, (a() - 0.4) * 1.1],
              q: -0.2,
              s: 1.3,
            },
    },
    /* cabelo cheio e curto dos companheiros */
    cheio: {
      g: 0.0095,
      v: (x, y, z) => 0.75 + 0.45 * sv(1.72, 1.765, y),
      n: 300,
      m: (x, y, z, a) =>
        y < 1.735 ? null : { c: 0.01 + a() * 0.005, l: 0.01, p: 0.7, d: [(a() - 0.5) * 0.4, 0.05, 0.8], q: -0.35, s: 0.3 },
    },
    /* Vagner Love 2015: tranças finas que caem dos lados e atrás */
    trancas: {
      g: 0.007,
      n: 190,
      m: (x, y, z, a) => {
        const f = sv(0.03, 0.1, z);
        return {
          c: mix(0.105, 0.115, f) + a() * 0.02,
          l: 0.0068,
          p: 0.45,
          d: [0.25 * sv(0, 0.05, x) + 0.3 * f, -0.55 + 0.35 * f, -0.5 * f - 0.05],
          q: -2.6,
          s: 0.1,
        };
      },
    },
    /* cachos volumosos (David Luiz e outros) */
    cachos: {
      g: 0.018,
      n: 260,
      m: (x, y, z, a) => ({
        c: 0.034 + a() * 0.016,
        l: 0.013,
        p: 0.45,
        d: [(a() - 0.5) * 0.8, 0.4, (a() - 0.5) * 0.8],
        q: -0.2,
        s: 1.2,
      }),
    },
    /* juba do David Luiz: volume dos lados e atrás, na altura da orelha, visível também de longe */
    juba: {
      g: 0.05,
      v: (x, y, z) => (z > 0.07 ? 0.35 : y < 1.6 ? 1.25 : 1.05),
      n: 520,
      sempre: 1,
      m: (x, y, z, a) => ({
        c: 0.05 + a() * 0.03,
        l: 0.017,
        p: 0.4,
        d: [(a() - 0.3) * 0.9, -0.1 + a() * 0.5, (a() - 0.65) * 0.9],
        q: -0.35,
        s: 1.3,
      }),
    },
    /* rente (Memphis sob a tiara, Liedson): só a base fina */
    rente: { g: 0.0045 },
  };
  const texMecha = (c, p) =>
    tex(64, 64, (g, w, h) => {
      const d = g.createLinearGradient(0, h, 0, 0);
      d.addColorStop(0, c);
      d.addColorStop(0.45, c);
      d.addColorStop(1, p);
      g.fillStyle = d;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) {
        g.fillStyle = i % 2 ? 'rgba(0,0,0,.3)' : 'rgba(255,235,210,.10)';
        g.fillRect(alea() * w, 0, 1.2, h);
      }
    });
  /* mechas: tufos de três lados que nascem na malha da base, seguem a direção do estilo e não entram no crânio */
  function mechas({ P, N, ix }, e, C, den) {
    let s = 5;
    const a = () => (s = (s * 16807) % 2147483647) / 2147483647,
      T = [],
      ac = [];
    let tot = 0;
    for (let i = 0; i < ix.length; i += 3) {
      const [A, B, D] = [0, 1, 2].map((j) => [0, 1, 2].map((k) => P[ix[i + j] * 3 + k])),
        u = [0, 1, 2].map((k) => B[k] - A[k]),
        v = [0, 1, 2].map((k) => D[k] - A[k]);
      tot += Math.hypot(...cru(u, v));
      T.push([A, B, D, i]);
      ac.push(tot);
    }
    const p = [],
      n = [],
      uv = [],
      X = [],
      n0 = Math.round(e.n * den);
    for (let m = 0, tent = 0; m < n0 && tent < n0 * 5; tent++) {
      const r = a() * tot;
      let i = ac.findIndex((v) => v >= r);
      if (i < 0) continue;
      let u = a(),
        v = a();
      if (u + v > 1) {
        u = 1 - u;
        v = 1 - v;
      }
      const [A, B, D, o] = T[i],
        pt = [0, 1, 2].map((k) => A[k] + (B[k] - A[k]) * u + (D[k] - A[k]) * v),
        nm = nor([0, 1, 2].map((k) => N[ix[o] * 3 + k] * (1 - u - v) + N[ix[o + 1] * 3 + k] * u + N[ix[o + 2] * 3 + k] * v)),
        sx = pt[0] < 0 ? -1 : 1,
        f = e.m(Math.abs(pt[0]), pt[1], pt[2], a, sx);
      if (!f || (e.fr && pt[2] < 0.085 && a() < e.fr)) continue;
      m++;
      const d = nor([nm[0] * 0.55 + f.d[0] * sx, nm[1] * 0.55 + f.d[1], nm[2] * 0.55 + f.d[2]]),
        R = 5,
        vir = (a() - 0.5) * f.s,
        ba = p.length / 3,
        lt = nor(cru(d, nm)),
        gi = a() * 6.28;
      let q = pt.map((c, k) => c + nm[k] * e.g * 0.55),
        dr = d;
      for (let j = 0; j < R; j++) {
        const t = j / (R - 1);
        if (j) {
          dr = nor([
            dr[0] + vir * 0.35 * lt[0] + (f.s > 0.9 ? Math.cos(gi + j * 2.1) * 0.5 : 0),
            dr[1] + f.q * 0.32,
            dr[2] + vir * 0.35 * lt[2] + (f.s > 0.9 ? Math.sin(gi + j * 2.1) * 0.5 : 0),
          ]);
          q = q.map((c, k) => c + (dr[k] * f.c) / (R - 1));
          /* fora do crânio */ const E = [q[0] / 0.0815, (q[1] - 1.695) / 0.0985, (q[2] - 0.034) / 0.1045],
            l = Math.hypot(...E);
          if (l < 1) q = [q[0] / l, 1.695 + (q[1] - 1.695) / l, 0.034 + (q[2] - 0.034) / l];
        }
        const la = nor(cru(dr, nm)),
          cm = nor(cru(la, dr)),
          w = f.l * (t < 0.35 ? 0.8 + t * 0.57 : 1 - Math.pow((t - 0.35) / 0.65, 2) * (f.p ?? 0.8));
        for (let i = 0; i < 3; i++) {
          const g = i * 2.0944 + 0.52,
            cx = Math.cos(g) * w,
            cy = Math.sin(g) * w * 0.5;
          p.push(
            q[0] + la[0] * cx + cm[0] * cy - C.x,
            q[1] + la[1] * cx + cm[1] * cy - C.y,
            q[2] + la[2] * cx + cm[2] * cy - C.z,
          );
          const no = nor([
            nm[0] * 1.1 + la[0] * Math.cos(g) * 0.6 + cm[0] * Math.sin(g) * 0.5,
            nm[1] * 1.1 + la[1] * Math.cos(g) * 0.6 + cm[1] * Math.sin(g) * 0.5,
            nm[2] * 1.1 + la[2] * Math.cos(g) * 0.6 + cm[2] * Math.sin(g) * 0.5,
          ]);
          n.push(...no);
          uv.push((m * 0.37 + i * 0.21) % 1, t);
        }
        if (j)
          for (let i = 0; i < 3; i++) {
            const b = ba + j * 3,
              c = b - 3,
              k = (i + 1) % 3;
            X.push(c + i, b + i, c + k, b + i, b + k, c + k);
          }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(X);
    return g;
  }
  /* tatuagem genérica: desenho abstrato, sem copiar o de ninguém */
  function pintaTatu(g, w, h, r) {
    g.fillStyle = r.pele;
    g.fillRect(0, 0, w, h);
    let s = 23;
    const a = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const [meio, i0, i1] of r.tatu)
      for (let i = 0; i < 70; i++) {
        const x = (meio + a() * 0.5) * w,
          y = h - (i0 + (i1 - i0) * a()) * h,
          R = 6 + a() * 22;
        g.globalAlpha = 0.16 + a() * 0.22;
        g.strokeStyle = g.fillStyle = '#1b2326';
        g.lineWidth = 2 + a() * 4;
        g.beginPath();
        if (i % 3) g.arc(x, y, R, a() * 6, a() * 6 + 2.5);
        else {
          g.moveTo(x, y);
          g.quadraticCurveTo(x + R * 2 * (a() - 0.5), y + R, x + R * 3 * (a() - 0.5), y + R * 2 * (a() - 0.3));
        }
        i % 5 ? g.stroke() : g.fill();
      }
    g.globalAlpha = 1;
    for (const m of r.punho || []) {
      g.fillStyle = '#f1f1ee';
      g.fillRect(m * w, h - 0.95 * h, w * 0.5, 0.15 * h);
      g.fillStyle = 'rgba(20,22,28,.18)';
      g.fillRect(m * w, h - 0.88 * h, w * 0.5, 3);
    }
  }
  /* textura da camisa: 0 a .5 é a frente (centro em .25), .5 a 1 as costas (centro em .75); linha 0 é a gola */
  function pintaCamisa(g, w, h, r) {
    g.fillStyle = r.cor;
    g.fillRect(0, 0, w, h);
    const A = {
      g,
      w,
      h,
      ret: (u, v, a, b, c) => {
        g.fillStyle = c;
        g.fillRect(u * w, v * h, a * w, b * h);
      },
      listras: (n, l, c, v0 = 0, v1 = 1) => {
        g.fillStyle = c;
        for (let i = 0; i < n; i++) {
          const x = (i + 0.5) / n;
          g.fillRect((x - l / 2) * w, v0 * h, l * w, (v1 - v0) * h);
        }
      },
      forma: (P, c) => {
        g.fillStyle = c;
        g.beginPath();
        P.forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](u * w, v * h));
        g.closePath();
        g.fill();
      },
      grad: (v0, v1, a, b) => {
        const d = g.createLinearGradient(0, v0 * h, 0, v1 * h);
        d.addColorStop(0, a);
        d.addColorStop(1, b);
        g.fillStyle = d;
        g.fillRect(0, v0 * h, w, (v1 - v0) * h);
      },
    };
    r.pinta?.(A);
    {
      const vg = (u) => {
        const z = 0.074 * Math.cos((u - 0.25) * 6.2832) - 0.012;
        return (1.545 - 1.502 + 0.8 * lim(z, -0.05, 0.09)) / 0.693;
      };
      g.fillStyle = r.gola || r.cor;
      g.beginPath();
      g.moveTo(0, 0);
      for (let i = 0; i <= 64; i++) g.lineTo((i / 64) * w, (vg(i / 64) + 0.03) * h);
      g.lineTo(w, 0);
      g.closePath();
      g.fill();
    }
    const n = String(r.num ?? 9);
    g.save();
    g.translate(0.75 * w, 0.42 * h);
    g.scale((w / h) * 0.76, 1);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${h * 0.41}px Archivo,Arial,sans-serif`;
    if (r.nborda) {
      g.lineWidth = h * 0.03;
      g.strokeStyle = r.nborda;
      g.lineJoin = 'round';
      g.strokeText(n, 0, 0);
    }
    g.fillStyle = r.nc;
    g.fillText(n, 0, 0);
    g.restore();
    if (era > 2) {
      g.globalAlpha = 0.07;
      for (let i = 0; i < 34; i++) {
        const x = alea() * w,
          y = (0.45 + alea() * 0.5) * h;
        g.strokeStyle = i % 2 ? '#000' : '#fff';
        g.lineWidth = h * (0.008 + alea() * 0.02);
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(
          x + w * (alea() - 0.5) * 0.1,
          y + h * 0.1,
          x + w * (alea() - 0.5) * 0.16,
          y + h * (0.04 + alea() * 0.18),
        );
        g.stroke();
      }
      g.globalAlpha = 1;
    }
  }
  /* rosto desenhado sobre a cabeça aberta em cilindro: ângulo em volta do eixo e altura em metros a partir dos olhos */
  function pintaRosto(g, w, h, r) {
    const Y0 = 1.42,
      Y1 = 1.8,
      OY = 1.6765,
      U = (a) => (0.25 + a / 6.2832) * w,
      Vv = (y) => ((Y1 - OY - y) / (Y1 - Y0)) * h,
      ry = (m) => (m / (Y1 - Y0)) * h,
      rx = (a) => (a / 6.2832) * w,
      simples = era === 0;
    let s = 11;
    const ac = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const poli = (P, c, a, bl = 0) => {
        g.save();
        g.globalAlpha = a;
        g.fillStyle = c;
        g.beginPath();
        for (const vt of P.some((p) => p[0] < -1.57) ? [0, w] : [0]) {
          P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](U(x) + vt, Vv(y)));
          g.closePath();
        }
        if (bl) {
          g.shadowColor = c;
          g.shadowBlur = ry(bl);
        }
        g.fill();
        g.restore();
      },
      man = (a, y, dx, dy, c, al) => {
        const R = ry(dy);
        g.save();
        g.translate(U(a), Vv(y));
        g.scale(rx(dx) / R, 1);
        const d = g.createRadialGradient(0, 0, 0, 0, 0, R);
        d.addColorStop(0, c);
        d.addColorStop(1, c + '00');
        g.globalAlpha = al;
        g.fillStyle = d;
        g.fillRect(-R, -R, 2 * R, 2 * R);
        g.restore();
      },
      esp = (P) => [
        ...P,
        ...P.slice()
          .reverse()
          .map(([a, y]) => [-a, y]),
      ];
    g.fillStyle = r.pele;
    g.fillRect(0, 0, w, h);
    if (!simples) {
      for (const s of [-1, 1]) {
        man(s * 0.27, -0.004, 0.19, 0.021, '#3a1512', 0.26);
        man(s * 0.5, -0.036, 0.24, 0.026, '#b0402e', 0.16);
        man(s * 0.62, -0.06, 0.3, 0.02, '#2a120c', 0.12);
        man(s * 0.1, -0.052, 0.05, 0.008, '#200a08', 0.6);
        man(s * 1.38, -0.012, 0.16, 0.03, '#8a2a1c', 0.2);
      }
      man(0, -0.03, 0.09, 0.03, '#c04a38', 0.14);
      man(0, 0.045, 0.5, 0.03, '#fff0dc', 0.1);
      man(0, -0.12, 0.8, 0.016, '#1c0a06', 0.22);
    }
    /* cabelo rente e linha do cabelo */
    const su = r.sobe || 0,
      reta = r.linha === 'reta',
      LC = [
        ...(reta
          ? [
              [0, 0.061],
              [0.62, 0.062],
              [0.86, 0.059],
              [0.93, 0.04],
              [1.1, 0.026],
              [1.15, -0.008],
            ]
          : [
              [0, 0.062],
              [0.45, 0.064],
              [0.8, 0.054],
              [1, 0.034],
              [1.11, 0.012],
              [1.15, -0.008],
            ]
        ).map(([a, y]) => [a, y + su * (1 - sv(0.8, 1.1, a))]),
        [1.33, -0.008],
        [1.36, 0.005],
        [1.5, 0.008],
        [1.64, 0.004],
        [1.8, -0.014],
        [2, -0.042],
        [2.45, -0.066],
        [3.1425, -0.072],
      ],
      topo = [
        [3.1425, 0.2],
        [0, 0.2],
      ],
      ralo = r.cabelo === 'raspado';
    const LE = r.entrada ? LC.map(([a, y]) => [a, y + r.entrada * Math.exp(-(((a - 0.62) / 0.3) ** 2))]) : LC;
    if (r.cabelo !== 'careca') {
      if (r.lados && !simples) {
        /* lados em degradê: cheio em cima, ralo perto da orelha */ const d = g.createLinearGradient(0, Vv(0.07), 0, Vv(-0.05)),
          c = (a) =>
            r.hc +
            Math.round(a * 255)
              .toString(16)
              .padStart(2, '0');
        d.addColorStop(0, c(0.95));
        d.addColorStop(0.35, c(r.lados));
        d.addColorStop(1, c(r.lados * 0.45));
        for (const s of [-1, 1])
          poli(
            [...LE, ...topo].map(([a, y]) => [a * s, y]),
            d,
            1,
          );
      } else
        for (const s of [-1, 1])
          poli(
            [...LE, ...topo].map(([a, y]) => [a * s, y]),
            r.hc,
            ralo ? r.denso || 0.58 : 0.93,
            simples ? 0 : reta ? 0.002 : 0.006,
          );
    }
    if (ralo && era > 1) {
      g.save();
      g.beginPath();
      for (const s of [-1, 1])
        for (const vt of s < 0 ? [0, w] : [0])
          [...LE, ...topo].forEach(([a, y], i) => g[i ? 'lineTo' : 'moveTo'](U(a * s) + vt, Vv(y)));
      g.clip();
      for (let i = 0; i < (w * h) / 42; i++) {
        g.fillStyle = i % 3 ? r.hc + '8c' : 'rgba(255,225,195,.10)';
        g.fillRect(ac() * w, ac() * h * 0.62, 1 + ac() * 1.6, 1 + ac() * 2);
      }
      g.restore();
    }
    /* barba: sombra lisa e fios soltos */
    const bb = r.barba || 0,
      FB = [
        [0, -0.056],
        [0.12, -0.057],
        [0.28, -0.066],
        [0.45, -0.082],
        [0.8, -0.076],
        [1.03, -0.052],
        [1.12, -0.026],
        [1.15, r.cabelo === 'careca' ? -0.022 : 0.004],
        [1.33, r.cabelo === 'careca' ? -0.026 : 0],
        [1.27, -0.07],
        [1.05, -0.115],
        [0.6, -0.142],
        [0, -0.148],
      ].map(([a, y], i) =>
        r.cheia && i > 1 && i < 11
          ? [a - (i > 6 ? [0.05, 0.11, 0.12, 0.08][i - 7] : 0), y + [0, 0, 0.003, 0.007, 0.004, 0.0, 0.008, 0.01, 0, 0, 0][i]]
          : [a, y],
      );
    if (bb) {
      for (const s of [-1, 1])
        poli(
          FB.map(([a, y]) => [a * s, y]),
          r.hc,
          bb * (r.cheia ? 0.72 : 0.8),
          simples ? 0 : r.cheia ? 0.013 : 0.006,
        );
      if (era > 1) {
        g.save();
        g.beginPath();
        for (const s of [-1, 1]) FB.forEach(([a, y], i) => g[i ? 'lineTo' : 'moveTo'](U(a * s), Vv(y)));
        g.clip();
        g.strokeStyle = r.hc;
        g.lineWidth = Math.max(0.7, ry(0.0009));
        g.globalAlpha = bb < 0.2 ? 0.1 + bb : Math.min(1, bb + 0.25);
        for (let i = 0; i < 5200 * Math.min(1, bb + 0.3); i++) {
          const a = (ac() - 0.5) * 2.8,
            y = -ac() * 0.15,
            x = U(a),
            v = Vv(y);
          g.beginPath();
          g.moveTo(x, v);
          g.lineTo(x + (ac() - 0.5) * 2, v + ry(bb < 0.2 ? 0.0012 + ac() * 0.0014 : 0.003 + ac() * 0.003));
          g.stroke();
        }
        g.restore();
      }
    }
    /* boca: tom tirado da própria pele, sem parecer batom */
    const LP = new THREE.Color(r.pele),
      LS = '#' + LP.clone().lerp(new THREE.Color('#5a1f1a'), 0.5).getHexString(),
      LI = '#' + LP.clone().lerp(new THREE.Color('#8f4238'), 0.45).getHexString();
    const lab = (P, c, a) => poli(esp(P), c, a, simples ? 0 : 0.0012);
    if (simples) {
      g.fillStyle = 'rgba(70,22,18,.8)';
      g.fillRect(U(-0.2), Vv(-0.071), rx(0.4), Math.max(1, ry(0.006)));
    } else {
      lab(
        [
          [0, -0.065],
          [0.05, -0.063],
          [0.13, -0.068],
          [0.215, -0.0745],
          [0.1, -0.0745],
          [0, -0.0745],
        ],
        LS,
        0.62,
      );
      lab(
        [
          [0, -0.0735],
          [0.12, -0.0735],
          [0.215, -0.0745],
          [0.12, -0.084],
          [0, -0.0868],
        ],
        LI,
        0.5,
      );
      g.strokeStyle = '#30100c';
      g.globalAlpha = 0.8;
      g.lineWidth = ry(0.0016);
      g.beginPath();
      g.moveTo(U(-0.22), Vv(-0.0755));
      g.quadraticCurveTo(U(0), Vv(-0.0725), U(0.22), Vv(-0.0755));
      g.stroke();
      g.globalAlpha = 1;
    }
    /* sobrancelhas e cílios */
    for (const s of [-1, 1]) {
      const S = (
        r.sobReta
          ? [
              [0.075, 0.0115],
              [0.2, 0.017],
              [0.32, 0.0195],
              [0.4, 0.017],
              [0.47, 0.011],
              [0.4, 0.0125],
              [0.32, 0.0125],
              [0.2, 0.01],
              [0.075, 0.0055],
            ]
          : [
              [0.1, 0.019],
              [0.2, 0.0245],
              [0.3, 0.0265],
              [0.42, 0.0205],
              [0.3, 0.0215],
              [0.2, 0.018],
              [0.1, 0.0125],
            ]
      ).map(([a, y]) => [a * s, y]);
      if (simples) {
        g.fillStyle = '#f0ebe2';
        g.fillRect(U(s * 0.27) - rx(0.1), Vv(0.004), rx(0.2), ry(0.012));
        g.fillStyle = '#17100c';
        g.fillRect(U(s * 0.27) - rx(0.045), Vv(0.004), rx(0.09), ry(0.012));
        g.fillStyle = r.hc;
        g.fillRect(U(s * 0.27) - rx(0.15), Vv(0.026), rx(0.3), ry(0.008));
        continue;
      }
      poli(
        r.sobG ? S.map(([a, y]) => [a, y + (y > 0.02 ? r.sobG : -r.sobG * 0.3)]) : S,
        r.sob || r.hc,
        r.sobReta ? 0.5 : 0.78,
        r.sobReta ? 0.004 : 0.0015,
      );
      if (era > 2) {
        g.strokeStyle = r.sob || r.hc;
        g.lineWidth = ry(0.0008);
        g.globalAlpha = 0.75;
        for (let i = 0; i < 90; i++) {
          const t = ac(),
            a = mix(0.1, 0.42, t),
            y =
              (r.sobReta ? mix(0.0105, 0.0155, Math.sin(t * 2.6)) : mix(0.0155, 0.0235, Math.sin(t * 2.6))) +
              (ac() - 0.5) * 0.007;
          g.beginPath();
          g.moveTo(U(a * s), Vv(y));
          g.lineTo(U((a + 0.028) * s), Vv(y + 0.003 - 0.004 * t));
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      g.strokeStyle = '#140b08';
      g.lineWidth = ry(0.0022);
      g.globalAlpha = 0.85;
      g.beginPath();
      g.moveTo(U(s * 0.15), Vv(-0.002));
      g.quadraticCurveTo(U(s * 0.26), Vv(0.0085), U(s * 0.39), Vv(-0.001));
      g.stroke();
      g.globalAlpha = 1;
    }
    if (era > 2) {
      for (let i = 0; i < (w * h) / 90; i++) {
        g.fillStyle = ac() < 0.5 ? 'rgba(0,0,0,.035)' : 'rgba(255,220,190,.035)';
        g.fillRect(ac() * w, ac() * h, 1 + ac() * 2, 1 + ac() * 2);
      }
    }
  }
  /* do outro lado do globo fica a pálpebra: olhos fechados são o globo virado meia volta */
  function palpebra(g, w, h, pele) {
    g.fillStyle = pele;
    g.fillRect(w * 0.5, 0, w * 0.5, h);
    const x = w * 0.75,
      y = h * 0.56;
    g.strokeStyle = '#120a07';
    g.lineWidth = h * 0.035;
    g.beginPath();
    g.moveTo(x - w * 0.12, y - h * 0.03);
    g.quadraticCurveTo(x, y + h * 0.09, x + w * 0.12, y - h * 0.03);
    g.stroke();
    g.strokeStyle = 'rgba(40,18,8,.35)';
    g.lineWidth = h * 0.03;
    g.beginPath();
    g.moveTo(x - w * 0.11, y - h * 0.2);
    g.quadraticCurveTo(x, y - h * 0.27, x + w * 0.11, y - h * 0.2);
    g.stroke();
  }
  function pintaOlho(g, w, h) {
    g.fillStyle = '#e9e3db';
    g.fillRect(0, 0, w, h);
    const x = w * 0.25,
      y = h * 0.5,
      el = (a, c) => {
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(x, y, (a * w) / 6.2832, (a * h) / 3.1416, 0, 0, 7);
        g.fill();
      };
    el(0.44, '#1d100a');
    el(0.39, '#3d2415');
    el(0.2, '#050302');
    g.fillStyle = 'rgba(255,255,255,.9)';
    g.beginPath();
    g.arc(x + w * 0.018, y - h * 0.045, h * 0.016, 0, 7);
    g.fill();
  }
  let texPoros = null,
    texPorosE = null;
  const poros = () => {
    if (texPoros && texPorosE === cena) return texPoros;
    texPorosE = cena;
    return (texPoros = tex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = '#808080';
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 9000; i++) {
          g.fillStyle = alea() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.1)';
          g.fillRect(alea() * w, alea() * h, 1.5, 1.5);
        }
      },
      [3, 2],
    ));
  };
  /* ---------- estádio ---------- */
  /* a torcida veste branco, preto e cinza, como nas fotos do setor da Fiel */
  const CORES = () => {
      const L = [
        ['#f4f4f2', 38],
        ['#17171a', 34],
        ['#d9d9d6', 10],
        ['#6d6e72', 5],
      ];
      if (era > 1) L.push(['#3b3b40', 10]);
      const s = L.reduce((a, b) => a + b[1], 0);
      return () => {
        let v = alea() * s;
        for (const [c, p] of L) {
          v -= p;
          if (v < 0) return c;
        }
        return L[0][0];
      };
    },
    PELES = ['#e9c3a2', '#c98f66', '#9a6440', '#6d4229', '#4a2c1b'];
  function texTorcida() {
    const cor = CORES(),
      pq = !era;
    return tex(
      pq ? 512 : 1024,
      pq ? 256 : 512,
      (g, w, h) => {
        g.fillStyle = '#55585c';
        g.fillRect(0, 0, w, h);
        const l = pq ? 18 : 16,
          a = pq ? 21 : h / 28;
        for (let y = 0; y * a < h; y++) {
          g.fillStyle = '#7b7d7e';
          g.fillRect(0, y * a + a - 4, w, 2);
          g.fillStyle = '#37393d';
          g.fillRect(0, y * a + a - 2, w, 2);
          for (let x = 0; x * l < w; x++) {
            if (alea() < 0.05) continue;
            const X = x * l + ((y % 2) * l) / 2 + (alea() - 0.5) * 2,
              Y = y * a + alea() * 2.5,
              c = cor(),
              pe = PELES[(alea() * 5) | 0],
              t = alea();
            g.fillStyle = pe;
            if (alea() < 0.34) {
              g.fillRect(X + 1, Y - 1, 2.2, a * 0.6);
              g.fillRect(X + l - 4, Y - 1, 2.2, a * 0.6);
            }
            g.fillStyle = c;
            g.beginPath();
            g.roundRect(X + 1.5, Y + a * 0.44, l - 4, a * 0.62, [4, 4, 0, 0]);
            g.fill();
            if (t < 0.26) {
              g.fillStyle = c === '#131315' ? '#f4f4f2' : '#131315';
              for (const d of c === '#131315' ? [0.3, 0.5, 0.7] : [0.45])
                g.fillRect(X + l * d, Y + a * 0.46, c === '#131315' ? 1.4 : 3, a * 0.58);
            }
            g.fillStyle = pe;
            g.beginPath();
            g.arc(X + l * 0.45, Y + a * 0.28, l * 0.21, 0, 7);
            g.fill();
            g.fillStyle = '#1a120e';
            g.beginPath();
            g.arc(X + l * 0.45, Y + a * 0.24, l * 0.215, 3.1, 6.3);
            g.fill();
          }
        }
      },
      [1, 1],
    );
  }
  const degraus = (cor, claro) =>
    tex(64, 128, (c, w, h) => {
      c.fillStyle = cor;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) {
        c.fillStyle = claro;
        c.fillRect(0, i * 16, w, 5);
        c.fillStyle = 'rgba(0,0,0,.25)';
        c.fillRect(0, i * 16 + 13, w, 3);
      }
    });
  function setor(L, prof, alt, y0, n, base = ['#6a6c6e', '#8a8c8d']) {
    // arquibancada inclinada
    const g = new THREE.Group(),
      comp = Math.hypot(prof, alt),
      ang = Math.atan2(alt, prof);
    if (era < 3) {
      const t = texTorcida();
      t.repeat.set(L / (era ? 38 : 20), comp / (era ? 17 : 10));
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(L, comp),
        mat({ map: t, color: era ? 0xb9b9b9 : 0xb4b4b4, side: THREE.DoubleSide }),
      );
      m.rotation.x = -(Math.PI / 2 - ang);
      m.position.set(0, y0 + alt / 2, -prof / 2);
      g.add(m);
      torc.push(t);
    } else {
      const dt = degraus(...base);
      dt.wrapS = dt.wrapT = THREE.RepeatWrapping;
      dt.repeat.set(L / 4, n / 8);
      const deg = new THREE.Mesh(new THREE.PlaneGeometry(L, comp), mat({ map: dt, side: THREE.DoubleSide }));
      deg.rotation.x = -(Math.PI / 2 - ang);
      deg.position.set(0, y0 + alt / 2, -prof / 2);
      g.add(deg);
      /* atrás do gol, as dez primeiras filas usam o torcedor completo; o resto usa a versão leve, porque aparece com poucos pixels */
      const cor = CORES(),
        c = (L / 0.6) | 0,
        pf = L === 66 || L === 74 ? 10 : 0,
        m = new THREE.Matrix4(),
        q = new THREE.Quaternion(),
        cr = new THREE.Color();
      for (const [a0, a1, leve] of [
        [0, pf, 0],
        [pf, n, 1],
      ]) {
        if (a0 === a1) continue;
        const im = new THREE.InstancedMesh(pessoa(leve), torcidaMat(), c * (a1 - a0));
        let i = 0;
        for (let a = a0; a < a1; a++)
          for (let b = 0; b < c; b++) {
            if (alea() < 0.06 || b % 34 === 0) continue;
            const e = 0.92 + alea() * 0.16,
              x = ((b + 0.5 + (a % 2) * 0.4) / c) * L - L / 2 + (alea() - 0.5) * 0.2;
            q.setFromAxisAngle(Y, (alea() - 0.5) * 0.7);
            m.compose(
              v1.set(x, y0 + (alt * (a + 0.35)) / n, (-prof * (a + 0.35)) / n),
              q,
              v2.set(e, e * (0.9 + alea() * 0.2), e),
            );
            im.setMatrixAt(i, m);
            im.setColorAt(i, cr.set(cor()));
            i++;
          }
        im.count = i;
        im.computeBoundingSphere();
        im.boundingSphere.radius += 1;
        g.add(im);
      }
    }
    return g;
  }
  /* torcedor: tronco, cabeça com cabelo e braços, em poucos polígonos */
  function pessoa(leve) {
    const p = [],
      nn = [],
      c = [],
      f = [],
      junta = (g, x, y, z, sx, sy, sz, cor, b, rz = 0) => {
        g = g.index ? g.toNonIndexed() : g;
        g.scale(sx, sy, sz);
        g.rotateZ(rz);
        g.translate(x, y, z);
        g.computeVertexNormals();
        const a = g.attributes.position,
          n = g.attributes.normal;
        for (let i = 0; i < a.count; i++) {
          p.push(a.getX(i), a.getY(i), a.getZ(i));
          nn.push(n.getX(i), n.getY(i), n.getZ(i));
          c.push(typeof cor === 'function' ? cor(a.getY(i)) : cor);
          f.push(b);
        }
      };
    if (leve) {
      junta(new THREE.CylinderGeometry(1, 0.66, 1, 4, 1, true), 0, 0.47, 0, 0.235, 0.78, 0.14, 0, 0);
      junta(new THREE.OctahedronGeometry(1), 0, 0.96, 0.01, 0.125, 0.15, 0.125, 1, 0);
      junta(new THREE.ConeGeometry(1, 1, 4, 1, true), 0, 1.05, -0.02, 0.14, 0.13, 0.15, 2, 0);
    } else {
      junta(new THREE.CylinderGeometry(1, 0.72, 1, 6, 1, true), 0, 0.43, 0, 0.215, 0.7, 0.135, 0, 0);
      junta(new THREE.ConeGeometry(1, 1, 6, 1, true), 0, 0.825, 0, 0.215, 0.1, 0.135, 0, 0);
      junta(new THREE.SphereGeometry(1, 6, 3), 0, 0.97, 0, 0.1, 0.135, 0.115, 1, 0);
      junta(new THREE.SphereGeometry(1, 6, 2, 0, 6.3, 0, 1.45), 0, 0.995, -0.012, 0.112, 0.13, 0.125, 2, 0);
      for (const s of [-1, 1])
        junta(
          new THREE.CylinderGeometry(0.042, 0.045, 0.5, 3, 1, true),
          s * 0.243,
          0.6,
          0.04,
          1,
          1,
          1,
          (y) => (y > 0.6 ? 0 : 1),
          1,
          s * 0.15,
        );
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3));
    g.setAttribute('pele', new THREE.Float32BufferAttribute(c, 1));
    g.setAttribute('braco', new THREE.Float32BufferAttribute(f, 1));
    return g;
  }
  function torcidaMat() {
    const m = new THREE.MeshLambertMaterial({ color: era === 3 ? 0xbdbdbd : 0xb4b4b4 });
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = uT;
      s.uniforms.uP = uP;
      s.vertexShader =
        'attribute float pele;attribute float braco;uniform float uT,uP;varying float vPele;varying float vS;varying vec3 vL;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nfloat sd=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.9,78.2,37.7)))*43758.5);vPele=pele;vS=sd;vL=position;float pl=uP*step(.12,sd)*abs(sin(uT*7.+sd*6.28));transformed.y+=pl*.32+(sd>.82?abs(sin(uT*2.+sd*30.))*.05:0.);if(braco>.5&&(uP>.3&&sd>.3||sd>.86)){transformed.y=1.56-transformed.y+pl*.6;transformed.x*=1.08;}',
        );
      s.fragmentShader =
        'varying float vPele;varying float vS;varying vec3 vL;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          '#include <color_fragment>\nif(vPele>1.5)diffuseColor.rgb=mix(vec3(.06,.045,.04),vec3(.16,.1,.06),step(.8,fract(vS*17.)));else if(vPele>.5)diffuseColor.rgb=.78*mix(vec3(.9,.72,.58),vec3(.3,.18,.12),fract(vS*7.));else if(vL.y<.37+.04*fract(vS*5.))diffuseColor.rgb=mix(vec3(.055,.06,.08),vec3(.15,.19,.27),step(.62,fract(vS*11.)));else{diffuseColor.rgb*=.74+.26*fract(vS*23.);float t=fract(vS*31.),lu=dot(diffuseColor.rgb,vec3(.33));if(t<.3&&lu<.12)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7),step(.72,fract(vL.x*16.+.36)));else if(t<.2&&lu>.55)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06),step(abs(vL.x),.035));}',
        );
    };
    return m;
  }
  /* faixa de pano com listras e bandeiras da torcida, sem escudo */
  const pano = (L, A, s, claro) =>
    new THREE.Mesh(
      new THREE.PlaneGeometry(L, A),
      new THREE.MeshBasicMaterial({
        side: THREE.DoubleSide,
        map: tex(1024, 64, (g, w, h) => {
          g.fillStyle = claro ? '#ededea' : '#101012';
          g.fillRect(0, 0, w, h);
          g.fillStyle = claro ? '#101012' : '#ededea';
          g.font = '700 46px Archivo,Arial';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          const n = s.length;
          s.forEach((t, i) => g.fillText(t, ((i + 0.5) / n) * w, h / 2 + 2, w / n - 24));
        }),
      }),
    );
  function bandeiras(L) {
    for (const [x, y, z, e, t] of L) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4 * e, 2.2 * e, 10, 1),
        new THREE.MeshBasicMaterial({
          side: THREE.DoubleSide,
          color: E.noite ? 0xc4c4c4 : 0xffffff,
          map: tex(128, 96, (g, w, h) => {
            g.fillStyle = '#f2f2ef';
            g.fillRect(0, 0, w, h);
            g.fillStyle = '#101012';
            if (t === 0) for (let i = 0; i < 7; i += 2) g.fillRect(0, (i * h) / 7, w, h / 7);
            else if (t === 1) {
              g.fillRect(0, 0, w, h);
              g.fillStyle = '#f2f2ef';
              for (let i = 0; i < 4; i++) g.fillRect(w * (0.14 + i * 0.22), 0, w * 0.07, h);
            } else {
              g.beginPath();
              g.moveTo(0, 0);
              g.lineTo(w, 0);
              g.lineTo(0, h);
              g.fill();
            }
          }),
        }),
      );
      m.position.set(x, y, z);
      m.userData.b = [...m.geometry.attributes.position.array];
      m.userData.f = x;
      grupo.add(m);
      torc.push(m);
      const v = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 3.4 * e, 4),
        new THREE.MeshBasicMaterial({ color: 0x8a8a86 }),
      );
      v.position.set(x - 1.7 * e, y - 0.7 * e, z);
      grupo.add(v);
    }
  }
  /* Pacaembu até 2013: tobogã de concreto atrás do gol, curva aberta, refletores, árvores e prédios. Arena de Itaquera desde 2014: cobertura branca, duas alas e telões */
  function pacaembu() {
    const conc = ['#8d8b84', '#a9a69d'],
      f = setor(74, 25, 16, 2.2, 26, conc);
    f.position.set(0, 0, -13);
    grupo.add(f);
    const mc = mat({ color: E.noite ? 0x4c4d50 : 0xb9b5a9 });
    const cx = (w, hh, d, x, y, z, m = mc, ry = 0) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m);
      o.position.set(x, y, z);
      o.rotation.y = ry;
      grupo.add(o);
      return o;
    };
    cx(78, 1.5, 1, 0, 18.9, -38.6);
    for (const s of [-1, 1]) {
      cx(1.1, 1.1, 28.5, s * 37.6, 10.8, -25.6).rotation.x = -0.567;
      const q = setor(30, 15, 7.5, 1.8, 12, conc);
      q.rotation.y = (-s * Math.PI) / 3.4;
      q.position.set(s * 47, 0, -4);
      grupo.add(q);
      const a = setor(84, 17, 8.5, 1.8, 13, conc);
      a.rotation.y = (-s * Math.PI) / 2;
      a.position.set(s * 44, 0, 30);
      grupo.add(a);
    }
    const g1 = pano(74, 1.25, ['FIEL', 'CORINTHIANS', 'BANDO DE LOUCOS', 'CORINTHIANS', 'FIEL'], true);
    g1.position.set(0, 2.9, -12.7);
    grupo.add(g1);
    if (era > 0) {
      const s0 = new THREE.Mesh(
        new THREE.PlaneGeometry(200, 24),
        new THREE.MeshBasicMaterial({
          transparent: true,
          map: tex(1024, 128, (g, w, h) => {
            for (let i = 0; i < 420; i++) {
              const k = i / 420;
              g.fillStyle = E.noite
                ? ['#0e1713', '#121d17', '#17241b'][i % 3]
                : ['#5d7f4c', '#4d7040', '#3f6236', '#6d8c56'][i % 4];
              g.beginPath();
              g.arc(alea() * w, h * (0.45 + k * 0.6) + alea() * 8, 10 + alea() * 16, 0, 7);
              g.fill();
            }
          }),
        }),
      );
      s0.position.set(0, 12, -52);
      grupo.add(s0);
    }
    for (const x of [-41, 41]) {
      cx(0.7, 34, 0.7, x, 17, -32, mat({ color: 0x8b8d8e }));
      for (let i = 0; i < 3; i++) cx(6, 0.18, 0.4, x, 31.5 + i * 1.5, -32, mat({ color: 0x9a9c9d }));
      for (let i = 0; i < 15; i++) {
        const o = new THREE.Mesh(
          new THREE.CircleGeometry(0.5, 10),
          new THREE.MeshBasicMaterial({ color: E.noite ? 0xffffff : 0xdfe6ea }),
        );
        o.position.set(x - 2.4 + (i % 5) * 1.2, 31.6 + ((i / 5) | 0) * 1.5, -31.6);
        grupo.add(o);
      }
    }
    bandeiras(
      era
        ? [
            [-17, 9.5, -22, 1.2, 0],
            [-6, 14, -29, 1, 2],
            [11, 8.5, -20, 1.15, 1],
            [23, 13, -28, 1.2, 0],
          ]
        : [
            [-14, 9, -21, 1.3, 0],
            [15, 9, -21, 1.3, 1],
          ],
    );
  }
  function itaquera() {
    const cz = ['#2a2d33', '#454a52'],
      f = setor(66, 27, 13.5, 1.8, 28, cz);
    f.position.set(0, 0, -11.5);
    grupo.add(f);
    const br = new THREE.MeshBasicMaterial({ color: 0xe9edf2, side: THREE.DoubleSide }),
      bs = new THREE.MeshBasicMaterial({ color: 0x8e959f, side: THREE.DoubleSide }),
      pl = (w, hh, x, y, z, m, rx = 0, ry = 0) => {
        const o = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), m);
        o.position.set(x, y, z);
        o.rotation.set(rx, ry, 0);
        grupo.add(o);
        return o;
      };
    for (const s of [-1, 1]) {
      const a = setor(92, 13, 7, 1.6, 12, cz);
      a.rotation.y = (-s * Math.PI) / 2;
      a.position.set(s * 38, 0, 28);
      grupo.add(a);
      const b = setor(92, 14, 9, 11.5, 12, cz);
      b.rotation.y = (-s * Math.PI) / 2;
      b.position.set(s * 52, 0, 28);
      grupo.add(b);
      const v = pl(92, 3, s * 51.5, 10, 28, new THREE.MeshBasicMaterial({ color: 0x9fc0d8 }), 0, (-s * Math.PI) / 2);
      v.material.color.set(0x7f97a8);
    }
    /* parede branca do fundo, aberta para a noite, e cobertura branca de quina reta */
    pl(150, 3.2, 0, 17.6, -40, br);
    const te = new THREE.Mesh(
      new THREE.PlaneGeometry(170, 40),
      new THREE.MeshBasicMaterial({
        side: THREE.DoubleSide,
        map: tex(1024, 256, (g, w, h) => {
          const d = g.createLinearGradient(0, 0, 0, h);
          d.addColorStop(0, '#f1f4f8');
          d.addColorStop(1, '#a9b2be');
          g.fillStyle = d;
          g.fillRect(0, 0, w, h);
          g.strokeStyle = 'rgba(60,70,84,.35)';
          g.lineWidth = 2;
          for (let i = 0; i <= 34; i++) {
            g.beginPath();
            g.moveTo((i * w) / 34, 0);
            g.lineTo((i * w) / 34, h);
            g.stroke();
          }
          for (let i = 0; i <= 5; i++) {
            g.beginPath();
            g.moveTo(0, (i * h) / 5);
            g.lineTo(w, (i * h) / 5);
            g.stroke();
          }
        }),
      }),
    );
    te.rotation.x = Math.PI / 2 + 0.1;
    te.position.set(0, 28, -31);
    grupo.add(te);
    pl(170, 2.2, 0, 31, -11.2, br);
    pl(170, 0.35, 0, 29.75, -11.1, new THREE.MeshBasicMaterial({ color: 0xffffff }));
    let TX;
    {
      const cv = document.createElement('canvas');
      cv.width = 512;
      cv.height = 192;
      const g = cv.getContext('2d'),
        w = 512,
        h = 192;
      TX = new THREE.CanvasTexture(cv);
      telao = (t) => {
        g.fillStyle = t ? '#f4f4f2' : '#08080a';
        g.fillRect(0, 0, w, h);
        g.fillStyle = t ? '#0b0b0c' : '#f4f4f4';
        g.textAlign = 'center';
        g.font = `800 ${t ? 96 : 70}px Archivo,Arial`;
        g.fillText(t ? 'GOOOL!' : 'CORINTHIANS', w / 2, t ? 100 : 86, w - 40);
        g.font = '700 44px Archivo,Arial';
        g.fillStyle = t ? '#c21d33' : '#ff4a5e';
        g.fillText(t ? t.replace(/^G.*? D[EO] /, '') : 'VAI, TIMÃO!', w / 2, t ? 160 : 150, w - 40);
        for (let y = 0; y < h; y += 3) {
          g.fillStyle = 'rgba(0,0,0,.22)';
          g.fillRect(0, y, w, 1);
        }
        TX.needsUpdate = true;
      };
      telao('');
    }
    for (const s of [-1, 1]) {
      const t = te.clone();
      t.rotation.set(Math.PI / 2, s * 0.1, 0);
      t.scale.set(0.22, 3.2, 1);
      t.position.set(s * 56, 29, 34);
      grupo.add(t);
      pl(130, 2.2, s * 37, 30.4, 34, br, 0, (-s * Math.PI) / 2);
      const tl = pl(15, 5.6, s * 23, 22.6, -38.5, new THREE.MeshBasicMaterial({ map: TX }));
      tl.rotation.x = 0.08;
      pl(15.6, 6.2, s * 23, 22.6, -38.7, new THREE.MeshBasicMaterial({ color: 0x15171b })).rotation.x = 0.08;
    }
    const g1 = pano(66, 1.2, ['VAI, CORINTHIANS', 'LOUCOS POR TI', 'VAI, CORINTHIANS', 'FIEL TORCIDA'], false);
    g1.position.set(0, 2.55, -11.2);
    grupo.add(g1);
    bandeiras([
      [-20, 9.5, -23, 1.2, 0],
      [-8, 13, -31, 1, 1],
      [9, 8.5, -21, 1.15, 2],
      [21, 12.5, -30, 1.2, 0],
    ]);
  }
  function monta() {
    telao = null;
    papel = null;
    const gr = E.grama;
    fios = null;
    torc = [];
    sem = 7;
    grupo = new THREE.Group();
    cena = new THREE.Scene();
    cena.add(grupo);
    mapaMancha = mancha();
    cena.background = tex(4, 256, (g, w, h) => {
      const d = g.createLinearGradient(0, 0, 0, h * 0.6);
      d.addColorStop(0, E.ceu[0]);
      d.addColorStop(1, E.ceu[1]);
      g.fillStyle = d;
      g.fillRect(0, 0, w, h);
    });
    cena.background.minFilter = THREE.LinearFilter;
    cena.add(new THREE.HemisphereLight(E.noite ? 0xdfe9ff : 0xffffff, E.noite ? 0x55704a : 0x6f8f55, E.amb));
    sol = new THREE.DirectionalLight(E.noite ? 0xffffff : era ? 0xffe9c4 : 0xfff6e0, E.luz);
    sol.position.set(9, 17, 20);
    sol.target.position.set(0, 0, 6);
    cena.add(sol, sol.target);
    if (E.noite) {
      const l2 = new THREE.DirectionalLight(0xbfd4ff, 1.1);
      l2.position.set(-14, 12, -10);
      cena.add(l2);
    }
    ren.shadowMap.enabled = !!E.sombra;
    if (E.sombra) {
      sol.castShadow = true;
      const s = sol.shadow;
      s.mapSize.set(era === 4 ? 2048 : era === 1 ? 512 : 1024, era === 4 ? 2048 : era === 1 ? 512 : 1024);
      Object.assign(s.camera, { left: -15, right: 15, top: 14, bottom: -14, near: 2, far: 60 });
      s.bias = -0.0006;
      s.normalBias = 0.02;
      s.radius = era === 4 ? 3 : 1.5;
    }
    if (era === 4) {
      const pm = new THREE.PMREMGenerator(ren),
        s = new THREE.Scene(),
        cx = (c, x, y, z, w, a) => {
          const m = new THREE.Mesh(
            new THREE.PlaneGeometry(w, a),
            new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }),
          );
          m.position.set(x, y, z);
          m.lookAt(0, 0, 0);
          s.add(m);
        };
      s.background = new THREE.Color(0x20262f);
      cx(0x39512f, 0, -6, 0, 40, 40);
      for (const x of [-9, -3, 3, 9]) (cx(0xffffff, x, 9, -7, 3.4, 1.6), cx(0xffffff, x, 9, 8, 3.4, 1.6));
      cx(0x5a5f69, 0, 2, -14, 40, 7);
      cx(0x5a5f69, 0, 2, 14, 40, 7);
      cena.environment = pm.fromScene(s, 0.03).texture;
      pm.dispose();
    }
    /* gramado: faixas cortadas em sentidos alternados */
    const lado = era ? 256 : 64,
      gt = (c) =>
        tex(
          lado,
          lado,
          (g, w) => {
            g.fillStyle = c;
            g.fillRect(0, 0, w, w);
            for (let i = 0; i < w * w * (era ? 0.09 : 0.22); i++) {
              g.fillStyle = alea() < 0.5 ? `rgba(255,255,190,${era ? 0.07 : 0.09})` : `rgba(0,30,0,${era ? 0.12 : 0.13})`;
              const x = (alea() * w) | 0,
                y = (alea() * w) | 0;
              g.fillRect(x, y, 1, era ? 2 + alea() * 3 : 1);
            }
          },
          [era > 2 ? 24 : 14, 1],
        );
    for (let i = -3; i < 14; i++) {
      const t = gt(gr[(i + 4) % 2]);
      t.repeat.set(era > 2 ? 22 : 12, era > 2 ? 1.4 : 0.8);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(90, 5.5), mat({ map: t }, 1));
      m.rotation.x = -Math.PI / 2;
      m.position.set(0, 0, i * 5.5 + 2.75);
      m.receiveShadow = !!E.sombra;
      grupo.add(m);
    }
    if (era === 4) {
      const n = W < 760 ? 9000 : 26000,
        gg = new THREE.BufferGeometry(),
        v = [],
        c = [];
      for (let i = 0; i < 4; i++) {
        const a = i * 1.7,
          x = Math.cos(a) * 0.03,
          z = Math.sin(a) * 0.03,
          w = 0.007,
          t = (i % 2 ? 1 : -1) * 0.014,
          al = 0.024 + ((0.007 * i) % 0.02);
        v.push(x - w, 0, z, x + w, 0, z, x + t, al, z + t * 0.5);
        c.push(0.8, 0.82, 0.8, 0.8, 0.82, 0.8, 1.06, 1.07, 0.98);
      }
      gg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      gg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      gg.setAttribute(
        'normal',
        new THREE.Float32BufferAttribute(
          v.map((_, i) => (i % 3 === 1 ? 1 : 0)),
          3,
        ),
      );
      const im = new THREE.InstancedMesh(
          gg,
          ((m) => {
            m.onBeforeCompile = (s) => {
              s.fragmentShader = s.fragmentShader.replace(
                '#include <normal_fragment_begin>',
                'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;',
              );
            };
            return m;
          })(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })),
          n,
        ),
        m = new THREE.Matrix4(),
        q = new THREE.Quaternion(),
        cr = new THREE.Color();
      let i = 0;
      while (i < n) {
        const x = (alea() - 0.5) * 15,
          z = 2 + alea() * 16.5,
          l = Math.min(
            Math.abs(z - 16.5),
            Math.abs(z - 5.5) > 0.1 || Math.abs(x) > 9.2 ? 9 : 0,
            Math.hypot(x, z - 11) < 0.18 ? 0 : 9,
            Math.abs(Math.hypot(x, z - 11) - 9.15) + (z > 16.5 ? 0 : 9),
          );
        if (l < 0.09) continue;
        q.setFromAxisAngle(Y, alea() * 6.28);
        m.compose(v1.set(x, 0, z), q, v2.setScalar(0.8 + alea() * 0.5));
        im.setMatrixAt(i, m);
        im.setColorAt(i, cr.set(gr[(Math.floor(z / 5.5) + 4) % 2]).multiplyScalar(0.96 + alea() * 0.2));
        i++;
      }
      im.receiveShadow = true;
      im.frustumCulled = false;
      fios = im;
      fios.total = n;
      qualidade(quali);
      grupo.add(im);
    }
    /* manchas largas de tom: o gramado de verdade não tem uma cor só */
    if (era > 1) {
      const t = tex(
          256,
          256,
          (g, w) => {
            for (let i = 0; i < 170; i++) {
              const x = alea() * w,
                y = alea() * w,
                r = 14 + alea() * 44,
                c = alea() < 0.5 ? '20,40,10' : '190,200,120',
                d = g.createRadialGradient(x, y, 0, x, y, r);
              d.addColorStop(0, `rgba(${c},.045)`);
              d.addColorStop(1, `rgba(${c},0)`);
              g.fillStyle = d;
              for (const a of [-w, 0, w])
                for (const b of [-w, 0, w]) {
                  g.save();
                  g.translate(a, b);
                  g.fillRect(x - r, y - r, 2 * r, 2 * r);
                  g.restore();
                }
            }
          },
          [4, 4],
        ),
        m = new THREE.Mesh(
          new THREE.PlaneGeometry(90, 90),
          new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }),
        );
      m.rotation.x = -Math.PI / 2;
      m.position.set(0, 0.004, 30);
      m.renderOrder = -1;
      grupo.add(m);
    }
    const br = new THREE.MeshBasicMaterial({ color: E.noite ? 0xe9efe6 : 0xf4f6ee, transparent: era > 2, opacity: 0.92 }),
      lin = (x, z, w, d) => {
        if (era < 3) {
          w = Math.max(w, era ? 0.15 : 0.17);
          d = Math.max(d, era ? 0.15 : 0.17);
        }
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), br);
        m.rotation.x = -Math.PI / 2;
        m.position.set(x, era > 2 ? 0.008 : 0.03, z);
        grupo.add(m);
      },
      l = 0.12;
    lin(0, 0, 68, l);
    for (const s of [-1, 1]) {
      lin(s * 20.16, 8.25, l, 16.5);
      lin(s * 9.16, 2.75, l, 5.5);
      lin(s * 34, 26, l, 52);
    }
    lin(0, 16.5, 40.44, l);
    lin(0, 5.5, 18.44, l);
    lin(0, 52, 68, l);
    const arco = new THREE.Mesh(new THREE.RingGeometry(9.09, 9.21, era ? 40 : 14, 1, Math.PI + 0.644, Math.PI - 1.288), br);
    arco.rotation.x = -Math.PI / 2;
    arco.position.set(0, era > 2 ? 0.008 : 0.03, 11);
    grupo.add(arco);
    const mp = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), br);
    mp.rotation.x = -Math.PI / 2;
    mp.position.set(0, era > 2 ? 0.009 : 0.03, 11);
    grupo.add(mp);
    if (era < 4) {
      pacaembu();
      const ci = new THREE.Mesh(
        new THREE.PlaneGeometry(230, 26),
        new THREE.MeshBasicMaterial({
          map: tex(1024, 128, (g, w, h) => {
            for (let k = 0; k < 3; k++) {
              const c = E.noite ? ['#0f1830', '#0b1224', '#080d19'][k] : ['#b4c3d4', '#93a5b9', '#6f8296'][k];
              for (let x = 0; x < w; ) {
                const l = 8 + alea() * 20,
                  a = h * (0.25 + alea() * 0.6) * (1 - k * 0.2);
                g.fillStyle = c;
                g.fillRect(x, h - a, l, a);
                if (era)
                  for (let i = 0; i < a / 7; i++)
                    for (let j = 1; j < l / 5 - 1; j++)
                      if (alea() < (E.noite ? 0.24 : 0.35)) {
                        g.fillStyle = E.noite ? '#c9b37a' : 'rgba(255,255,255,.25)';
                        g.fillRect(x + j * 5, h - a + 3 + i * 7, 2, 3);
                      }
                x += l + alea() * 6;
              }
            }
          }),
          transparent: true,
          fog: false,
        }),
      );
      ci.position.set(0, 22, -85);
      grupo.add(ci);
    } else itaquera();
    if (E.noite)
      for (const x of era === 3 ? [-41, 41] : [-30, -18, -6, 6, 18, 30]) {
        const s = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: tex(64, 64, (g) => {
              const d = g.createRadialGradient(32, 32, 1, 32, 32, 31);
              d.addColorStop(0, 'rgba(255,255,255,1)');
              d.addColorStop(0.18, 'rgba(240,246,255,.8)');
              d.addColorStop(1, 'rgba(190,215,255,0)');
              g.fillStyle = d;
              g.fillRect(0, 0, 64, 64);
            }),
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        );
        s.position.set(x, era === 3 ? 33 : 29.3, era === 3 ? -31 : -11);
        s.scale.set(era === 3 ? 15 : 7, era === 3 ? 11 : 5, 1);
        grupo.add(s);
      }
    const mu = new THREE.Mesh(
      new THREE.BoxGeometry(120, 2.2, 0.2),
      mat({ color: era < 4 ? (E.noite ? 0x4a4b4d : 0xb3afa4) : 0x1d2027 }),
    );
    mu.position.set(0, 1, -10.4);
    grupo.add(mu);
    /* placas */
    golOn = 0;
    picado();
    ledT = document.createElement('canvas');
    ledT.width = 1024;
    ledT.height = 32;
    led = new THREE.CanvasTexture(ledT);
    led.wrapS = THREE.RepeatWrapping;
    led.magFilter = era ? THREE.LinearFilter : THREE.NearestFilter;
    led.minFilter = era ? THREE.LinearMipmapLinearFilter : THREE.NearestFilter;
    led.anisotropy = anis;
    ledTxt = '';
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(64, 1), new THREE.MeshBasicMaterial({ map: led }));
    pl.position.set(0, 0.5, -7);
    grupo.add(pl);
    const co = new THREE.Mesh(new THREE.BoxGeometry(64, 0.98, 0.1), mat({ color: 0x222222 }));
    co.position.set(0, 0.49, -7.07);
    grupo.add(co);
    /* gol e rede */
    const tr = mat({ color: 0xffffff }, 0.4),
      S = era ? 16 : 6;
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, TRAVE + 0.12, S), tr);
      m.position.set(s * (MEIO + 0.06), TRAVE / 2 + 0.06, 0);
      m.castShadow = !!E.sombra;
      grupo.add(m);
    }
    const tv = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, MEIO * 2 + 0.24, S), tr);
    tv.rotation.z = Math.PI / 2;
    tv.position.set(0, TRAVE + 0.06, 0);
    tv.castShadow = !!E.sombra;
    grupo.add(tv);
    const rt = tex(era ? 64 : 32, era ? 64 : 32, (g, w) => {
      g.clearRect(0, 0, w, w);
      g.strokeStyle = '#fff';
      g.lineWidth = era ? w * 0.13 : w * 0.12;
      g.strokeRect(0, 0, w, w);
    });
    rt.wrapS = rt.wrapT = THREE.RepeatWrapping;
    const mr = new THREE.MeshBasicMaterial({
        map: rt,
        transparent: true,
        opacity: era ? 0.62 : 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
        alphaTest: 0,
      }),
      NX = era ? 36 : 16,
      NY = era ? 14 : 6,
      passo = 0.16;
    redeM = { m: mr, op: mr.opacity };
    const plano = (nx, ny, f, ru, rv) => {
      const g = new THREE.PlaneGeometry(1, 1, nx, ny),
        u = g.attributes.uv,
        b = [];
      for (let i = 0; i < u.count; i++) {
        const x = u.getX(i),
          y = u.getY(i);
        b.push(f(x, y));
        u.setXY(i, (x * ru) / passo, (y * rv) / passo);
      }
      const m = new THREE.Mesh(g, mr);
      m.frustumCulled = false;
      grupo.add(m);
      return { g, b };
    };
    redeM.tras = plano(NX, NY, (x, y) => [(x - 0.5) * 2 * MEIO, y * TRAVE, -(FUNDO - y)], MEIO * 2, 2.6);
    redeM.teto = plano(NX, 4, (x, y) => [(x - 0.5) * 2 * MEIO, TRAVE, -y * (FUNDO - 1)], MEIO * 2, 0.9);
    redeM.e = plano(8, NY, (x, y) => [-MEIO, y * TRAVE, -x * (FUNDO - y)], 1.5, 2.44);
    redeM.d = plano(8, NY, (x, y) => [MEIO, y * TRAVE, -x * (FUNDO - y)], 1.5, 2.44);
    rede(null, 0, true);
    /* bandeirinha de escanteio, usada em uma comemoração */
    {
      band = new THREE.Group();
      const e = new THREE.Group(),
        m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.5, 6), mat({ color: 0xf4f4f0 }));
      m.position.y = 0.75;
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.32), mat({ color: 0xf2f2f0, side: THREE.DoubleSide }));
      p.position.set(0.21, 1.34, 0);
      m.castShadow = p.castShadow = !!E.sombra;
      e.add(m, p);
      band.add(e);
      band.visible = false;
      grupo.add(band);
      cantos = [-34, 34].map((x) => {
        const c = band.clone();
        c.visible = true;
        c.position.set(x, 0, 0);
        c.rotation.y = x > 0 ? 2.4 : 0.7;
        grupo.add(c);
        return c;
      });
    }
    /* bola */
    const GOM = [
      [0, 1, 0],
      [0, -1, 0],
    ];
    for (let i = 0; i < 5; i++)
      for (const s of [1, -1])
        GOM.push([
          0.894 * Math.cos(i * 1.2566 + (s < 0 ? 0.628 : 0)),
          s * 0.447,
          0.894 * Math.sin(i * 1.2566 + (s < 0 ? 0.628 : 0)),
        ]);
    const bt = tex(era ? 256 : 48, era ? 128 : 24, (g, w, h) => {
      const d = g.createImageData(w, h);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const v = ((y + 0.5) / h) * Math.PI,
            u = ((x + 0.5) / w) * 6.28319,
            n = [-Math.cos(u) * Math.sin(v), Math.cos(v), Math.sin(u) * Math.sin(v)];
          let a = -1,
            b = -1;
          for (const q of GOM) {
            const e = q[0] * n[0] + q[1] * n[1] + q[2] * n[2];
            if (e > a) {
              b = a;
              a = e;
            } else if (e > b) b = e;
          }
          let c = [246, 246, 244];
          if (era < 3) {
            if (a > 0.935) c = [24, 24, 28];
            else if (era && a - b < 0.012) c = [150, 150, 150];
          } else if (era === 3) {
            if (a > 0.93) c = [28, 30, 40];
            else if (a > 0.9) c = [210, 60, 50];
          } else {
            const f = Math.sin(Math.atan2(n[2], n[0]) * 3 + n[1] * 5);
            if (a > 0.945) c = [20, 22, 30];
            else if (Math.abs(f) < 0.16) c = [214, 48, 58];
          }
          const i = (y * w + x) * 4;
          d.data.set([...c, 255], i);
        }
      g.putImageData(d, 0, 0);
    });
    bola = new THREE.Mesh(new THREE.SphereGeometry(R, era ? 24 : 8, era ? 16 : 6), mat({ map: bt }, 0.45));
    bola.castShadow = !!E.sombra;
    grupo.add(bola);
    bola.sombra = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: mapaMancha, transparent: true, depthWrite: false, opacity: 0.8 }),
    );
    bola.sombra.rotation.x = -Math.PI / 2;
    grupo.add(bola.sombra);
    rast = [...Array(14)].map((_, i) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(R, era ? 8 : 5, era ? 6 : 4),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }),
      );
      m.visible = false;
      grupo.add(m);
      return m;
    });
  }
  function rede(r, t, zero) {
    const e = r ? r.e || 0 : 0;
    if (!zero && !r && !redeM.viva) return;
    redeM.viva = !!r;
    const osc = r && !e ? (r.m || 0) * Math.exp(-(t - r.t) * 3) * Math.cos((t - r.t) * 13) * 0.45 : 0,
      F = e + osc;
    const mexe = (p, f) => {
        const a = p.g.attributes.position;
        p.b.forEach((q, i) => {
          const d = f(q);
          a.setXYZ(i, q[0] + d[0], q[1] + d[1], q[2] + d[2]);
        });
        a.needsUpdate = true;
      },
      cai = (d) => Math.exp(-d / 0.55);
    mexe(redeM.tras, (q) =>
      r && (r.lado === 1 || !e) ? [0, 0, -F * cai((q[0] - r.x) ** 2 + (q[1] - r.y) ** 2) * Math.min(1, q[1] * 3)] : [0, 0, 0],
    );
    const l = r ? r.lado : 0;
    for (const [n, s] of [
      ['e', -1],
      ['d', 1],
    ])
      mexe(redeM[n], (q) =>
        r && Math.abs(l) === 2 && Math.sign(r.x) === s
          ? [s * Math.sign(l) * F * cai((q[2] - r.z) ** 2 + (q[1] - r.y) ** 2) * Math.min(1, -q[2] * 3), 0, 0]
          : [0, 0, 0],
      );
    mexe(redeM.teto, (q) =>
      r && Math.abs(l) === 3
        ? [0, Math.sign(l) * F * cai((q[2] - r.z) ** 2 + (q[0] - r.x) ** 2) * Math.min(1, -q[2] * 3), 0]
        : [0, 0, 0],
    );
  }
  /* no gol, a placa eletrônica pisca e corre, ideia tirada dos placares animados do primeiro FIFA. Nos estádios de placa pintada (até 2009) nada muda */
  function placaGol(f) {
    const t = f.t || 0,
      on = !!f.gol && era > 2;
    if (on !== !!golOn) {
      golOn = on;
      ledTxt = '';
      if (telao) telao(on ? f.gol : '');
    }
    if (!on) return placa(f.led);
    const inv = ((t * 2.5) | 0) % 2,
      s = (inv ? '~' : '') + f.gol;
    if (s === ledTxt) return;
    ledTxt = s;
    const g = ledT.getContext('2d');
    g.fillStyle = inv ? '#f4f4f2' : '#08080a';
    g.fillRect(0, 0, 1024, 32);
    g.fillStyle = inv ? '#111' : '#fff';
    g.font = '800 29px Archivo,Arial,sans-serif';
    const w = g.measureText(f.gol).width + 70,
      n = Math.max(1, Math.round(1024 / w));
    for (let i = 0; i < n; i++) g.fillText(f.gol, 30 + (i * 1024) / n, 27, 1024 / n - 40);
    led.repeat.set(3.4, 1);
    led.needsUpdate = true;
  }
  /* papel picado que cai do setor atrás do gol: uma malha só, e a placa de vídeo faz a queda */
  function picado() {
    const n = W < 760 ? 500 : 1100,
      g = new THREE.PlaneGeometry(0.17, 0.11),
      m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = uT;
      s.uniforms.uP = uP;
      s.vertexShader =
        'uniform float uT,uP;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvec3 o=instanceMatrix[3].xyz;float sd=fract(sin(dot(o.xz,vec2(12.9,78.2)))*43758.5),v=.9+sd*.9,q=uT*(2.+sd*4.)+sd*40.;float c=cos(q),z=sin(q);transformed=vec3(transformed.x,transformed.y*c,transformed.y*z);transformed.xz=mat2(cos(q*.6),sin(q*.6),-sin(q*.6),cos(q*.6))*transformed.xz;transformed.y+=-mod(uT*v+sd*9.,o.y)*1.;transformed.x+=sin(uT*(.7+sd)+sd*30.)*.7;transformed*=1.;if(uP<.02||sd>uP)transformed=vec3(0.,-90.,0.);',
        );
    };
    papel = new THREE.InstancedMesh(g, m, n);
    const M = new THREE.Matrix4(),
      cr = new THREE.Color();
    for (let i = 0; i < n; i++) {
      papel.setMatrixAt(i, M.makeTranslation((alea() - 0.5) * 46, 6 + alea() * 8, -1.6 - alea() * 15));
      papel.setColorAt(i, cr.set(i % 5 === 0 ? '#1a1a1c' : i % 5 === 1 ? '#d5d5d0' : '#f7f7f4'));
    }
    papel.frustumCulled = false;
    papel.visible = false;
    grupo.add(papel);
  }
  function placa(s) {
    if (s === ledTxt) return;
    ledTxt = s;
    const g = ledT.getContext('2d');
    g.fillStyle = era < 3 ? '#f3f3f0' : '#08080a';
    g.fillRect(0, 0, 1024, 32);
    g.fillStyle = era < 3 ? '#111' : '#fff';
    g.font = '700 25px Archivo,Arial,sans-serif';
    const w = g.measureText(s).width + 60,
      n = Math.max(1, Math.round(1024 / w));
    for (let i = 0; i < n; i++) g.fillText(s, 30 + (i * 1024) / n, 26, 1024 / n - 34);
    led.repeat.set(3.4, 1);
    led.needsUpdate = true;
  }
  /* ---------- uso ---------- */
  function epoca(e) {
    if (e === era && cena) return false;
    const d = (o) => {
      o.geometry?.dispose();
      const m = o.material;
      if (m) {
        m.map?.dispose();
        m.dispose();
      }
    };
    cena?.traverse(d);
    for (const k in bonecos) bonecos[k].g.traverse(d);
    bonecos = {};
    era = e;
    E = ERAS[e];
    monta();
    return true;
  }
  /* 'c:Ronaldo#7#2c180' é um companheiro com o uniforme de Ronaldo, 'r:santos#3#1c186' um adversário e 'g:#2f8f63#1c186' um goleiro. Eles usam textura menor e malha mais leve */
  const PAR = [
    { pele: '#c79468', hc: '#1d130e', cabelo: 'curto' },
    { pele: '#7d5136', hc: '#110b08', cabelo: 'raspado' },
    { pele: '#a8734d', hc: '#15100c', cabelo: 'curto', barba: 0.25 },
  ];
  /* o que é só do artilheiro não passa para quem usa a mesma camisa */
  const LISO = {
    sobe: 0,
    linha: null,
    denso: 0,
    alta: 0,
    punho: null,
    sob: null,
    cheia: 0,
    sobReta: 0,
    cano: 0,
    capitao: 0,
    tatu: null,
    tiara: null,
    entrada: 0,
    lados: 0,
    porte: null,
    sobG: 0,
    hcp: null,
    manga2: null,
  };
  function boneco(n) {
    return (bonecos[n] ||= ((b) => {
      cena.add(b.g);
      return b;
    })(
      (() => {
        const [a, c] = n.split('#'),
          bs = a.split('@')[0];
        if (/^[crg]:/.test(n)) {
          const [t, k] = [n[0], n.slice(2).split('#')],
            ap = Lances.aparencia(k[k.length - 1]);
          if (t === 'g')
            return new Boneco(
              { ...Roupas.cassio, ...Roupas.goleiro('#' + k[1]), faixa: undefined, barba: 0.2, num: 1, sec: 1, ...ap },
              'cassio',
            );
          const b = t === 'c' ? Roupas[k[0]] : Roupas.times[k[0]],
            h = (i) => ((+k[1] * (7 + i * 4) + k[2].length * 3 + k[2].charCodeAt(3) * 5 + i * 13) % 17) / 8 - 1;
          return new Boneco(
            {
              ...b,
              ...LISO,
              rosto: {
                maxilar: h(0) * 0.06,
                queixo: h(1) * 0.004,
                nariz: 0.08 + h(2) * 0.14,
                bochecha: h(3) * 0.003,
                narina: h(4) * 0.003,
                boca: h(5) * 0.06,
              },
              barba: Math.max(0, h(6)) * 0.1,
              faixa: undefined,
              corpo: {},
              sec: 1,
              ...ap,
              num: +k[1],
              ...(t === 'c' && { chuteira: +k[1] % 3 ? '#1b1b1e' : '#ececea' }),
            },
            'marcador',
          );
        }
        if (!a.startsWith('par:')) return new Boneco(Roupas[a], bs);
        const b = Roupas[a.slice(4)];
        return new Boneco({ ...b, cabelo: 'curto', barba: 0, faixa: undefined, alt: 1.78, ...PAR[c % 3], num: +c }, 'marcador');
      })(),
    ));
  }
  /* a sombra acompanha a jogada pelo campo; anda em passos do tamanho do ponto do mapa para não tremer */
  const LZ = [9, 17, 14],
    LU = (() => {
      const n = nor(LZ),
        d = nor(cru([0, 1, 0], n));
      return [d, cru(n, d)];
    })();
  function luzEm([x, z]) {
    const p = 30 / sol.shadow.mapSize.x,
      a = [x, 0, z],
      m = LU.map((u) => Math.round(dot(a, u) / p) * p - dot(a, u)),
      c = [0, 1, 2].map((i) => a[i] + LU[0][i] * m[0] + LU[1][i] * m[1]);
    sol.target.position.set(...c);
    sol.position.set(c[0] + LZ[0], c[1] + LZ[1], c[2] + LZ[2]);
    ren.shadowMap.autoUpdate = !quali || (conta = 1 - conta) > 0;
    if (!ren.shadowMap.autoUpdate) ren.shadowMap.needsUpdate = false;
  }
  const FR = new THREE.Frustum(),
    FM = new THREE.Matrix4(),
    FE = new THREE.Sphere(),
    FV = new THREE.Vector3();
  /* só desenha quem aparece (com folga para a sombra) e escolhe o detalhe pelo tamanho na tela */
  function detalhe(vivos) {
    cam3.updateMatrixWorld();
    FR.setFromProjectionMatrix(FM.multiplyMatrices(cam3.projectionMatrix, cam3.matrixWorldInverse));
    for (const n of vivos) {
      const b = bonecos[n];
      /* com a qualidade reduzida, a sombra é refeita só um quadro sim, outro não: o jogador anda na frente dela e a camisa pisca. Nesse caso ele não recebe a própria sombra, só a projeta no chão */
      if (b.semS !== quali > 0) {
        b.semS = quali > 0;
        b.g.traverse((o) => {
          if (o.isMesh) {
            o.recebe ??= o.receiveShadow;
            o.receiveShadow = o.recebe && !b.semS;
          }
        });
      }
      FE.center.setFromMatrixPosition(b.ossos[0].matrix);
      FE.radius = 3;
      b.g.visible = FR.intersectsSphere(FE);
      const d = -FV.copy(FE.center).applyMatrix4(cam3.matrixWorldInverse).z,
        px = ((cam3.projectionMatrix.elements[5] * 0.9) / Math.max(d, 0.1)) * H * Math.min(2, rh / H || 1);
      const lim0 = n.includes('reserva') ? 260 : /^[cr]:/.test(n) ? 190 : 110;
      b.longe(px < (b.lg ? lim0 + 15 : lim0));
    }
  }
  function qualidade(n) {
    quali = lim(n, 0, 3);
    if (fios) fios.count = (fios.total * [1, 0.6, 0.35, 0.2][quali]) | 0;
  }
  const feitas = new Set(),
    quentes = new Set();
  let espera = false,
    fila = [];
  /* deixa pronto o que ainda vai entrar em cena: monta os jogadores e desenha tudo uma vez, sem mostrar, para a placa de vídeo receber malhas, texturas e sombras antes da jogada */
  function prepara(L) {
    fila = [...new Set(L)].filter((n) => !bonecos[n]);
  }
  /* material da sombra separado por tipo de malha: com um só para todas, a placa de vídeo recebia um programa novo no meio do lance */
  const SOMB = {};
  function sombras(o) {
    if (!o.isMesh || o.isInstancedMesh || o.customDepthMaterial || Array.isArray(o.material)) return;
    o.customDepthMaterial = SOMB[(o.isSkinnedMesh ? 'p' : 'm') + (o.material.map ? 1 : 0)] ||= new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
    });
  }
  function aquece() {
    if (!fila.length && quentes.has(era)) return;
    quentes.add(era);
    const novos = fila.map(boneco);
    fila = [];
    const V = [],
      F = [],
      poe = (o) => {
        V.push([o, o.visible]);
        o.visible = true;
      };
    for (const n in bonecos) if (!novos.includes(bonecos[n])) V.push([bonecos[n].g, bonecos[n].g.visible]);
    novos.forEach((b) => poe(b.g));
    if (papel) poe(papel);
    poe(band);
    cena.traverse((o) => {
      sombras(o);
      if (o.isSprite) poe(o);
    });
    cena.traverseVisible((o) => {
      if ((o.isMesh || o.isSprite) && o.frustumCulled) {
        F.push(o);
        o.frustumCulled = false;
      }
    });
    const a = ren.shadowMap.autoUpdate;
    ren.shadowMap.autoUpdate = true;
    ren.render(cena, cam3);
    ren.shadowMap.autoUpdate = a;
    for (const o of F) o.frustumCulled = true;
    for (const [o, v] of V) o.visible = v;
    novos.forEach((b) => (b.g.visible = false));
  }
  function desenha(f) {
    if (espera) return;
    uT.value = f.t || 0;
    uP.value = mix(uP.value, f.festa ? 1 : 0, 0.15);
    for (const t of torc) {
      if (t.isTexture) {
        t.offset.y = f.festa ? (Math.floor((f.t || 0) * 8) % 2) * 0.012 : 0;
        continue;
      }
      const a = t.geometry.attributes.position,
        b = t.userData.b;
      for (let i = 0; i < a.count; i++) {
        const x = b[i * 3] + 1.7;
        a.setZ(i, Math.sin((f.t || 0) * (4 + uP.value * 3) + t.userData.f - x * 1.9) * 0.13 * x);
        a.setY(i, b[i * 3 + 1] + Math.sin((f.t || 0) * 2 + t.userData.f) * 0.05 * x);
      }
      a.needsUpdate = true;
    }
    placaGol(f);
    led.offset.x = era < 3 ? 0 : (f.t || 0) * (golOn ? 0.16 : 0.02);
    if (papel) papel.visible = uP.value > 0.02;
    const vivos = new Set(),
      nova = era > 0 || !poseT || Math.abs((f.t || 0) - poseT) > 1 / 14;
    if (nova) poseT = f.t || 0.001;
    for (const [n, o] of f.bonecos) {
      vivos.add(n);
      const novo = !bonecos[n],
        b = boneco(n);
      if (nova || novo || f.fixo) b.poe(o);
    }
    for (const n in bonecos) bonecos[n].g.visible = vivos.has(n);
    detalhe(vivos);
    const b = f.bola;
    bola.visible = !!b;
    bola.sombra.visible = !!b;
    if (b) {
      bola.position.set(...b);
      bola.scale.setScalar(f.bolaE || 1);
      bola.rotation.set(f.giro[0], 0, f.giro[1]);
      bola.sombra.position.set(b[0], 0.016, b[2]);
      const h = lim(b[1], 0, 4);
      bola.sombra.scale.setScalar(0.36 + h * 0.12);
      bola.sombra.material.opacity = (E.sombra ? 0.5 : 0.8) * (1 - h * 0.19);
    }
    rast.forEach((m, i) => {
      const p = f.rastro && f.rastro[f.rastro.length - 1 - i];
      m.visible = !!p && i > 0;
      if (m.visible) {
        m.position.set(...p);
        m.scale.setScalar(1 - i / 16);
        m.material.opacity = 0.3 * (1 - i / 14);
        m.material.color.setHex(f.efeito ? 0xff5265 : 0xffffff);
      }
    });
    band.visible = !!f.bandeira;
    for (const c of cantos) c.visible = !(f.bandeira && f.bandeira[0] * c.position.x > 0);
    if (f.bandeira) {
      const [x, z, a, rot] = f.bandeira;
      band.position.set(x, 0, z);
      band.rotation.set(0, rot, 0);
      band.children[0].rotation.x = a;
    }
    rede(f.rede, f.tb || 0);
    if (E.sombra) luzEm(f.foco || [0, 6]);
    redeM.m.opacity = redeM.op * cam.rede;
    tela2.uniforms.fo.value.set(cam.df, cam.df && era > 1 && quali < 2 ? 0.011 * cam.dk : 0);
    ren.setRenderTarget(alvo);
    /* na primeira vez em cada época, a placa de vídeo prepara os materiais sem travar a página; até lá, a imagem anterior fica na tela */
    if (!feitas.has(era) && !window.__parado && ren.compileAsync) {
      feitas.add(era);
      espera = true;
      const fim = () => {
        espera = false;
        window.dispatchEvent(new Event('cena'));
      };
      ren.compileAsync(cena, cam3).then(fim, fim);
      ren.setRenderTarget(null);
      return;
    }
    aquece();
    ren.render(cena, cam3);
    ren.setRenderTarget(null);
    ren.render(cenaF, camF);
  }
  return {
    ERAS,
    eraDoAno,
    abrir,
    qualidade,
    olho: () => [cam.x, cam.z],
    conta: (f) => {
      ren.info.autoReset = false;
      ren.info.reset();
      f();
      return { ...ren.info.render };
    },
    tamanho,
    camera,
    proj,
    noGol,
    noChao,
    epoca,
    desenha,
    prepara,
    get espera() {
      return espera;
    },
    get era() {
      return era;
    },
    get W() {
      return W;
    },
    get H() {
      return H;
    },
    get ren() {
      return ren;
    },
    esquece(n) {
      for (const k in bonecos)
        if (k.startsWith(n)) {
          cena.remove(bonecos[k].g);
          delete bonecos[k];
        }
    },
  };
})();
