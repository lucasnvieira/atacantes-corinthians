# Testes

Rodam no Node.js com o Playwright e abrem o jogo da pasta `docs/`:

```
npm install playwright && npx playwright install chromium
node testes/bola.js
```

Se o navegador já estiver instalado, use `CHROME=<caminho do executável>`.

| Pergunta | Teste |
|---|---|
| A bola quica e rola como em grama de verdade? | `bola.js` |
| O pé de apoio fica parado e o outro encosta na bola? | `apoio.js p,8` e `contato.js 0,8` |
| O corpo se move sem tranco e olha para a bola? | `olhar.js`, `penalti_saltos.js`, `trancos.js 8` |
| Alguma junta passa do limite do corpo humano? | `juntas.js 0` e `saltos.js 0` |
| O pênalti se parece com o da TV? | `silhueta.js` e `ajusta_pose.js` |
| Dá para jogar só com o teclado? | `teclas.js`, `cavada_teclado.js`, `modos.js` |
| O lance corre inteiro, sem parar para mirar? | `lance_continuo.js` |
| A mão do goleiro encontra a bola? | `defesa.js` |
| Depois do gol, a rede segura a bola? | `rede_fisica.js docs/jogo_regras.js` |
| Aparece número inválido, a camisa pisca, o desenho pesa? | `nan.js 1 2`, `pisca.js`, `peso.js 0` |
| Sobra português na versão em inglês? O tema claro e o escuro funcionam? | `idiomas.js docs` e `jogo_en.js docs/index_en.html 0 2` |
| A página pronta abre sem pedir nada a outros sites? | `pagina.js docs` |

`rodada.js` roda os testes principais em paralelo e grava uma linha em `rodadas/rodadas.csv`. As fases são contadas a partir do zero: 8 é a de Yuri Alberto.
