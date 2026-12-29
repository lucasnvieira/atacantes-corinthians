"""As rodadas em conta: bola, pé de apoio, contorno e a rede do Cássio, com os números medidos no jogo.
Uso: manim -r 1920,1080 --fps 30 rodadas.py Fisica | Chute | Rede"""

from cenas import *
import re

A = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(f"{A}/tempos3.json"))
D = json.load(open(f"{A}/dados/bola_silhueta_treino.json"))
PEN = json.load(open(f"{A}/dados/penalti.json"))


def suave(m, c=None):
    return m


class Base(Scene):
    k0 = None

    def at(s, k, f=0.0, d=0.0):
        """espera até a fração f da fala k, mais d segundos"""
        i = T[k]
        t = i["ini"] + f * (i["fala"] - i["ini"]) + d - T[s.k0]["ini"] - s.renderer.time
        if t > 1 / 30:
            s.wait(t)

    def fim(s, k):
        t = T[k]["fim"] - T[s.k0]["ini"] - s.renderer.time
        if t > 1 / 30:
            s.wait(t)

    def r(s, *a, t=0.7, **k):
        s.play(*a, run_time=t, **k)

    def tit(s, n, t):
        return VGroup(tx(n, 30, VM), tx(t, 30)).arrange(RIGHT, buff=0.22).to_corner(UL, buff=0.55)

    def limpa(s, t=0.4):
        m = [x for x in s.mobjects if not isinstance(x, ValueTracker)]
        if m:
            s.r(*[FadeOut(x) for x in m], t=t)
        s.clear()

    def bola(s, r=0.3):
        g = VGroup(Circle(r, color=BR, stroke_width=0, fill_color=BR, fill_opacity=1))
        P = RegularPolygon(5, color="#1a1a1a", fill_color="#1a1a1a", fill_opacity=1, stroke_width=0).scale(r * 0.38)
        g.add(P)
        for i in range(5):
            a = PI / 2 + i * TAU / 5
            g.add(
                Line(
                    V(math.cos(a), math.sin(a)) * r * 0.38,
                    V(math.cos(a), math.sin(a)) * r * 0.94,
                    color="#1a1a1a",
                    stroke_width=r * 9,
                )
            )
        return g


