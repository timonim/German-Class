"""Renders one station: blender -b --python station.py -- <hall|modern|sbahn|hallo|lesen> <wide|tall> <white|black|#colour> <out dir> [percent] [samples]
`hallo` (welcome page) and `lesen` (reading German) show one wide bay of the hall with a word on the wall in ceramic letters. They have one colour.
Each view is rendered twice, once with white and once with black tiles. The site mixes the two to get any tile colour,
with the lamp reflections and the light on the platform still right."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

kind, form, tone, out = args()[:4]; pct = int(args()[4]) if len(args()) > 4 else 100; spp = int(args()[5]) if len(args()) > 5 else 160
TILE = {"white": "#ffffff", "black": "#000000"}.get(tone, tone); GROUT = {"white": "#a5a196", "black": "#1a1917"}.get(tone, "#6d7f96")
s = reset(spp, pct)
tall = form == "tall"
H = 9.0 if tall else 7.8                       # height of the hall
W, HT = (640, 860) if tall else (2400, 840)    # CSS pixels
BAY = 10.5; OFF = BAY / 2 if tall else 0       # a phone looks into the middle of a bay
SPAN = 24 if not tall else 14
JOISTS, LAMPS = 3, 1                           # ceiling fields and lamps in one bay
NAMED = kind in ("hallo", "lesen")
if NAMED: H = 10.2 if not tall else 9.35; W, HT = (640, 860) if tall else (2100, 860); BAY = 27; OFF = BAY / 2; SPAN = 24; JOISTS = 8; LAMPS = 4
bx = [OFF + BAY * i for i in range(-4, 5)]
bx = [x for x in bx if abs(x) < SPAN + 4]


def hall():
    """After Alfred Grenander's Berlin stations of the 1910s and 1920s: glazed tiles, riveted steel, opal lamps."""
    steel = mat("steel", "#2c5346", .38, .15, coat=.25, bump=.12, bump_scale=60)
    plaster = mat("plaster", "#e4decb", .85, bump=.18, bump_scale=14)
    dark = mat("plinth", "#1d2022", .22, bump=.1, bump_scale=8)
    brass = mat("brass", "#9b7a3c", .3, 1, bump=.05)
    opal = mat("opal", "#ffe9c4", .3, emit=9)
    wall = box(-SPAN - 6, SPAN + 6, 0, .3, .35, H - .75, tiles("wall", .30 if NAMED else .15, .30, TILE, GROUT)); wall.name = "WALL"
    box(-SPAN - 6, SPAN + 6, -.06, .3, -1.2, .35, dark)
    box(-SPAN - 6, SPAN + 6, -.09, .3, .33, .40, tiles("cap", .3, .3, "#202426", "#111111"), .012)
    # frieze, cornice
    box(-SPAN - 6, SPAN + 6, -.05, .3, H - .80, H - .72, tiles("line", .15, .3, "#23282a", "#111111"), .01)
    for k, (d, z0, z1) in enumerate(((.10, .72, .50), (.17, .50, .40), (.30, .40, .20), (.42, .20, 0))): box(-SPAN - 6, SPAN + 6, -d, .3, H - z0, H - z1, plaster, .02)
    # ceiling: beams run towards the platform, joists along it
    box(-SPAN - 6, SPAN + 6, CAM_Y - 4, .3, H, H + .2, plaster)
    for i in range(-14, 15):
        x = OFF + BAY / JOISTS * i
        if abs(x) > SPAN + 4: continue
        main = i % JOISTS == 0; w, h = (.24, .62) if main else (.11, .34)
        box(x - w, x + w, CAM_Y - 4, -.3, H - h - (0 if main else .012), H, steel if main else plaster, .02)
        if main:
            for sx in (-1, 1): box(x + sx * (w + .06) - .10, x + sx * (w + .06) + .10, CAM_Y - 4, -.3, H - h - .05, H - h + .02, steel, .01); rivets([(x + sx * (w + .1), y / 4, H - h - .05) for y in range(-60, -1)], .028, steel)
    for y in (-3.4, -6.8, -10.2, -13.6): box(-SPAN - 6, SPAN + 6, y - .1, y + .1, H - .34, H, plaster, .02)
    # riveted steel pilasters
    for x in bx:
        box(x - .30, x + .30, -.22, .1, -1.2, H - .6, steel, .01)
        box(x - .16, x + .16, -.34, .1, -1.2, H - .6, steel, .01)
        box(x - .40, x + .40, -.46, .1, H - 1.15, H - .62, steel, .03); box(x - .42, x + .42, -.48, .1, -.2, .46, steel, .02)
        rivets([(x + sx * .23, -.225, z * .16 + .6) for sx in (-1, 1) for z in range(int((H - 1.9) / .16))], .026, steel)
        rivets([(x + sx * .31, -.465, H - .72 - k * .14) for sx in (-1, 0, 1) for k in range(3)], .03, steel)
    # lamps on brass rods
    for i in range(-9, 10):
        x = OFF + BAY / LAMPS * (i + .5)
        if abs(x) > SPAN + 2: continue
        for y in (-2.6, -7.2, -11.8):
            cyl((x, y, H - .85), (x, y, H), .022, brass); lamp((x, y, H - 1.12), .27); cyl((x, y, H - .90), (x, y, H - .80), .13, brass)
            l = bpy.data.lights.new("p", "POINT"); l.energy = 300 if y == -2.6 else 200; l.color = (1, .87, .68); l.shadow_soft_size = .3; o = bpy.data.objects.new("p", l); o.location = (x, y, H - 1.5); s.collection.objects.link(o)
    # a wash on the wall, as from a trough behind the cornice
    area((0, -1.6, H - .5), 60, 200, (1, .93, .82), (math.radians(28), 0, 0), .4, spec=0)


