# mede o corpo do jogador nos trechos de perto: elevação dos braços, cotovelo e inclinação do tronco. Só números saem daqui, nenhuma imagem.
import os, sys, json, subprocess, numpy as np, mediapipe as mp
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V

arq, t0, t1, fps, nome = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
L = V.PoseLandmarker.create_from_options(
    V.PoseLandmarkerOptions(
        base_options=P.BaseOptions(model_asset_path=os.environ.get("MODELO", "m.task")),
        running_mode=V.RunningMode.IMAGE,
        num_poses=2,
        min_pose_detection_confidence=0.6,
    )
)
W, H = 640, 360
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
        f"fps={fps},scale={W}:{H}",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-",
    ],
    stdout=subprocess.PIPE,
)


def an(a, b):
    return float(np.degrees(np.arccos(np.clip(a @ b / np.linalg.norm(a) / np.linalg.norm(b), -1, 1))))


o = []
i = 0
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3:
        break
    r = L.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.frombuffer(b, np.uint8).reshape(H, W, 3).copy()))
    t = t0 + i / fps
    i += 1
    for lm, w in zip(r.pose_landmarks, r.pose_world_landmarks):
        X = np.array([[q.x, -q.y, -q.z] for q in w])
        v = np.array([q.visibility for q in lm])
        alt = max(q.y for q in lm) - min(q.y for q in lm)
        if v[[11, 12, 23, 24]].min() < 0.8 or alt < 0.45:
            continue
        q = (X[23] + X[24]) / 2
        pe = (X[11] + X[12]) / 2
        tr = pe - q
        o.append(
            dict(
                t=round(t, 2),
                alt=round(alt, 2),
                tronco=round(an(tr, np.array([0, 1.0, 0]))),
                brE=round(an(X[13] - X[11], -tr)),
                brD=round(an(X[14] - X[12], -tr)),
                coE=round(180 - an(X[15] - X[13], X[11] - X[13])),
                coD=round(180 - an(X[16] - X[14], X[12] - X[14])),
                vis=[round(float(v[k]), 2) for k in (13, 14, 15, 16)],
                P=X.round(3).tolist(),
            )
        )
json.dump(o, open(f"{nome}.json", "w"))
print(nome, i, "quadros", len(o), "leituras")
