# Leaves for trees, hedges, firs and bushes (run inside park.py and wood.py). One crown = a dark core and a coat of single leaves: light where the sky
# falls on them, dark below and inside. Their normals follow the crown, not the leaf, so that the light runs softly around it.
def raw(verts, faces, color, mat="matte", smooth_normals=True):
    """Like the one of the park, but a face that is given twice, once from each side, really gets two sides."""
    bm = bmesh.new(); vs = [bm.verts.new(v) for v in verts]; seen = set(); two = False
    for f in faces:
        k = frozenset(f)
        try:
            if k in seen: two = True; bm.faces.new([bm.verts.new(verts[i]) for i in f])
            else: bm.faces.new([vs[i] for i in f]); seen.add(k)
        except ValueError: pass
    bm.normal_update()
    if smooth_normals and not two: bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_obj("raw", bm, color, mat)
def blades(n, x0, x1, z0, z1, seed, skip=lambda x, z: False, cols=("moss2", "oakl", "oakl2"), tall=0.34): # a lawn of single blades in loose clumps
    g = random.Random(seed); vs, fs, cs, ns = [], [], [], []
    for k in range(n):
        x, z = g.uniform(x0, x1), g.uniform(z0, z1)
        if skip(x, z): continue
        c = mixc(PAL[cols[k % len(cols)]], PAL["oakl2"], g.random() * 0.5)
        for j in range(5): a = g.random() * TAU; d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0)) * 0.035; p = Vector((x, -z, 0)) + d * 0.1 * j * 0.4; h = tall * g.uniform(0.6, 1.3); b = len(vs); vs += [p - s, p + s, p + d * h * 0.45 + Vector((0, 0, h))]; cs += [mixc(c, PAL["moss3"], 0.6)] * 2 + [mixc(c, PAL["lf3"], 0.35)]; fs.append((b, b + 1, b + 2)); ns += [Vector((0, 0, 1))] * 3
    return leafmesh(vs, fs, cs, ns, True)
def leafmesh(vs, fs, cols, ns, two=False):
    if two: n = len(vs); vs, cols, ns, fs = vs + [Vector(v) for v in vs], cols + cols, ns + ns, fs + [tuple(i + n for i in reversed(f)) for f in fs] # to be seen from both sides
    me = bpy.data.meshes.new("leaves"); me.from_pydata(vs, [], fs); ob = bpy.data.objects.new("leaves", me); bpy.context.scene.collection.objects.link(ob); me.materials.append(material("matte"))
    at = me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    for p in me.polygons:
        p.use_smooth = True
        for li in p.loop_indices: at.data[li].color = (*cols[me.loops[li].vertex_index], 1)
    me.use_auto_smooth = True; me.normals_split_custom_set_from_vertices(ns); return ob
