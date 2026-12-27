"""Renders the train as a transparent strip: blender -b --python train.py -- <u|s> <strip|doors> <out dir> [percent] [samples] [first and last pixel column]
strip: the train with its doors open. doors: the two leaves of one door, which the site slides over every opening. Prints the CSS pixel boxes of doors and destination displays, which assets/ui.js needs. The windows are really see-through:
the station wall behind the strip shows in them."""
import os, sys, random, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from people import person, dog

kind, layer, out = args()[:3]; pct = int(args()[3]) if len(args()) > 3 else 100; spp = int(args()[4]) if len(args()) > 4 else 160
s = reset(spp, pct, "Khronos PBR Neutral", "None");  # this view keeps the yellow true
S = kind == "s"
FRONT, BACK = -3.30, -.68          # sides of the body
LOW, TOP = -.92, 2.42              # skirt and roof line above the platform
NOSE = -13.2                       # the train's left end; the strip runs to the right of it
CAR = 13.4


def paint(name, color, dirt="#6b5a3a"):
    """Lacquer on a gently bulging side: the normals follow the section of a real carriage (upright in the middle, tucked in
    at the bottom, rolling over into the roof), so the lamps draw long soft lines. The lowest hand's width is a little dirty."""
    m = mat(name, color, .34, coat=.9); n = m.node_tree; N, L = n.nodes, n.links; p = N["Principled BSDF"]
    g = N.new("ShaderNodeNewGeometry"); x = N.new("ShaderNodeSeparateXYZ"); L.new(g.outputs["Position"], x.inputs[0])
    r = N.new("ShaderNodeMapRange"); r.inputs["From Min"].default_value = LOW; r.inputs["From Max"].default_value = TOP; L.new(x.outputs[2], r.inputs["Value"])
    q = N.new("ShaderNodeFloatCurve"); L.new(r.outputs[0], q.inputs["Value"]); cu = q.mapping.curves[0]
    pts = [(-.92, .20), (.0, .36), (.35, .455), (.75, .490), (1.4, .515), (1.95, .56), (2.18, .66), (2.32, .82), (2.42, .98)]   # height, 0.5 = upright
    pts = [((z - LOW) / (TOP - LOW), v) for z, v in pts]
    cu.points[0].location = pts[0]; cu.points[1].location = pts[-1]
    for a in pts[1:-1]: cu.points.new(*a)
    q.mapping.update()
    no = N.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = .8; no.inputs["Detail"].default_value = 1; L.new(g.outputs["Position"], no.inputs["Vector"])
    a = N.new("ShaderNodeMath"); a.operation = "MULTIPLY_ADD"; L.new(q.outputs[0], a.inputs[0]); a.inputs[1].default_value = 1.7; a.inputs[2].default_value = -.85
    b = N.new("ShaderNodeMath"); b.operation = "MULTIPLY_ADD"; L.new(no.outputs["Fac"], b.inputs[0]); b.inputs[1].default_value = .035; L.new(a.outputs[0], b.inputs[2])
    c = N.new("ShaderNodeCombineXYZ"); L.new(b.outputs[0], c.inputs[2])
    v = N.new("ShaderNodeVectorMath"); L.new(g.outputs["Normal"], v.inputs[0]); L.new(c.outputs[0], v.inputs[1]); z = N.new("ShaderNodeVectorMath"); z.operation = "NORMALIZE"; L.new(v.outputs[0], z.inputs[0])
    L.new(z.outputs[0], p.inputs["Normal"]); L.new(z.outputs[0], p.inputs["Coat Normal"])
    # dirt thrown up from the track
    d = N.new("ShaderNodeMapRange"); d.interpolation_type = "SMOOTHSTEP"; L.new(x.outputs[2], d.inputs["Value"]); d.inputs["From Min"].default_value = .0; d.inputs["From Max"].default_value = .42; d.inputs["To Min"].default_value = .62; d.inputs["To Max"].default_value = 0
    sp = N.new("ShaderNodeTexNoise"); sp.inputs["Scale"].default_value = 5; sp.inputs["Detail"].default_value = 8; L.new(g.outputs["Position"], sp.inputs["Vector"])
    f = N.new("ShaderNodeMath"); f.operation = "MULTIPLY"; L.new(d.outputs[0], f.inputs[0]); L.new(sp.outputs["Fac"], f.inputs[1])
    mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.inputs["A"].default_value = (*srgb(color), 1); mx.inputs["B"].default_value = (*srgb(dirt), 1); L.new(f.outputs[0], mx.inputs["Factor"]); L.new(mx.outputs["Result"], p.inputs["Base Color"])
    return m


