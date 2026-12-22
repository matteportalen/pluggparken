"""Gör modellerna i anatomi/modell/ redo för de nya ytorna (dec 2026):
svetsar ihop trianglarna, lagar magen, räknar ut fiberriktning, senor och djupskuggor per punkt.
  blender -b --factory-startup -P ytor.py -- <mapp med gamla .glb> <utmapp> [prover] [lager,lager]
Egna punktdata i filerna: _ao (eget lager, skelett, organ), _aom (muskler), _fk (fiberkoordinat), _sen (0 kött, 1 sena).
Källa: Z-Anatomy (CC BY-SA 4.0). Resultatet är också CC BY-SA."""
import bpy, bmesh, sys, time, os
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
a = sys.argv[sys.argv.index('--')+1:]; IN, UT = a[0], a[1]; N = int(a[2]) if len(a) > 2 else 48; BARA = a[3].split(',') if len(a) > 3 else None
os.makedirs(UT, exist_ok=True); t0 = time.time()
LAG = ['hud','skelett','muskler','organ','organ2','karl','ven','nerver']
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
ob = {}
for l in LAG:
    f = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{IN}/{l}.glb')
    ob[l] = [o for o in bpy.data.objects if o not in f and o.type == 'MESH']
sl = lambda e0, e1, x: (lambda t: t*t*(3-2*t))(np.clip((x-e0)/(e1-e0), 0, 1))
hitta = lambda i: next(o for l in LAG for o in ob[l] if o.name.split('.')[0] == i)

# 1. svetsa
for l in LAG:
    for o in ob[l]:
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.00012)
        bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-6)
        # speglade delar är vända ut och in: vänd varje sammanhängande bit så att volymen blir positiv
        if l != 'hud': bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        kvar = set(bm.faces)
        while kvar:
            st = [kvar.pop()]; bit = []
            while st:
                f = st.pop(); bit.append(f)
                for e in f.edges:
                    for g in e.link_faces:
                        if g in kvar: kvar.remove(g); st.append(g)
            c = sum((f.calc_center_median() for f in bit), Vector())/len(bit)
            if sum(f.calc_area()*f.normal.dot(f.calc_center_median()-c) for f in bit) < 0: bmesh.ops.reverse_faces(bm, faces=bit)
        bm.to_mesh(o.data); bm.free()
        if 'custom_normal' in o.data.attributes: o.data.attributes.remove(o.data.attributes['custom_normal'])
        o.data.shade_smooth()
        for c in list(o.data.color_attributes): o.data.color_attributes.remove(c)
xyz = lambda o: np.array([v.co for v in o.data.vertices])
def satt(o, v): o.data.vertices.foreach_set('co', v.astype(np.float32).ravel()); o.data.update()

# 2. magen: de sneda musklernas senplatta går bakom den raka magmuskeln, och en sena fyller glipan i mitten
rak = xyz(hitta('magrak')); Z = np.arange(.852, 1.256, .008)
def snitt(z):
    q = rak[(abs(rak[:,2]-z) < .014) & (rak[:,0] > 0)]; return q[:,0].min(), q[:,0].max(), q[:,1].min(), q[:,1].max()
T = np.array([snitt(z) for z in Z])
for i in range(4): T[:,i] = np.convolve(np.pad(T[:,i], 3, 'edge'), np.ones(7)/7, 'valid')
o = hitta('magsned'); v = xyz(o); zi = np.clip(v[:,2], Z[0], Z[-1])
xr, yb = np.interp(zi, Z, T[:,1]), np.interp(zi, Z, T[:,3])
w = (1-sl(xr*.93, xr*1.12, abs(v[:,0]))) * (v[:,1] < -.03)
v[:,1] = np.where(w > 0, v[:,1]*(1-w) + np.maximum(v[:,1], yb+.003)*w, v[:,1]); satt(o, v)
bm = bmesh.new(); bm.from_mesh(o.data)
for _ in range(3): bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=.35, use_axis_x=True, use_axis_y=True, use_axis_z=True)
bm.to_mesh(o.data); bm.free()
o = hitta('magrak'); bm = bmesh.new(); bm.from_mesh(o.data); rad = []
for z, (x0, x1, yf, yb_) in zip(Z, T):
    k = x0+.004; y = yf+(yb_-yf)*.42
    rad.append([bm.verts.new((s*k, y + (0 if abs(s) > .6 else .0016) + d, z)) for d in (0, .004) for s in (-1, -.5, 0, .5, 1)])