def named():
    """The hall with a word on its wall."""
    hall()
    cream = mat("letters", "#fffaf0", .16, coat=1, emit=.16, bump=.05, bump_scale=5)
    f = bpy.data.fonts.load(os.environ["FONT_TALL" if tall else "FONT_WIDE"])        # Fira Sans Condensed Bold and Fira Sans Bold as TTF
    cap, z, track = (2.9, 4.5, .20) if tall else (4.3, 4.35, .50)
    if kind == "lesen": cap, z, track = (2.5, 3.6, .30) if tall else (3.5, 3.2, .75)
    glyphs = []
    for ch in {"hallo": "HALLO", "lesen": "ÄÖÜß"}[kind]:
        cu = bpy.data.curves.new(ch, "FONT"); cu.body = ch; cu.font = f; cu.size = cap / .689; cu.extrude = .11; cu.bevel_depth = .055; cu.bevel_resolution = 5; cu.offset = -.03; cu.resolution_u = 24
        o = bpy.data.objects.new(ch, cu); s.collection.objects.link(o); cu.materials.append(cream); o.rotation_euler = (math.pi / 2, 0, 0); glyphs.append(o)
    bpy.context.view_layer.update()
    ends = [(min(c[0] for c in o.bound_box), max(c[0] for c in o.bound_box)) for o in glyphs]
    x = -(sum(b - a for a, b in ends) + track * (len(ends) - 1)) / 2
    for o, (a, b) in zip(glyphs, ends):
        o.location = (x - a, -.17, z); print("DATA letter", o.name, round(x, 3), round(x + b - a, 3), z, z + cap); x += b - a + track


