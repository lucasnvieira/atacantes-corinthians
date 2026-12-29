# mede o gesto da comemoração no vídeo: direção do braço e do antebraço no referencial do tronco [para fora, para cima, para a frente]. Só números saem daqui.
import os, sys, json, subprocess, numpy as np, mediapipe as mp
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V

arq, t0, t1, fps, nome, cx, cy = (
    sys.argv[1],
    *map(float, sys.argv[2:5]),
    sys.argv[5],
    *map(float, sys.argv[6:8]),
)  # cx,cy: onde está o jogador no primeiro quadro (0 a 1)
crop = sys.argv[8] if len(sys.argv) > 8 else "iw:ih:0:0"
L = V.PoseLandmarker.create_from_options(
    V.PoseLandmarkerOptions(
        base_options=P.BaseOptions(model_asset_path=os.environ.get("MODELO", "m.task")),
        running_mode=V.RunningMode.IMAGE,
        num_poses=4,
        min_pose_detection_confidence=0.4,
    )
)
W, H = 960, 540
p = subprocess.Popen(
    [
        "ffmpeg",
        "-v",
        "error",
        "-ss",
        str(t0),
        "-i",
        arq,
        "-t",
        str(t1 - t0),
        "-vf",
        f"fps={fps},crop={crop},scale={W}:{H}",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-",
    ],
    stdout=subprocess.PIPE,
)
n = lambda v: v / np.linalg.norm(v)
o = []
i = 0
c = np.array([cx, cy])
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3:
        break
    r = L.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.frombuffer(b, np.uint8).reshape(H, W, 3).copy()))
    t = t0 + i / fps
    i += 1
    best = None
    for lm, w in zip(r.pose_landmarks, r.pose_world_landmarks):
        m = np.array([np.mean([lm[k].x for k in (11, 12)]), np.mean([lm[k].y for k in (11, 12)])])
        d = np.linalg.norm(m - c)
        if d < 0.3 and (best is None or d < best[0]):
            best = (d, m, lm, w)
    if best is None:
        continue
    _, c, lm, w = best
    X = np.array([[q.x, -q.y, -q.z] for q in w])
    up = n((X[11] + X[12] - X[23] - X[24]) / 2)
    D = X[12] - X[11]
    D = n(D - up * (D @ up))
    F = np.cross(up, D)
    f = lambda v, s: [round(float(v @ D * s), 2), round(float(v @ up), 2), round(float(v @ F), 2)]
    g = lambda a, b, s: f(n(X[b] - X[a]), s)
    v = lambda k: round(float(lm[k].visibility), 1)
    o.append(
        dict(
            t=round(t, 2),
            E=[g(11, 13, -1), g(13, 15, -1)],
            D=[g(12, 14, 1), g(14, 16, 1)],
            vis=[v(13), v(15), v(14), v(16)],
            F=[round(float(q), 2) for q in F],
            c=c.round(2).tolist(),
        )
    )
json.dump(o, open(f"g_{nome}.json", "w"))
print("##", nome, i, "quadros")
for r in o:
    print(r["t"], "E", *r["E"], "D", *r["D"], "vis", r["vis"], "F", r["F"], r["c"])
