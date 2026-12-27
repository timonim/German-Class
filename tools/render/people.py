"""Passengers for the train: small, friendly, a little toy-like, and all different. Everything is built from round shapes.
A person stands or sits at x, y; `face`: -1 looks at the platform, 1 away from it."""
from kit import *

INK = "#1b1512"


def m(name, color, rough=.7, **k): return mat("p-" + name + color, color, rough, **k)
def cloth(color): return m("cloth", color, .88, bump=.25, bump_scale=70)


def capsule(points, r, mt):
    """A limb: tubes with round joints."""
    for a, b in zip(points, points[1:]): cyl(a, b, r, mt, 20)
    for p in points: ball(p, r, mt, seg=20)


def lathe(x, y, rings, mt, depth=.66, seg=32):
    """A round body from (height, half width) rings, flattened front to back."""
    v, f = [], []
    for z, r in rings: v += [(x + r * math.cos(2 * math.pi * i / seg), y + r * depth * math.sin(2 * math.pi * i / seg), z) for i in range(seg)]
    for k in range(len(rings) - 1): f += [(k * seg + i, k * seg + (i + 1) % seg, (k + 1) * seg + (i + 1) % seg, (k + 1) * seg + i) for i in range(seg)]
    f += [tuple(range(seg))[::-1], tuple((len(rings) - 1) * seg + i for i in range(seg))]
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], f); me.materials.append(mt)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new("l", me); bpy.context.scene.collection.objects.link(o); return o


