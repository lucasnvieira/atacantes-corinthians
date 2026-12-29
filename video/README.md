# O vídeo dos bastidores

- `manim/cenas.py` e `manim/rodadas.py`: as contas animadas. Por exemplo, `manim -qh manim/rodadas.py`. As fontes Archivo, DejaVu Sans Mono e Jersey 10 ficam em `manim/fontes/` e são baixadas à parte.
- `ar/`: o ar em volta da bola. `ar.py` simula um túnel de vento em 3D, `filma.py` desenha a fumaça e `cenas_ar.py` faz as legendas. A escala é reduzida: a figura explica o mecanismo e não mede a força de um chute real.
- `montagem/`: a edição, toda em código. `roteiro3.py` guarda as falas, `junta.py` encaixa a voz e gera a legenda, `cenas.js` e `novas_cenas.js` desenham cada quadro, `trilha.py` compõe a música e `mixa.sh` abaixa a trilha quando alguém fala.

A montagem está aqui para leitura. Para rodar, ela pede a voz e as imagens das versões antigas do jogo, que não são distribuídas.
