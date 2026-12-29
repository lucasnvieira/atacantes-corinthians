"""Empacota os movimentos escolhidos do Gameplay Football (domínio público, Unlicense) em jogo_animes.js.
Cada quadro: posição da raiz (3) e giro local de 13 juntas (4 cada), em int16, a 50 quadros por segundo."""

import base64, struct, math, json
from le import le, B

J = [
    "body",
    "middle",
    "neck",
    "left_shoulder",
    "left_elbow",
    "right_shoulder",
    "right_elbow",
    "left_thigh",
    "left_knee",
    "left_ankle",
    "right_thigh",
    "right_knee",
    "right_ankle",
]
C = {  # nome curto: arquivo
    "parado": "movement/idle/000_idlelevel1",
    "trota": "templates/dribbleD000",
    "corre": "templates/walkD000",
    "dispara": "templates/sprintD000",
    "arranca": "movement/idle/000_accel",
    "freia": "movement/sprint/000_decel_decel_decel_todo",
    "lado": "movement/idle/090_accel",
    "recua": "templates/dribbleD135",
    "diag": "templates/dribbleD045",
    "conduz": "ballcontrol/walk/000",
    "conduzs": "ballcontrol/sprint/000",
    "corta": "ballcontrol/sprint/045_decel",
    "corta2": "ballcontrol/walk/045",
    "toca0": "ballcontrol/idle/000_accel",
    "chute": "shot/sprint/010_close",
    "chutel": "shot/sprint/010_short_bit_longer",
    "chute30": "shot/sprint/030",
    "chutew": "shot/walk/010_short",
    "chutei": "shot/idle/020",
    "chute90": "shot/sprint/090_2step",
    "voleio": "shot/dribble/090_zidane",
    "cabeca": "shot/walk/angled/D045_20_header",
    "cabecas": "pass/sprint/nonbase/000_header_jump",
    "cabecap": "pass/idle/nonbase/000_header_jump_forwards",
    "peixinho": "shot/sprint/000_headerdive",
    "carrinho": "sliding/sprint/000",
    "carrinhow": "sliding/walk/000",
    "carrinhoi": "sliding/idle/000",
    "bote": "sliding/sprint/000_ballside",
    "passe": "pass/walk/000",
    "passes": "pass/sprint/045",
    "lanca": "highpass/walk/000_long",
    "cruza": "highpass/sprint/090",
    "cruzaw": "highpass/walk/090_long",
    "passei": "pass/idle/000",
    "peito": "trap/walk/highballs/000_chest_jump_decel",
    "joelho": "trap/walk/highballs/000_knee",
    "domina": "trap/walk/highballs/000_control_highball_decel",
    "dominac": "trap/walk/000_D000_IB000_decel_decel",
    "estica": "interfere/walk/000_stretch",
    "estical": "interfere/idle/000_side",
    "tropeca": "trip/trip_t1/sprint/000_decel",
    "cai": "trip/trip_t2/sprint/side_behind",
    "caif": "trip/trip_t3/sprint/000",
    "gchao": "deflect/idle/090_ground_deflect_far",
    "gmeio": "deflect/idle/090_midheight_deflect_far",
    "gtronco": "deflect/idle/090_trunk_deflect_far",
    "galto": "deflect/idle/090_high_deflect_far",
    "gmeioc": "deflect/idle/090_midheight_holdball_close",
    "gchaoc": "deflect/idle/090_ground_holdball_close",
    "galtoc": "deflect/idle/000_high_deflect_sideclose",
    "gcima": "deflect/idle/000_high_deflect_far",
    "gpeito": "deflect/idle/000_trunk_holdball",
    "gpe": "deflect/idle/000_ground_holdball",
    "gsai": "deflect/sprint/000_ground_deflect_far",
    "levantac": "movement_special/idle/special/000_stand_up_from_back",
    "levantaf": "movement_special/idle/special/000_stand_up_from_front",
    "festa": "celebration/happy_normal/000",
    "festona": "celebration/happy_extreme/000_decel_decel",
    "triste": "celebration/sad_normal/000",
    "vira90": "ballcontrol/idle/090_accel",
}


def slerp(a, b, t):
    d = sum(x * y for x, y in zip(a, b))
    if d < 0:
        b = [-x for x in b]
        d = -d
    if d > 0.9995:
        r = [x + (y - x) * t for x, y in zip(a, b)]
    else:
        o = math.acos(d)
        s = math.sin(o)
        p, q = math.sin((1 - t) * o) / s, math.sin(t * o) / s
        r = [x * p + y * q for x, y in zip(a, b)]
    n = math.sqrt(sum(x * x for x in r))
    return [x / n for x in r]


def em(K, f, quat):
    if f <= K[0][0]:
        return K[0][1]
    for (a, u), (b, v) in zip(K, K[1:]):
        if f <= b:
            t = (f - a) / (b - a)
            return slerp(u, v, t) if quat else [x + (y - x) * t for x, y in zip(u, v)]
    return K[-1][1]


buf = bytearray()
I = {}
n0 = 0
for nome, arq in C.items():
    T, X = le(B + arq + ".anim")
    dur = T["player"][-1][0]
    n = round(dur / 2) + 1
    toque = None
    for l in X:
        if l.startswith("extension,football"):
            p = [float(x) for x in l.split(",")[2:]]
            toque = [p[0] / 100] + [-p[1], p[3], -p[2]]
    for i in range(n):
        f = min(dur, i * 2)
        v = em(T["player"], f, 0)
        buf += struct.pack("<3h", *[max(-32767, min(32767, round(x * 6000))) for x in v])
        for j in J:
            buf += struct.pack("<4h", *[round(x * 32000) for x in em(T[j], f, 1)])
    I[nome] = [n0, n] + ([[round(x, 3) for x in toque]] if toque else [])
    n0 += n
open("jogo_animes_fonte.js", "w").write(
    "/* Movimentos de futebol do Gameplay Football, de Bastiaan Konings Schuiling (domínio público, Unlicense), o motor aberto usado no Google Research Football. Gerado por corpo/movimento/exporta.py. */\nconst MOVIMENTOS={i:"
    + json.dumps(I, separators=(",", ":"))
    + ',d:"'
    + base64.b64encode(buf).decode()
    + "\"};\nif(typeof module!=='undefined')module.exports=MOVIMENTOS;\n"
)
print(len(I), n0, len(buf))
