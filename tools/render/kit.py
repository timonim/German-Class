"""Shared parts for the station and train renders: materials, boxes, camera, output. Runs inside Blender 4.5 (see README.md)."""
import bpy, math, os, sys
from mathutils import Vector

D = 12.65          # metres from the camera to the side of the train
EYE = 1.65         # camera height above the platform
CAM_Y = -16.0      # the far wall is at y = 0, the platform edge at y = -3.35
PX = 80            # CSS pixels per metre on the side of the train


def reset(samples=96, scale=100, view="AgX", look="AgX - Medium High Contrast"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "CUDA"; prefs.get_devices()
    for d in prefs.devices: d.use = d.type == "CUDA"
    s.cycles.device = "GPU" if any(d.type == "CUDA" for d in prefs.devices) else "CPU"
    s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.max_bounces = 8; s.cycles.sample_clamp_indirect = 6; s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False
    s.render.resolution_percentage = scale
    s.view_settings.view_transform = view; s.view_settings.look = look
    s.world = bpy.data.worlds.new("w"); s.world.use_nodes = True
    return s


def world(color, strength):
    b = bpy.context.scene.world.node_tree.nodes["Background"]
    b.inputs[0].default_value = (*color, 1); b.inputs[1].default_value = strength


def camera(width, height, density, below, x=0.0):
    """Looks straight at the wall, so the wall and the train keep right angles. `below`: CSS pixels of platform under the edge."""
    s = bpy.context.scene
    c = bpy.data.cameras.new("cam"); o = bpy.data.objects.new("cam", c); s.collection.objects.link(o); s.camera = o
    o.location = (x, CAM_Y, EYE); o.rotation_euler = (math.pi / 2, 0, 0)
    c.sensor_fit = "HORIZONTAL"; c.sensor_width = 36; c.lens = 36 * D / (width / PX); c.clip_end = 300
    horizon = below + EYE * PX                       # pixels from the bottom edge
    c.shift_y = (height / 2 - horizon) / width
    s.render.resolution_x = round(width * density); s.render.resolution_y = round(height * density)
    return o


def srgb(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v)


def mat(name, color, rough=.5, metal=0, coat=0, emit=0, trans=0, bump=0, bump_scale=30, spec=.5, alpha=1):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree; p = n.nodes["Principled BSDF"]
    c = srgb(color) if isinstance(color, str) else color
    p.inputs["Base Color"].default_value = (*c, 1); p.inputs["Roughness"].default_value = rough; p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat; p.inputs["Coat Roughness"].default_value = .06; p.inputs["Specular IOR Level"].default_value = spec
    p.inputs["Transmission Weight"].default_value = trans; p.inputs["Alpha"].default_value = alpha
    if emit: p.inputs["Emission Color"].default_value = (*c, 1); p.inputs["Emission Strength"].default_value = emit
    if bump:
        t = n.nodes.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = bump_scale; t.inputs["Detail"].default_value = 6
        g = n.nodes.new("ShaderNodeTexCoord"); b = n.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = bump; b.inputs["Distance"].default_value = .02
        n.links.new(g.outputs["Object"], t.inputs["Vector"]); n.links.new(t.outputs["Fac"], b.inputs["Height"]); n.links.new(b.outputs["Normal"], p.inputs["Normal"])
        # Wear: roughness and tone drift a little across the surface.
        r = n.nodes.new("ShaderNodeMapRange"); r.inputs["To Min"].default_value = max(.02, rough - .12); r.inputs["To Max"].default_value = min(1, rough + .16)
        w = n.nodes.new("ShaderNodeTexNoise"); w.inputs["Scale"].default_value = 1.7; w.inputs["Detail"].default_value = 8
        n.links.new(g.outputs["Object"], w.inputs["Vector"]); n.links.new(w.outputs["Fac"], r.inputs["Value"]); n.links.new(r.outputs[0], p.inputs["Roughness"])
        x = n.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.inputs["A"].default_value = (*[v * .72 for v in c], 1); x.inputs["B"].default_value = (*[min(1, v * 1.12) for v in c], 1)
        n.links.new(w.outputs["Fac"], x.inputs["Factor"]); n.links.new(x.outputs["Result"], p.inputs["Base Color"])
    return m


def tiles(name, w, h, color="#ffffff", grout="#8d8a80", stagger=0, gap=.006, rough=.2, tilt=.012, axes=("X", "Z"), vary=.16, round_=.012):
    """Glazed tiles. Every tile is tilted a hair and has its own shade, which is what breaks up the lamp reflections."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; N = n.nodes; L = n.links; p = N["Principled BSDF"]
    def math_(op, a, b=None, c=None):
        k = N.new("ShaderNodeMath"); k.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): k.inputs[i].default_value = v
            else: L.new(v, k.inputs[i])
        return k.outputs[0]
    g = N.new("ShaderNodeNewGeometry"); s = N.new("ShaderNodeSeparateXYZ"); L.new(g.outputs["Position"], s.inputs[0])
    v = math_("DIVIDE", s.outputs[axes[1]], h); row = math_("FLOOR", v)
    u = math_("DIVIDE", s.outputs[axes[0]], w)
    if stagger: u = math_("ADD", u, math_("MULTIPLY", math_("MODULO", math_("ADD", row, 1000), 2), stagger))
    col = math_("FLOOR", u)
    # distance to the edge of a rounded rectangle
    dx = math_("SUBTRACT", math_("MULTIPLY", math_("ABSOLUTE", math_("SUBTRACT", math_("SUBTRACT", u, col), .5)), w), w / 2 - gap / 2 - round_)
    dy = math_("SUBTRACT", math_("MULTIPLY", math_("ABSOLUTE", math_("SUBTRACT", math_("SUBTRACT", v, row), .5)), h), h / 2 - gap / 2 - round_)
    q = math_("SUBTRACT", math_("SQRT", math_("ADD", math_("POWER", math_("MAXIMUM", dx, 0), 2), math_("POWER", math_("MAXIMUM", dy, 0), 2))), round_)
    inner = math_("MINIMUM", math_("MAXIMUM", dx, dy), 0); q = math_("ADD", q, inner)
    r = N.new("ShaderNodeMapRange"); r.interpolation_type = "SMOOTHSTEP"; L.new(q, r.inputs["Value"])
    r.inputs["From Min"].default_value = -.010; r.inputs["From Max"].default_value = 0; r.inputs["To Min"].default_value = 1; r.inputs["To Max"].default_value = 0
    c = N.new("ShaderNodeCombineXYZ"); L.new(col, c.inputs[0]); L.new(row, c.inputs[1])
    wn = N.new("ShaderNodeTexWhiteNoise"); wn.noise_dimensions = "3D"; L.new(c.outputs[0], wn.inputs["Vector"])
    sh = N.new("ShaderNodeMapRange"); L.new(wn.outputs["Value"], sh.inputs["Value"]); sh.inputs["To Min"].default_value = 1 - vary; sh.inputs["To Max"].default_value = 1
    # glaze pools and thins inside a tile
    no = N.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 9; no.inputs["Detail"].default_value = 5; L.new(g.outputs["Position"], no.inputs["Vector"])
    tone = math_("MULTIPLY", sh.outputs[0], math_("ADD", .9, math_("MULTIPLY", no.outputs["Fac"], .16)))
    base = N.new("ShaderNodeMix"); base.data_type = "RGBA"; base.blend_type = "MULTIPLY"; base.inputs["Factor"].default_value = 1; base.inputs["A"].default_value = (*srgb(color), 1)
    cc = N.new("ShaderNodeCombineColor"); [L.new(tone, cc.inputs[i]) for i in range(3)]; L.new(cc.outputs[0], base.inputs["B"])
    mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.inputs["A"].default_value = (*srgb(grout), 1); L.new(base.outputs["Result"], mix.inputs["B"])
    face = math_("GREATER_THAN", r.outputs[0], .12); L.new(face, mix.inputs["Factor"]); L.new(mix.outputs["Result"], p.inputs["Base Color"])
    ro = N.new("ShaderNodeMapRange"); L.new(face, ro.inputs["Value"]); ro.inputs["To Min"].default_value = .85; ro.inputs["To Max"].default_value = rough; L.new(ro.outputs[0], p.inputs["Roughness"])
    b = N.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .45; b.inputs["Distance"].default_value = .005
    L.new(math_("ADD", r.outputs[0], math_("MULTIPLY", no.outputs["Fac"], .10)), b.inputs["Height"])
    va = N.new("ShaderNodeVectorMath"); va.operation = "SUBTRACT"; L.new(wn.outputs["Color"], va.inputs[0]); va.inputs[1].default_value = (.5, .5, .5)
    vs = N.new("ShaderNodeVectorMath"); vs.operation = "SCALE"; L.new(va.outputs[0], vs.inputs[0]); vs.inputs["Scale"].default_value = tilt
    ad = N.new("ShaderNodeVectorMath"); ad.operation = "ADD"; L.new(b.outputs[0], ad.inputs[0]); L.new(vs.outputs[0], ad.inputs[1])
    nn = N.new("ShaderNodeVectorMath"); nn.operation = "NORMALIZE"; L.new(ad.outputs[0], nn.inputs[0]); L.new(nn.outputs[0], p.inputs["Normal"])
    return m


def box(x0, x1, y0, y1, z0, z1, m, bevel=0, seg=3):
    me = bpy.data.meshes.new("b"); o = bpy.data.objects.new("b", me); bpy.context.scene.collection.objects.link(o)
    me.from_pydata([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    me.materials.append(m)
    if bevel: b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = seg; [setattr(f, "use_smooth", True) for f in me.polygons]; o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o


def prism(points, y0, y1, m, bevel=0, seg=3, hole=None):
    """A flat shape in x and z, extruded along y. `hole`: a list of shapes cut out of it."""
    cu = bpy.data.curves.new("p", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; cu.extrude = abs(y1 - y0) / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = seg
    for pts in [points, *(hole or [])]:
        sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
        for q, (x, z) in zip(sp.points, pts): q.co = (x, z, 0, 1)
    o = bpy.data.objects.new("p", cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m)
    o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, (y0 + y1) / 2, 0)
    return o


def rrect(x0, x1, z0, z1, r, n=8):
    out = []
    for cx, cz, a in ((x1 - r, z1 - r, 0), (x0 + r, z1 - r, 90), (x0 + r, z0 + r, 180), (x1 - r, z0 + r, 270)):
        out += [(cx + r * math.cos(math.radians(a + 90 * i / n)), cz + r * math.sin(math.radians(a + 90 * i / n))) for i in range(n + 1)]
    return out


def unit(name, make, m):
    """Round shapes share one mesh per material and resolution, or building a train full of people takes minutes."""
    key = f"{name}|{m.name}"; me = bpy.data.meshes.get(key)
    if not me:
        make(); o = bpy.context.object; me = o.data; me.name = key; me.materials.append(m); bpy.data.objects.remove(o)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o


def cyl(p, q, r, m, verts=32, smooth=True):
    p, q = Vector(p), Vector(q)
    def make():
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=1, depth=1)
        for f in bpy.context.object.data.polygons: f.use_smooth = smooth and len(f.vertices) == 4
    o = unit(f"cyl{verts}{smooth}", make, m); o.location = (p + q) / 2; o.scale = (r, r, (q - p).length); o.rotation_euler = (q - p).to_track_quat("Z", "Y").to_euler(); return o


def ball(p, r, m, scale=(1, 1, 1), seg=48):
    def make(): bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1); bpy.ops.object.shade_smooth()
    o = unit(f"ball{seg}", make, m); o.location = p; o.scale = [r * k for k in scale]; return o


def lamp(p, r, color="#ffe3b3", strength=7):
    """An opal glass ball that stays round on the picture. A real ball away from the middle of a wide view turns into an egg, so
    this one is a disc facing the wall, bright in the middle and warmer at the rim, like lit milk glass."""
    m = bpy.data.materials.get("lamp") or bpy.data.materials.new("lamp")
    if not m.use_nodes:
        m.use_nodes = True; n = m.node_tree; n.nodes.clear(); N, L = n.nodes, n.links; o = N.new("ShaderNodeOutputMaterial"); e = N.new("ShaderNodeEmission")
        g = N.new("ShaderNodeTexCoord"); ln = N.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; L.new(g.outputs["Object"], ln.inputs[0])
        c = N.new("ShaderNodeValToRGB"); el = c.color_ramp.elements; el[0].position = 0; el[0].color = (1, .90, .60, 1); el[1].position = 1; el[1].color = (.80, .42, .10, 1)
        x = el.new(.55); x.color = (1, .83, .46, 1); x = el.new(.86); x.color = (1, .62, .22, 1)
        L.new(ln.outputs["Value"], c.inputs[0]); L.new(c.outputs[0], e.inputs[0]); e.inputs[1].default_value = strength; L.new(e.outputs[0], o.inputs[0])
    o = ball(p, r, m, (1, .02, 1), 64); return o


def rivets(points, r, m, axis="y"):
    """Many small domes that share one mesh."""
    me = bpy.data.meshes.get(f"riv{r}")
    if not me:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=r); o = bpy.context.object; me = o.data; me.name = f"riv{r}"; [setattr(f, "use_smooth", True) for f in me.polygons]; me.materials.append(m); bpy.data.objects.remove(o)
    for p in points:
        o = bpy.data.objects.new("r", me); o.location = p; o.scale = (1, .55, 1) if axis == "y" else (.55, 1, 1); bpy.context.scene.collection.objects.link(o)


def area(loc, size, power, color=(1, 1, 1), rot=(0, 0, 0), size_y=None, spec=1):
    l = bpy.data.lights.new("a", "AREA"); l.energy = power; l.color = color; l.size = size; l.specular_factor = spec
    if size_y: l.shape = "RECTANGLE"; l.size_y = size_y
    o = bpy.data.objects.new("a", l); o.location = loc; o.rotation_euler = rot; bpy.context.scene.collection.objects.link(o); return o


def shoot(path, alpha=False, quality=88):
    s = bpy.context.scene; s.render.film_transparent = alpha
    i = s.render.image_settings; i.file_format = "PNG"; i.color_mode = "RGBA" if alpha else "RGB"; i.color_depth = "8"
    s.render.filepath = path; bpy.ops.render.render(write_still=True)


def args(): return sys.argv[sys.argv.index("--") + 1:]
