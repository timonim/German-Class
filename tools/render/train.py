"""Renders the train as a transparent strip: blender -b --python train.py -- <u|s> <closed|open> <out dir> [percent] [samples]
Prints the CSS pixel boxes of doors and destination displays, which assets/ui.js needs."""
import os, sys, random, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

kind, doors, out = args()[:3]; pct = int(args()[3]) if len(args()) > 3 else 100; spp = int(args()[4]) if len(args()) > 4 else 160
s = reset(spp, pct, "Khronos PBR Neutral", "None");  # this view keeps the yellow true
random.seed(4)
S = kind == "s"
FRONT, BACK = -3.30, -.68          # sides of the body
LOW, TOP = -.92, 2.42              # skirt and roof line above the platform
NOSE = -13.2                       # the train's left end; the strip runs to the right of it
CAR = 13.4

body = mat("body", "#ffbe00" if not S else "#eca51c", .3, coat=1, bump=.0001, bump_scale=3)
lower = body if not S else mat("lower", "#7c1d17", .26, coat=.7)


def curve(m, k=.30, mid=.75, wave=.012):
    """The sides of a carriage bulge a little. Bending the normals gives the paint the long soft reflections that come with it."""
    n = m.node_tree; N, L = n.nodes, n.links; p = N["Principled BSDF"]; g = N.new("ShaderNodeNewGeometry"); x = N.new("ShaderNodeSeparateXYZ"); L.new(g.outputs["Position"], x.inputs[0])
    r = N.new("ShaderNodeMapRange"); L.new(x.outputs[2], r.inputs["Value"]); r.clamp = False
    r.inputs["From Min"].default_value = mid - 1; r.inputs["From Max"].default_value = mid + 1; r.inputs["To Min"].default_value = -k; r.inputs["To Max"].default_value = k
    no = N.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 1.1; L.new(g.outputs["Position"], no.inputs["Vector"])
    a = N.new("ShaderNodeMath"); a.operation = "MULTIPLY_ADD"; L.new(no.outputs["Fac"], a.inputs[0]); a.inputs[1].default_value = wave * 6; L.new(r.outputs[0], a.inputs[2])
    c = N.new("ShaderNodeCombineXYZ"); L.new(a.outputs[0], c.inputs[2])
    v = N.new("ShaderNodeVectorMath"); L.new(g.outputs["Normal"], v.inputs[0]); L.new(c.outputs[0], v.inputs[1]); z = N.new("ShaderNodeVectorMath"); z.operation = "NORMALIZE"; L.new(v.outputs[0], z.inputs[0])
    L.new(z.outputs[0], p.inputs["Normal"]); L.new(z.outputs[0], p.inputs["Coat Normal"])


curve(body); curve(lower) if S else None
black = mat("black", "#0b0c0e", .12, coat=.8); rubber = mat("rubber", "#0d0d0e", .6); roofm = mat("roof", "#6c6e6c", .6, bump=.2, bump_scale=20)
under = mat("under", "#17181a", .7, bump=.3, bump_scale=20); steel = mat("st", "#b9bdbf", .28, 1); pole = mat("pole", "#f5b800", .25, coat=.6)
cream = mat("cream", "#e9e4d6", .55); floor = mat("floor", "#3c4146", .5, bump=.1, bump_scale=60); seat = mat("seat", "#2f4c6e", .85, bump=.4, bump_scale=90)
glow = mat("glow", "#fff1dc", .5, emit=14); led = mat("led", "#f3f8ff", .4, emit=26); red = mat("red", "#ff2a1a", .4, emit=8)
glass = bpy.data.materials.new("glass"); glass.use_nodes = True
n = glass.node_tree; n.nodes.clear(); o = n.nodes.new("ShaderNodeOutputMaterial"); t = n.nodes.new("ShaderNodeBsdfTransparent"); t.inputs[0].default_value = (.86, .90, .90, 1)
gl = n.nodes.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = .03; f = n.nodes.new("ShaderNodeFresnel"); f.inputs[0].default_value = 1.5; mx = n.nodes.new("ShaderNodeMixShader")
n.links.new(f.outputs[0], mx.inputs[0]); n.links.new(t.outputs[0], mx.inputs[1]); n.links.new(gl.outputs[0], mx.inputs[2]); n.links.new(mx.outputs[0], o.inputs[0])

doorsAt, signs = [], []
SKINS = ["#c98d66", "#7a4a30", "#e3b08d", "#4f3323", "#d9a07a"]; COATS = ["#27405f", "#5d2a24", "#2d4a3a", "#3c3a44", "#8a6a3c", "#4b5a66", "#6b3550"]; HAIR = ["#1a120e", "#3b2416", "#0d0d0f", "#7a5a30", "#8d8a86"]


