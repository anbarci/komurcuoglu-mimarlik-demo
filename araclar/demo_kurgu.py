"""Ham kaydı Recordly tarzı videoya çevirir: odak noktasına yumuşak zoom, degrade zemin, yuvarlak köşe, gölge.
Kullanım: python3 araclar/demo_kurgu.py docs/video   (ham.webm + olaylar.json o klasörde)"""
import json, subprocess, sys
from pathlib import Path

D = Path(sys.argv[1] if len(sys.argv) > 1 else "docs/video")
ol = {o["ad"]: o for o in json.loads((D / "olaylar.json").read_text())["olay"]}
W, H = 1600, 900
FW, FH, VW, VH, R = 1920, 1080, 1680, 945, 22
KES = 0.3  # baştaki boş kare; ifadelerdeki t kesimden sonra sıfırdan başlar
# uydu görüntüsünün yüklenmesini bekleyen anı hızlandır (Recordly'deki "yükleme ekranını hızlı geç")
HA, HB, HIZ = ol["goster"]["t"] + .3, ol["acildi"]["t"] - .45, 6.0
def kayik(x):
    if x <= HA: return x
    if x <= HB: return HA + (x - HA) / HIZ
    return x - (HB - HA) * (1 - 1 / HIZ)
t = lambda ad: kayik(ol[ad]["t"]) - KES

# (başlangıç, bitiş, alan, eski, yeni): değer geçişler dışında sabit
gecis = [
    (t("form") - .1, t("form") + .7, {"z": (1, 1.2), "cx": (800, 800), "cy": (450, 300)}),
    (t("acildi") + .1, t("acildi") + .9, {"z": (1.2, 1), "cx": (800, 800), "cy": (300, 450)}),
    (t("cetvel") - .6, t("cetvel") + .2, {"z": (1, 1.25), "cx": (800, 960), "cy": (450, 540)}),
    (t("bitis"), t("bitis") + .8, {"z": (1.25, 1), "cx": (960, 800), "cy": (540, 450)}),
]


def ifade(alan, bas):
    # smoothstep toplamı: v0 + Σ (yeni-eski)·S((t-ts)/(te-ts))
    parca = [str(bas)]
    for ts, te, g in gecis:
        a, b = g[alan]
        if a != b:
            x = f"clip((t-{ts:.3f})/{te - ts:.3f},0,1)"
            parca.append(f"{b - a}*({x})*({x})*(3-2*({x}))")
    return "+".join(parca)


Z, CX, CY = ifade("z", 1), ifade("cx", 800), ifade("cy", 450)
son = t("son")
hiz = D / "hizli.mp4"

subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(D / "ham.webm"), "-filter_complex",
    f"[0]fps=30,split=3[a][b][c];[a]trim=0:{HA:.3f},setpts=PTS-STARTPTS[a1];[b]trim={HA:.3f}:{HB:.3f},setpts=(PTS-STARTPTS)/{HIZ}[b1];"
    f"[c]trim={HB:.3f},setpts=PTS-STARTPTS[c1];[a1][b1][c1]concat=n=3:v=1,fps=30",
    "-c:v", "libx264", "-crf", "12", "-preset", "fast", str(hiz)], check=True)
maske = D / "maske.png"
golge = D / "golge.png"
kose = f"if(gt(abs(X-{VW / 2 - .5})\\,{VW / 2 - R})*gt(abs(Y-{VH / 2 - .5})\\,{VH / 2 - R})\\,if(lte(hypot(abs(X-{VW / 2 - .5})-{VW / 2 - R}\\,abs(Y-{VH / 2 - .5})-{VH / 2 - R})\\,{R})\\,255\\,0)\\,255)"
calis = lambda *a: subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", *a], check=True)
calis("-f", "lavfi", "-i", f"color=black:s={VW}x{VH}", "-vf", f"format=gray,geq=lum='{kose}'", "-frames:v", "1", str(maske))
ox, oy = (FW - VW) // 2, (FH - VH) // 2
calis("-i", str(maske), "-filter_complex",
      f"[0]pad={FW}:{FH}:{ox}:{oy + 22}:black,boxblur=34:2,colorchannelmixer=rr=0.42[a];"
      f"color=black:s={FW}x{FH},format=rgba[k];[k][a]alphamerge", "-frames:v", "1", str(golge))

T = "(in/30)"
Zt, CXt, CYt = (e.replace("t-", f"{T}-") for e in (Z, CX, CY))
fc = (
    f"[0]trim={KES}:{son + KES:.2f},setpts=PTS-STARTPTS,scale={W * 2}:{H * 2}:flags=lanczos,"
    f"zoompan=z='{Zt}':x='clip(({CXt})*2-iw/zoom/2,0,iw-iw/zoom)':y='clip(({CYt})*2-ih/zoom/2,0,ih-ih/zoom)':d=1:s={VW}x{VH}:fps=30,"
    f"format=rgba[v];"
    f"[1]format=gray[m];[v][m]alphamerge[vm];"
    f"gradients=s={FW}x{FH}:c0=0xE4E9EE:c1=0xB7C4D6:x0=0:y0=0:x1={FW}:y1={FH}:r=30,format=rgba[bg];"
    f"[bg][2]overlay=0:0[bg2];[bg2][vm]overlay={ox}:{oy}:shortest=1,format=yuv420p"
)
calis("-i", str(hiz), "-loop", "1", "-i", str(maske), "-loop", "1", "-i", str(golge),
      "-filter_complex", fc, "-r", "30", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-movflags", "+faststart",
      "-t", f"{son:.2f}", str(D / "arsa-sorgu-demo.mp4"))
print("hazır:", D / "arsa-sorgu-demo.mp4")
