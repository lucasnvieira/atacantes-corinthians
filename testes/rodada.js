/* roda os testes de uma rodada em paralelo e grava o resultado no log.
   Uso: node rodada.js <pasta da rodada, ex. 02_pe_de_apoio> "<pergunta>" "<o que mudou>" [pasta do jogo] [--peso] [--bola='{"grama":0.65}'] [--apoio=00_base] [--silhueta=...]
   --silhueta="72,65,64,69" grava quanto (%) a silhueta coincide com a do vídeo em 4 momentos (silhueta.js mede)
   --bola testa um ajuste que ainda não está no jogo; --apoio reaproveita a medida de uma rodada em que o corpo não mudou
   Grava rodadas/<pasta>/testes.json e uma linha em rodadas/rodadas.csv (a avaliação e a decisão ficam em branco) */
const fs = require('fs'),
  path = require('path'),
  { execFile } = require('child_process'),
  A = process.argv.slice(2),
  op = (k) => (A.find((a) => a.startsWith('--' + k + '=')) || '').slice(k.length + 3),
  peso = A.includes('--peso'),
  [nome, pergunta, mudou, pasta = require('path').resolve(__dirname, '../docs')] = A.filter((a) => !a.startsWith('--'));
const raiz = path.join(__dirname, '../rodadas'),
  dir = path.join(raiz, nome),
  LIM = { desliza: 10, folga: 15, quadro: 1000 / 60, silhueta: [74, 69, 69, 62] },
  sil = op('silhueta') ? op('silhueta').split(',').map(Number) : null; // limite da silhueta: 90% do que dois chutes reais coincidem entre si
const roda = (s, ...a) =>
  new Promise((ok, no) =>
    execFile('node', [path.join(__dirname, s), ...a], { timeout: 170000, maxBuffer: 1e7 }, (e, o, x) =>
      e ? no(new Error(s + ': ' + (x || e.message).slice(0, 300))) : ok(o.trim().split('\n')),
    ),
  );
(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const [b, ...ap] = await Promise.all([
      roda('bola.js', pasta, op('bola') || '{}'),
      ...(op('apoio')
        ? [JSON.parse(fs.readFileSync(path.join(raiz, op('apoio'), 'testes.json'))).apoio.map((x) => JSON.stringify(x))]
        : ['p,0,1', '2,3,4', '7,8,9'].map((l) => roda('apoio.js', l, pasta))),
    ]),
    pz = peso ? (await Promise.all([roda('peso.js', '0,1,2,3,4'), roda('peso.js', '5,6,7,8,9')])).flat() : [];
  const bola = JSON.parse(b[0]),
    apoio = ap.flat().map((l) => JSON.parse(l)),
    P = pz.map((l) =>
      Object.values(JSON.parse(l.slice(l.indexOf('{')))).reduce((m, [c, t]) => [Math.max(m[0], c), Math.max(m[1], t)], [0, 0]),
    );
  for (const x of apoio) {
    x.apoio_ok = x.lance === '9' ? null : x.desliza <= LIM.desliza;
    x.contato_ok = x.atraso !== null && x.atraso < LIM.quadro;
  } // Memphis chega de carrinho: o deslize dele é do lance
  const pico = P.length ? { chamadas: Math.max(...P.map((p) => p[0])), mil_triangulos: Math.max(...P.map((p) => p[1])) } : null,
    data = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(
    path.join(dir, 'testes.json'),
    JSON.stringify(
      {
        rodada: nome,
        data,
        limites: LIM,
        bola,
        apoio,
        pico,
        silhueta: sil && { momentos_ms: [-290, -130, -10, 190], coincide: sil },
      },
      null,
      1,
    ),
  );
  const pn = apoio.find((x) => x.lance === 'p'),
    sim = (v) => (v ? 'aprovado' : 'reprovado'),
    csv = path.join(raiz, 'rodadas.csv'),
    cab = [
      'rodada',
      'data',
      'pergunta',
      'o_que_mudou',
      'penalti_desliza_mm',
      'penalti_apoio',
      'penalti_atraso_ms',
      'penalti_contato',
      'lances_apoio_ok',
      'lances_contato_ok',
      'quique_m',
      'quique',
      'rolagem_m',
      'rolagem',
      'silhueta',
      'pico_chamadas',
      'pico_mil_triangulos',
      'avaliacao',
      'decisao',
    ],
    lin = [
      nome,
      data,
      pergunta,
      mudou,
      pn.desliza,
      sim(pn.apoio_ok),
      pn.atraso,
      sim(pn.contato_ok),
      apoio.filter((x) => x.apoio_ok).length + ' de ' + apoio.filter((x) => x.apoio_ok !== null).length,
      apoio.filter((x) => x.contato_ok).length + ' de ' + apoio.length,
      bola.quique,
      sim(bola.quique_ok),
      bola.rola,
      sim(bola.rola_ok),
      sil ? sil.map((v, i) => v >= LIM.silhueta[i]).filter(Boolean).length + ' de 4 (' + sil.join(', ') + '%)' : 'não medida',
      pico ? pico.chamadas : '',
      pico ? pico.mil_triangulos : '',
      '',
      '',
    ];
  const q = (v) => (/[",\n]/.test((v = String(v ?? ''))) ? '"' + v.replace(/"/g, '""') + '"' : v);
  let velho = fs.existsSync(csv)
    ? fs
        .readFileSync(csv, 'utf8')
        .replace(/^\ufeff/, '')
        .trim()
        .split('\n')
        .filter((l) => !l.startsWith(nome + ','))
    : [cab.join(',')];
  velho.push(lin.map(q).join(','));
  fs.writeFileSync(csv, '\ufeff' + velho.join('\n') + '\n');
  console.log(cab.map((c, i) => c + ': ' + lin[i]).join('\n'));
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
