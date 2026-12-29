"""Trilha original por seções, sintetizada em código. Uso: python trilha.py tempos.json trilha.wav"""

import json, sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 48000
T = json.load(open(sys.argv[1]))
fim = max(v["fim"] for v in T.values())
N = int((fim + 1) * SR)
R = np.random.default_rng(9)
L = np.zeros(N, np.float32)
D = np.zeros(N, np.float32)
REV = np.zeros(N, np.float32)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def poe(x, t, g=1, p=0, rev=0):
    i = int(t * SR)
    if i < 0 or i >= N:
        return
    x = x[: N - i] * g
    L[i : i + len(x)] += x * np.sqrt((1 - p) / 2)
    D[i : i + len(x)] += x * np.sqrt((1 + p) / 2)
    if rev:
        REV[i : i + len(x)] += x * rev


def fil(x, f, tipo="lowpass", o=2):
    return sosfilt(butter(o, f, tipo, fs=SR, output="sos"), x).astype(np.float32)


C = {}


def ins(k, f):
    if k not in C:
        C[k] = f().astype(np.float32)
    return C[k]


def surdo(b=0):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = (58 if b else 74) + 38 * np.exp(-t * 38)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (7 if b else 10))


def pand(k):
    n = int((0.16 if k else 0.055) * SR)
    x = R.normal(size=n)
    return fil(x, [5200, 13500], "bandpass") * env(n, 0.001, 0.05 if k else 0.016) * 1.6


def tamb():
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * (410 + 160 * np.exp(-t * 60)) * t) * np.exp(-t * 42) + 0.25 * R.normal(size=n) * np.exp(-t * 160)


def aro():
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1720 * t) + 0.6 * np.sin(2 * np.pi * 2480 * t)) * np.exp(-t * 75)


def rhodes(m, d):
    n = int((d + 0.9) * SR)
    t = np.arange(n) / SR
    f = hz(m)
    x = np.sin(
        2 * np.pi * f * t
        + 1.1 * np.exp(-t * 5) * np.sin(2 * np.pi * f * t * 2.0)
        + 0.35 * np.exp(-t * 14) * np.sin(2 * np.pi * f * 7 * t)
    )
    x *= np.minimum(1, t / 0.006) * np.exp(-t * 1.3) * np.where(t < d, 1, np.exp(-(t - d) * 9))
    return x * (1 + 0.12 * np.sin(2 * np.pi * 4.6 * t))


def baixo(m, d):
    n = int((d + 0.08) * SR)
    t = np.arange(n) / SR
    f = hz(m)
    x = (
        np.sin(2 * np.pi * f * t)
        + 0.42 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6)
        + 0.14 * np.sin(6 * np.pi * f * t) * np.exp(-t * 12)
    )
    return x * np.minimum(1, t / 0.005) * np.exp(-t * 1.5) * np.where(t < d, 1, np.exp(-(t - d) * 60))


def pulso(m, d, w=0.25):
    n = int(d * SR)
    t = np.arange(n) / SR
    return fil(np.where((hz(m) * t) % 1 < w, 1.0, -1.0) * np.exp(-t * 4), 6500)


def tuba(m, d):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = hz(m)
    x = sum(np.sin(2 * np.pi * f * k * t) / k**1.25 for k in range(1, 9))
    return x * np.minimum(1, t / 0.02) * np.minimum(1, np.maximum(0, (d - t) / 0.05)) * 0.6


AC = [([57, 60, 64, 67], 33), ([62, 65, 69, 72], 38), ([55, 59, 62, 65], 31), ([60, 64, 67, 71], 36)]  # Am7 Dm7 G7 C7M
BPM = 94
s16 = 60 / BPM / 4


