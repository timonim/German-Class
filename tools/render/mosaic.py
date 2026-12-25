"""Lays the mosaics in glass stones: blender -b --python mosaic.py -- <stones.json> <out dir> [percent] [samples] [name,name]"""
import os, sys, json, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

src, out = args()[:2]; pct = int(args()[2]) if len(args()) > 2 else 100; spp = int(args()[3]) if len(args()) > 3 else 64
only = args()[4].split(",") if len(args()) > 4 else None
data = json.load(open(src)); COLS, ROWS = 45, 32
s = reset(spp, pct); os.makedirs(out, exist_ok=True)
W, H = COLS + 3.4, ROWS + 3.4                         # one unit is one stone
c = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", c); s.collection.objects.link(cam); s.camera = cam
cam.location = (0, 0, 120); c.lens = 36 * 120 / W; c.clip_end = 400
s.render.resolution_x = 920; s.render.resolution_y = round(920 * H / W)

stone = bpy.data.materials.new("stone"); stone.use_nodes = True; N, L = stone.node_tree.nodes, stone.node_tree.links; p = N["Principled BSDF"]
at = N.new("ShaderNodeVertexColor"); at.layer_name = "Col"; L.new(at.outputs[0], p.inputs["Base Color"])
gold = N.new("ShaderNodeMath"); gold.operation = "SUBTRACT"; gold.inputs[0].default_value = 1; L.new(at.outputs[1], gold.inputs[1])
m = N.new("ShaderNodeMath"); m.operation = "MULTIPLY"; m.inputs[1].default_value = 1.6; L.new(gold.outputs[0], m.inputs[0]); L.new(m.outputs[0], p.inputs["Metallic"])
no = N.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 2.2; no.inputs["Detail"].default_value = 5; g = N.new("ShaderNodeNewGeometry"); L.new(g.outputs["Position"], no.inputs["Vector"])
b = N.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .45; b.inputs["Distance"].default_value = .12; L.new(no.outputs[0], b.inputs["Height"]); L.new(b.outputs[0], p.inputs["Normal"])
p.inputs["Roughness"].default_value = .22; p.inputs["Coat Weight"].default_value = .5; p.inputs["Coat Roughness"].default_value = .08
grout = mat("grout", "#5d574c", .95, bump=.8, bump_scale=3); iron = mat("iron", "#23272a", .35, .6, bump=.15, bump_scale=2); brass = mat("brass", "#b08d4a", .28, 1, bump=.08, bump_scale=2)

rot = (0, 0, 0)
def slab(x0, x1, y0, y1, z0, z1, m, bevel): return box(x0, x1, y0, y1, z0, z1, m, bevel)
slab(-COLS / 2 - .4, COLS / 2 + .4, -ROWS / 2 - .4, ROWS / 2 + .4, -1, 0, grout, 0)
for w, z, m, e in ((1.6, .75, iron, .16), (.62, .98, brass, .14)):
    X, Y = COLS / 2 + .1, ROWS / 2 + .1
    slab(-X - w, X + w, Y, Y + w, -1, z, m, e); slab(-X - w, X + w, -Y - w, -Y, -1, z, m, e); slab(-X - w, -X, -Y - .02, Y + .02, -1, z - .01, m, .01); slab(X, X + w, -Y - .02, Y + .02, -1, z - .01, m, .01)

world((.86, .88, .92), .55)
area((-26, 34, 44), 16, 26000, (1, .92, .80), (math.radians(-38), math.radians(-28), 0))
area((34, 10, 60), 26, 15000, (.86, .92, 1), (math.radians(-8), math.radians(30), 0))
for i in range(5): area((-24 + 12 * i, 22, 26), 1.6, 900, (1, .9, .74), (math.radians(-35), 0, 0))


def lay(stones, seed):
    r = random.Random(seed); v, f, col = [], [], []
    def put(pts, colour, halo):
        lin = srgb(colour); k = r.choice((.78, .88, .95, 1, 1, 1.07, 1.18)) * (1.10 if halo else 1); hue = [r.uniform(.96, 1.04) for _ in range(3)]
        metal = max(lin[0] - lin[2], 0) > .45 and lin[1] > .38 and r.random() < .5         # some yellow stones are gold leaf
        rgba = (*[min(1, q * k * h) for q, h in zip(lin, hue)], .5 if metal else 1)
        cx = sum(q[0] for q in pts) / len(pts); cy = sum(q[1] for q in pts) / len(pts); tx, ty, h = r.gauss(0, .075), r.gauss(0, .075), .34 + r.uniform(-.05, .06)
        base = len(v); n = len(pts)
        for grow, z in ((1, -.05), (1, h - .07), (.90, h)): v.extend((cx + (x - cx) * grow, cy + (y - cy) * grow, z + ((x - cx) * tx + (y - cy) * ty if z > 0 else 0)) for x, y in pts)
        for ring in (0, n): f.extend((base + ring + i, base + ring + (i + 1) % n, base + ring + n + (i + 1) % n, base + ring + n + i) for i in range(n)); col.extend([rgba] * n)
        f.append(tuple(base + 2 * n + i for i in range(n))); col.append(rgba)
    for i, (a, bb, cut, halo) in enumerate(stones):
        x, y = i % COLS - COLS / 2, ROWS / 2 - i // COLS; j = lambda: r.uniform(-.045, .045); e = .055
        A, B, C, E = (x + e + j(), y - e + j()), (x + 1 - e + j(), y - e + j()), (x + 1 - e + j(), y - 1 + e + j()), (x + e + j(), y - 1 + e + j()); q = .07
        if cut == 1: put([(A[0] + q, A[1]), (C[0], C[1] + q), B], a, 0); put([(A[0], A[1] - q), E, (C[0] - q, C[1])], bb, 0)
        elif cut == 2: put([A, (E[0], E[1] + q), (B[0] - q, B[1])], a, 0); put([(B[0], B[1] - q), (E[0] + q, E[1]), C], bb, 0)
        else: put([A, E, C, B], a, halo)
    me = bpy.data.meshes.new("m"); me.from_pydata(v, [], f); me.materials.append(stone)
    ca = me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER"); ca.data.foreach_set("color", [q for poly, cc in zip(me.polygons, col) for _ in poly.loop_indices for q in cc])
    o = bpy.data.objects.new("m", me); s.collection.objects.link(o); return o


for i, (name, stones) in enumerate(data.items()):
    if only and name not in only: continue
    o = lay(stones, i + 1); shoot(f"{out}/{name}.png"); bpy.data.objects.remove(o)
