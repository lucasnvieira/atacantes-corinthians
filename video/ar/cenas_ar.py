"""Textos, setas e gráfico (Manim) que vão por cima da fumaça filmada em filma.py.
Uso: manim -t -r 1920,1080 --fps 30 cenas_ar.py Lisa Giro Cadarco ; manim -r 1920,1080 --fps 30 cenas_ar.py Conta"""

import sys, os, json, numpy as np

A = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [A, A + "/../manim"]
from manim import *
import manimpango

PASTA = os.environ.get("AR", "ar")
FO = next(p for p in (A + "/../manim/fontes",) if os.path.isdir(p))
for f in ("a400", "a600", "a700"):
    manimpango.register_font(f"{FO}/{f}.ttf")
FONTE = next((f for f in manimpango.list_fonts() if f.startswith("Archivo")), "Inter")
FUNDO, BR, CZ, ESC, VM = "#0c0c0c", "#ffffff", "#b4b4b4", "#3a3a3a", "#fb4b5f"
config.background_color = FUNDO


def tx(s, t=34, c=BR, p=BOLD):
    return Text(s, font=FONTE, font_size=t, color=c, weight=p)


def V(x, y):
    return np.array([x, y, 0.0])


cx, cy, cz, R = 46.0, 43.8, 43.7, 13.0  # os mesmos números de ar.py
DUR = 400 / 30


def tela(p, t):
    "ponto do túnel de vento -> ponto da tela, com a mesma câmera do filme"
    az = np.radians(-24 + 16 * t)
    el = np.radians(13 - 3 * t)
    alvo = np.array([84.0, 44.0, 44.0])
    cam = alvo + 205 * np.array([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)])
    f = (alvo - cam) / 205
    r = np.cross(f, [0, 1, 0])
    r /= np.linalg.norm(r)
    u = np.cross(r, f)
    d = np.array(p) - cam
    return V(14.222 * 1.32 * (d @ r) / (d @ f), 14.222 * 1.32 * (d @ u) / (d @ f))


class Base(Scene):
    def abre(s, titulo, frase):
        s.k = ValueTracker(0)
        s.k.add_updater(lambda m, dt: m.increment_value(dt / DUR))
        s.add(s.k)
        s.t0 = 0
        s.t = (
            VGroup(tx(titulo, 46), tx(frase, 28, CZ, "NORMAL"))
            .arrange(DOWN, aligned_edge=LEFT, buff=0.16)
            .to_corner(UL, buff=0.55)
        )
        s.leg = (
            VGroup(Dot(radius=0.09, color=VM), tx("ar lento", 24, CZ), Dot(radius=0.09, color=BR), tx("ar rápido", 24, CZ))
            .arrange(RIGHT, buff=0.18)
            .to_corner(DL, buff=0.5)
        )
        s.leg[2:].shift(RIGHT * 0.25)
        s.leg[3].shift(DOWN * 0.04)
        s.pe = tx("simulação própria, em escala reduzida", 20, "#8a8a8a", "NORMAL").to_corner(DR, buff=0.5)
        s.play(FadeIn(s.t, shift=RIGHT * 0.2), FadeIn(s.leg), FadeIn(s.pe), run_time=0.6)

    def preso(s, p, faz):
        return always_redraw(lambda: faz(tela(p, min(1, s.k.get_value()))))

    def ate(s, q):
        d = q - s.renderer.time
        if d > 0.04:
            s.wait(d)

    def fecha(s):
        s.ate(DUR - 0.5)
        s.k.clear_updaters()
        s.play(*[FadeOut(m) for m in s.mobjects if m is not s.k], run_time=0.45)
        s.wait(0.05)

    def diz(s, texto, sai=()):
        b = tx(texto, 34).move_to(V(0, -3.35))
        s.play(*[FadeOut(m) for m in (*sai, s.leg, s.pe)], FadeIn(b), run_time=0.5)

    def aviso(s, p, texto, desvio, cor=BR):
        def faz(q):
            t = tx(texto, 30, cor).move_to(q + desvio)
            a = t.get_edge_center(np.sign(-desvio[1]) * UP)
            return VGroup(
                t, Line(a + np.sign(-desvio[1]) * UP * 0.1, q, color=cor, stroke_width=3), Dot(q, radius=0.07, color=cor)
            )

        return s.preso(p, faz)