for p, q in zip(rad, rad[1:]):
    for i in range(4):
        bm.faces.new((p[i], p[i+1], q[i+1], q[i])); bm.faces.new((p[i+6], p[i+5], q[i+5], q[i+6]))
nlinea = len(rad)*10; bm.to_mesh(o.data); bm.free(); o.data.shade_smooth()

# 2b. hjärnan: modellen saknar några vindlingar (smala brunnar rakt in från sidan). Fyll dem strax under ytan
o = hitta('hjarna'); bm = bmesh.new(); bm.from_mesh(o.data); bv = BVHTree.FromBMesh(bm); st = .0022
Y, ZZ = np.arange(-.085, .105, st), np.arange(1.585, 1.705, st)
def jamna(a, n):
    for _ in range(n): q = np.pad(a, 1, 'edge'); a = (q[1:-1,1:-1]*2+q[:-2,1:-1]+q[2:,1:-1]+q[1:-1,:-2]+q[1:-1,2:])/6
    return a
for s in (-1, 1):
    X = np.array([[.12-h[3] if (h := bv.ray_cast(Vector((s*.12, y, z)), Vector((-s,0,0)), .12))[0] is not None else 0. for y in Y] for z in ZZ])
    ok = (X > .015).astype(float); hi = X*ok
    for _ in range(3):  # medel av det som finns runt om, brunnarna räknas inte
        w = jamna(ok, 14); m = jamna(hi, 14)/np.maximum(w, 1e-4); ok = ((X > m-.010) & (X > .015)).astype(float); hi = X*ok
    inne = X > .012  # siluetten utan hål: väx 7 steg, krymp 11
    for n, f in ((7, np.any), (11, np.all)):
        for _ in range(n): q = np.pad(inne, 1); inne = f([q[1:-1,1:-1], q[:-2,1:-1], q[2:,1:-1], q[1:-1,:-2], q[1:-1,2:]], 0)
    hal = inne & (X < m-.013) & (m > .036) & (ZZ[:,None] > 1.605)
    hal &= (Y[None,:] < .058) & (ZZ[:,None] < 1.676); hf = jamna(hal.astype(float), 6); hal = hf > .02  # kanten dyker in under vindlingarna intill
    tak = X*(X > m-.010)*(X > .015)
    for _ in range(5): q = np.pad(tak, 1, 'edge'); tak = np.max([q[1:-1,1:-1], q[:-2,1:-1], q[2:,1:-1], q[1:-1,:-2], q[1:-1,2:]], 0)*.9985
    yy, zz = np.meshgrid(Y, ZZ); xx = jamna(tak, 6)-.0022+.0016*np.sin(yy*420+2*np.sin(zz*260))*np.sin(zz*380+2*np.sin(yy*300)) - .014*(1-np.clip(hf/.30, 0, 1))**1.5
    vv = {}
    for a in range(len(ZZ)-1):
        for b in range(len(Y)-1):
            if hal[a:a+2, b:b+2].all():
                q = [vv.setdefault(k, None) or vv.__setitem__(k, bm.verts.new((s*xx[k], yy[k], zz[k]))) or vv[k] for k in ((a,b),(a,b+1),(a+1,b+1),(a+1,b))]
                bm.faces.new(q if s > 0 else q[::-1])
    print('hud: hjärnfyllning', len(vv), 'punkter')
bm.to_mesh(o.data); bm.free(); o.data.shade_smooth()