body = paint("body", "#ffd200" if not S else "#e9a820")
lower = body if not S else paint("lower", "#8a1f18")
black = mat("black", "#0c0d10", .16, coat=1); rubber = mat("rubber", "#121214", .62); roofm = mat("roof", "#77797a", .6, bump=.2, bump_scale=20)
under = mat("under", "#17181a", .7, bump=.3, bump_scale=20); steel = mat("st", "#c9cdd0", .25, 1); pole = mat("pole", "#ffc21a", .25, coat=.6)
cream = mat("cream", "#f3ecdc", .55); floor = mat("floor", "#5a5f66", .45, bump=.1, bump_scale=60); seat = mat("seat", "#2b5a94", .85, bump=.35, bump_scale=90); shell = mat("shell", "#d9d5ca", .4, coat=.3)
glow = mat("glow", "#fff0d8", .5, emit=9); led = mat("led", "#f6f9ff", .4, emit=30); red = mat("red", "#ff2a1a", .4, emit=8); tail = mat("tail", "#d21f16", .15, coat=1, emit=.5)


def pane(name, tint, shine=1.0):
    """Glass that lets the station behind through and catches the lamps."""
    g = bpy.data.materials.new(name); g.use_nodes = True; n = g.node_tree; n.nodes.clear(); o = n.nodes.new("ShaderNodeOutputMaterial")
    t = n.nodes.new("ShaderNodeBsdfTransparent"); t.inputs[0].default_value = (*tint, 1); gl = n.nodes.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = .04; gl.inputs[0].default_value = (shine, shine, shine, 1)
    f = n.nodes.new("ShaderNodeFresnel"); f.inputs[0].default_value = 1.5; mx = n.nodes.new("ShaderNodeMixShader")
    n.links.new(f.outputs[0], mx.inputs[0]); n.links.new(t.outputs[0], mx.inputs[1]); n.links.new(gl.outputs[0], mx.inputs[2]); n.links.new(mx.outputs[0], o.inputs[0]); return g


glass = pane("glass", (.93, .96, .95)); farglass = pane("farglass", (.84, .89, .89), .22)
doorsAt, signs = [], []


def smooth(points, first, last, rounds=4):
    """Rounds the corners between two points of an outline."""
    p = points[first:last + 1]
    for _ in range(rounds): p = [p[0]] + [q for (a, b), (c, d) in zip(p, p[1:]) for q in ((a * .75 + c * .25, b * .75 + d * .25), (a * .25 + c * .75, b * .25 + d * .75))] + [p[-1]]
    return points[:first] + p + points[last + 1:]


def K(y): return (y - CAM_Y) / (FRONT - CAM_Y)
def at(c, dx, y):
    """The strip slides past, so it can't have one vanishing point. Every door and window gets its own: c is its middle, dx the offset."""
    return c * K(y) + dx


# ---- the front end: a surface that wraps round from the side to the windscreen
RIM = smooth([(.30, LOW), (.10, -.45), (.0, .05), (.02, .45), (.15, 1.05), (.42, 1.75), (.70, 2.18), (1.05, 2.40), (1.55, TOP + .01)], 0, 8, 4)