def modern():
    """After Rainer G. Rümmler's stations of the 1970s: big rounded panels, polished aluminium, rows of light."""
    alu = mat("alu", "#c9ccce", .24, 1, bump=.03, bump_scale=2); dark = mat("dark", "#141618", .3, bump=.05); white = mat("wh", "#e8e8e4", .4, coat=.3)
    tube = mat("tube", "#f4f8ff", .3, emit=11)
    box(-SPAN - 6, SPAN + 6, 0, .3, .30, H - .5, tiles("wall", 1.05, .5, TILE, GROUT, stagger=.5, gap=.018, rough=.2, tilt=.012, vary=.16, round_=.09))
    box(-SPAN - 6, SPAN + 6, -.05, .3, -1.2, .30, dark)
    for z in (.30, H - .56): box(-SPAN - 6, SPAN + 6, -.10, .1, z, z + .10, alu, .03)
    box(-SPAN - 6, SPAN + 6, CAM_Y - 4, .3, H + .5, H + .6, dark)
    # deep white fins along the platform, a line of light between every other pair
    y = -.55; k = 0
    while y > CAM_Y - 3:
        box(-SPAN - 6, SPAN + 6, y - .05, y + .05, H - .34, H + .5, white, .02)
        if k % 3 == 1:
            box(-SPAN - 6, SPAN + 6, y - .38, y - .26, H - .06, H + .02, tube, .02); area((0, y - .32, H - .1), 60, 250, (.95, .97, 1), (0, 0, 0), .14, spec=.6)
        y -= .62; k += 1
    for x in bx:
        # a bundle of three rounded aluminium fins that turns into the ceiling
        for dx in (-.34, 0, .34):
            cyl((x + dx, -.06, -1.2), (x + dx, -.06, H - .2), .17, alu, 48); box(x + dx - .12, x + dx + .12, CAM_Y - 4, -.06, H - .52, H - .34, alu, .05)
        box(x - .56, x + .56, -.30, .1, -.2, .34, dark, .03)
    area((0, -1.5, H - .4), 60, 90, (.96, .97, 1), (math.radians(24), 0, 0), .3, spec=0)