# 2d. magsäcken: modellen har ett runt fönster uppskuret rakt igenom. Fyll det med en kupa som följer ytan runt om
o = hitta('magsack'); bm = bmesh.new(); bm.from_mesh(o.data); kvar = {e for e in bm.edges if e.is_boundary}
while kvar:
    e = kvar.pop(); ring = [e.verts[0], e.verts[1]]
    while True:
        n = next((k for k in ring[-1].link_edges if k in kvar), None)
        if n is None: break
        kvar.remove(n); q = n.other_vert(ring[-1])
        if q is ring[0]: break
        ring.append(q)
    P = np.array([q.co for q in ring]); c = P.mean(0); no = np.linalg.svd(P-c, full_matrices=False)[2][2]; r = np.linalg.norm(P-c, axis=1).mean(); print('magsack: öppning', len(ring), 'radie', round(r, 4), 'riktning', np.round(no, 2))
    if r < .02: continue
    vn = np.array([q.normal for q in ring]); no = no*np.sign((vn@no).mean()); ut_ = (P-c)/np.linalg.norm(P-c, axis=1)[:,None]; h = np.clip((vn*ut_).sum(1).mean()/max((vn@no).mean(), .2), 0, 1.2)*r/2
    K = 10; fore = ring; nya = []; riktn = next(f for f in ring[0].link_faces if ring[1] in f.verts); vv = list(riktn.verts); fram = vv[(vv.index(ring[0])+1) % len(vv)] is ring[1]
    for k in range(1, K):
        ro = 1-k/K; rad = [bm.verts.new(c+(p-c)*ro+no*h*(1-ro*ro)) for p in P]; nya += rad
        for i in range(len(ring)):
            j = (i+1) % len(ring); f = (fore[i], rad[i], rad[j], fore[j]); bm.faces.new(f if fram else f[::-1])
        fore = rad
    m = bm.verts.new(c+no*h); nya.append(m)
    for i in range(len(ring)): f = (fore[i], m, fore[(i+1) % len(ring)]); bm.faces.new(f if fram else f[::-1])
    for _ in range(12): bmesh.ops.smooth_vert(bm, verts=nya+ring, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3]); bm.to_mesh(o.data); bm.free(); o.data.shade_smooth()