def rim(z):
    for (a, z0), (b, z1) in zip(RIM, RIM[1:]):
        if z0 <= z <= z1: return a + (b - a) * (z - z0) / max(1e-6, z1 - z0)
    return RIM[-1][0] if z > 1 else RIM[0][0]


def wrap(u, R=.62):
    """How far the side has turned in, u metres behind the front edge."""
    return 0 if u >= R else (R - math.sqrt(max(0, R * R - (R - u) ** 2))) * .9


def skin(x0, z0, z1, u0, u1, m, lift=0, nu=56, nz=90):
    """A patch of the front end between the distances u0(z) and u1(z) from the edge."""
    v, f = [], []
    for j in range(nz + 1):
        z = z0 + (z1 - z0) * j / nz; a, b = u0(z), u1(z)
        for i in range(nu + 1):
            t = i / nu; u = a + (b - a) * t ** 1.5; v.append((x0 + rim(z) + u, FRONT + wrap(u) - lift, z))
    for j in range(nz):
        for i in range(nu): k = j * (nu + 1) + i; f.append((k, k + 1, k + nu + 2, k + nu + 1))
    me = bpy.data.meshes.new("skin"); me.from_pydata(v, [], f); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new("skin", me); s.collection.objects.link(o); return o


def spot(x0, z, u, r, m, lift):
    """A round lens on the front end."""
    x = x0 + rim(z) + u; y = FRONT + wrap(u) - lift; e = .01; a = math.atan2(wrap(u + e) - wrap(u - e), 2 * e)
    n = Vector((math.sin(a), -math.cos(a), 0)); cyl(Vector((x, y, z)) - n * .012, Vector((x, y, z)) + n * .010, r, m, 40)


P = dict(top="#27405f")
# who sits where. Far benches look at the platform, near benches show backs. One list per window.
FAR = [
    [dict(top="#c8452d", hair="#5a3a22", style="fringe", skin="#efc3a0", do="book", legs="#2c3e63")],
    [dict(top="#e9e2d0", hair="#17110e", style="curly", skin="#8a5636", do="phone", legs="#2c3e63"), dict(top="#2f6b52", hair="#c9c6bf", style="short", skin="#e9b898", extra=("glasses", "beard"), legs="#4a4238", shoes="#3a2a20")],
    [dict(top="#5b7fb0", hair="#3f6f8f", style="scarf", skin="#d9a27c", bag="lap", legs="#33384a"), dict(top="#e0a030", hair="#22160f", style="bun", skin="#5f3a26", extra=("phones",), legs="#26303f")],
    [dict(top="#7c3f58", hair="#d9b25f", style="bob", skin="#f2c9a8", do="phone", legs="#30343f")],
    [dict(top="#38424f", hair="#2a1b12", style="short", skin="#c98d66", extra=("beard",), do="book", legs="#3d4a63")],
    [dict(top="#d9735f", hair="#8a4a22", style="long", skin="#f0c6a6", legs="#2c3e63"), dict(top="#f0e6cf", hair="#0f0c0b", style="short", skin="#4a2d1e", extra=("glasses",), do="phone", legs="#2f3b2f")],
    [dict(top="#3f7f86", hair="#1a120e", style="tail", skin="#dba67e", extra=("beanie",), legs="#333333")],
    [dict(top="#27405f", hair="#6b4426", style="short", skin="#e9b898", legs="#454b57")],
]
NEAR = [
    [], [dict(top="#e0a030", hair="#2b1a10", style="tail", skin="#c98d66")], [dict(top="#33475f", hair="#8b8882", style="short", skin="#e9b898"), dict(top="#b8443a", hair="#17110e", style="curly", skin="#5f3a26")],
    [], [], [dict(top="#5f7f4f", hair="#c79a4a", style="long", skin="#f0c6a6")], [dict(top="#7c3f58", hair="#1a120e", style="bun", skin="#8a5636")], [],
]
# standing by the doors; the third entry of each: offset from the middle of the door
STAND = [
    [(dict(top="#2f5b9c", hair="#3b2416", style="short", skin="#e3b08d", do="pole", bag="back", legs="#3a3f4c"), -.24, -1)],
    [(dict(top="#f0ead8", hair="#6a2f1c", style="long", skin="#f2c9a8", do="rest", bag="tote", legs="#274a72", shoes="#c8452d"), .16, -1)],
    [(dict(top="#3a6a55", hair="#17110e", style="short", skin="#7a4a30", extra=("cap",), do="phone", legs="#2b2f3a"), -.16, -1), "dog"],
    [(dict(top="#e0a030", hair="#1a120e", style="bob", skin="#dba67e", bag="scarf", legs="#33384a", do="phone"), .12, -1)],
    [(dict(top="#6f5088", hair="#d9b25f", style="tail", skin="#efc3a0", bag="back", legs="#2c3e63"), .05, 1)],
    [],
]
bay = [0, 0]