def trecho(a, b, modo):
    """a e b em segundos; o compasso começa em a"""
    k = 0
    t = a
    while t < b - 0.02:
        c = k // 16
        p = k % 16
        ac, bx = AC[c % 4]
        sw = s16 * 0.12 if p % 2 else 0
        h = t + sw
        r = 1 + 0.12 * R.normal()
        if modo in ("base", "cheio", "leve"):
            if modo != "leve":
                poe(ins(f"p{p % 4 == 2}", lambda: pand(p % 4 == 2)), h, 0.055 * r * (1.5 if p % 4 == 2 else 0.8), 0.25)
                if p in (0,):
                    poe(ins("s0", lambda: surdo(0)), h, 0.20)
                if p in (8,):
                    poe(ins("s1", lambda: surdo(1)), h, 0.34)
                if p in (3, 6, 10, 13) and modo == "cheio":
                    poe(ins("t", tamb), h, 0.075 * r, -0.35, 0.12)
                if p in (0, 3, 6, 10, 12) and c % 2 == 0 or p in (2, 4, 8, 11, 14) and c % 2 and modo != "base":
                    poe(ins("a", aro), h, 0.035, -0.1, 0.25)
            if p in (0, 6, 10):
                poe(ins(("b", bx, p), lambda: baixo(bx + (7 if p == 10 else 0), s16 * (5 if p == 0 else 3))), h, 0.26)
            if p in ((0, 7) if modo != "leve" else (0,)):
                for i, m in enumerate(ac):
                    poe(
                        ins(("r", m, modo), lambda: rhodes(m, s16 * (5 if modo != "leve" else 14))),
                        h + i * 0.006,
                        0.05,
                        (-0.3, 0.3, -0.1, 0.15)[i],
                        0.35,
                    )
        if modo == "pixel":
            mel = [69, 0, 72, 0, 76, 0, 72, 69, 0, 67, 69, 0, 72, 0, 0, 0, 74, 0, 77, 0, 81, 0, 77, 74, 0, 72, 74, 0, 77, 0, 0, 0]
            m = mel[(k) % 32]
            if m:
                poe(ins(("m", m), lambda: pulso(m, s16 * 1.6)), t, 0.045, 0.1)
            if p % 4 == 0:
                poe(ins(("pb", bx, p % 8), lambda: pulso(bx + 12 + (12 if p % 8 else 0), s16 * 1.8, 0.5)), t, 0.05, -0.1)
            if p % 8 == 4:
                poe(ins("pr", lambda: R.normal(size=int(0.05 * SR)) * np.exp(-np.arange(int(0.05 * SR)) / SR * 60)), t, 0.035)
        if modo == "tuba":
            if p % 4 == 0:
                poe(
                    ins(("tu", p // 4 % 2, c % 2), lambda: tuba((41, 36)[p // 4 % 2] + (0, -1)[c % 2] * 0, s16 * 2.2)),
                    t,
                    0.13,
                    0,
                    0.15,
                )
            if p % 4 == 2:
                for m in (53, 57, 60):
                    poe(ins(("st", m), lambda: pulso(m, s16 * 0.9, 0.4)), t, 0.018, 0.2)
        k += 1
        t = a + k * s16


def whoosh(t, g=0.05):
    n = int(0.55 * SR)
    x = R.normal(size=n)
    u = np.linspace(0, 1, n)
    poe(fil(x, [500, 5200], "bandpass") * np.sin(np.pi * u**1.6) ** 2, t - 0.3, g, 0, 0.2)


def torcida(t, d=3.6, g=0.24):
    n = int(d * SR)
    u = np.arange(n) / SR
    x = sum(fil(R.normal(size=n), [f, f * 1.7], "bandpass") * a for f, a in ((420, 1), (850, 0.9), (1500, 0.45)))
    poe(
        x * np.minimum(1, u / 0.35) * np.minimum(1, np.maximum(0, (d - u) / 1.7)) * (1 + 0.2 * np.sin(2 * np.pi * 0.9 * u)),
        t,
        g,
        0,
        0.35,
    )


def pop(t, g=0.2):
    n = int(0.09 * SR)
    u = np.arange(n) / SR
    poe(np.sin(2 * np.pi * (300 + 420 * np.exp(-u * 45)) * u) * np.exp(-u * 50), t, g, 0.05)


I = lambda i: T[i]["ini"]
F = lambda i: T[i]["fim"]
S = [
    ("a4", "a5", "leve"),
    ("tit", "b3", "base"),
    ("b4", "c1", "leve"),
    ("c2", "c3", "base"),
    ("c4", "c6", "leve"),
    ("d1", "d3", "base"),
    ("e3", "e3", "pixel"),
    ("e5", "e7", "base"),
    ("e8", "e9", "leve"),
    ("f1", "f1", "base"),
    ("f3", "f3", "tuba"),
    ("g1", "g1", "leve"),
    ("g2", "h1", "base"),
    ("q1", "q2", "leve"),
    ("q3", "q5", "base"),
    ("q6", "q6", "leve"),
    ("m1", "m4", "base"),
    ("h2", "h4", "cheio"),
    ("n1", "n3", "leve"),
    ("o1", "o5", "base"),
    ("pesc", "pesc", "tuba"),
    ("p1", "p1", "base"),
    ("h5", "h5", "cheio"),
    ("h6", "i1", "base"),
    ("i2", "i2", "leve"),
    ("k1", "k3", "base"),
    ("k4", "k4", "leve"),
    ("k5", "k7", "base"),
    ("k8", "k8", "leve"),
    ("h7", "h7", "tuba"),
    ("r1", "r3", "base"),
    ("r4", "r4", "leve"),
    ("s1", "s2", "base"),
    ("t1", "t1", "leve"),
    ("t2", "t2", "cheio"),
    ("j2", "j2", "cheio"),
    ("j1", "j4", "leve"),
    ("fim", "fim", "cheio"),
]
for a, b, m in S:
    trecho(I(a), F(b), m)
    whoosh(I(a))
E2 = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}
for t in E2.get("torcida", []):
    torcida(t)
for t in E2.get("pop", []):
    pop(t)
ir = np.random.default_rng(3).normal(size=(2, int(1.5 * SR))) * np.exp(-np.arange(int(1.5 * SR)) / SR * 4.2) * 0.02
rv = fil(REV, [250, 6000], "bandpass")
L += fftconvolve(rv, ir[0])[:N].astype(np.float32)
D += fftconvolve(rv, ir[1])[:N].astype(np.float32)
x = np.stack([L, D], 1)
n = int(2.2 * SR)
k = int(fim * SR)
x[k - n : k] *= np.linspace(1, 0, n)[:, None]
x[k:] = 0
print("pico", abs(x).max(), "rms", np.sqrt((x**2).mean()))
x = np.tanh(x * 1.1) / 1.1
wavfile.write(sys.argv[2], SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