if not BARA or 'hud' in BARA:
  # 2c. huden: smält ihop hudområdena till en enda yta, ta bort det som inte syns utifrån, mjuka bort hårets taggar
  o = hitta('hud')
  ora = bmesh.new(); ora.from_mesh(o.data)  # öronen är för tunna för att smältas om: behåll originalets
  inne = lambda c: abs(c.x) > .0665 and 1.553 < c.z < 1.628 and -.022 < c.y < .040
  bmesh.ops.delete(ora, geom=[f for f in ora.faces if not inne(f.calc_center_median())], context='FACES')
  bmesh.ops.recalc_face_normals(ora, faces=ora.faces); oram = bpy.data.meshes.new('ora'); ora.to_mesh(oram); ora.free()
  m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0026; m.use_smooth_shade = True
  m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 4
  m = o.modifiers.new('d', 'DECIMATE'); m.ratio = .10
  me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me
  bm = bmesh.new(); bm.from_mesh(me); rg = np.random.default_rng(5)
  D = rg.normal(size=(20,3)); D /= np.linalg.norm(D, axis=1)[:,None]; D = [Vector(q) for q in D]
  bv = BVHTree.FromBMesh(bm); bort = [f for f in bm.faces if not any(bv.ray_cast(f.calc_center_median()+f.normal*.0006, (f.normal*1.02+q).normalized(), .6)[0] is None for q in D)]
  print('hud: tar bort', len(bort), 'av', len(bm.faces)); bmesh.ops.delete(bm, geom=bort, context='FACES')
  kvar = set(bm.faces); bitar = []  # lösa rester av insidan syns som fläckar när huden är genomskinlig: behåll bara den största biten
  while kvar:
      st = [kvar.pop()]; bit = []
      while st:
          f = st.pop(); bit.append(f)
          for e in f.edges:
              for g in e.link_faces:
                  if g in kvar: kvar.remove(g); st.append(g)
      bitar.append(bit)
  bitar.sort(key=len); print('hud: bitar', [len(b) for b in bitar[-4:]]); bmesh.ops.delete(bm, geom=[f for b in bitar[:-1] for f in b], context='FACES')
  bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=16); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3]); bm.from_mesh(oram)
  bm.to_mesh(me); bm.free(); o.data.shade_smooth()
  v = xyz(o); bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
  har = [bm.verts[i] for i in np.where((v[:,2] > 1.69) | ((v[:,2] > 1.55) & (v[:,1] > .045)))[0]]
  for _ in range(30): bmesh.ops.smooth_vert(bm, verts=har, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
  bm.to_mesh(o.data); bm.free(); o.data.shade_smooth()

# 3. fibrer och senor
FAN = {'brostmuskel': lambda p: abs(p[:,0]), 'latissimus': lambda p: abs(p[:,0])+p[:,2], 'trapets': lambda p: abs(p[:,0]),
       'delta': lambda p: -p[:,2], 'skink': lambda p: abs(p[:,0])-p[:,2], 'tinning': lambda p: -p[:,2], 'sagmuskel': lambda p: p[:,1]}
def delar(o, n):
    p = np.arange(n); e = np.array([k.vertices[:] for k in o.data.edges])
    while True:
        m = np.minimum(p[e[:,0]], p[e[:,1]]); q = p.copy(); np.minimum.at(q, e[:,0], m); np.minimum.at(q, e[:,1], m); q = q[q]
        if (q == p).all(): return p
        p = q
for o in ob['muskler']:
    i = o.name.split('.')[0]; v = xyz(o); n = len(v); fk = np.zeros((n,3)); sen = np.zeros(n)
    if i in FAN:
        for s in (-1, 1):
            m = v[:,0]*s >= 0; p = v[m]; k = FAN[i](p); O = p[k >= np.quantile(k, .97)].mean(0); O += (O-p.mean(0))*.12
            d = p-O; r = np.linalg.norm(d, axis=1); fk[m] = d/r[:,None]*(r.mean()+.05*r[:,None]); R = np.quantile(r, .98)
            sen[m] = 1-sl(.10*R, .34*R, r)
            if i in ('latissimus','trapets'): sen[m] = np.maximum(sen[m], (1-sl(.012, .045, abs(p[:,0])))*.9)
    elif i == 'mellangard':
        c = np.array([0, -.01, 0]); d = v-c; r = np.hypot(d[:,0], d[:,1]); an = np.arctan2(d[:,1], d[:,0])
        fk = np.stack([np.cos(an)*.09, np.sin(an)*.09, r*.06], 1); sen = 1-sl(.035, .06, r)
    else:
        g = delar(o, n)
        for k in np.unique(g):
            m = g == k; p = v[m]; c = p-p.mean(0)
            ax = np.linalg.svd(c, full_matrices=False)[2][0] if len(p) > 3 else np.array([0,0,1.])
            if i == 'magsned': ax = np.array([-np.sign(p[:,0].mean())*.62, 0, -.78])
            if i in ('magrak','pann'): ax = np.array([0,0,1.])
            t = p@ax; fk[m] = p-np.outer(t, ax)*.95; u = (t-t.min())/max(np.ptp(t), 1e-6)
            sen[m] = np.maximum(1-sl(.02, .15, u), sl(.85, .98, u))*.95
        if i == 'magsned': sen = (1-sl(.07, .115, abs(v[:,0])))*(v[:,1] < 0) + (1-sl(.855,.885,v[:,2]))*.0
        if i == 'magrak':
            sen = 1-sl(.852, .885, v[:,2])
            for z0 in (1.028, 1.098, 1.166):
                sen = np.maximum(sen, .85*np.exp(-((v[:,2]-z0-.006*np.sin(abs(v[:,0])*70))/.0042)**2))
            sen[-nlinea:] = 1
        if i == 'halsena': sen[:] = 1
        if i in ('tugg','pann'): sen *= .5
        if i == 'underarm': sen = np.maximum(sen, 1-sl(.80, .90, v[:,2]))
        if i == 'vad': sen = np.maximum(sen, (1-sl(.17, .27, v[:,2])))
    o.data.attributes.new('_fk', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', fk.astype(np.float32).ravel())
    o.data.attributes.new('_sen', 'FLOAT', 'POINT').data.foreach_set('value', sen.astype(np.float32))

# 4. djupskuggor, en omgång per lager som kan skymma
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = N; sc.render.threads_mode = 'FIXED'; sc.render.threads = 4
sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = .10
sc.render.bake.target = 'VERTEX_COLORS'
def baka(l, med):
    for k in LAG:
        for o in ob[k]: o.hide_render = not (k == l or k in med); o.select_set(k == l)
    for o in ob[l]:
        c = o.data.color_attributes.get('b') or o.data.color_attributes.new('b', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = c
    bpy.context.view_layer.objects.active = ob[l][0]; bpy.ops.object.bake(type='AO')
    r = {}
    for o in ob[l]:
        b = np.empty(len(o.data.vertices)*4, np.float32); o.data.color_attributes['b'].data.foreach_get('color', b); r[o] = b[::4].copy()
    return r
def hudskugga():
    # huden är delvis dubbel: strålar från strax utanför ytan, åt det håll som är friast
    o = ob['hud'][0]; bm = bmesh.new(); bm.from_mesh(o.data); bv = BVHTree.FromBMesh(bm); rg = np.random.default_rng(3); r = np.zeros(len(bm.verts), np.float32)
    D = rg.normal(size=(24,3)); D /= np.linalg.norm(D, axis=1)[:,None]; D = [Vector(d) for d in D]
    for i, q in enumerate(bm.verts):
        for s in (1, -1):
            n = q.normal*s; p = q.co+n*.0025; k = 0
            for d in D:
                e = (n*1.02+d).normalized(); k += bv.ray_cast(p, e, .09)[0] is None
            r[i] = max(r[i], k/24)
    gr = [[e.other_vert(q).index for e in q.link_edges] for q in bm.verts]
    for _ in range(2): r = np.array([r[i]*.5+r[g].mean()*.5 if g else r[i] for i, g in enumerate(gr)], np.float32)
    return {o: r}
for l in BARA or LAG:
    eg = hudskugga() if l == 'hud' else baka(l, []); ut = {o: [eg[o], None, None, None] for o in ob[l]}
    for i, K in enumerate((['skelett'], ['organ','organ2'], ['muskler']), 1):
        k = baka(l, K) if l != 'hud' and l not in K else None
        for o in ob[l]: ut[o][i] = np.clip((k[o]+.02)/(eg[o]+.02), 0, 1) if k else np.ones(len(eg[o]), np.float32)
    for o in ob[l]:
        me = o.data; [me.color_attributes.remove(c) for c in list(me.color_attributes)]
        me.attributes.new('_ao', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.stack(ut[o][:3], 1).astype(np.float32).ravel())
        me.attributes.new('_aom', 'FLOAT', 'POINT').data.foreach_set('value', ut[o][3].astype(np.float32))
    for o in ob[l]:  # vänster och höger ska vara lika ljusa
        x = xyz(o)[:,0]; h, w = ut[o][0][x > .004], ut[o][0][x < -.004]
        if len(h) > 50 and len(w) > 50 and abs(h.mean()-w.mean()) > .06: print('OLIKA SIDOR', o.name, round(float(h.mean()),2), round(float(w.mean()),2))
    print('SKUGGA', l, 'medel', [round(float(np.mean(np.concatenate([ut[o][i] for o in ob[l]]))), 2) for i in range(4)], round(time.time()-t0), 's', flush=True)

# 5. spara
for l in BARA or LAG:
    bpy.ops.object.select_all(action='DESELECT')
    for o in ob[l]: o.hide_render = False; o.select_set(True)
    bpy.context.view_layer.objects.active = ob[l][0]
    bpy.ops.export_scene.gltf(filepath=f'{UT}/{l}.glb', use_selection=True, export_format='GLB', export_materials='NONE', export_texcoords=False, export_attributes=True,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_generic_quantization=10, export_yup=True)
print('KLART', round(time.time()-t0), 's')
