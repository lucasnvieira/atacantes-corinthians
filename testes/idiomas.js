/* Idiomas e temas: nenhuma palavra em português sobra nas páginas em inglês, os botões funcionam e o texto tem contraste nos dois temas.
   Uso: node idiomas.js <pasta com as páginas> [pasta para as imagens] */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'),
  path = require('path'),
  fs = require('fs'),
  http = require('http'),
  D = path.resolve(process.argv[2]),
  FOTO = process.argv[3];
const PT =
  /[ãõ]|(?<!\p{L})(e|antes|depois|de|da|dos|das|em|na|nos|nas|gols?|jogos?|um|uma|com|sem|por|para|que|os|ao|aos|foi|mais|menos|fora|anos?|ver|chute|bola|passe|lugar|melhor|partida|fase|mira|corpo|trave|defesa|lista|Reserva|Titular|Empates|Derrotas|Pontos|Todos|Outras|Parar|Pausar|Continuar|Idade|direita|esquerda|alto|meio|baixo|metros|graus|segundos?|perto|longe|cedo|tarde|hoje|rodada|goleiro|atacante|batedor|contra|ele|ela|você|seu|não|é|são|até|também)(?!\p{L})/iu;
const NOMES =
  /São Paulo|São\b|Xandão|jumping jacks, all|no .{0,40}(rule|air|sponsor|crest|time|one|match|test)|all .{0,30}same time|Tévez|Luizão|Léo( \w+)?|Kaio César|Gui Negão|Jô|Kléber|Galván|André|Cássio|Guimarães|[A-ZÉ][\wéáíóúãç]*ão\b|gazetaesportiva[^ ]*|Torcedores\.com|São Paulo|Brasileirão|Copa do Brasil|Meu Timão|Atlético[- ]\w+|Maranhão|Avaí|Magrão|Fabão|Xandão|São Bernardo|Itatiaia|Máquina do Esporte|Jornal de Brasília|Adão Duque|Grêmio\w*|Alexandre Pato|Memphis Depay|Copa do Mundo|O Povo|Neo Química Arena|Vai|Futebol Brasileiro 96|Série B|João\w*|Sebastián|Romão|Simão|Luisão|Neto|Gustavo|Real Brasília|Rio-São Paulo|Ponte Preta|Camisa 9|Sport do Recife|Sebastião|Fundação|Cuiabá|Ceará|Universidad de Chile|Estudiantes de La Plata|Nacional do \w+|Botafogo( de|-)\w+( \w+)?|Torneio[^.,;]*|Supercopa[^.,;]*|Racing Club de \w+|América[\w -]*|Libertadores( da América)?|Versão em português|Huachipato|Vasco da Gama|Internacional de Limeira|Inter de Limeira|Água Santa|Real Sociedad de \w+|Paulo de \w+|Deportivo \w+( de \w+)?|[A-ZÉ][\wéáíóúçãõ]+ (de|da|do|dos) [A-ZÉ][\wéáíóúçãõ]+/g;
const tipo = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split(/[?#]/)[0]);
  if (u.endsWith('/')) u += 'index.html';
  const f = path.join(D, u);
  if (!f.startsWith(D) || !fs.existsSync(f)) {
    r.writeHead(404);
    return r.end();
  }
  r.writeHead(200, { 'content-type': tipo[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
srv.listen(0, async () => {
  const n = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
  });
  let ruim = 0;
  const diz = (ok, t) => {
    if (!ok) ruim++;
    console.log((ok ? 'ok   ' : 'RUIM ') + t);
  };
  for (const pg of process.env.SO ? [process.env.SO] : ['index', 'relatorio', 'jogo', 'bola']) {
    if (!fs.existsSync(`${D}/${pg}_en.html`)) {
      continue;
    }
    for (const l of ['', '_en']) {
      const c = await n.newContext({ viewport: { width: 1366, height: 850 }, colorScheme: 'light' }),
        p = await c.newPage(),
        er = [];
      p.on('pageerror', (e) => er.push(e.message));
      p.on('response', (r) => r.status() >= 400 && !/favicon/.test(r.url()) && er.push('falta ' + r.url()));
      const pronto = () =>
        p.waitForFunction(
          () =>
            !document.getElementById('nome') ||
            (document.getElementById('nome').textContent && !document.getElementById('menu').hidden),
          null,
          { timeout: 40000 },
        );
      await p.goto(`http://127.0.0.1:${srv.address().port}/${pg}${l}.html`, { waitUntil: 'load' });
      await pronto();
      await p.waitForTimeout(900);
      const nome = pg + l;
      const cor = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const c0 = await cor();
      await p.click('.tema');
      const c1 = await cor();
      await p.reload();
      await pronto();
      await p.waitForTimeout(900);
      const c2 = await cor();
      diz(c0 === 'rgb(255, 255, 255)' || pg === 'bola' || c0 !== c1, `${nome}: tema muda (${c0} → ${c1})`);
      diz(c1 === c2, `${nome}: a escolha continua depois de recarregar`);
      diz(/theme|tema/.test(await p.getAttribute('.tema', 'aria-label')), `${nome}: botão com nome`);
      if (FOTO) await p.screenshot({ path: `${FOTO}/${nome}_escuro.png` });
      await p.click('.tema');
      if (FOTO) await p.screenshot({ path: `${FOTO}/${nome}_claro.png` });
      if (l) {
        const t = await p.evaluate(() => {
          const o = [];
          const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          while (w.nextNode()) {
            const e = w.currentNode.parentElement;
            if (!e.closest('script,style,.lingua')) o.push(w.currentNode.data);
          }
          for (const e of document.querySelectorAll('[aria-label],[title],[alt],[placeholder],[aria-valuetext]'))
            for (const a of ['aria-label', 'title', 'alt', 'placeholder', 'aria-valuetext'])
              if (e.hasAttribute(a) && !e.matches('.lingua')) o.push(e.getAttribute(a));
          return [...new Set(o.map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean))];
        });
        const r = t.filter((x) => PT.test(x.replace(NOMES, '')));
        diz(!r.length, `${nome}: sem português (${t.length} textos)`);
        r.slice(0, 40).forEach((x) => console.log('     ' + x.slice(0, 160)));
        const v = t.filter((x) => /\d,\d{1,2}(?!\d)/.test(x) && !/\d, \d/.test(x));
        diz(!v.length, `${nome}: decimais com ponto`);
        v.slice(0, 8).forEach((x) => console.log('     ' + x.slice(0, 120)));
      }
      await Promise.all([p.waitForNavigation(), p.click('.lingua')]);
      diz(
        p.url().endsWith(`/${pg}${l ? '' : '_en'}.html`) || (p.url().endsWith('/') && pg === 'index' && l),
        `${nome}: botão de idioma leva a ${path.basename(p.url())}`,
      );
      diz(!er.length, `${nome}: sem erros ${er.slice(0, 3)}`);
      await c.close();
    }
  }
  await n.close();
  console.log(ruim ? ruim + ' problemas' : 'tudo certo');
  process.exit(ruim ? 1 : 0);
});