def smooth(points, first, last, rounds=3):
    """Rounds the corners between two points of an outline."""
    p = points[first:last + 1]
    for _ in range(rounds): p = [p[0]] + [q for (a, b), (c, d) in zip(p, p[1:]) for q in ((a * .75 + c * .25, b * .75 + d * .25), (a * .25 + c * .75, b * .25 + d * .75))] + [p[-1]]
    return points[:first] + p + points[last + 1:]


def person(x, y, z, back=False, stand=False):
    """Head and shoulders; z is the shoulder height. `back`: seen from behind."""
    pick = lambda pre, names, rough, **k: mat(f"{pre}{(i := random.randrange(len(names)))}", names[i], rough, **k)
    c = pick("c", COATS, .9, bump=.3, bump_scale=80); sk = pick("k", SKINS, .55); h = pick("h", HAIR, .75, bump=.6, bump_scale=70); long = random.random() < .45
    f = 1 if back else -1                                       # which way the back of the head points
    dark = mat("trousers", "#1d2129", .9, bump=.3, bump_scale=80); hem = -.72 if stand else -.56
    if stand:
        for sx in (-1, 1): prism([(x + sx * .10 - .072, .05), (x + sx * .10 - .085, z - .60), (x + sx * .10 + .085, z - .60), (x + sx * .10 + .072, .05)], y - .07, y + .07, dark, .03); box(x + sx * .10 - .06, x + sx * .10 + .06, y - .17, y + .08, 0, .08, mat("shoe", "#0e0f11", .5), .025)
    elif not back:
        for sx in (-1, 1): box(x + sx * .10 - .08, x + sx * .10 + .08, y - .46, y + .05, z - .57, z - .42, dark, .05); box(x + sx * .10 - .065, x + sx * .10 + .065, y - .47, y - .33, .02, z - .45, dark, .04)
    prism([(x + dx * w, z + dz) for dx, dz, w in ((-1, hem, .20), (-1, -.30, .225), (-1, -.10, .22), (-1, -.03, .17), (-1, .035, .07), (1, .035, .07), (1, -.03, .17), (1, -.10, .22), (1, -.30, .225), (1, hem, .20))], y - .10, y + .10, c, .055, 5)
    for sx in (-1, 1): cyl((x + sx * .235, y, z - .12), (x + sx * .25, y - .05, z - .52), .052, c, 16); ball((x + sx * .235, y, z - .12), .062, c, seg=16)
    ball((x, y, z + .05), .068, sk, (1, 1, 1.3), 20); ball((x, y, z + .185), .098, sk, (.84, .98, 1.2), 28)
    if back: ball((x, y - .022, z + .205), .108, h, (.92, .95, 1.12), 28)
    else: ball((x, y + .030, z + .222), .110, h, (.93, .95, 1.06), 28)
    if long: ball((x, y - .03 if back else y + .05, z + .10), .105, h, (.98, .6, 1.35), 24)
    elif random.random() < .3: prism(rrect(x - .11, x + .11, z + .0, z + .07, .03), y - .09, y + .09, pick("c", COATS, .9), .02)