class Lisa(Base):
    def construct(s):
        s.abre("Sem giro", "O ar se abre na frente e não consegue fechar atrás.")
        a = s.aviso((cx + R + 13, cy, cz), "esteira: ar lento e bagunçado", V(1.2, -2.5), VM)
        s.ate(3)
        s.play(FadeIn(a), run_time=0.5)
        s.ate(7.5)
        s.diz("A esteira puxa a bola para trás e freia o chute.", [a])
        s.fecha()


class Giro(Base):
    def construct(s):
        s.abre("Com giro", "O topo da bola anda junto com o ar. A parte de baixo anda contra.")

        def gira(q):
            return VGroup(
                *[
                    Arc(radius=1.72, start_angle=x, angle=-1.05, arc_center=q, color=BR, stroke_width=6).add_tip(
                        tip_length=0.24, tip_width=0.24
                    )
                    for x in (2.2, 2.2 - PI)
                ]
            )

        g = s.preso((cx, cy, cz), gira)
        s.ate(1.2)
        s.play(FadeIn(g), run_time=0.5)
        a = s.aviso((cx + R + 34, cy - 7, cz), "a esteira desce", V(0.6, -1.6), VM)
        s.ate(4.4)
        s.play(FadeIn(a), run_time=0.5)

        def sobe(q):
            return VGroup(
                Arrow(q, q + UP * 2.3, buff=0, color=VM, stroke_width=12, max_tip_length_to_length_ratio=0.18),
            )

        f = s.preso((cx, cy, cz), sobe)
        l = s.preso((cx, cy, cz), lambda q: tx("a bola sobe", 34).move_to(q + V(1.5, 1.98)))
        s.ate(7.2)
        s.play(FadeIn(f), FadeIn(l), run_time=0.5)
        s.ate(10)
        s.diz("O ar vai para baixo, a bola vai para cima: efeito Magnus.", [a])
        s.fecha()


class Cadarco(Base):
    def construct(s):
        s.abre("Com cadarço", "A bola antiga tinha uma costura alta de um lado só.")
        n = (
            tx("simulação própria, em escala reduzida, com o cadarço exagerado", 20, "#8a8a8a", "NORMAL")
            .move_to(s.pe)
            .align_to(s.pe, RIGHT)
        )
        s.remove(s.pe)
        s.pe = n
        s.add(n)
        a = np.array([cx - np.cos(1.25) * (R + 2.6), cy + np.sin(1.25) * (R + 2.6), cz + 3])
        c = s.preso(
            a,
            lambda q: VGroup(
                tx("aqui o ar se solta antes da hora", 30, VM).move_to(q + V(4.1, 0.72)),
                Line(q + V(0.95, 0.55), q + V(0.12, 0.1), color=VM, stroke_width=3),
            ),
        )
        s.ate(1.6)
        s.play(FadeIn(c), run_time=0.5)
        e = s.aviso((cx + R + 16, cy, cz), "esteira maior: a bola perde mais velocidade", V(1.6, -2.5), VM)
        s.ate(5)
        s.play(FadeIn(e), run_time=0.5)
        f = s.preso(
            (cx, cy, cz),
            lambda q: Arrow(q, q + DOWN * 2.3, buff=0, color=VM, stroke_width=12, max_tip_length_to_length_ratio=0.18),
        )
        l = s.preso((cx, cy, cz), lambda q: tx("e desvia", 34).move_to(q + V(1.25, -2.05)))
        s.ate(8)
        s.play(FadeOut(c), FadeOut(e), FadeIn(f), FadeIn(l), run_time=0.5)
        s.ate(9.6)
        s.diz("A cada chute o cadarço cai em outro lugar, e o desvio muda.")
        s.fecha()


