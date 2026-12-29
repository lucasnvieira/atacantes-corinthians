import glob, os, sys, re

B = "gf/gfootball-2.10.2/third_party/gfootball_engine/data/media/animations/"


def le(f):
    T = {}
    X = []
    for l in open(f, errors="ignore"):
        l = l.strip().rstrip(",")
        if not l:
            continue
        p = l.split(",")
        n = p[0]
        try:
            v = [float(a) for a in p[1:]]
        except ValueError:
            X.append(l)
            continue
        w = 3 if n == "player" else 4
        if len(v) % (w + 1) == 0 and len(v) >= w + 1 and n not in ("football",):
            T[n] = [(v[i], v[i + 1 : i + 1 + w]) for i in range(0, len(v), w + 1)]
        else:
            X.append(l)
    return T, X


if __name__ == "__main__":
    pat = sys.argv[1] if len(sys.argv) > 1 else ""
    for f in sorted(glob.glob(B + "**/*.anim*", recursive=True)):
        n = f[len(B) :]
        if pat and not re.search(pat, n):
            continue
        T, X = le(f)
        if "player" not in T:
            print("??", n, list(T))
            continue
        a, b = T["player"][0], T["player"][-1]
        d = b[0] - a[0]
        dx = [b[1][i] - a[1][i] for i in range(3)]
        print(
            f"{n:62s} fr{int(d):4d} d=({dx[0]:.2f},{dx[1]:.2f}) v={(dx[0] ** 2 + dx[1] ** 2) ** 0.5 / d * 100:.1f} n{len(T)} {' | '.join(X)[:150]}"
        )