def car(x0, x1, cab):
    zf = 0.0                                               # floor, level with the platform
    L = x1 - x0; a = x0 + (2.1 if cab else .55)             # where windows may start
    r = .16
    outline = [(x0 + .04, LOW), (x0, -.1), (x0 + .16, 1.05), (x0 + .52, 2.0), (x0 + .78, 2.30), (x0 + 1.05, TOP), (x1 - .02, TOP), (x1 - .02, LOW)] if cab else [(x0 + .02, LOW), (x0 + .02, TOP), (x1 - .02, TOP), (x1 - .02, LOW)]
    if cab: outline = smooth(outline, 0, 6)
    n_d = 3; pitch = (x1 - a) / n_d; holes, wins, ds = [], [], []
    for i in range(n_d):
        c = a + pitch * (i + .5) - (.0 if cab else 0)
        ds.append(c); holes.append(rrect(c - .68, c + .68, -.06, 2.10, .09))
    edges = [a - .05] + ds + [x1]
    for i in range(n_d + 1):
        l = edges[i] + (.98 if i else .25); q = edges[i + 1] - (.98 if i < n_d else .30)
        if q - l > .5: wins.append((l, q)); holes.append(rrect(l, q, .82, 1.92, r))
    prism(outline, FRONT, FRONT + .06, body, .012, hole=holes)
    prism(outline, BACK - .06, BACK, cream)
    prism([(p, z) for p, z in outline], BACK, BACK + .05, body)
    if S:
        for l, q in [(x0 + (.35 if cab else .05), ds[0] - .70)] + [(ds[i] + .70, ds[i + 1] - .70) for i in range(n_d - 1)] + [(ds[-1] + .70, x1 - .05)]: box(l, q, FRONT - .006, FRONT + .01, LOW + .02, .52, lower, .004)
    # roof, floor, ceiling, under-gear
    prism([(FRONT + .02, TOP - .02), (FRONT + .10, TOP + .07), (FRONT + .45, TOP + .16), (BACK - .45, TOP + .16), (BACK, TOP)], -(x1 - .05), -(x0 + (1.0 if cab else .05)), roofm).rotation_euler = (math.pi / 2, 0, math.pi / 2)
    box(x0 + .5, x1 - .02, FRONT + .05, BACK - .05, -.10, zf, floor); box(x0 + .9, x1 - .02, FRONT + .05, BACK - .05, 2.2, 2.26, cream)
    box(x0 + .6, x1 - .3, FRONT + .25, BACK - .2, -1.2, -.8, under)
    for y in (FRONT + .62, BACK - .62): box(a, x1 - .4, y - .06, y + .06, 2.18, 2.20, glow)
    area(((a + x1) / 2, (FRONT + BACK) / 2, 2.15), L - 2.6, 330, (1, .92, .8), (0, 0, 0), 1.6)
    if cab: box(a - .28, a - .22, FRONT + .06, BACK - .06, 0, 2.2, mat("cabwall", "#22252a", .5))
    # windows with a black frame; far windows are dark
    for l, q in wins:
        prism(rrect(l - .045, q + .045, .775, 1.965, r + .03), FRONT - .004, FRONT + .03, rubber, .003, hole=[rrect(l + .02, q - .02, .84, 1.90, r - .02)])
        prism(rrect(l, q, .82, 1.92, r), FRONT + .012, FRONT + .020, glass)
        prism(rrect(l, q, .82, 1.92, r), BACK - .075, BACK - .06, mat("nightglass", "#26343a", .05, coat=1))
        if q - l > 1.4: box(l + .02, q - .02, FRONT + .006, FRONT + .026, 1.56, 1.585, rubber)
        # benches along both sides
        for y, d in ((FRONT + .32, -1), (BACK - .34, 1)):
            box(l + .02, q - .02, y - .24, y + .24, .40, .50, seat, .04); box(l + .06, q - .06, y - .14, y + .14, 0, .42, cream, .02); box(l + .02, q - .02, y + d * .20 - .04, y + d * .20 + .04, .5, 1.02, seat, .04)
        x = l + .32
        while x < q - .25:
            if random.random() < .44: person(x, FRONT + .36, 1.10, True)
            if random.random() < .50: person(x + .1, BACK - .42, 1.08)
            x += .56
    for c in ds:
        for dx in (-.80, .80): cyl((c + dx, FRONT + .62, 0), (c + dx, FRONT + .62, 2.2), .019, pole, 16)
        cyl((c, (FRONT + BACK) / 2, 0), (c, (FRONT + BACK) / 2, 2.2), .021, pole, 16)
        if random.random() < .8: person(c + random.choice((-.42, .42)), BACK - .7, 1.40 + random.uniform(0, .16), random.random() < .5, True)
        prism(rrect(c - .73, c + .73, -.10, 2.15, .12), FRONT - .012, FRONT + .03, black, .006, hole=[rrect(c - .67, c + .67, -.05, 2.09, .08)])
        box(c - .68, c + .68, FRONT - .05, FRONT + .1, -.09, -.045, steel, .006)
        prism(rrect(c - .67, c + .67, 0, 2.1, .08), BACK - .08, BACK - .06, black)
        if doors == "closed":
            for sx in (-1, 1):
                l, q = (c - .665, c - .006) if sx < 0 else (c + .006, c + .665)
                prism(rrect(l, q, -.035, 2.085, .05), FRONT + .0, FRONT + .035, black, .008, hole=[rrect(l + .09, q - .09, .38, 1.90, .09)])
                prism(rrect(l + .08, q - .08, .37, 1.91, .09), FRONT + .012, FRONT + .02, glass)
                h = c + sx * .05; box(h - .012, h + .012, FRONT - .03, FRONT, .92, 1.22, pole, .008)
        ball((c, FRONT - .006, 2.24), .035, red if doors == "open" else mat("lamp", "#5c1510", .3), (1, .4, 1), 16)
        doorsAt.append(c)
    # destination display over the middle window
    l, q = wins[1] if not cab else wins[1]; m = (l + q) / 2
    prism(rrect(m - 1.16, m + 1.16, 2.035, 2.325, .05), FRONT - .014, FRONT + .02, black, .006); signs.append(m)
    # panel joints and a skirt line
    for c in ds:
        for dx in (-.92, .92): box(c + dx - .003, c + dx + .003, FRONT - .0015, FRONT + .002, LOW + .05, .74, rubber)
    box(x0 + .3, x1 - .05, FRONT - .003, FRONT + .002, .055, .063, rubber)
    if cab:
        # black face that wraps round the corner, windscreen, light strip
        face = [(x0 - .03, .36), (x0 + .13, 1.06), (x0 + .49, 2.02), (x0 + .76, 2.33), (x0 + 1.02, TOP + .012), (x0 + 1.42, TOP + .012), (x0 + 1.22, 2.05), (x0 + 1.02, 1.2), (x0 + .70, .62), (x0 + .42, .40)]
        face = smooth(face, 0, 4); face = smooth(face, len(face) - 5, len(face) - 1)
        prism(face, FRONT - .012, FRONT + .03, black, .008)
        prism(smooth([(x0 - .02, .36), (x0 + .14, 1.06), (x0 + .50, 2.02), (x0 + .78, 2.33), (x0 + 1.04, TOP + .012), (x0 + 1.2, TOP), (x0 + .5, .4)], 0, 4), FRONT + .03, BACK - .03, black, .02)
        prism(smooth([(x0 + .30, 1.05), (x0 + .60, 1.90), (x0 + .74, 2.05), (x0 + 1.08, 2.05), (x0 + .98, 1.55), (x0 + .84, 1.05)], 0, 5, 2), FRONT - .016, FRONT - .006, mat("cabglass", "#1a2228", .03, coat=1))
        prism([(x0 - .012, .16), (x0 + .0, .27), (x0 + .52, .27), (x0 + .60, .215), (x0 + .52, .16)], FRONT - .016, FRONT + .1, led)
        box(x0 - .02, x0 + .02, FRONT + .1, BACK - .1, .16, .25, led)
        prism([(x0 + .02, LOW + .01), (x0 - .03, -.12), (x0 - .03, .10), (x0 + .55, .10), (x0 + .55, LOW + .01)], FRONT + .02, BACK, body, .03)
        prism(rrect(x0 + 1.34, x0 + 1.86, .02, 2.0, .06), FRONT - .004, FRONT + .01, body, .002); prism(rrect(x0 + 1.44, x0 + 1.76, 1.0, 1.86, .07), FRONT - .012, FRONT + .01, black, .003)
        box(x0 + 1.40, x0 + 1.42, FRONT - .03, FRONT, .55, 1.05, steel, .006)
    else: box(x0 - .30, x0 + .04, FRONT + .20, BACK - .2, LOW + .1, TOP - .08, rubber, .02)