def leaves(c):
    """Both leaves of a door. The people behind them belong to the strip, so they stay put while the doors slide."""
    for l, q in ((c - .665, c - .006), (c + .006, c + .665)):
        prism(rrect(l, q, -.035, 2.085, .05), FRONT + .0, FRONT + .035, body, .010, hole=[rrect(l + .095, q - .095, .62, 1.90, .11)])
        prism(rrect(l + .070, q - .070, .595, 1.925, .13), FRONT - .010, FRONT + .02, rubber, .004, hole=[rrect(l + .105, q - .105, .63, 1.89, .10)])
        prism(rrect(l + .09, q - .09, .615, 1.905, .11), FRONT + .010, FRONT + .024, glass)
        box(l + .02, q - .02, FRONT - .003, FRONT + .002, .045, .085, rubber, .001)
        if S: box(l + .006, q - .006, FRONT - .004, FRONT + .01, -.03, .55, lower)
    box(c - .009, c + .009, FRONT - .004, FRONT + .02, -.03, 2.08, rubber)


def car(x0, x1, cab):
    zf = 0.0                                               # floor, level with the platform
    L = x1 - x0; a = x0 + (2.1 if cab else .55)             # where windows may start
    r = .17; e0 = x0 + 1.62 if cab else x0 + .02            # where the flat side starts
    side = [(e0, LOW), (e0, TOP), (x1 - .02, TOP), (x1 - .02, LOW)]
    n_d = 3; pitch = (x1 - a) / n_d; holes, wins, ds = [], [], []
    for i in range(n_d): c = a + pitch * (i + .5); ds.append(c); holes.append(rrect(c - .68, c + .68, -.06, 2.10, .09))
    edges = [a - .05] + ds + [x1]
    for i in range(n_d + 1):
        l = edges[i] + (.98 if i else .25); q = edges[i + 1] - (.98 if i < n_d else .30)
        if q - l > .5: wins.append((l, q)); holes.append(rrect(l, q, .80, 1.93, r))
    prism(side, FRONT, FRONT + .06, body, hole=holes)
    # far side: its own windows line up behind the near ones
    far = [rrect(at((l + q) / 2, -(q - l) / 2 * .97, BACK), at((l + q) / 2, (q - l) / 2 * .97, BACK), .86, 1.96, .15) for l, q in wins] + [rrect(at(c, sx * .34 - .22, BACK), at(c, sx * .34 + .22, BACK), .55, 1.92, .10) for c in ds for sx in (-1, 1)]
    fl, fr = at(x0 + (1.72 if cab else .03), 0, BACK), at(x1 - .02, 0, BACK)
    prism([(fl, LOW), (fl, 2.24), (fr, 2.24), (fr, LOW)], BACK - .05, BACK + .03, cream, hole=far)
    for h in far: prism(h, BACK - .02, BACK - .015, farglass)
    if S:
        for l, q in [(e0, ds[0] - .74)] + [(ds[i] + .74, ds[i + 1] - .74) for i in range(n_d - 1)] + [(ds[-1] + .74, x1 - .03)]: box(l, q, FRONT - .006, FRONT + .01, LOW + .02, .55, lower)
    # roof, floor, ceiling, under-gear
    prism([(FRONT + .01, TOP - .02), (FRONT + .06, TOP + .055), (FRONT + .22, TOP + .12), (FRONT + .55, TOP + .16), (BACK - .45, TOP + .16), (BACK, TOP)], -(x1 - .05), -(x0 + (1.45 if cab else .05)), roofm).rotation_euler = (math.pi / 2, 0, math.pi / 2)
    s0, s1 = x0 + (1.72 if cab else .03), x1 - .02           # floor and ceiling, cut to the shape the eye sees
    for z0, z1, m in ((-.10, zf, floor), (2.24, 2.30, cream)):
        o = prism([(s0 * K(FRONT + .05), -FRONT - .05), (s1 * K(FRONT + .05), -FRONT - .05), (at(s1, 0, BACK), -BACK), (at(s0, 0, BACK), -BACK)], z0, z1, m); o.rotation_euler = (math.pi, 0, 0); o.location = (0, 0, (z0 + z1) / 2)
    box(x0 + .6, x1 - .3, FRONT + .25, BACK - .2, -1.2, -.8, under)
    for y in (FRONT + .62, BACK - .62): box(a, x1 - .4, y - .08, y + .08, 2.215, 2.235, glow)
    area(((a + x1) / 2, (FRONT + BACK) / 2 - .2, 2.19), L - 2.6, 560, (1, .90, .74), (0, 0, 0), 1.5)
    area(((a + x1) / 2, FRONT + .14, 1.2), L - 2.6, 90, (1, .92, .80), (math.radians(90), 0, 0), 1.7, spec=0).visible_camera = False     # light on faces, as from the platform
    # windows: rubber seal, thick pane, a tilting vent on the long ones
    for l, q in wins:
        k = bay[0]; bay[0] += 1; c = (l + q) / 2; w = (q - l) / 2
        prism(rrect(l - .055, q + .055, .745, 1.985, r + .045), FRONT - .010, FRONT + .03, rubber, .006, hole=[rrect(l + .012, q - .012, .812, 1.918, r - .012)])
        prism(rrect(l - .006, q + .006, .794, 1.936, r), FRONT + .016, FRONT + .034, glass)
        prism(rrect(l + .012, q - .012, .812, 1.918, r - .012), FRONT + .034, FRONT + .10, shell, hole=[rrect(l + .04, q - .04, .84, 1.89, r - .03)])
        if q - l > 1.4: box(l + .02, q - .02, FRONT + .008, FRONT + .030, 1.60, 1.625, rubber)
        for y, d in ((FRONT + .36, -1), (BACK - .36, 1)):   # benches along both sides
            b = w * 1.02 + (.12 if d > 0 else 0); X = lambda dx: at(c, dx, y)
            box(X(-b), X(b), y - .25, y + .25, .37, .47, seat, .045, 4); box(X(-b + .06), X(b - .06), y - .16, y + .20, 0, .38, shell, .02); box(X(-b), X(b), y + d * .22 - .045, y + d * .22 + .045, .45, .98 if d > 0 else .90, seat, .04, 4)
        slots = lambda n: [w * v for v in ({1: [.0], 2: [-.56, .56]}[n])] if n else []
        for who, dx in zip(FAR[k % len(FAR)], slots(len(FAR[k % len(FAR)]))):
            y = BACK - .42; person(at(c, dx + (-.10 if len(FAR[k % len(FAR)]) == 1 else 0), y), y, -1, **who)
        for who, dx in zip(NEAR[k % len(NEAR)], slots(len(NEAR[k % len(NEAR)]))):
            y = FRONT + .40; person(at(c, dx * .34, y), y, 1, **who)
    for c in ds:
        k = bay[1]; bay[1] += 1
        for dx in (-.58, .58): y = FRONT + .50; cyl((at(c, dx, y), y, 0), (at(c, dx, y), y, 2.24), .020, pole, 20)
        y = BACK - .55; cyl((at(c, .30, y), y, 0), (at(c, .30, y), y, 2.24), .020, pole, 20)
        for w in STAND[k % len(STAND)]:
            if w == "dog": dog(at(c, .24, FRONT + .75), FRONT + .75)
            else: y = BACK - .85; person(at(c, w[1], y), y, w[2], sit=False, **w[0])
        prism(rrect(c - .74, c + .74, -.10, 2.165, .13), FRONT - .014, FRONT + .03, black, .008, hole=[rrect(c - .665, c + .665, -.05, 2.09, .085)])
        for sx in (-1, 1): box(c + sx * .70 - .045, c + sx * .70 + .045, FRONT + .03, FRONT + .20, 0, 2.12, shell, .01)   # the jamb the leaf slides into
        box(c - .68, c + .68, FRONT - .05, FRONT + .1, -.09, -.02, steel, .006)
        for sx in (-1, 1): prism(rrect(at(c, sx * .34 - .335, BACK - .06), at(c, sx * .34 + .335, BACK - .06), 0, 2.08, .05), BACK - .08, BACK - .06, shell, .004, hole=[rrect(at(c, sx * .34 - .22, BACK), at(c, sx * .34 + .22, BACK), .55, 1.92, .10)])
        ball((c, FRONT - .008, 2.262), .034, mat("lamp", "#6b1a13", .25, coat=1), (1.5, .4, .7), 20)
        # push button with a ring, on the right-hand jamb
        for dx in (.835,): cyl((c + dx, FRONT - .012, 1.02), (c + dx, FRONT + .01, 1.02), .050, rubber, 32); cyl((c + dx, FRONT - .020, 1.02), (c + dx, FRONT, 1.02), .034, steel, 32)
        doorsAt.append(c)
    l, q = wins[1]; m = (l + q) / 2                          # destination display over the second window
    prism(rrect(m - 1.16, m + 1.16, 2.045, 2.335, .05), FRONT - .014, FRONT + .02, black, .006); signs.append(m)
    for c in ds:                                            # panel joints, a rubbing strip, a hatch
        for dx in (-.955, .955): box(c + dx - .0045, c + dx + .0045, FRONT - .0012, FRONT + .002, LOW + .05, 2.36, mat("joint", "#6b5200" if not S else "#4a2410", .8))
    for l, q in [(e0 if not cab else x0 + 1.65, ds[0] - .76)] + [(ds[i] + .76, ds[i + 1] - .76) for i in range(n_d - 1)] + [(ds[-1] + .76, x1 - .03)]: box(l, q, FRONT - .014, FRONT + .002, .045, .085, rubber, .006)
    if cab:
        end = lambda z: 1.63 - rim(z)
        mask = lambda z: max(.02, .62 + .20 * math.sin((z - .5) / 1.9 * math.pi) - (max(0, .75 - z) * .55))        # the black visor, seen from the side
        skin(x0, LOW, .38, lambda z: 0, end, body); skin(x0, .38, TOP, mask, end, body)
        skin(x0, .36, TOP + .004, lambda z: 0, lambda z: mask(z) + .012, black, .008)
        # the windscreen inside the visor: darker, very shiny glass with a seal
        ws = lambda k: ((lambda z: .07 + k), (lambda z: max(.09 + k, mask(z) - .11 - k)))
        skin(x0, .98, 2.10, *ws(0), rubber, .013); skin(x0, 1.01, 2.07, *ws(.022), mat("screen", "#1d2b33", .05, coat=1), .018)
        box(x0 + .5, x0 + 1.7, FRONT + .62, FRONT + .70, LOW, 2.2, rubber)                              # nothing to see through the nose
        if S: skin(x0, LOW, .55, lambda z: 1.06 - max(0, z) * .5, end, lower, .006, 40, 40)
        # headlamps: two round lenses in a dark housing that follows the corner, a small red tail lamp behind
        skin(x0, .13, .34, lambda z: .04, lambda z: .80 - abs(z - .235) * .8, black, .012, 40, 16)
        for u, rr in ((.31, .070), (.52, .070)): spot(x0, .235, u, rr + .013, steel, .014); spot(x0, .235, u, rr, led, .022)
        spot(x0, .235, .668, .026, tail, .018)
        # driver's door
        d0, d1 = x0 + 1.66, x0 + 2.06
        for z in (.10, 2.10): box(d0, d1, FRONT - .0015, FRONT + .002, z - .004, z + .004, rubber)
        for x in (d0, d1): box(x - .004, x + .004, FRONT - .0015, FRONT + .002, .10, 2.10, rubber)
        prism(rrect(d0 + .055, d1 - .055, 1.02, 1.93, .09), FRONT - .010, FRONT + .01, rubber, .004); prism(rrect(d0 + .085, d1 - .085, 1.05, 1.90, .07), FRONT - .014, FRONT + .01, mat("screen", "#1d2b33", .05, coat=1))
        cyl((d1 + .075, FRONT - .035, .50), (d1 + .075, FRONT - .035, 1.30), .013, steel, 16)
    else: box(x0 - .30, x0 + .04, FRONT + .20, BACK - .2, LOW + .1, TOP - .08, rubber, .02); [box(x0 - .27 + i * .06, x0 - .245 + i * .06, FRONT + .17, FRONT + .22, 0, TOP - .10, mat("bellow", "#2a2b2e", .7), .01) for i in range(5)]