class Fisica(Base):
    k0 = "k2"

    def construct(s):
        s.quique()
        s.rola()
        s.ar()

    def quique(s):
        t = s.tit("Bola", "quique")
        K = 2.35
        y0 = -3.0
        chao = Line(V(-6.4, y0), V(6.4, y0), color=ESC, stroke_width=5)
        X = lambda u: -3.4 + u * 2.35
        Y = lambda h: y0 + 0.26 + h * K
        reg = VGroup(
            Line(V(-4.6, Y(0)), V(-4.6, Y(2)), color=CZ, stroke_width=4),
            *[Line(V(-4.75, Y(h)), V(-4.45, Y(h)), color=CZ, stroke_width=4) for h in (0, 0.5, 1, 1.5, 2)],
            tx("2 m", 32).next_to(V(-4.75, Y(2)), LEFT, buff=0.2),
        )
        s.r(FadeIn(t), Create(chao), FadeIn(reg), t=0.7)
        Q = D["queda"]
        dt = 4 / 240
        n = len(Q)
        u = ValueTracker(0)
        h = lambda v: float(np.interp(v / dt, range(n), Q))
        b = s.bola(0.26).add_updater(lambda m: m.move_to(V(X(u.get_value()), Y(h(u.get_value())))))
        ras = always_redraw(
            lambda: VMobject(color=VM, stroke_width=6).set_points_as_corners(
                [V(X(v), Y(h(v))) for v in np.linspace(0, max(0.02, u.get_value()), max(3, int(u.get_value() * 90)))]
            )
        )
        s.at("k2", 0.12)
        s.add(ras, b)
        s.r(FadeIn(b), t=0.2)
        s.r(u.animate.set_value(1.0), t=1.9, rate_func=linear)
        pk = 0.6395 + 0.36
        xm = X(0.995)
        a = VGroup(
            DashedLine(V(-4.45, Y(0.634)), V(6.2, Y(0.634)), color=VM, stroke_width=4, dash_length=0.12),
            tx("63 cm", 44, VM).move_to(V(-5.55, Y(0.634))),
        )
        s.r(FadeIn(a), t=0.4)
        s.at("k2", 0.55)
        fx = Rectangle(width=10.65, height=0.4 * K, stroke_width=0, fill_color=VD, fill_opacity=0.32).move_to(V(0.875, Y(0.8)))
        ft = (
            VGroup(tx("faixa da FIFA para gramado natural", 28, "#bfe3c2"), tx("0,60 a 1,00 m", 34, "#bfe3c2"))
            .arrange(DOWN, buff=0.12, aligned_edge=RIGHT)
            .next_to(fx, UP, buff=0.18)
            .align_to(fx, RIGHT)
        )
        s.bring_to_back(fx)
        s.r(FadeIn(fx), FadeIn(ft), t=0.6)
        s.r(u.animate.set_value(2.6), t=2.6, rate_func=linear)
        ok = tx("aprovado: o quique ficou", 38).move_to(V(3.1, 2.75))
        s.at("k2", 0.88)
        s.r(FadeIn(ok, shift=UP * 0.15), t=0.4)
        s.fim("k2")
        b.clear_updaters()
        ras.clear_updaters()
        s.limpa()

    def rola(s):
        t = s.tit("Bola", "rolagem")
        X = lambda m: -5.9 + m * 1.72
        y1, y2 = 0.95, -1.35
        reg = VGroup(Line(V(X(0), -2.75), V(X(7), -2.75), color=CZ, stroke_width=4))
        for m in range(8):
            reg.add(
                Line(V(X(m), -2.88), V(X(m), -2.62), color=CZ, stroke_width=4),
                tx(f"{m} m" if m else "0", 26, CZ).move_to(V(X(m), -3.2)),
            )
        mi = VGroup(
            DashedLine(V(X(4), -2.62), V(X(4), 2.35), color="#bfe3c2", stroke_width=5, dash_length=0.14),
            tx("mínimo: 4 m", 30, "#bfe3c2").move_to(V(X(4), 2.65)),
        )
        L = VGroup(tx("antes", 30, CZ).move_to(V(X(0) + 0.4, y1 + 0.72)), tx("depois", 30).move_to(V(X(0) + 0.5, y2 + 0.72)))
        s.r(FadeIn(t), FadeIn(reg), FadeIn(L[0]), t=0.5)

        def corre(Q, y, c):
            u = ValueTracker(0)
            n = len(Q) - 1
            p = lambda: float(np.interp(u.get_value() * n, range(n + 1), Q))
            b = s.bola(0.3)
            b0 = b.copy()

            def up(m):
                d = p()
                m.become(b0.copy().rotate(-d / 0.3 * 0.9).move_to(V(X(d), y)))

            b.add_updater(up)
            f = always_redraw(lambda: Line(V(X(0), y - 0.32), V(X(max(0.01, p())), y - 0.32), color=c, stroke_width=9))
            s.add(f, b)
            return u, b, f

        s.at("k3", 0.05)
        u, b, f = corre(D["rola_velho"], y1, CZ)
        s.r(u.animate.set_value(1), t=2.2, rate_func=linear)
        n1 = tx("3,97 m", 40, CZ).next_to(V(X(3.97), y1), RIGHT, buff=0.5)
        s.r(FadeIn(n1), FadeIn(mi), t=0.4)
        s.at("k3", 0.5)
        fo = (
            VGroup(tx("freio da grama", 30, CZ), tx("1,10", 42, CZ), tx("0,65", 42, VM))
            .arrange(RIGHT, buff=0.35)
            .move_to(V(-3.1, 0.08))
        )
        s.r(FadeIn(fo[0]), FadeIn(fo[1]), t=0.35)
        ris = Line(fo[1].get_left() + LEFT * 0.08, fo[1].get_right() + RIGHT * 0.08, color=VM, stroke_width=6)
        s.r(Create(ris), FadeIn(fo[2], shift=LEFT * 0.2), t=0.4)
        s.r(FadeIn(L[1]), t=0.25)
        u2, b2, f2 = corre(D["rola_novo"], y2, VM)
        s.r(u2.animate.set_value(1), t=2.5, rate_func=linear)
        n2 = tx("5,98 m", 40, VM).next_to(V(X(5.98), y2), UP, buff=0.42)
        s.r(FadeIn(n2), t=0.3)
        s.fim("k3")
        [m.clear_updaters() for m in (b, b2, f, f2)]
        s.limpa()

    def ar(s):
        t = s.tit("Bola", "as três forças no ar")
        b = s.bola(0.95).move_to(V(0, -0.25))
        s.r(FadeIn(t), FadeIn(b, scale=0.8), t=0.5)
        gi = ValueTracker(0)

        def fl(a, c, n, p, e, d=0):
            r = Arrow(
                b.get_center() + np.array(a) * 1.05,
                b.get_center() + np.array(a) * (1.05 + e),
                buff=0,
                color=c,
                stroke_width=11,
                max_tip_length_to_length_ratio=0.28,
            )
            q = tx(n, 34, c)
            q.next_to(r.get_end(), p, buff=0.2)
            return VGroup(r, q)

        v = VGroup(
            Arrow(V(1.1, -0.25), V(4.1, -0.25), buff=0, color=CZ, stroke_width=6, max_tip_length_to_length_ratio=0.1),
            tx("97 km/h", 30, CZ).move_to(V(3.0, 0.2)),
        )
        s.r(GrowArrow(v[0]), FadeIn(v[1]), t=0.35)
        G = fl([0, -1, 0], BR, "gravidade", DOWN, 1.35)
        R = fl([-1, 0, 0], "#ffb3bb", "resistência do ar", DOWN, 1.9)
        R[1].move_to(V(-3.6, -0.85))
        M = fl([0, 1, 0], VM, "efeito Magnus", UP, 1.5)
        s.at("k4", 0.13)
        s.r(GrowArrow(G[0]), FadeIn(G[1]), t=0.4)
        s.at("k4", 0.2)
        s.r(GrowArrow(R[0]), FadeIn(R[1]), t=0.4)
        s.at("k4", 0.31)
        ar1 = (
            Arc(1.25, PI * 0.75, -PI * 0.5, color=VM, stroke_width=6).add_tip(tip_length=0.22).move_to(V(0, 1.15)).set_opacity(0)
        )
        s.r(Rotate(b, -PI * 1.2, rate_func=linear), GrowArrow(M[0]), FadeIn(M[1]), t=0.9)
        s.r(
            Rotate(b, -PI * 2.6, rate_func=linear),
            t=max(0.4, T["k4"]["ini"] + 0.58 * (T["k4"]["fala"] - T["k4"]["ini"]) - T["k2"]["ini"] - s.renderer.time - 0.45),
        )
        s.limpa(0.4)
        K = 0.405
        P = lambda x, z: V(-6.1 + (30 - z) * K, -0.95 + x * K * 1.05)
        t = s.tit("Bola", "a mesma falta, vista de cima")
        gr = VGroup(
            Rectangle(width=30 * K + 0.7, height=5.2, stroke_width=0, fill_color="#16301c", fill_opacity=1).move_to(
                V(-6.1 + 15 * K + 0.1, -0.2)
            )
        )
        L = lambda *q: VMobject(stroke_color=BR, stroke_width=4, stroke_opacity=0.75).set_points_as_corners([P(*p) for p in q])
        gr.add(L((-4, 0), (6.4, 0)), L((-4, 16.5), (6.4, 16.5)))
        gol = L((-3.66, 0), (-3.66, -0.9), (3.66, -0.9), (3.66, 0)).set_stroke(width=8, opacity=1)
        dx = 0
        s.r(FadeIn(t), FadeIn(gr), FadeIn(gol), t=0.4)
        C = [P(p[0] - dx, p[2]) for p in D["curva"]]
        E = [P(p[0] - dx, p[2]) for p in D["reto"]]
        ce = VMobject(color=CZ, stroke_width=6).set_points_as_corners(E)
        cc = VMobject(color=VM, stroke_width=8).set_points_as_corners(C)
        b1 = s.bola(0.17).move_to(E[0])
        b2 = s.bola(0.17).move_to(C[0])
        q = VGroup(
            tx("30 m", 30).move_to(P(-3.1, 23)),
            tx("sem giro", 28, CZ).move_to(P(-1.05, 11)),
            tx("5 voltas por segundo", 28, VM).move_to(P(4.3, 8.2)),
        )
        s.add(b1)
        s.r(FadeIn(q[0]), t=0.2)
        s.r(Create(ce), MoveAlongPath(b1, ce), t=1.3, rate_func=linear)
        s.add(b2)
        s.r(Create(cc), MoveAlongPath(b2, cc), Rotate(b2, 0), FadeIn(q[1]), t=1.5, rate_func=linear)
        s.r(FadeIn(q[2]), t=0.25)
        s.at("k4", 0.93)
        br = VGroup(
            DoubleArrow(
                E[-1] + LEFT * 0.3, C[-1] + LEFT * 0.3, buff=0, color=BR, stroke_width=5, max_tip_length_to_length_ratio=0.16
            ),
            tx("3,1 m", 44).move_to(P(1.35, 3.9)),
        )
        s.r(GrowFromCenter(br[0]), FadeIn(br[1]), t=0.4)
        s.fim("k4")