def head(x, y, z, face, skin, hair, style, extra=()):
    """z: centre of the head."""
    sk, hr, ink = m("skin", skin, .5), m("hair", hair, .7, bump=.5, bump_scale=60), m("ink", INK, .4)
    f = face
    cyl((x, y, z - .22), (x, y, z - .05), .048, sk, 20); ball((x, y, z), .112, sk, (.90, .92, 1.10), 40)
    for sx in (-1, 1): ball((x + sx * .100, y, z - .008), .024, sk, (.6, .9, 1.2), 16)
    if f < 0:
        for sx in (-1, 1): ball((x + sx * .038, y - .096, z + .006), .0135, ink, (1, .6, 1.25), 16)
        ball((x, y - .106, z - .022), .017, sk, (.9, .9, 1), 16)
        smile = [(x + .030 * math.sin(a), y - .098, z - .046 - .014 * math.cos(a)) for a in [math.radians(d) for d in range(-75, 76, 25)]]
        for a, b in zip(smile, smile[1:]): cyl(a, b, .0052, ink, 8)
        for sx in (-1, 1): ball((x + sx * .062, y - .078, z - .030), .017, m("cheek", "#d9735f", .7), (1, .35, .8), 16)
    # hair sits a little behind and above the skull
    back = -f * .022 if f < 0 else .0
    if style != "bald": ball((x, y + (.030 if f < 0 else -.020), z + .034), .121, hr, (.93, .93, 1.0), 40)
    if style == "short" and f < 0: ball((x - .035, y - .055, z + .100), .055, hr, (1.35, .8, .55), 24)
    if style == "fringe" and f < 0: ball((x, y - .060, z + .082), .070, hr, (1.25, .65, .50), 24)
    if style in ("long", "fringe"):
        for sx in (-1, 1): capsule([(x + sx * .098, y + .035 * -f, z + .03), (x + sx * .108, y + .04 * -f, z - .14)], .036, hr)
        if f > 0: ball((x, y - .055, z - .06), .105, hr, (1.05, .55, 1.35), 32)
    if style == "bob":
        for sx in (-1, 1): ball((x + sx * .092, y + .02, z - .035), .050, hr, (.8, 1.2, 1.5), 24)
        if f > 0: ball((x, y - .04, z - .02), .112, hr, (1.02, .7, 1.05), 32)
    if style == "bun": ball((x, y + .03 * -f, z + .165), .052, hr, seg=24)
    if style == "tail" and f > 0: capsule([(x, y - .12, z + .06), (x + .01, y - .15, z - .05), (x + .03, y - .13, z - .17)], .032, hr)
    if style == "curly":
        for k in range(26):
            a = k * 2.4; h = -.25 + 1.2 * (k / 25); r = math.sqrt(max(0, 1 - min(1, h) ** 2))
            ball((x + .125 * r * math.cos(a), y + (.035 if f < 0 else -.02) + .085 * r * abs(math.sin(a)) * (1 if f < 0 else -1), z + .03 + .125 * h), .044, hr, seg=16)
    if style == "scarf":                                   # headscarf
        c = m("scarf", hair, .85); ball((x, y + (.024 if f < 0 else -.012), z + .012), .132, c, (.93, .92, 1.08), 40); ball((x, y + .01, z - .135), .115, c, (1.08, .85, .62), 32)
    if "beard" in extra and f < 0: ball((x, y - .030, z - .068), .080, hr, (.98, .85, .72), 32); cyl((x - .022, y - .102, z - .052), (x + .022, y - .102, z - .052), .0055, m("lip", "#b0604f"), 8)
    if "beanie" in extra: c = cloth("#c8452d"); ball((x, y + (.012 if f < 0 else -.01), z + .062), .124, c, (.95, .95, .92), 40); cyl((x, y, z + .038), (x, y, z + .080), .121, c, 40); ball((x, y, z + .190), .030, m("pom", "#f4ead2", .9), seg=16)
    if "cap" in extra: c = cloth("#23406b"); ball((x, y + .005, z + .055), .121, c, (.95, .97, .85), 40); box(x - .075, x + .075, y + f * .19 - .02, y + f * .10 + .02, z + .052, z + .066, c, .006) if f < 0 else None
    if "glasses" in extra and f < 0:
        for sx in (-1, 1): bpy.ops.mesh.primitive_torus_add(major_radius=.027, minor_radius=.0042, location=(x + sx * .038, y - .108, z + .006), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(ink)
        cyl((x - .012, y - .110, z + .010), (x + .012, y - .110, z + .010), .004, ink, 8)
    if "phones" in extra:
        c = m("phones", "#f2f0ea", .3)
        for sx in (-1, 1): ball((x + sx * .112, y, z - .005), .036, c, (.6, 1, 1.1), 20)
        arc = [(x + .118 * math.sin(a), y, z + .012 + .140 * math.cos(a)) for a in [math.radians(d) for d in range(-90, 91, 15)]]
        for a, b in zip(arc, arc[1:]): cyl(a, b, .009, c, 10)


TORSO = [(0, .13), (.02, .165), (.10, .172), (.26, .170), (.38, .182), (.46, .182), (.515, .160), (.55, .115), (.575, .066), (.60, .050)]


def person(x, y, face=-1, sit=True, top="#27405f", legs="#23283a", skin="#e3b08d", hair="#3b2416", style="short", shoes="#e9e6dc", do="rest", extra=(), tall=1.0, bag=None):
    """do: rest, phone, book, pole (a hand up at the pole on the right), pole-left"""
    c, l, sk, sh = cloth(top), cloth(legs), m("skin", skin, .5), m("shoe", shoes, .5); f = face
    hip = .47 if sit else .82 * tall
    lathe(x, y, [(hip - .04 + z * tall, r) for z, r in TORSO], c); sho = hip + .43 * tall; hz = hip + .712 * tall
    if sit:
        for sx in (-1, 1):
            k = .085 if style in ("long", "bob") else .105
            capsule([(x + sx * .085, y, hip + .04), (x + sx * k, y + f * .40, hip + .05), (x + sx * k, y + f * .44, .10)], .068, l)
            ball((x + sx * k, y + f * .49, .05), .066, sh, (.85, 1.5, .75), 24)
    else:
        for sx in (-1, 1): capsule([(x + sx * .080, y, hip + .02), (x + sx * .088, y, .12)], .076, l); ball((x + sx * .092, y + f * .05, .05), .068, sh, (.85, 1.55, .75), 24)
    def arm(sx, *pts): capsule([(x + sx * .172, y, sho - .012), *pts], .050, c); ball(pts[-1], .056, sk, seg=20)
    front = y + f * .26
    if do == "phone":
        arm(1, (x + .215, y + f * .05, sho - .24), (x + .055, front, sho - .13)); arm(-1, (x - .225, y + f * .06, sho - .25), (x - .08, front, hip + .13))
        box(x - .005, x + .070, front + f * .055 - .006, front + f * .055 + .006, sho - .165, sho - .015, m("phone", "#101216", .15, coat=1), .008)
    elif do == "book":
        for sx in (-1, 1): arm(sx, (x + sx * .225, y + f * .05, sho - .25), (x + sx * .115, front, sho - .17))
        for sx in (-1, 1): prism([(x, sho - .27), (x + sx * .135, sho - .245), (x + sx * .135, sho - .055), (x, sho - .08)], front + f * .035 - .01, front + f * .035 + .01, m("book", "#c8452d", .6), .003)
    elif do.startswith("pole"):
        sx = -1 if do.endswith("left") else 1
        arm(sx, (x + sx * .27, y + f * .05, sho + .02), (x + sx * .345, y + f * .03, sho + .20)); arm(-sx, (x - sx * .225, y, sho - .25), (x - sx * .205, y + f * .06, sho - .46))
    elif sit:
        for sx in (-1, 1): arm(sx, (x + sx * .225, y + f * .02, sho - .24), (x + sx * .06, front, hip + .13))
    else:
        for sx in (-1, 1): arm(sx, (x + sx * .222, y, sho - .25), (x + sx * .205, y + f * .06, sho - .47))
    if bag == "back":
        b = cloth("#d98a2b")
        if f > 0: lathe(x, y - .17, [(hip + .06, .10), (hip + .09, .13), (hip + .34, .13), (hip + .42, .09), (hip + .44, .03)], b, .62)
        else:
            for sx in (-1, 1): capsule([(x + sx * .110, y - .105, sho + .02), (x + sx * .118, y - .128, sho - .24)], .018, b)
    if bag == "tote": b = cloth("#c8452d"); prism(rrect(x - .37, x - .11, hip - .30, hip + .02, .03), y - .05, y + .04, b, .015); capsule([(x - .30, y - .01, hip + .01), (x - .20, y - .01, sho + .04), (x - .17, y - .01, hip + .01)], .010, b)
    if bag == "lap": b = cloth("#7c3f58"); lathe(x, front, [(hip + .09, .08), (hip + .11, .125), (hip + .24, .120), (hip + .29, .07)], b, .5)
    if bag == "scarf": b = cloth("#e7c14a"); lathe(x, y, [(sho + .06, .10), (sho + .09, .115), (sho + .13, .110), (sho + .15, .08)], b, .85)
    head(x, y, hz, f, skin, hair, style, extra)


def dog(x, y, coat="#b0743c"):
    """Sits and looks out of the door."""
    c, d, w, ink = m("dog", coat, .8, bump=.4, bump_scale=50), m("dogdark", "#5d3a1e", .8), m("dogwhite", "#f3e7d3", .8), m("ink", INK, .3)
    lathe(x, y, [(.02, .10), (.06, .135), (.16, .130), (.28, .100), (.36, .075), (.42, .05)], c, .9)
    ball((x, y - .085, .25), .062, w, (.85, .6, 1.5), 24)
    for sx in (-1, 1): capsule([(x + sx * .055, y - .09, .22), (x + sx * .058, y - .115, .04)], .030, c); ball((x + sx * .058, y - .140, .030), .034, w, (1, 1.3, .8), 16)
    ball((x, y - .03, .485), .098, c, (1, .98, .95), 32); ball((x, y - .120, .455), .052, w, (1, 1.15, .82), 24); ball((x, y - .182, .475), .020, ink, (1.2, .8, .9), 16)
    for sx in (-1, 1): ball((x + sx * .040, y - .113, .512), .0135, ink, (1, .6, 1.2), 16); ball((x + sx * .092, y - .02, .490), .044, d, (.55, .8, 1.5), 20)
    capsule([(x - .07, y - .10, .375), (x, y - .115, .358), (x + .07, y - .10, .375)], .014, m("collar", "#c8452d", .5))
