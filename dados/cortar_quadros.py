"""Corta um trecho de um vídeo local em quadros e monta uma folha para leitura.

Uso: python cortar_quadros.py VIDEO SAIDA.jpg --inicio 0 --duracao 6 --por-segundo 3 --colunas 4 --largura 640

A folha serve só para ler posições, tempo, uniforme e gesto. As imagens não são publicadas.
Precisa do ffmpeg instalado.
"""

import argparse
import math
import subprocess

p = argparse.ArgumentParser(description="Corta um vídeo em quadros e monta uma folha")
p.add_argument("video")
p.add_argument("saida")
p.add_argument("--inicio", type=float, default=0)
p.add_argument("--duracao", type=float, required=True)
p.add_argument("--por-segundo", type=float, default=3)
p.add_argument("--colunas", type=int, default=4)
p.add_argument("--largura", type=int, default=640)
a = p.parse_args()

quadros = math.ceil(a.duracao * a.por_segundo)
linhas = math.ceil(quadros / a.colunas)
filtro = f"fps={a.por_segundo},scale={a.largura}:-1,tile={a.colunas}x{linhas}"
subprocess.run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-ss",
        str(a.inicio),
        "-t",
        str(a.duracao),
        "-i",
        a.video,
        "-vf",
        filtro,
        "-frames:v",
        "1",
        a.saida,
    ],
    check=True,
)
print(f"{quadros} quadros em {a.saida}")
