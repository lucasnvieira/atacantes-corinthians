"""A conta por trás do lance: cenas em Manim com os números medidos no jogo. Uso: manim -r 1920,1080 --fps 30 cenas.py Conta"""

import json, math, sys, os
import numpy as np
from manim import *
import manimpango

A = os.path.dirname(os.path.abspath(__file__))
for f in ("a400", "a600", "a700"):
    manimpango.register_font(f"{A}/fontes/{f}.ttf")
FONTE = next((f for f in manimpango.list_fonts() if f.startswith("Archivo")), "Inter")
T = json.load(open(f"{A}/tempos.json"))
FUNDO, BR, CZ, ESC, VM, VD = "#0c0c0c", "#ffffff", "#9a9a9a", "#333333", "#fb4b5f", "#4f9e57"
config.background_color = FUNDO
from bola import bola as _bola


def tx(s, t=34, c=BR, p=BOLD):
    return Text(s, font=FONTE, font_size=t, color=c, weight=p)


def num(v, d=1):
    return f"{v:.{d}f}".replace(".", ",").replace("-", "−")


def V(x, y):
    return np.array([x, y, 0.0])


class Conta(Scene):
    def ate(s, k, campo="ini", d=0):
        t = T[k][campo] + d - s.time
        if t > 1 / 30:
            s.wait(t)

    def r(s, *a, t=0.8, **k):
        s.play(*a, run_time=t, **k)

    @property
    def time(s):
        return s.renderer.time

    def titulo(s, n, t):
        g = VGroup(tx(n, 30, VM), tx(t, 30)).arrange(RIGHT, buff=0.22).to_corner(UL, buff=0.55)
        return g

    # ---------- 1. posição ----------
    def persp(s, x, z):
        d = max(6.5, 40 - z)
        return V(6.5 * x / d, 4.75 - 6.5 * 17 / d)

    def topo(s, x, z):
        return V(3.1 + x * 0.118, 3.05 - z * 0.118)

    def campo(s):
        L = []

        def ln(P, w=4, c=BR):
            L.append((P, w, c))

        seg = lambda a, b: [(a[0] + (b[0] - a[0]) * i / 24, a[1] + (b[1] - a[1]) * i / 24) for i in range(25)]
        ln(seg((-26, 0), (26, 0)))
        ln(seg((-20.16, 0), (-20.16, 16.5)) + seg((-20.16, 16.5), (20.16, 16.5)) + seg((20.16, 16.5), (20.16, 0)))
        ln(seg((-9.16, 0), (-9.16, 5.5)) + seg((-9.16, 5.5), (9.16, 5.5)) + seg((9.16, 5.5), (9.16, 0)))
        a = math.acos(5.5 / 9.15)
        ln([(9.15 * math.sin(t), 11 + 9.15 * math.cos(t)) for t in np.linspace(-a, a, 25)])
        ln([(0.12 * math.cos(t), 11 + 0.12 * math.sin(t)) for t in np.linspace(0, TAU, 9)], 5)
        return L

    def construct(s):
        s.pos()
        s.invalida()
        s.ombro()
        s.pulo()

    def pos(s):
        k = ValueTracker(0)
        P = lambda x, z: s.persp(x, z) * (1 - k.get_value()) + s.topo(x, z) * k.get_value()
        C = s.campo()
        op = ValueTracker(0)

        def desenha():
            g = VGroup()
            g.add(
                Polygon(
                    *[
                        P(*q)
                        for q in (
                            (-26, 0),
                            (26, 0),
                            (26, 17),
                            (26, 33.4 + 18.6 * k.get_value()),
                            (-26, 33.4 + 18.6 * k.get_value()),
                            (-26, 17),
                        )
                    ],
                    stroke_width=0,
                    fill_color="#16301c",
                    fill_opacity=op.get_value(),
                )
            )
            for q, w, c in C:
                g.add(
                    VMobject(stroke_color=c, stroke_width=w, stroke_opacity=op.get_value()).set_points_as_corners(
                        [P(*p) for p in q]
                    )
                )
            e = 1 - k.get_value()
            if e > 0.02:
                h = 0.42
                a, b = P(-3.66, 0), P(3.66, 0)
                g.add(
                    VMobject(stroke_color=BR, stroke_width=6, stroke_opacity=op.get_value() * e).set_points_as_corners(
                        [a, a + UP * h * e, b + UP * h * e, b]
                    )
                )
            return g

        c = always_redraw(desenha)
        t = s.titulo("1", "Da TV para o campo")
        s.add(c)
        s.r(op.animate.set_value(1), FadeIn(t), t=1.1)
        J = (4.2, 9.4)
        pe = s.persp(*J)
        bon = VGroup(
            Line(pe, pe + UP * 0.34, stroke_width=9, color=VM), Dot(pe + UP * 0.44, 0.1, color=VM), Dot(pe, 0.06, color=BR)
        )
        s.r(FadeIn(bon, shift=DOWN * 0.2), t=0.6)
        s.ate("m2")

        def linha(z, x, r):
            a, b = s.persp(-x, z), s.persp(x, z)
            l = Line(a, b, stroke_width=9, color=VM)
            q = tx(r, 30, VM).next_to(b, RIGHT, buff=0.3)
            return l, q

        g1, q1 = linha(16.5, 20.16, "16,5 m")
        q1.next_to(s.persp(0, 16.5), DOWN, buff=0.2)
        g0, q0 = linha(5.5, 9.16, "5,5 m")
        q0.next_to(s.persp(-9.16, 5.5), LEFT, buff=0.3)
        s.r(Create(g1), FadeIn(q1), t=0.9)
        s.ate("m2", d=3.40)
        s.r(Create(g0), FadeIn(q0), t=0.8)
        a = s.persp(J[0], 5.5)
        b = s.persp(J[0], 16.5)
        reg = VGroup(DashedLine(a, b, color=BR, stroke_width=4, dash_length=0.1), tx("≈ 9 m", 34).next_to(pe, RIGHT, buff=0.35))
        s.r(Create(reg[0]), FadeIn(reg[1]), t=0.8)
        s.ate("m3")
        s.r(*[FadeOut(o) for o in (g0, g1, q0, q1, reg, bon)], t=0.4)
        s.r(k.animate.set_value(1), t=1.5)
        L = [(-7.6, -2, 50), (-4.4, -4.4, 31), (-2.1, -4.6, 14.4), (-1.1, -3.7, 7.8)]
        cab = VGroup(*[tx(h, 26, CZ).move_to(V(x, 1.75)) for h, x in (("tempo", -5.7), ("lado", -3.9), ("distância", -1.9))])
        s.r(FadeIn(cab), t=0.4)
        D = []
        lin = []
        for i, (q, x, z) in enumerate(L):
            y = 1.05 - i * 0.72
            row = VGroup(
                *[tx(v, 34).move_to(V(px, y)) for v, px in ((num(q) + " s", -5.7), (num(x) + " m", -3.9), (num(z) + " m", -1.9))]
            )
            p = s.topo(x, z)
            d = VGroup(Circle(0.3, color=VM, stroke_width=2, stroke_opacity=0.6).move_to(p), Dot(p, 0.09, color=VM))
            D.append(d)
            lin.append(row)
            s.r(FadeIn(row, shift=RIGHT * 0.15), FadeIn(d, scale=0.4), t=0.55)
        s.ate("m4")
        TT = [p[0] for p in L]
        n = len(L)
        tg = []
        for i in range(n):
            a, b = L[max(0, i - 1)], L[min(n - 1, i + 1)]
            tg.append(((b[1] - a[1]) / (b[0] - a[0]), (b[2] - a[2]) / (b[0] - a[0])))

        def cur(t):
            i = max(0, min(n - 2, next((j for j in range(n - 1) if t <= TT[j + 1]), n - 2)))
            h = TT[i + 1] - TT[i]
            u = (t - TT[i]) / h
            h0 = 2 * u**3 - 3 * u * u + 1
            h1 = u**3 - 2 * u * u + u
            h2 = -2 * u**3 + 3 * u * u
            h3 = u**3 - u * u
            return [h0 * L[i][c + 1] + h1 * h * tg[i][c] + h2 * L[i + 1][c + 1] + h3 * h * tg[i + 1][c] for c in (0, 1)]

        cv = VMobject(color=BR, stroke_width=6).set_points_as_corners([s.topo(*cur(t)) for t in np.linspace(TT[0], TT[-1], 90)])
        b = Dot(s.topo(*cur(TT[0])), 0.15, color=BR)
        s.add(b)
        s.r(Create(cv), MoveAlongPath(b, cv), t=2.4, rate_func=linear)
        av = (
            VGroup(tx("posição aproximada,", 28, CZ), tx("lida quadro a quadro", 28, CZ))
            .arrange(DOWN, buff=0.14, aligned_edge=LEFT)
            .move_to(V(-3.8, -2.45))
        )
        s.r(FadeIn(av), *[x[0].animate.set_stroke(opacity=1, width=4) for x in D], t=0.7)
        s.ate("n1", d=-0.5)
        s.r(*[FadeOut(o) for o in s.mobjects], t=0.45)
        s.clear()

    # ---------- bonecos ----------
    OSSO = [
        ("peito", "q"),
        ("peito", "cab"),
        ("omE", "omD"),
        ("omE", "coE"),
        ("coE", "maE"),
        ("omD", "coD"),
        ("coD", "maD"),
        ("qdE", "qdD"),
        ("qdE", "joE"),
        ("joE", "toE"),
        ("qdD", "joD"),
        ("joD", "toD"),
    ]

    def boneco(s, o, pr, c=BR, w=9, bra=None):
        g = VGroup()
        d = {}
        for a, b in s.OSSO:
            cor = bra if bra and (a[:2] in ("om", "co")) and b[:2] in ("co", "ma") else c
            l = Line(pr(o[a]), pr(o[b]), color=cor, stroke_width=w)
            l.cap_style = CapStyleType.ROUND
            g.add(l)
        h = Circle(0.0, color=c)
        cab = Circle(
            abs(pr([0, 0.115, 0])[1] - pr([0, 0, 0])[1]) or 0.2, color=c, stroke_width=w * 0.7, fill_color=FUNDO, fill_opacity=1
        ).move_to(pr(o["cab"]))
        g.add(cab)
        return g

    # ---------- 2. valor inválido ----------
    def invalida(s):
        s.ate("n1", d=-0.05)
        t = s.titulo("2", "O ponto que faltava")
        o = json.load(open(f"{A}/p10_1.json"))["parado"]
        D = np.array(o["D"])
        D /= np.linalg.norm(D)
        F = np.array(o["F"])
        q = np.array(o["q"])
        pr = lambda p: (
            V(float(np.dot(np.array(p) - q * [1, 0, 1], F * 0.78 + D * 0.62)) * 2.75 - 4.2, (p[1]) * 2.75 - 2.75)
            if len(p) == 3
            else V(0, 0)
        )
        pr0 = lambda p: pr(np.array(p)) if p != [0, 0, 0] and p != [0, 0.115, 0] else V(0, p[1] * 2.75)
        b = s.boneco(o, pr0, w=11)
        cab = pr0(o["cab"])
        chao = Line(V(-6.4, -2.62), V(1.4, -2.62), color=ESC, stroke_width=4)
        alvo = V(0.9, -2.45)
        bola = _bola(0.2).move_to(alvo + UP * 0.03)
        s.r(FadeIn(t), FadeIn(b), Create(chao), FadeIn(bola), t=0.9)
        ol = DashedLine(cab + RIGHT * 0.4, alvo + UP * 0.2 + LEFT * 0.1, color=VM, stroke_width=4)
        s.r(Create(ol), t=0.8)

        def cx(v, r, x, cor=BR):
            q = RoundedRectangle(width=1.65, height=1.05, corner_radius=0.12, color=cor, stroke_width=4).move_to(V(x, 1.2))
            return VGroup(q, tx(v, 38, cor).move_to(q), tx(r, 25, CZ).next_to(q, DOWN, buff=0.16))

        X = [2.2, 4.05, 5.9]
        c1 = [cx(v, r, x) for v, r, x in zip(("−21,4", "0,1", "34,5"), ("lado", "altura", "distância"), X)]
        s.ate("n1", d=7.52)
        for c in c1:
            s.r(FadeIn(c, shift=UP * 0.12), t=0.42)
        s.ate("n2")
        c2 = [cx("−21,4", "lado", X[0]), cx("34,5", "altura", X[1], VM), cx("?", "distância", X[2], VM)]
        s.r(*[ReplacementTransform(a, b_) for a, b_ in zip(c1, c2)], t=0.7)
        s.ate("n3")
        f = tx("√( a² + b² + ?² )  =  0", 38).move_to(V(4.05, -0.75))
        s.r(FadeIn(f), t=0.5)
        x = Line(f[-1].get_corner(DL) + DL * 0.08, f[-1].get_corner(UR) + UR * 0.08, color=VM, stroke_width=7)
        s.r(Create(x), t=0.35)
        s.wait(0.5)
        f2 = tx("=  NaN", 46, VM).move_to(V(4.05, -1.6))
        n2 = tx("“não é um número”", 25, CZ).next_to(f2, DOWN, buff=0.16)
        s.r(FadeIn(f2, scale=1.2), FadeIn(n2), t=0.5)
        s.ate("n3", d=3.88)
        pts = ["cab", "omD", "maD", "q", "joD", "toD"]
        R = []
        for i, n in enumerate(pts):
            p = pr0(o[n])
            m = VGroup(Dot(p, 0.12, color=VM), tx("NaN", 24, VM).move_to(p + (LEFT if i % 2 else RIGHT) * 0.55))
            R.append(m)
            s.r(FadeIn(m, scale=1.6), t=0.24)
        s.r(b.animate.set_color(VM), t=0.3)
        s.r(FadeOut(b), *[FadeOut(m) for m in R], FadeOut(ol), t=0.8)
        s.ate("o1", d=-0.5)
        s.r(*[FadeOut(o) for o in s.mobjects], t=0.4)
        s.clear()

    # ---------- 3. ombro ----------
    def cima(s, o, pr, c, bra, w=9):
        g = VGroup()
        z = lambda n: pr(o[n])
        F = np.array(o["F"])
        tr = Line(z("omE"), z("omD"), color=c, stroke_width=w * 2.6)
        tr.cap_style = CapStyleType.ROUND
        g.add(tr)
        for n in "ED":
            for a, b in (("om", "co"), ("co", "ma")):
                l = Line(z(a + n), z(b + n), color=bra, stroke_width=w)
                l.cap_style = CapStyleType.ROUND
                g.add(l)
            g.add(Dot(z("ma" + n), 0.09, color=bra))
        g.add(Circle(0.27, color=c, stroke_width=5, fill_color=FUNDO, fill_opacity=1).move_to(z("cab")))
        return g

    def ombro(s):
        s.ate("o1", d=-0.05)
        t = s.titulo("3", "Até onde vai um ombro")
        d = json.load(open(f"{A}/p9_4.json"))["pico"]
        B = dict(d["b"])
        nm = d["quem"]
        o = B[nm]
        q = np.array(o["q"])
        F = np.array(o["F"])
        F = F * [1, 0, 1]
        F /= np.linalg.norm(F)
        Dr = np.array([-F[2], 0, F[0]])
        Dr = Dr if np.dot(Dr, o["D"]) > 0 else -Dr
        pr = lambda p: V(-3.1 + float(np.dot(np.array(p) - q, Dr)) * 3.1, -1.25 + float(np.dot(np.array(p) - q, F)) * 3.1 + 1.3)
        L = [(n, b) for n, b in B.items() if n != nm and np.linalg.norm((np.array(b["q"]) - q) * [1, 0, 1]) < 1.7]
        outros = VGroup(*[s.cima(b, pr, CZ, CZ, 7) for n, b in L])
        eu = s.cima(o, pr, BR, BR, 10)
        rg = (
            VGroup(tx("Regra", 28, CZ), tx("mão no ombro", 40), tx("mais próximo", 40))
            .arrange(DOWN, aligned_edge=LEFT, buff=0.18)
            .move_to(V(3.9, 0.9))
        )
        cz = tx("visto de cima", 24, CZ).move_to(V(-3.1, -3.45))
        s.r(FadeIn(t), FadeIn(rg), FadeIn(outros), FadeIn(eu), FadeIn(cz), t=0.9)
        pe = pr(np.array(o["q"]) + F * 0.12)
        seta = Arrow(pe, pe + UP * 1.1, buff=0.1, color=BR, stroke_width=6, max_tip_length_to_length_ratio=0.22)
        sl = tx("peito", 24).next_to(seta, UP, buff=0.08)
        s.ate("o2")
        s.r(GrowArrow(seta), FadeIn(sl), t=0.6)
        lado = []
        for n in "ED":
            a = np.array(o["co" + n]) - np.array(o["om" + n])
            u = np.array(o["up"])
            G = np.array(o["F"])
            G = G - u * np.dot(G, u)
            G /= np.linalg.norm(G)
            lado.append((math.degrees(math.asin(max(-1, min(1, -np.dot(a / np.linalg.norm(a), G))))), n))
        gr, n = max(lado)
        gr = 77  # medido com todas as casas; aqui as posições estão em milímetros;br=VGroup(*[Line(pr(o[a+n]),pr(o[b+n]),color=VM,stroke_width=13) for a,b in(('om','co'),('co','ma'))]);s.r(Create(br),t=.6)
        g77 = VGroup(tx(f"{gr:.0f}°", 110, VM), tx("para trás", 34)).arrange(DOWN, buff=0.12).move_to(V(3.9, -1.5))
        s.ate("o2", d=3.82)
        s.r(FadeIn(g77, scale=1.15), t=0.5)
        s.ate("o3", d=-0.35)
        s.r(*[FadeOut(m) for m in s.mobjects if m is not t], t=0.35)
        # diagrama: tronco visto de cima, limite e conta
        O = V(-3.3, -0.2)
        om = O + RIGHT * 1.0
        tr = Line(O + LEFT * 1.0, om, color=BR, stroke_width=34)
        tr.cap_style = CapStyleType.ROUND
        cab = Circle(0.42, color=BR, stroke_width=6, fill_color=FUNDO, fill_opacity=1).move_to(O)
        pt = Arrow(O + UP * 0.45, O + UP * 2.2, buff=0, color=BR, stroke_width=7, max_tip_length_to_length_ratio=0.16)
        pl = tx("peito", 26).next_to(pt, UP, buff=0.08)
        R_ = 2.3
        ok = AnnularSector(
            0.25, R_, angle=135 * DEGREES, start_angle=-45 * DEGREES, arc_center=om, color=VD, fill_opacity=0.3, stroke_width=0
        )
        ruim = AnnularSector(
            0.25, R_, angle=-45 * DEGREES, start_angle=-45 * DEGREES, arc_center=om, color=VM, fill_opacity=0.3, stroke_width=0
        )
        lm = DashedLine(om, om + R_ * 1.08 * np.array([math.cos(PI / 4), -math.sin(PI / 4), 0]), color=BR, stroke_width=4)
        l45 = tx("45°", 30).move_to(om + R_ * 1.27 * np.array([math.cos(PI / 4), -math.sin(PI / 4), 0]))
        s.r(FadeIn(ok), FadeIn(ruim), FadeIn(tr), FadeIn(cab), GrowArrow(pt), FadeIn(pl), t=0.7)
        th = ValueTracker(0)
        ponta = lambda: om + 1.95 * np.array([math.cos(th.get_value() * DEGREES), -math.sin(th.get_value() * DEGREES), 0])
        cor = lambda: VM if th.get_value() > 45 else BR
        bra = always_redraw(lambda: Line(om, ponta(), color=cor(), stroke_width=20))
        val = always_redraw(lambda: tx(f"{th.get_value():.0f}°", 64, cor()).move_to(V(3.6, -1.15)))
        fo = tx("sen θ  =  − ( braço · peito )", 36).move_to(V(3.6, 1.05))
        fl = tx("θ: quanto o braço passou para trás", 24, CZ).next_to(fo, DOWN, buff=0.22)
        s.add(bra)
        s.r(FadeIn(fo), FadeIn(fl), FadeIn(val), t=0.5)
        s.r(th.animate.set_value(30), t=1.2)
        s.r(Create(lm), FadeIn(l45), t=0.5)
        s.r(th.animate.set_value(round(gr)), t=1.6)
        s.ate("o4", d=-0.35)
        s.r(*[FadeOut(m) for m in s.mobjects if m is not t], t=0.35)
        nn = ValueTracker(0)
        b0 = always_redraw(
            lambda: Rectangle(
                width=max(0.02, nn.get_value() / 413 * 9.2), height=1.0, fill_color=VM, fill_opacity=1, stroke_width=0
            ).move_to(V(-5.6, 1.0), aligned_edge=LEFT)
        )
        n0 = always_redraw(lambda: tx(f"{nn.get_value():.0f}", 58).next_to(b0, RIGHT, buff=0.3))
        r0 = tx("antes: medidas fora do limite", 28, CZ).move_to(V(-5.6, 1.95), aligned_edge=LEFT)
        r1 = tx("depois da correção", 28, CZ).move_to(V(-5.6, -0.45), aligned_edge=LEFT)
        b1 = Rectangle(width=2 / 413 * 9.2, height=1.0, fill_color=BR, fill_opacity=1, stroke_width=0).move_to(
            V(-5.6, -1.4), aligned_edge=LEFT
        )
        n1 = tx("2", 58).next_to(b1, RIGHT, buff=0.3)
        s.add(b0, n0)
        s.r(FadeIn(r0), nn.animate.set_value(413), t=2.0)
        s.ate("o4", d=5.02)
        s.r(FadeIn(r1), FadeIn(b1), FadeIn(n1), t=0.5)
        s.ate("o5", d=-0.35)
        s.r(*[FadeOut(m) for m in s.mobjects if m is not t], t=0.35)
        # duas pessoas de verdade: as poses vêm do jogo, quadro a quadro (scripts/movimentos/duplas.py)
        PA = json.load(open(f"{A}/pares.json"))
        s.oclusao(PA["toca"])
        tt = ValueTracker(0)
        T = PA["toca"]
        mist = lambda x, y, w: (
            [mist(p, q, w) for p, q in zip(x, y)]
            if isinstance(x, (list, tuple))
            else {k: mist(x[k], y[k], w) for k in x}
            if isinstance(x, dict)
            else x + (y - x) * w
            if isinstance(x, (int, float))
            else x
        )

        def par():
            x = min(len(T) - 1.001, tt.get_value() * 9.5)
            i = int(x)
            a, b = mist(T[i], T[i + 1], x - i)
            q = (np.array(T[0][0]["q"]) + np.array(T[0][1]["q"])) / 2
            e = np.array(T[0][1]["q"]) - np.array(T[0][0]["q"])
            e = e * [1, 0, 1]
            e /= np.linalg.norm(e)
            l = np.array([-e[2], 0, e[0]])
            f = lambda K, x0: lambda p: V(x0 + float(np.dot(np.array(p) - q, e)) * K, p[1] * K - 2.75)
            P1 = f(2.55, 0)
            p1 = lambda p: P1(p) if p not in ([0, 0, 0], [0, 0.115, 0]) else V(0, p[1] * 2.55)
            return VGroup(s.boneco(a, p1, BR, 11, VM), s.boneco(b, p1, CZ, 11))

        g = always_redraw(par)
        tt.add_updater(lambda m, dt: m.increment_value(dt))
        lb = tx("gravação de duas pessoas, em câmera lenta. Banco da Carnegie Mellon", 28, CZ).move_to(V(0, -3.35))
        s.add(tt, g)
        s.r(FadeIn(lb), t=0.4)
        s.ate("p1", d=-0.5)
        tt.clear_updaters()
        s.r(*[FadeOut(m) for m in s.mobjects if m is not tt], t=0.4)
        s.clear()

    def oclusao(s, T, M=(1.0, 3.3, 5.1, 7.5)):
        """um abraço visto de lado, como na TV: o corpo da frente esconde os braços do outro. M: segundos dentro de o5 em que cada parte entra"""
        a, b = T[31]
        q = (np.array(a["q"]) + np.array(b["q"])) / 2
        e = (np.array(b["q"]) - np.array(a["q"])) * [1, 0, 1]
        e /= np.linalg.norm(e)
        l = np.array([-e[2], 0, e[0]])
        if a["maD"][1] > 9:
            a, b = b, a
        K = 2.75
        P = lambda p: V(float(np.dot(np.array(p) - q, l)) * K - 3.3, p[1] * K - 2.9)
        p1 = lambda p: P(p) if p not in ([0, 0, 0], [0, 0.115, 0]) else V(0, p[1] * K)
        tras = s.boneco(a, p1, BR, 13, VM)
        COR = "#4a4a50"

        def cheio(o):
            g = VGroup(
                Polygon(
                    *[P(o[k]) for k in ("omE", "omD", "qdD", "qdE")],
                    color=COR,
                    fill_color=COR,
                    fill_opacity=1,
                    stroke_width=62,
                    joint_type=LineJointType.ROUND,
                )
            )
            for x, y, w in (
                ("omE", "coE", 44),
                ("coE", "maE", 36),
                ("omD", "coD", 44),
                ("coD", "maD", 36),
                ("qdE", "joE", 62),
                ("joE", "toE", 46),
                ("qdD", "joD", 62),
                ("joD", "toD", 46),
                ("peito", "cab", 40),
            ):
                c = Line(P(o[x]), P(o[y]), color=COR, stroke_width=w)
                c.cap_style = CapStyleType.ROUND
                g.add(c)
            g.add(Circle(0.36, color=COR, fill_color=COR, fill_opacity=1).move_to(P(o["cab"])))
            return g

        fr = cheio(b)
        s.r(FadeIn(tras), t=0.45)
        s.ate("o5", d=M[0])
        s.r(FadeIn(fr, shift=LEFT * 1.8), t=0.7)
        s.ate("o5", d=M[1])
        oc = tx("oclusão", 84).move_to(V(3.3, 0.75))
        su = tx("um corpo esconde o outro", 32, CZ).next_to(oc, DOWN, buff=0.3)
        s.r(FadeIn(oc, scale=1.08), FadeIn(su), t=0.45)
        s.ate("o5", d=M[2])
        qs = VGroup(*[tx("?", 60, VM).move_to(P(a[k])) for k in ("maE", "coD")])
        s.r(FadeIn(qs, scale=1.4), t=0.4)
        s.ate("o5", d=M[3] - 0.35)
        s.r(*[FadeOut(m) for m in (tras, fr, oc, su, qs)], t=0.3)

    # ---------- 4. pulo ----------
    def fig(s, x, y, dip, c, ar=0):
        """boneco de lado: o quadril desce dip e o joelho dobra; ar estica o pé"""
        S = 2.5
        q = np.array([x, (0.93 - dip) * S + y * S])
        pe = np.array([x, 0.08 * S + y * S])
        v = q - pe
        l = np.linalg.norm(v)
        a = 0.45 * S
        b = 0.44 * S
        l = min(l, a + b - 0.001)
        u = (a * a - b * b + l * l) / (2 * l)
        h = math.sqrt(max(0, a * a - u * u))
        j = q + (pe - q) / np.linalg.norm(v) * u + np.array([h, 0])
        inc = dip * 1.6
        om = q + np.array([math.sin(inc), math.cos(inc)]) * 0.5 * S
        cb = om + np.array([math.sin(inc) * 0.6, 1]) * 0.24 * S
        P = lambda p: V(p[0], p[1] - 2.7)
        g = VGroup()
        for A1, B1 in (
            (q, j),
            (j, pe),
            (q, om),
            (pe, pe + np.array([0.2 * S * math.cos(ar), -0.2 * S * math.sin(ar)])),
            (om, om + np.array([0.14, -0.26]) * S),
            (om + np.array([0.14, -0.26]) * S, om + np.array([0.36, -0.2]) * S),
        ):
            m = Line(P(A1), P(B1), color=c, stroke_width=13)
            m.cap_style = CapStyleType.ROUND
            g.add(m)
        g.add(Circle(0.115 * S, color=c, stroke_width=8, fill_color=FUNDO, fill_opacity=1).move_to(P(cb)))
        return g

    def pulo(s):
        s.ate("p1", d=-0.05)
        t = s.titulo("4", "Pulo com peso")
        tt = ValueTracker(0)
        CI, AR, L = 0.66, 0.3, 0.45

        def novo():
            u = (tt.get_value() * L) % CI
            ch = CI - AR
            if u < ch:
                return 0, 0.085 * math.sin(PI * u / ch), 0
            v = u - ch
            return 4.9 * v * (AR - v), 0, 0.9 * math.sin(PI * v / AR)

        a = always_redraw(lambda: s.fig(-4.6, abs(math.sin(tt.get_value() * L * 4.6)) * 0.1, 0.0, CZ))
        b = always_redraw(lambda: s.fig(-1.1, *novo()[:2], BR, novo()[2]))
        ch = Line(V(-6.4, -2.72), V(0.8, -2.72), color=ESC, stroke_width=4)
        r = VGroup(tx("antes", 28, CZ).move_to(V(-4.6, -3.2)), tx("agora", 28).move_to(V(-1.1, -3.2)))
        ax = Axes(
            x_range=[0, 0.3, 0.1],
            y_range=[0, 0.12, 0.05],
            x_length=4.2,
            y_length=2.3,
            axis_config=dict(color=CZ, stroke_width=3, include_ticks=False, include_tip=False),
        ).move_to(V(4.1, -0.9))
        cv = ax.plot(lambda x: 4.9 * x * (0.3 - x), x_range=[0, 0.3], color=VM, stroke_width=7)
        f = tx("y = 9,8 · t · (T − t) ÷ 2", 34).move_to(V(4.1, 1.6))
        alt = tx("11 cm", 30, VM).next_to(ax.c2p(0.15, 0.11), UP, buff=0.12)
        xl = tx("0,3 s no ar", 26, CZ).next_to(ax, DOWN, buff=0.2)
        tt.add_updater(lambda m, dt: m.increment_value(dt))
        s.add(tt, a, b)
        s.r(FadeIn(t), Create(ch), FadeIn(r), t=0.6)
        s.ate("p1", d=3.88)
        s.r(FadeIn(f), Create(ax), t=0.7)
        s.r(Create(cv), FadeIn(alt), FadeIn(xl), t=1.1)
        s.ate("p1", "fim")
        tt.clear_updaters()
        s.r(*[FadeOut(m) for m in s.mobjects if m is not tt], t=0.5)