def mixc(a, b, t): t = max(0, min(1, t)); return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def leafy(spots, tones, size, seed, low=None, high=None, droop=0.25, lift=0.35):
    """spots = [(place, outward)]: one leaf of four triangles on each; tones = (dark, middle, light)."""
    g = random.Random(seed); vs, fs, cs, ns = [], [], [], []; zs = [p[2] for p, _ in spots]; low = min(zs) if low is None else low; high = max(zs) if high is None else high; T3 = [PAL[t] if isinstance(t, str) else t for t in tones]
    for p, n in spots:
        p, n = Vector(p), Vector(n).normalized(); a = n.cross(Vector((0, 0, 1))); a = a.normalized() if a.length > 0.05 else Vector((1, 0, 0)); b = n.cross(a).normalized(); t = g.random() * TAU; u = a * math.cos(t) + b * math.sin(t); u = (u + n * lift - Vector((0, 0, droop))).normalized(); v = n.cross(u).normalized(); k = size * g.uniform(0.75, 1.25)
        sun = (p.z - low) / max(0.01, high - low) * 0.65 + max(-0.2, n.z) * 0.35 + g.uniform(-0.16, 0.16); c = mixc(T3[0], T3[1], sun * 2) if sun < 0.5 else mixc(T3[1], T3[2], sun * 2 - 1); tip = mixc(c, T3[2], 0.35); i = len(vs); mid = p + u * k * 0.5 + n * k * 0.1
        vs += [p - u * k * 0.15, p + u * k * 0.42 + v * k * 0.34, p + u * k * 1.0 - n * k * 0.06, p + u * k * 0.42 - v * k * 0.34, mid]; cs += [mixc(c, T3[0], 0.45), c, tip, c, mixc(c, T3[2], 0.18)]; fs += [(i, i + 3, i + 4), (i + 3, i + 2, i + 4), (i + 2, i + 1, i + 4), (i + 1, i, i + 4)]
        m = (n + Vector((0, 0, 0.35))).normalized(); ns += [m, (m + v * 0.35).normalized(), (m + u * 0.3).normalized(), (m - v * 0.35).normalized(), m]
    o = leafmesh(vs, fs, cs, ns); want = [(Vector(q[1])) for q in spots]
    if sum(f.normal.dot(want[f.index // 4]) for f in o.data.polygons) < 0:
        for f in o.data.polygons: f.flip()
        o.data.normals_split_custom_set_from_vertices(ns)
    return o
def onball(c, r, n, seed, sz=0.85, under=-0.75):
    g = random.Random(seed); out = []
    for i in range(n):
        z = 1 - 2 * (i + 0.5) / n
        if z < under: continue
        q = math.sqrt(1 - z * z); t = i * 2.399963 + seed; d = (math.cos(t) * q, math.sin(t) * q, z); k = r * g.uniform(0.9, 1.06); out.append(((c[0] + d[0] * k, c[1] + d[1] * k, c[2] + d[2] * k * sz), d))
    return out
def foliage(balls, tones, size, seed, per=7.5, far=False):
    """A crown out of several balls [(place, radius)]; leaves that would sit inside another ball are left out."""
    o, spots = [], []; low = min(c[2] - r * 0.85 for c, r in balls); high = max(c[2] + r * 0.85 for c, r in balls); T3 = [PAL[t] if isinstance(t, str) else t for t in tones]
    for i, (c, r) in enumerate(balls):
        core = ball(r * (1.0 if far else 0.9), c, "w", sub=1 if far or r < 1.0 else 2, scale=(1, 1, 0.85)); at = core.data.color_attributes["Col"].data
        for p in core.data.polygons:
            for li in p.loop_indices: z = (c[2] + core.data.vertices[core.data.loops[li].vertex_index].co.z - low) / (high - low); at[li].color = (*(mixc(T3[0], T3[2], z * 0.95) if far else mixc(T3[0], T3[1], z * 0.75)), 1)
        o.append(core)
        if not far: spots += [(p, n) for p, n in onball(c, r, max(46, int(per * 4 * math.pi * r * r / 2.2)), seed + i) if not any(k != i and ((p[0] - e[0]) ** 2 + (p[1] - e[1]) ** 2 + ((p[2] - e[2]) / 0.85) ** 2) < (q * 0.88) ** 2 for k, (e, q) in enumerate(balls))]
    return o if far else o + [leafy(spots, tones, size, seed, low, high)]
def barked(pts, r, r2, c="oakb", c2="oakb2", c3="oakb3", seed=1, sides=11): # a trunk with ridges of bark that run up it
    g = random.Random(seed); o = [pipe(pts, r, c, sides=sides, r2=r2)]; n = len(pts)
    for k in range(sides):
        t = TAU * (k + g.random() * 0.5) / sides; a, b = sorted((g.uniform(0, 0.55), g.uniform(0.5, 1.0))); line = []
        for j in range(5):
            s = (a + (b - a) * j / 4) * (n - 1); i = min(n - 2, int(s)); q = s - i; p = Vector(pts[i]).lerp(Vector(pts[i + 1]), q); w_ = (r + (r2 - r) * s / (n - 1)) * 0.97; tt = t + math.sin(j * 1.3 + k) * 0.08; line.append(p + Vector((math.cos(tt) * w_, math.sin(tt) * w_, 0)))
        o.append(pipe(line, r * 0.13, c2 if k % 3 else c3, sides=4, r2=r * 0.05))
    return o
def conifer(h, r, seed, tones=("fir1", "fir2", "fir3"), snow=False, far=False, rings=9):
    """A fir with real branches: every branch is a bent fan of needles that hangs a little."""
    g = random.Random(seed); o = [pipe([(0, 0, -0.1), (0, 0, h * 0.9)], 0.055 * h * 0.62, "oakb", sides=7, r2=0.02)]; vs, fs, cs, ns = [], [], [], []; T3 = [PAL[t] for t in tones]; S = PAL["snow"]
    if far:
        for i in range(4): q = i / 4; z = h * (0.14 + q * 0.72); R0 = r * (1 - q * 0.82); o.append(lathe([(R0, 0), (R0 * 0.5, h * 0.13), (0, h * 0.3)], (0, 0, z), ("fir1", "fir2", "fir2", "fir3")[i], sides=8)); o += [lathe([(R0 * 0.62, h * 0.115), (0, h * 0.31)], (0, 0, z + 0.03), "snow", sides=8)] if snow else []
        return o
    for i in range(rings):
        q = i / (rings - 1); z = h * (0.13 + 0.8 * q ** 0.92); L = r * (1 - q) ** 0.85 + 0.1 * r; n = max(5, round(13 - 7 * q)); turn = i * 0.9 + g.random()
        for k in range(n):
            t = turn + TAU * k / n + g.uniform(-0.12, 0.12); l = L * g.uniform(0.82, 1.12); d = Vector((math.cos(t), math.sin(t), 0)); s = Vector((-math.sin(t), math.cos(t), 0)); w_ = l * 0.33 + 0.06; b = len(vs); c = mixc(T3[0], T3[1], 0.25 + q * 0.5 + g.uniform(-0.15, 0.2)); tip = mixc(T3[1], T3[2], 0.35 + q * 0.5 + g.uniform(-0.1, 0.25)); top = mixc(c, S, 0.92) if snow else c; rise = h * 0.075
            p = lambda u, v, e: Vector((0, 0, z + rise * (1 - u) - l * 0.3 * u * u + e)) + d * (l * u) + s * (w_ * v)
            vs += [p(0, 0, 0.03), p(0.42, -0.8, -0.1 * l), p(0.45, 0, 0.05), p(0.42, 0.8, -0.1 * l), p(0.78, -0.62, -0.1 * l), p(0.8, 0, 0.02), p(0.78, 0.62, -0.1 * l), p(1.08, 0, -0.05 * l)]; cs += [c, tip, top, tip, tip, mixc(tip, S, 0.8) if snow else tip, tip, tip]
            fs += [(b, b + 1, b + 2), (b, b + 2, b + 3), (b + 1, b + 4, b + 5), (b + 1, b + 5, b + 2), (b + 2, b + 5, b + 6), (b + 2, b + 6, b + 3), (b + 4, b + 7, b + 5), (b + 5, b + 7, b + 6)]; u = (d * 0.7 + Vector((0, 0, 0.9))).normalized(); ns += [u, (u - s * 0.4).normalized(), u, (u + s * 0.4).normalized(), (u - s * 0.4 + d * 0.2).normalized(), u, (u + s * 0.4 + d * 0.2).normalized(), (u + d * 0.4).normalized()]
    m = leafmesh(vs, fs, cs, ns)
    if sum(f.normal.z for f in m.data.polygons) < 0:
        for f in m.data.polygons: f.flip()
        m.data.normals_split_custom_set_from_vertices(ns)
    for i in range(3): q = i / 3; R0 = r * (1 - q * 0.8) * 0.62; o.append(lathe([(R0, 0), (0, h * 0.42)], (0, 0, h * (0.12 + q * 0.5)), T3[0], sides=8)) # dark inside, so that one does not look through
    return o + [m, lathe([(r * 0.1, 0), (0, h * 0.14)], (0, 0, h * 0.88), "snow" if snow else tones[2], sides=6)]
