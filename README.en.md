# Corinthians strikers in the 21st century, in data

[Leia em português](README.md)

The code of a study about Corinthians forwards since 2001, from the number on the page to a shooting game in which the goalkeeper learned to save penalties by himself.

It is a simple prototype, born from the curiosity of someone who loves football and the club. It scratches the surface of a complex subject and has a lot to improve.

**[Play Camisa 9](https://lucasnvieira.github.io/atacantes-corinthians/index_en.html)**, made for computers and played with the keyboard. "Camisa 9" means "number 9 shirt". The [story and the report with the numbers](https://lucasvieira.tech/en/stories/atacantes-corinthians/) are on my site, and the [making-of video](https://youtu.be/vAwV5IHERck), in Portuguese, shows how it was all done.

## Play on your computer

```
python3 -m http.server 8000 --directory docs
```

Then open `http://localhost:8000/index_en.html`.

## What is in each folder

The code, the comments and the README of each folder are in Portuguese.

| Folder | What it does |
|---|---|
| [`dados/`](dados/) | Reads the saved pages, crosses the sources, checks the sums and generates the files of the pages |
| [`corpo/`](corpo/) | Builds bodies, faces and movements from open collections |
| [`docs/`](docs/) | The game Camisa 9, in plain JavaScript with Three.js. Files with `_en` are the English version |
| [`treino-goleiro/`](treino-goleiro/) | Trains the goalkeeper's neural network, with no library at all |
| [`testes/`](testes/) | Measures the physics, the feet, the movements and the screen |
| `rodadas/` | The log of each tuning round: the question, what changed and what the tests measured |
| [`video/`](video/) | The maths animated in Manim, the air around the ball and the editing of the making-of video |

## One change per round

Each round changes a single thing, runs the tests and ends with a line in [`rodadas/rodadas.csv`](rodadas/rodadas.csv). If a test gets worse, the change is undone. Some were undone, and this is also in the log.

## What is not here

The player database, the saved pages, the photos and the videos used in the readings are not distributed. The code shows how each number was obtained, and the sources are below.

## Sources and credits

- Numbers of the forwards: [Meu Timão](https://www.meutimao.com.br/), read from pages saved by hand.
- Goals and minutes in the Brasileirão: [Brasileirao_Dataset](https://github.com/adaoduque/Brasileirao_Dataset), by Adão Duque (CC BY 4.0).
- Position, height and dates: [Wikidata](https://www.wikidata.org/) (CC0) and Wikipedia.
- Bodies: [MakeHuman](https://github.com/makehumancommunity/makehuman) (CC0).
- Movements: [Google Research Football](https://github.com/google-research/football), with the animations of Gameplay Football, in the public domain, and the [Carnegie Mellon database](http://mocap.cs.cmu.edu/), created with support from the NSF (EIA-0196217).
- 3D: [Three.js](https://threejs.org/) (MIT). Font: [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL OFL 1.1). Maths animations: [Manim Community](https://www.manim.community/) (MIT).

The plays are recreations, with approximate positions, and the faces are generic likenesses. No TV image, official crest or sponsor was used.

Code made with the help of AI (Claude Code). I defined the theme, guided the choices and reviewed the results.

## License

The code is under the [MIT license](LICENSE). It does not cover the texts, the numbers of the forwards or the third-party material listed above, which follow the licenses of each source.

An educational and independent project, not affiliated with Corinthians.
