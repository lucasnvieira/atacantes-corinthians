# Os atacantes do Corinthians no século XXI, em dados

[Read in English](README.en.md)

O código de um estudo sobre os atacantes do Corinthians desde 2001, do dado na página até um jogo de chute ao gol em que o goleiro aprendeu sozinho a defender.

É um protótipo simples, fruto da curiosidade de quem ama futebol e o clube. Arranha a superfície de um assunto complexo e tem muito a melhorar.

**[Jogar o Camisa 9](https://lucasnvieira.github.io/atacantes-corinthians/)**, feito para computador e jogado no teclado, em português e em inglês. A [história e o relatório com os números](https://lucasvieira.tech/historias/atacantes-corinthians/) estão no meu site, e o [vídeo dos bastidores](https://youtu.be/vAwV5IHERck) mostra como tudo foi feito.

## Jogar no seu computador

```
python3 -m http.server 8000 --directory docs
```

Depois, abra `http://localhost:8000`.

## O que tem em cada pasta

| Pasta | O que faz |
|---|---|
| [`dados/`](dados/) | Lê as páginas salvas, cruza as fontes, confere as somas e gera os arquivos das páginas |
| [`corpo/`](corpo/) | Monta corpos, rostos e movimentos a partir de acervos abertos |
| [`docs/`](docs/) | O jogo Camisa 9, em JavaScript puro com Three.js. Os arquivos com `_en` são a versão em inglês |
| [`treino-goleiro/`](treino-goleiro/) | Treina a rede neural do goleiro, sem nenhuma biblioteca |
| [`testes/`](testes/) | Mede a física, os pés, os movimentos e a tela |
| `rodadas/` | O registro de cada rodada de ajuste: a pergunta, o que mudou e o que os testes mediram |
| [`video/`](video/) | As contas animadas em Manim, o ar em volta da bola e a montagem do vídeo dos bastidores |

## Uma mudança por rodada

Cada rodada muda uma coisa só, roda os testes e termina com uma linha em [`rodadas/rodadas.csv`](rodadas/rodadas.csv). Se um teste piora, a mudança volta. Algumas voltaram, e isso também está no registro.

## O que não está aqui

A base de jogadores, as páginas salvas, as fotos e os vídeos usados na leitura não são distribuídos. O código mostra como cada número foi obtido, e as fontes estão abaixo.

## Fontes e créditos

- Números dos atacantes: [Meu Timão](https://www.meutimao.com.br/), lidos de páginas salvas à mão.
- Gols e minutos do Brasileirão: [Brasileirao_Dataset](https://github.com/adaoduque/Brasileirao_Dataset), de Adão Duque (CC BY 4.0).
- Posição, altura e datas: [Wikidata](https://www.wikidata.org/) (CC0) e Wikipédia.
- Corpos: [MakeHuman](https://github.com/makehumancommunity/makehuman) (CC0).
- Movimentos: [Google Research Football](https://github.com/google-research/football), com as animações do Gameplay Football, em domínio público, e o [acervo da Carnegie Mellon](http://mocap.cs.cmu.edu/), criado com apoio da NSF (EIA-0196217).
- 3D: [Three.js](https://threejs.org/) (MIT). Fonte: [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL OFL 1.1). Animações das contas: [Manim Community](https://www.manim.community/) (MIT).

Os lances são recriações, com posições aproximadas, e os rostos são semelhanças genéricas. Nenhuma imagem de TV, escudo oficial ou patrocinador foi usado.

Código feito com ajuda de IA (Claude Code). Eu defini o tema, orientei as escolhas e revisei os resultados.

## Licença

O código está sob a [licença MIT](LICENSE). Ela não cobre os textos, os números dos atacantes nem o material de terceiros listado acima, que seguem as licenças de cada fonte.

Projeto educacional e independente, sem vínculo com o Corinthians.
