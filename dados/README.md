# Do dado à página

Os scripts leem arquivos da pasta `bronze/`, na raiz do repositório, que não é distribuída: páginas de perfil salvas à mão no navegador, os CSVs do Brasileirao_Dataset e o resultado de `wikidata.rq`. Precisam só do Python 3.11 ou mais novo; os de vídeo usam também `numpy`, `scipy`, `mediapipe` e o ffmpeg.

## A ordem

1. `guardar_perfis.py PASTA`: copia as páginas salvas para `bronze/` e registra o sha256 de cada uma.
2. `ler_perfis.py`: lê jogos, gols e assistências por ano e confere três somas (por ano, total da página e lista geral). O que não fecha fica marcado.
3. `ler_fichas.py`: lê títulos, estreia, último jogo e gols por competição.
4. `lista_atacantes.py`: decide quem é atacante, com três fontes de posição em ordem fixa. Dúvida vira "conferir", nunca palpite.
5. `exportar_dados.py` e `exportar_fichas.py`: gravam os arquivos que as páginas usam.

## Os 87 gols de Yuri Alberto

1. `cortar_quadros.py`: corta um trecho de um vídeo local em quadros, para leitura.
2. `validar_yuri.py`: cruza o relógio visto no vídeo com o minuto da base pública.
3. `revisar_gols.py`: mede o acerto da leitura feita por IA contra respostas humanas e só aceita sem revisão o nível de confiança que acerta 80% ou mais.
4. `medir_origem.py`: usa as linhas da área como régua e calcula, em metros, de onde saiu o chute.
5. `revisar_lugar.py`: registra em que parte do gol a bola entrou.
6. `camera_tv.py`: calcula onde estava a câmera da TV em quatro pênaltis, para comparar o boneco com o vídeo pelo mesmo ângulo.
7. `ler_gesto.py` e `ler_postura.py`: medem ângulos do corpo. Só números saem daí, nenhuma imagem.