if layer == "doors": leaves(0)
else:
    x = NOSE
    car(x, x + CAR + 1.0, True); x += CAR + 1.0 + .26
    while x < 17.5: car(x, x + CAR, False); x += CAR + .26

# what the paint reflects: a bright ceiling with lamps, a dark platform edge, a tiled wall behind
world((.60, .58, .54), .62); s.view_settings.exposure = -.42
room = mat("room", "#d6d2c6", .9); floor_ = mat("pl", "#8b877c", .5)
for o in (box(-40, 40, CAM_Y - 6, 2, 6.5, 6.6, room), box(-40, 40, CAM_Y - 6, -3.4, -.3, 0, floor_)): o.visible_camera = False
for i in range(-6, 7):
    for y in (-7.2, -11.8): o = ball((5.25 * i, y, 5.2), .30, mat("opal", "#fff0d6", .3, emit=20), seg=24); o.visible_camera = False
    area((5.25 * i, -7.5, 5.1), .8, 400, (1, .93, .82), (0, 0, 0))
area((0, -11, 5.6), 60, 2700, (1, .97, .91), (math.radians(38), 0, 0), 2.0, spec=.35)

W, HT, DENSITY = 2400, 232, 2
camera(W, HT, DENSITY, 0)
part = (1147, 1253, 168) if layer == "doors" else (int(args()[5]), int(args()[6]), HT) if len(args()) > 6 else None      # one door, or a piece of the strip for a test
if part: r = s.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = part[0] / W, part[1] / W, 0, part[2] / HT
os.makedirs(out, exist_ok=True)
shoot(f"{out}/train-{kind}-{layer}.png", alpha=True)
px = lambda v: round(W / 2 + v * PX, 1)
if doorsAt: print("DATA", json.dumps({"doors": [px(c) for c in doorsAt if px(c) < W + 60], "signs": [px(c) for c in signs if px(c) < W], "nose": px(NOSE)}))
