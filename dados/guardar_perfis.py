"""Copia páginas de perfil salvas para bronze/, com o nome tirado do endereço que a própria página declara. Uso: guardar_perfis.py PASTA"""

import hashlib, re, shutil, sys
from pathlib import Path

bronze = Path(__file__).resolve().parent.parent / "bronze"
for u in sorted(Path(sys.argv[1]).glob("*.html")):
    m = re.search(r'rel="?canonical"?[^>]*href="?([^" >]+)', u.read_bytes().decode("latin-1"))
    if not m or "/jogador-do-corinthians/" not in m[1]:
        print("SEM ENDEREÇO", u.name)
        continue
    d = bronze / f"mt_perfil_{m[1].rstrip('/').split('/')[-1]}.html"
    if d.exists():
        continue
    shutil.copyfile(u, d)
    print("novo", d.name, d.read_bytes() == u.read_bytes())
arqs = sorted(p for p in bronze.iterdir() if "manifesto" not in p.name)
(bronze / "manifesto_sha256.txt").write_text("".join(f"{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}\n" for p in arqs))