def sbahn():
    """An S-Bahn station on the viaduct: glazed brick, arched windows, steel trusses, late sun."""
    steel = mat("steel", "#3d4a52", .4, .2, coat=.2, bump=.1, bump_scale=60); wood = mat("wood", "#8a6038", .6, bump=.4, bump_scale=9); stone = mat("stone", "#b7a582", .8, bump=.4, bump_scale=18)
    sky = mat("sky", "#ffd9a6", 1, emit=2.6); lead = mat("lead", "#23292d", .4)
    top = H - 2.35; pts = []; holes = []
    n = int((SPAN + 6) * 2 / 1.75)
    for i in range(-n // 2, n // 2 + 1):
        c = OFF + i * 1.75
        if min(abs(c - x) for x in bx) < .7 or abs(c) > SPAN + 5: continue
        if tall or math.floor((c - OFF) / BAY) % 2 == 0: continue          # every other bay is left blank for a mosaic
        holes.append((c, [(c - .58, top + .3), (c + .58, top + .3)] + [(c + .58 * math.cos(math.radians(a)), top + 1.35 + .58 * math.sin(math.radians(a))) for a in range(0, 181, 10)]))
    wall = prism([(-SPAN - 6, .4), (SPAN + 6, .4), (SPAN + 6, H), (-SPAN - 6, H)], 0, .45, tiles("wall", .25, .078, TILE, GROUT, stagger=.5, gap=.010, rough=.24, tilt=.022, vary=.24, round_=.006), hole=[h for _, h in holes])
    for c, h in holes:
        big = [(c + (x - c) * 1.17, z + (.10 if z > top + 1.3 else -.0)) for x, z in h]
        prism(big, -.05, .04, stone, .015, hole=[h]); box(c - .74, c + .74, -.10, .1, top + .18, top + .30, stone, .02)
        for dx in (-.19, .19): box(c + dx - .015, c + dx + .015, .30, .34, top + .3, top + 1.95, lead)
        for z in (.75, 1.35): box(c - .58, c + .58, .30, .34, top + z - .015, top + z + .015, lead)
    box(-SPAN - 8, SPAN + 8, 1.6, 1.7, 0, H + 3, sky)
    box(-SPAN - 6, SPAN + 6, -.07, .3, top - .02, top + .10, stone, .02); box(-SPAN - 6, SPAN + 6, -.07, .3, -1.2, .40, mat("base", "#4b4640", .8, bump=.5, bump_scale=14), .02)
    # timber roof on steel frames
    box(-SPAN - 8, SPAN + 8, CAM_Y - 6, 2, H + .165, H + .25, lead)
    n = int((SPAN + 6) * 2 / .22)
    for i in range(n): box(-SPAN - 6 + i * .22, -SPAN - 6 + i * .22 + .216, CAM_Y - 4, .4, H + .1, H + .16, wood, .008)
    for y in (-1.8, -5.0, -8.2, -11.4): box(-SPAN - 6, SPAN + 6, y - .06, y + .06, H - .16, H + .1, steel, .01)
    for x in bx:
        box(x - .13, x + .13, CAM_Y - 4, -.1, H - .10, H + .02, steel, .01); box(x - .13, x + .13, CAM_Y - 4, -.1, H - .78, H - .70, steel, .01)
        y = -.2; up = True
        while y > CAM_Y - 3: cyl((x, y, H - (.74 if up else .06)), (x, y - .7, H - (.06 if up else .74)), .04, steel, 12); y -= .7; up = not up
        box(x - .17, x + .17, -.26, .1, -1.2, H - .1, steel, .01); box(x - .26, x + .26, -.32, .1, -.2, .5, steel, .02); rivets([(x + sx * .11, -.265, z * .2 + .6) for sx in (-1, 1) for z in range(int((H - .9) / .2))], .024, steel)
    sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 9; sun.color = (1, .78, .52); sun.angle = .012; o = bpy.data.objects.new("sun", sun); s.collection.objects.link(o); o.rotation_euler = (math.radians(52), 0, math.radians(-38))
    area((0, -9, H - .3), 60, 5200, (1, .90, .78), (math.radians(22), 0, 0), 3, spec=.15)
    for i in range(-6, 7):
        x = OFF + BAY / 2 + BAY * i
        if abs(x) > SPAN + 2: continue
        for y in (-3.4, -8.6):
            cyl((x, y, H - .8), (x, y, H), .02, lead); cyl((x, y, H - .95), (x, y, H - .78), .25, lead); lamp((x, y, H - .98), .15)
            l = bpy.data.lights.new("p", "POINT"); l.energy = 380; l.color = (1, .80, .56); l.shadow_soft_size = .2; o = bpy.data.objects.new("p", l); o.location = (x, y, H - 1.35); s.collection.objects.link(o)


def platform():
    ter = mat("terrazzo", "#a9a599", .16, bump=.03, bump_scale=400, spec=.5)
    n = ter.node_tree; v = n.nodes.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value = 38; g = n.nodes.new("ShaderNodeNewGeometry"); n.links.new(g.outputs["Position"], v.inputs["Vector"])
    r = n.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.12, .115, .10, 1); e[1].position = 1; e[1].color = (.55, .53, .47, 1); x = e.new(.35); x.color = (.36, .345, .30, 1)
    sp = n.nodes.new("ShaderNodeSeparateColor"); n.links.new(v.outputs["Color"], sp.inputs[0]); n.links.new(sp.outputs[0], r.inputs[0]); n.links.new(r.outputs[0], n.nodes["Principled BSDF"].inputs["Base Color"])
    box(-SPAN - 6, SPAN + 6, CAM_Y - 4, -3.95, -.4, 0, ter)
    box(-SPAN - 6, SPAN + 6, -3.95, -3.35, -.4, .004, mat("kerb", "#d9d6cb", .5, bump=.2, bump_scale=40), .015)
    box(-SPAN - 6, SPAN + 6, -4.62, -4.22, -.1, .003, mat("guide", "#efece0", .55, bump=.1))
    me = mat("ribs", "#efece0", .5)
    for i in range(int((SPAN + 6) * 2 / .12)): box(-SPAN - 6 + i * .12, -SPAN - 6 + i * .12 + .05, -4.60, -4.24, 0, .012, me)
    box(-SPAN - 6, SPAN + 6, CAM_Y - 4, 0, -1.4, -1.2, mat("ballast", "#2a2723", .95, bump=1, bump_scale=12))


{"hall": hall, "modern": modern, "sbahn": sbahn, "hallo": named, "lesen": named}[kind](); platform(); world((.9, .85, .75), .12)
camera(W, HT, 4 / 3 if not tall else 2, 70)
os.makedirs(out, exist_ok=True)
name = f"{kind}-{form}" if NAMED else f"{kind}-{form}-{tone}"
shoot(f"{out}/{name}.png")