def contorno(d, h=5.4, c=BR, op=1, w=0):
    """texto M/L do contorno, em 136x128, vira forma preenchida"""
    m = VMobject(stroke_color=c, stroke_width=w, fill_color=c, fill_opacity=op)
    e = h / 128
    for sub in re.findall(r"M[^M]+", d):
        P = [tuple(map(float, q.split())) for q in re.findall(r"-?[\d.]+ -?[\d.]+", sub)]
        P = [V((x - 68) * e, (64 - y) * e) for x, y in P]
        if len(P) > 2:
            m.start_new_path(P[0])
            [m.add_line_to(p) for p in P[1:] + [P[0]]]
    return m


class Chute(Base):
    k0 = "k5"

    def construct(s):
        s.pe()
        s.nota()
        s.olhar()

    OS = [
        ("q", "peito"),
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
        ("toE", "bE"),
        ("toD", "bD"),
    ]

    def fig(s, o, x0, K, apoio):
        f = lambda p: V(x0 + (11.25 - p[2]) * K + p[0] * K * 0.28, p[1] * K - 2.75)
        g = VGroup()
        for a, b in s.OS:
            l = Line(
                f(o[a]), f(o[b]), color=VM if a in ("to" + apoio, "jo" + apoio) or b in ("jo" + apoio,) else BR, stroke_width=12
            )
            l.cap_style = CapStyleType.ROUND
            g.add(l)
        g.add(Circle(0.13 * K, color=BR, stroke_width=8, fill_color=FUNDO, fill_opacity=1).move_to(f(o["cab"])))
        return g, f

    def pe(s):
        t = s.tit("Chute", "o pé de apoio")
        K = 2.45
        s.r(FadeIn(t), t=0.4)
        N = {}
        tr = ValueTracker(0)
        for n, x0 in (("antes", -3.9), ("agora", 2.9)):
            H, h = PEN[n]["H"], PEN[n]["hit"]
            N[n] = (H, h, x0)
        # vai de 0,75 s antes até 0,3 s depois do toque; em câmera lenta
        q0, q1 = -52, 30

        def des(n):
            H, h, x0 = N[n]
            i = max(0, min(len(H) - 1, int(round(h + tr.get_value()))))
            g, f = s.fig(H[i], x0, K, "E")
            b = s.bola(0.11 * K)
            v = max(0, tr.get_value()) / 120
            b.move_to(f([0 + v * 3, 0.11 + v * 2.2, 11 - v * 24]))
            return VGroup(g, b) if v * 24 < 4 else VGroup(g)

        tr.set_value(q0)
        A1, A2 = always_redraw(lambda: des("antes")), always_redraw(lambda: des("agora"))
        chao = Line(V(-6.7, -2.76), V(6.7, -2.76), color=ESC, stroke_width=4)
        dv = Line(V(-0.35, -2.6), V(-0.35, 2.3), color=ESC, stroke_width=3)
        l = VGroup(
            tx("antes", 30, CZ).move_to(V(-3.7, -3.3)), tx("agora: chute gravado em laboratório", 28).move_to(V(3.3, -3.3))
        )
        s.add(chao, A1, A2)
        s.r(FadeIn(l), FadeIn(dv), FadeIn(A1), FadeIn(A2), t=0.4)
        s.r(tr.animate.set_value(-7), t=2.2, rate_func=linear)

        def marca(n):
            H, h, x0 = N[n]
            _, f = s.fig(H[h], x0, K, "E")
            a, b = f(H[max(0, h - 7)]["bE"]), f(H[h]["bE"])
            return a, b

        s.r(tr.animate.set_value(0), t=1.1, rate_func=linear)
        c = tx("0,05 s antes do toque, o pé anda", 26, CZ).move_to(V(-3.7, 2.4))
        n1 = (
            VGroup(tx("11 cm", 60, CZ), Rectangle(width=2.2, height=0.16, stroke_width=0, fill_color=CZ, fill_opacity=1))
            .arrange(DOWN, buff=0.18, aligned_edge=LEFT)
            .move_to(V(-5.6, 0.7))
        )
        n2 = (
            VGroup(tx("2 mm", 60, VM), Rectangle(width=0.04, height=0.16, stroke_width=0, fill_color=VM, fill_opacity=1))
            .arrange(DOWN, buff=0.18, aligned_edge=LEFT)
            .move_to(V(0.95, 0.7))
        )
        c2 = c.copy().move_to(V(3.3, 2.4))
        s.r(FadeIn(c), FadeIn(n1), t=0.35)
        # rastro do pé de apoio
        a, b = marca("antes")
        rs = VGroup(Line(V(a[0], -2.95), V(b[0] if abs(b[0] - a[0]) > 0.02 else a[0] + 0.24, -2.95), color=CZ, stroke_width=12))
        s.r(Create(rs), t=0.3)
        s.at("k5", 0.82)
        s.r(FadeIn(c2), FadeIn(n2), t=0.35)
        s.r(tr.animate.set_value(q1), t=0.9, rate_func=linear)
        s.fim("k5")
        A1.clear_updaters()
        A2.clear_updaters()
        s.limpa()

    def nota(s):
        t = s.tit("Chute", "a nota do contorno")
        S = D["sil"]
        tv = contorno(S["tv"][2], 5.6, VM, 0.9).move_to(V(-4.4, -0.45))
        bo = contorno(S["v"]["r3"]["d"][2], 5.6, BR, 0.9).move_to(V(0.2, -0.45))
        # mantém as duas formas na mesma régua: desloca pelo mesmo quadro de 136x128
        tv = contorno(S["tv"][2], 5.6, VM, 0.9).shift(V(-4.4, -0.45))
        bo = contorno(S["v"]["r3"]["d"][2], 5.6, BR, 0.9).shift(V(0.6, -0.45))
        la = VGroup(
            tx("Yuri Alberto, pelo contorno", 26, VM).move_to(V(-4.4, -3.45)), tx("boneco do jogo", 26).move_to(V(0.6, -3.45))
        )
        s.r(FadeIn(t), FadeIn(tv), FadeIn(la[0]), t=0.6)
        s.at("k6", 0.2)
        s.r(FadeIn(bo), FadeIn(la[1]), t=0.5)
        s.at("k6", 0.32)
        s.r(bo.animate.shift(LEFT * 5).set_opacity(0.62), FadeOut(la), t=0.9)
        a0 = contorno(S["tv"][2], 5.6).shift(V(-4.4, -0.45))
        b0 = contorno(S["v"]["r3"]["d"][2], 5.6).shift(V(-4.4, -0.45))
        it = Intersection(a0, b0, color=BR, fill_opacity=1, stroke_width=0)
        un = Union(a0, b0, color=CZ, fill_opacity=1, stroke_width=0)
        s.at("k6", 0.62)
        e = 0.3
        i2 = it.copy().scale(0.36).move_to(V(0.9, 1.0))
        u2 = un.copy().scale(0.36).move_to(V(0.9, -1.45))
        tr = Line(V(-0.3, -0.2), V(2.1, -0.2), color=BR, stroke_width=6)
        c = VGroup(
            tx("área em comum", 30).next_to(i2, RIGHT, buff=0.7), tx("área dos dois juntos", 30, CZ).next_to(u2, RIGHT, buff=0.7)
        )
        for m, y in ((c[0], 1.0), (c[1], -1.45)):
            m.move_to(V(2.5 + m.width / 2, y))
        s.r(TransformFromCopy(it, i2), FadeIn(c[0]), t=0.7)
        s.r(Create(tr), t=0.25)
        s.r(TransformFromCopy(un, u2), FadeIn(c[1]), t=0.7)
        s.fim("k6")
        s.limpa()

    def olhar(s):
        S = D["sil"]
        t = s.tit("Chute", "a nota não vê tudo")
        s.r(FadeIn(t), t=0.3)

        def linha(k, y):
            g = VGroup()
            for i in range(4):
                a = contorno(S["tv"][i], 2.9, VM, 0.9)
                b = contorno(S["v"][k]["d"][i], 2.9, BR, 0.62)
                g.add(VGroup(a, b).shift(V(-5.3 + i * 2.35, y)))
            return g

        N = lambda k: [tx(f"{v}%", 30, CZ).move_to(V(-5.3 + i * 2.35, -1.75)) for i, v in enumerate(S["v"][k]["n"])]
        g = linha("r3", -0.1)
        n = VGroup(*N("r3"))
        R = VGroup(tx("média", 28, CZ).move_to(V(4.9, 1.35)), tx("66%", 96).move_to(V(4.9, 0.2)))
        q = tx("média de quatro pênaltis, em quatro instantes do chute", 26, CZ).move_to(V(-1.8, -2.4))
        s.r(FadeIn(g), FadeIn(n), FadeIn(R), FadeIn(q), t=0.5)
        # cabeça vista de cima: olha para o lado e depois para a bola
        s.at("k7", 0.2)
        ce = V(2.9, -0.0)
        X = VGroup()
        ha = ValueTracker(1.25)
        s.r(FadeOut(g), FadeOut(n), FadeOut(q), R.animate.shift(RIGHT * 0.3), t=0.4)

        def cab():
            a = ha.get_value() - PI / 2
            o = V(-2.6, 1.05)
            d = V(math.cos(a), math.sin(a))
            p = V(-d[1], d[0])
            h = Circle(0.62, color=BR, stroke_width=0, fill_color=BR, fill_opacity=1).move_to(o)
            na = Polygon(
                o + d * 0.86,
                o + d * 0.55 + p * 0.16,
                o + d * 0.55 - p * 0.16,
                color=BR,
                fill_color=BR,
                fill_opacity=1,
                stroke_width=0,
            )
            om = Ellipse(2.5, 0.78, color="#5a5a5e", fill_color="#5a5a5e", fill_opacity=1, stroke_width=0).move_to(o + UP * 0.12)
            co = Polygon(
                o + d * 0.9, o + d * 3.3 + p * 0.75, o + d * 3.3 - p * 0.75, stroke_width=0, fill_color=VM, fill_opacity=0.28
            )
            return VGroup(co, om, h, na)

        C = always_redraw(cab)
        b = s.bola(0.3).move_to(V(-2.6, -2.15))
        l1 = tx("visto de cima, na hora do chute", 26, CZ).move_to(V(-2.6, -3.2))
        s.r(FadeIn(C), FadeIn(b), FadeIn(l1), t=0.5)
        s.at("k7", 0.5)
        n9 = tx("59%", 96, VM).move_to(R[1])
        s.r(FadeOut(R[1], shift=UP * 0.4), FadeIn(n9, shift=UP * 0.4), t=0.5)
        s.r(ha.animate.set_value(0), t=1.0)
        l2 = tx("olho na bola", 34).move_to(V(-5.3, -2.1))
        s.r(FadeIn(l2), t=0.3)
        s.fim("k7")
        C.clear_updaters()


