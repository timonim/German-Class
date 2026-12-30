"""The station behind the train on the welcome page, as a tilt-shift photograph that makes it look like a toy set:
python welcome.py <white.png> <black.png> <#colour> <width in CSS pixels> <out.png> [mosaic.png | bay].
Mixes the two generated pictures of the hall (ai_station.py) into one glaze, the way UI.wall() in assets/ui.js does, and hangs a mosaic in the third
bay. The platform edge, where the train stands, and the ceiling stay clear; the wall between them is soft, because the headline stands on it. The
lamps glow, the platform is drawn deeper, and the colours are pushed a little, as in photographs of miniatures. Writes 1.5 pixels per CSS pixel."""
import sys, numpy as np, cv2
rd = lambda p: cv2.imread(p)[..., :3].astype(np.float32) / 255
w, b = rd(sys.argv[1]), rd(sys.argv[2]); c = np.array([int(sys.argv[3][k:k + 2], 16) for k in (5, 3, 1)], np.float32) / 255 * 1.12
K = 1.5; W = int(int(sys.argv[4]) * K); H = round(W * w.shape[0] / w.shape[1])
I = np.clip(cv2.resize(w * c + b * (1 - c), (W, H), interpolation=cv2.INTER_CUBIC), 0, 1); EDGE = H - round(70 * K); rng = np.random.default_rng(11)
px = lambda v: int(round(v * K))
if "bay" in sys.argv:                                                     # one wide bay for the headline: the middle pillar is cut out and the walls join
    a, z, f = px(1118), px(1282), px(44); m = np.linspace(0, 1, f, dtype=np.float32)[None, :, None]
    I = np.concatenate([I[:, :a - f], I[:, a - f:a] * (1 - m) + I[:, z - f:z] * m, I[:, z:]], 1).copy(); W = I.shape[1]
elif len(sys.argv) > 6:                                                     # centre of the third bay; it hangs high, so the train doesn't hide it
    m = rd(sys.argv[6]); mw, mh = px(262), px(262 * m.shape[0] / m.shape[1]); x, y = px(1537) - mw // 2, H - px(528); I[y - px(7):y + mh + px(7), x - px(7):x + mw + px(7)] = (.10, .20, .30); I[y:y + mh, x:x + mw] = cv2.resize(m, (mw, mh), interpolation=cv2.INTER_AREA)


def lens(i, r):
    """Every point becomes an even disc of radius r, in linear light."""
    r *= K; n = int(np.ceil(r)) * 2 + 3; y, x = np.mgrid[:n, :n] - n // 2; k = np.clip(r + .5 - np.hypot(x, y), 0, 1).astype(np.float32)
    return cv2.filter2D(i, -1, k / k.sum(), borderType=cv2.BORDER_REPLICATE)


L = I ** 2.2; hot = (I.min(2) > .74).astype(np.uint8); hot[int(H * .36):] = 0; hot = cv2.morphologyEx(hot, cv2.MORPH_OPEN, np.ones((px(9), px(9))))
n, _, st, at = cv2.connectedComponentsWithStats(hot); lamps = [at[t] for t in range(1, n) if .5 < st[t][2] / st[t][3] < 2 and px(16) < st[t][3] < px(70)]; print("lamps", [(round(x / K), round(y / K)) for x, y in lamps])


def tilt(i, radius):
    """Blurs every row by its own radius (in CSS pixels), mixed from a few evenly blurred copies."""
    R = [0, 1.2, 2.5, 4.5, 7.5, 12, 18, 26]; S = [i] + [lens(i, r) for r in R[1:]]; o = np.empty_like(i)
    for y in range(H): k = min(len(R) - 2, int(np.searchsorted(R, radius[y], "right")) - 1); f = (radius[y] - R[k]) / (R[k + 1] - R[k]); o[y] = S[k][y] * (1 - f) + S[k + 1][y] * f
    return o


up = (EDGE - np.arange(H)) / K                                            # height above the platform edge, in CSS pixels
wall = L.copy(); wall[EDGE - 2:] = wall[EDGE - 3]                         # the floor must not bleed into the wall
out = tilt(wall, np.interp(up, [0, 60, 250, 480, 620], [.6, 1.8, 8, 4.5, 2.2])); front = tilt(L, np.interp(-up, [0, 8, 45, 70], [0, .8, 11, 18])); out[EDGE:] = front[EDGE:]
yy, xx = np.mgrid[:H, :W].astype(np.float32)
for x, y in lamps:                                                        # each lamp glows into the air around it
    d = np.hypot(xx - x, yy - y) / K; g = (.55 * np.exp(-(d / 42) ** 2) + .30 * np.exp(-d / 95))[..., None] * np.array((.42, .74, 1), np.float32); out = 1 - (1 - np.clip(out, 0, 1)) * (1 - g)
# The wall behind the words is smooth and evenly lit, brightest in the middle, so nothing runs through the letters. Pillars and cornice stay.
bay = "bay" in sys.argv; x = np.arange(W); near = lambda a, z: np.clip(np.minimum(x - a, z - x) / px(9), 0, 1)
edge = near(px(555), W - px(555)) + near(-px(20), px(499)) + near(W - px(499), W + px(20)) if bay else near(px(9), W - px(9)); up = (EDGE - np.arange(H)) / K; top = 470 if bay else 545
m = (np.clip((top - up) / 5, 0, 1) * np.clip((up - 205) / 30, 0, 1))[:, None] * edge[None]; m = (m * m * (3 - 2 * m))[..., None].astype(np.float32)
r = np.hypot((np.arange(W) - W / 2)[None] / (W * (.30 if bay else .62)), ((np.arange(H) - (EDGE - px(340))) / px(330))[:, None]); light = np.clip(1 - .13 * r ** 2, .72, 1)[..., None].astype(np.float32)
out = out * (1 - m) + np.array((.80, .915, .975), np.float32) * light * m
y = EDGE - px(330); out = np.concatenate([out[:y], np.repeat(out[y:y + 1], px(130), 0), out[y:]], 0); EDGE += px(130)   # and 130 pixels taller, for room above the train
F = 170; out = np.concatenate([out[:EDGE + px(14)], cv2.resize(out[EDGE + px(14):], (W, px(F - 14)), interpolation=cv2.INTER_CUBIC)], 0); f = EDGE + px(16); out[f:] = cv2.GaussianBlur(out[f:], (0, 0), px(7), borderType=cv2.BORDER_REPLICATE)   # a deep platform: 170 instead of 70
out = np.clip(out, 0, 1) ** (1 / 2.2); g = out.mean(2, keepdims=True); out = np.clip(g + (out - g) * 1.24, 0, 1); out = out + .10 * (out - .45) * 4 * out * (1 - out)
o = out * 255 + rng.normal(0, .8, out.shape[:2])[..., None]               # a little grain, against bands
cv2.imwrite(sys.argv[5], np.clip(o, 0, 255).round().astype(np.uint8)); print(W, H)