x = NOSE
car(x, x + CAR + 1.0, True); x += CAR + 1.0 + .26
while x < 17.5: car(x, x + CAR, False); x += CAR + .26

# what the paint reflects: a bright ceiling with lamps, a dark platform edge, a tiled wall behind
world((.55, .52, .47), .6); s.view_settings.exposure = -.55
room = mat("room", "#cfc9b8", .9); floor_ = mat("pl", "#8b877c", .5)
for o in (box(-40, 40, CAM_Y - 6, 2, 6.5, 6.6, room), box(-40, 40, CAM_Y - 6, -3.4, -.3, 0, floor_), box(-40, 40, .1, .2, -2, 6.5, room)): o.visible_camera = False
for i in range(-6, 7):
    for y in (-7.2, -11.8): o = ball((5.25 * i, y, 5.2), .27, mat("opal", "#ffe9c4", .3, emit=22), seg=24); o.visible_camera = False
    area((5.25 * i, -7.5, 5.1), .6, 420, (1, .88, .72), (0, 0, 0))
area((0, -11, 5.6), 60, 2600, (1, .94, .84), (math.radians(38), 0, 0), 2.0, spec=.35)

W, HT = 2400, 232
camera(W, HT, 1.5, 0)
os.makedirs(out, exist_ok=True)
shoot(f"{out}/train-{kind}-{doors}.png", alpha=True)
px = lambda v: round(W / 2 + v * PX, 1)
print("DATA", json.dumps({"doors": [px(c) for c in doorsAt if px(c) < W + 60], "signs": [px(c) for c in signs if px(c) < W], "nose": px(NOSE)}))