class Rede(Base):
    k0 = "r1"

    def construct(s):
        s.rede()
        s.treino()
        s.gente()
        s.apaga()

    def rede(s):
        t = s.tit("Goleiro", "a rede")
        W = json.load(open(f"{A}/dados/rede.json"))
        NO, H, O = 11, 24, 10
        Y = lambda i, n, h=5.4: -0.35 + h / 2 - h * (i + 0.5) / n
        X = [-5.4, -2.5, 0.4, 3.0]
        g = VGroup()
        e = VGroup()
        mx = max(map(abs, W))

        def lig(o, a, b, l, passo):
            for i in range(a):
                for j in range(b if l < 2 else O):
                    w = W[o + i * b + j]
                    if abs(w) > passo * mx:
                        e.add(
                            Line(
                                V(X[l], Y(i, a)),
                                V(X[l + 1], Y(j, b if l < 2 else O)),
                                stroke_width=0.6 + 3.2 * abs(w) / mx,
                                color=VM if w > 0 else "#8f8f96",
                                stroke_opacity=0.2 + 0.6 * abs(w) / mx,
                            )
                        )

        lig(0, NO, H, 0, 0.16)
        lig(NO * H + H, H, H, 1, 0.17)
        lig(NO * H + H + H * H + H, H, 11, 2, 0.15)
        no = VGroup(
            *[
                VGroup(
                    *[
                        Circle(0.1 if n == H else 0.13, color=BR, stroke_width=0, fill_color=BR, fill_opacity=1).move_to(
                            V(X[l], Y(i, n))
                        )
                        for i in range(n)
                    ]
                )
                for l, n in enumerate((NO, H, H, O))
            ]
        )
        lb = VGroup(tx("o que ele vê", 28, CZ).move_to(V(X[0], -3.45)), tx("o que ele faz", 28, CZ).move_to(V(X[3], -3.45)))
        s.r(FadeIn(t), LaggedStart(*[FadeIn(q) for q in no], lag_ratio=0.3), FadeIn(lb), t=1.1)
        s.bring_to_back(e)
        s.r(LaggedStart(*[Create(x) for x in e], lag_ratio=0.004), t=2.0)
        s.at("r1", 0.42)
        c = ValueTracker(0)
        fm = lambda v: f"{int(round(v)):,}".replace(",", ".")
        q = always_redraw(lambda: tx(fm(c.get_value()), 64).move_to(V(5.45, 1.3)))
        ql = tx("números", 28, CZ).move_to(V(5.45, 0.65))
        s.add(q)
        s.r(c.animate.set_value(1163), FadeIn(ql), t=1.0)
        s.at("r1", 0.78)
        p = VGroup(tx("≈ 1 milhão", 46, VM).move_to(V(5.3, -0.7)), tx("de cobranças", 28, CZ).move_to(V(5.45, -1.3)))
        s.r(FadeIn(p, shift=UP * 0.2), t=0.5)
        s.fim("r1")
        q.clear_updaters()
        s.limpa()

    def treino(s):
        t = s.tit("Goleiro", "como ele aprende")
        N = ["fica", "esquerda", "direita"]
        P0 = [0.34, 0.33, 0.33]
        P1 = [0.27, 0.27, 0.46]
        k = ValueTracker(0)
        x0 = -2.4

        def bar():
            u = k.get_value()
            g = VGroup()
            for i in range(3):
                p = P0[i] + (P1[i] - P0[i]) * u
                g.add(
                    Rectangle(
                        width=p * 9, height=0.62, stroke_width=0, fill_color=VM if i == 2 else "#6b6b70", fill_opacity=1
                    ).move_to(V(x0 + p * 4.5, 1.1 - i * 1.05))
                )
            return g

        B = always_redraw(bar)
        L = VGroup(*[tx(n, 32).move_to(V(x0 - 0.35 - tx(n, 32).width / 2, 1.1 - i * 1.05)) for i, n in enumerate(N)])
        d = tx("exemplo: chance de cada escolha", 26, CZ).move_to(V(0, 2.15))
        s.r(FadeIn(t), FadeIn(B), FadeIn(L), FadeIn(d), t=0.5)
        ok = tx("defendeu com esta", 30, VM).move_to(V(x0 + 6.2, -1.0))
        s.at("r2", 0.1)
        s.r(FadeIn(ok, shift=LEFT * 0.2), t=0.3)
        s.r(k.animate.set_value(1), t=0.9)
        s.at("r2", 0.36)
        B.clear_updaters()
        s.r(*[FadeOut(m) for m in (B, L, d, ok)], t=0.3)
        ax = Axes(
            x_range=[0, 240, 40],
            y_range=[0, 40, 10],
            x_length=10.2,
            y_length=5.0,
            axis_config=dict(color=CZ, stroke_width=3, include_tip=False),
        ).move_to(V(0.2, -0.35))
        tk = VGroup(
            *[tx(str(v), 24, CZ).next_to(ax.c2p(v, 0), DOWN, buff=0.2) for v in range(0, 241, 40)],
            *[tx(f"{v}%", 24, CZ).next_to(ax.c2p(0, v), LEFT, buff=0.2) for v in (10, 20, 30, 40)],
            tx("rodada de treino", 26, CZ).next_to(ax.c2p(120, 0), DOWN, buff=0.62),
            tx("pênaltis defendidos", 26, CZ).move_to(ax.c2p(38, 41.5)),
        )
        s.r(Create(ax), FadeIn(tk), t=0.5)
        H = D["treino"]
        cv = lambda a, b: VMobject(color=VM, stroke_width=7).set_points_as_corners([ax.c2p(*p[:2]) for p in H if a <= p[0] <= b])
        for a, b, v, f in ((0, 20, 17, 0.45), (20, 40, 25, 0.68), (40, 240, 34, 0.82)):
            s.at("r2", f)
            c = cv(a, b)
            s.r(Create(c), t=0.45 if b < 240 else 1.1, rate_func=linear)
            s.r(
                FadeIn(Dot(ax.c2p(b, v), 0.12, color=BR)),
                FadeIn(
                    tx(f"{v}%", 44)
                    .next_to(ax.c2p(b, v), RIGHT if b < 240 else UP, buff=0.12)
                    .shift((DOWN * 0.42 + RIGHT * 0.12) if b < 240 else ORIGIN)
                ),
                t=0.25,
            )
        s.fim("r2")
        s.limpa()

    def barras(s, L, y0, h, K, x0):
        g = []
        for i, (n, v, c, r) in enumerate(L):
            y = y0 - i * h
            b = Rectangle(width=v * K, height=0.78, stroke_width=0, fill_color=c, fill_opacity=1)
            b.move_to(V(x0 + v * K / 2, y))
            a = tx(n, 32)
            a.move_to(V(x0 - 0.35 - a.width / 2, y))
            q = tx(r, 46)
            q.move_to(V(x0 + v * K + 0.3 + q.width / 2, y))
            g.append((a, b, q))
        return g

    def gente(s):
        t = s.tit("Goleiro", "comparado com profissionais")
        G = s.barras([("profissionais", 14.7, "#6b6b70", "14,7%"), ("goleiro treinado", 34, VM, "34%")], 1.35, 1.35, 0.2, -1.9)
        s.r(FadeIn(t), t=0.3)
        for i, (a, b, q) in enumerate(G):
            s.r(FadeIn(a), GrowFromEdge(b, LEFT), t=0.6)
            s.r(FadeIn(q), t=0.2)
            i or s.wait(0.4)
        f = tx("286 pênaltis reais, contra 5 mil no jogo", 28, CZ).move_to(V(0, -1.0))
        s.r(FadeIn(f), t=0.3)
        s.at("r3", 0.5)
        a = (
            VGroup(tx("não é a mesma prova:", 36), tx("o batedor do treino é mais simples do que gente", 36, VM))
            .arrange(DOWN, buff=0.2)
            .move_to(V(0, -2.4))
        )
        s.r(FadeIn(a, shift=UP * 0.15), t=0.4)
        s.fim("r3")
        s.limpa()

    def apaga(s):
        t = s.tit("Goleiro", "no que ele presta atenção")
        G = s.barras(
            [
                ("com tudo", 34, "#6b6b70", "34%"),
                ("sem ver a bola", 32, "#6b6b70", "32%"),
                ("sem ver o corpo do batedor", 10, VM, "10%"),
            ],
            1.5,
            1.45,
            0.147,
            0.05,
        )
        s.r(FadeIn(t), t=0.3)
        for (a, b, q), f in zip(G, (0.12, 0.42, 0.62)):
            s.at("r4", f)
            s.r(FadeIn(a), GrowFromEdge(b, LEFT), t=0.6)
            s.r(FadeIn(q), t=0.2)
        f = tx("é no corpo que está a pista do canto", 34).move_to(V(0, -2.9))
        s.at("r4", 0.95)
        s.r(FadeIn(f), t=0.4)
        s.fim("r4")
