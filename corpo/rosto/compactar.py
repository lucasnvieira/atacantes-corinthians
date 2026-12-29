"""Encolhe os corpos e as animações do jogo sem perder nada: guarda diferenças em vez de valores e separa os bytes baixos dos altos.
uso: python3 compactar.py <jogo_molde_fonte.js> <jogo_animes_fonte.js> <pasta de saída>
Cada texto compactado começa com '~', o tipo (d diferença do anterior, j diferença do corpo-base), o passo e ':' ; quem desfaz é a função SOLTA."""

import sys, json, base64, gzip, re
import numpy as np

fm, fa, sai = sys.argv[1:4]
i16 = lambda v: ((v + 32768) & 0xFFFF) - 32768


def pacote(v, passo, cab):
    v = i16(np.asarray(v).astype(np.int64))
    u = (((v << 1) ^ (v >> 15)) & 0xFFFF).astype("<u2").reshape(-1, passo).T.reshape(-1).tobytes()
    return cab + base64.b64encode(u[0::2] + u[1::2]).decode()


def dif(a, passo):
    return np.diff(a.reshape(-1, passo).astype(np.int64), axis=0, prepend=0).reshape(-1)


dec = lambda x: np.frombuffer(base64.b64decode(x), "<i2")
SOLTA = """/* desfaz os textos compactados por scripts/compactar.py: '~d3:' é diferença do valor anterior, '~j3:' é diferença do corpo-base */
const SOLTA=(s,base)=>{const k=s.indexOf(':'),passo=+s.slice(2,k),b=typeof atob==='function'?atob(s.slice(k+1)):Buffer.from(s.slice(k+1),'base64').toString('latin1'),n=b.length/2,m=n/passo,v=new Int16Array(n);for(let c=0,q=0;c<passo;c++){let a=0;for(let i=0;i<m;i++,q++){const u=b.charCodeAt(q)|b.charCodeAt(n+q)<<8,d=u>>>1^-(u&1),p=i*passo+c;v[p]=base?base[p]+d:a=a+d<<16>>16}}return v};
"""
s = open(fm, encoding="utf8").read()
i = s.index('{"partes"')
d, e = json.JSONDecoder().raw_decode(s[i:])
J = d["j"]
n = list(J)
b = dec(J[n[0]]["p"])
J[n[0]]["p"] = pacote(dif(b, 3), 3, "~d3:")
for k in n[1:]:
    J[k]["p"] = pacote(dec(J[k]["p"]).astype(np.int64) - b, 3, "~j3:")
d["ix"] = pacote(dif(dec(d["ix"]), 3), 3, "~d3:")
d["uv"] = pacote(dif(dec(d["uv"]), 2), 2, "~d2:")
r = s[:i] + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + s[i + e :]
j = r.index("const MOLDE=")
r = r[:j] + SOLTA + r[j:]
r += (
    "\n{const J=MOLDE.j,b=J['%s'].p=SOLTA(J['%s'].p);for(const k in J)if(typeof J[k].p==='string')J[k].p=SOLTA(J[k].p,b);MOLDE.ix=new Uint16Array(SOLTA(MOLDE.ix).buffer);MOLDE.uv=new Uint16Array(SOLTA(MOLDE.uv).buffer)}\n"
    % (n[0], n[0])
)
open(sai + "/jogo_molde.js", "w", encoding="utf8").write(r)
s = open(fa, encoding="utf8").read()
m = re.search(r'd:"([^"]+)"', s)
a = dec(m[1])
assert len(a) % 55 == 0
s = s[: m.start(1)] + pacote(dif(a, 55), 55, "~d55:") + s[m.end(1) :]
j = s.index("const MOVIMENTOS=")
s = s[:j] + SOLTA.replace("SOLTA", "SOLTAM") + s[j:]
s = s.replace("\nif(typeof module", "\nMOVIMENTOS.d=SOLTAM(MOVIMENTOS.d);\nif(typeof module", 1)
open(sai + "/jogo_animes.js", "w", encoding="utf8").write(s)
for f in ("jogo_molde.js", "jogo_animes.js"):
    print(f, len(gzip.compress(open(sai + "/" + f, "rb").read(), 9)) // 1024, "KB no caminho")