class Conta(Scene):
    def construct(s):
        t = (
            VGroup(tx("A conta do ar", 46), tx("A mesma fórmula vale para as três bolas.", 28, CZ, "NORMAL"))
            .arrange(DOWN, aligned_edge=LEFT, buff=0.16)
            .to_corner(UL, buff=0.55)
        )
        # cada pedaço da fórmula com o nome embaixo
        P = [
            ("F", "força"),
            ("=", ""),
            ("½", ""),
            ("ρ", "densidade\ndo ar"),
            ("v²", "velocidade"),
            ("A", "tamanho"),
            ("C", "forma,\ncostura e giro"),
        ]
        f = VGroup(*[tx(a, 76, VM if a == "C" else BR) for a, _ in P]).arrange(RIGHT, buff=1.15).move_to(V(-0.2, 0.9))
        base = f[0].get_bottom()[1]
        for m in f:
            m.shift(UP * (f[0].get_center()[1] - m.get_center()[1])) if m is not f[3] else None
        n = VGroup(
            *[
                tx(b, 24, VM if a == "C" else CZ).move_to(V(m.get_x(), 0)).align_to(V(0, base - 0.4), UP)
                for (a, b), m in zip(P, f)
                if b
            ]
        )
        n[-1].shift(RIGHT * 0.3)
        s.play(FadeIn(t, shift=RIGHT * 0.2), LaggedStart(*[FadeIn(m, shift=UP * 0.2) for m in f], lag_ratio=0.12), run_time=1.2)
        s.play(LaggedStart(*[FadeIn(m) for m in n], lag_ratio=0.2), run_time=1.3)
        q = tx("Com o mesmo C, o dobro da velocidade dá quatro vezes a força.", 32).move_to(V(0, -1.6))
        s.play(FadeIn(q), Indicate(f[4], color=VM, scale_factor=1.15), run_time=0.9)
        s.wait(2.3)
        s.play(FadeOut(VGroup(q, f, n)), run_time=0.5)
        g = (
            VGroup(tx("Empurrão para cima ou para baixo", 46), tx("Na nossa simulação, em escala reduzida.", 28, CZ, "NORMAL"))
            .arrange(DOWN, aligned_edge=LEFT, buff=0.16)
            .to_corner(UL, buff=0.55)
        )
        F = {c: np.load(f"{PASTA}/{c}_forca.npy")[-1660:, 1] for c in ("lisa", "giro", "cadarco")}
        k = np.hanning(61)
        k /= k.sum()
        F = {c: np.convolve(v, k, "valid")[::16] for c, v in F.items()}
        m = max(np.abs(v).max() for v in F.values())
        X = np.linspace(-5.4, 3.3, 100)
        esc = 2.1 / m
        y0 = -0.75
        eixo = Line(V(-5.4, y0), V(3.3, y0), color="#6a6a6a", stroke_width=2)
        dizer = VGroup(
            tx("para cima", 22, CZ, "NORMAL").move_to(V(-6.25, y0 + 1.6)),
            tx("para baixo", 22, CZ, "NORMAL").move_to(V(-6.25, y0 - 1.6)),
            tx("tempo", 24, CZ, "NORMAL").move_to(V(-5.05, y0 - 2.35)),
        )
        s.play(FadeOut(t), FadeIn(g), Create(eixo), FadeIn(dizer), run_time=0.7)
        L = []
        cor = dict(lisa=BR, giro=VM, cadarco="#d79a5b")
        nome = dict(lisa="sem giro", giro="com giro", cadarco="com cadarço")
        for c in ("lisa", "giro", "cadarco"):
            l = VMobject(color=cor[c], stroke_width=6).set_points_smoothly([V(x, y0 + esc * v) for x, v in zip(X, F[c])])
            L.append((c, l, y0 + esc * F[c][-8:].mean()))
        ys = sorted(L, key=lambda a: a[2])
        pos = {}
        u = -9
        for c, l, y in ys:
            u = max(y, u + 0.5)
            pos[c] = u
        for c, l, y in L:
            s.play(Create(l, rate_func=linear), run_time=1.3)
            s.play(FadeIn(tx(nome[c], 28, cor[c]).next_to(V(3.4, pos[c]), RIGHT, buff=0.15)), run_time=0.25)
        s.wait(2.6)
        s.play(*[FadeOut(m) for m in s.mobjects], run_time=0.4)
