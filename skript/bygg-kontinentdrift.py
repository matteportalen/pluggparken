"""Bygger kontinentdrift/data/ ur plattmodellen i Merdith m.fl. (2021), CC BY 4.0, https://doi.org/10.5281/zenodo.10346399
Data hämtas från https://repo.gplates.org/webdav/pmm/merdith2021/ (Rotations, Coastlines, ContinentalPolygons, Topologies), uppackat i en mapp.
Kör: python3 skript/bygg-kontinentdrift.py <mapp med modellen> [granser]     Kräver pygplates, numpy, scipy, Pillow.
  id.png     2048 x 1024, vilken bit varje punkt hör till (0 = djuphav)
  land.webp  jordens dagkarta där havet är ersatt med närmaste landfärg
  kust.png   avståndet till kusten (128 = kustlinjen, ljusare = land), för en mjuk kant
  plattor.json  bitarnas namn och hur de är vridna var femte miljon år, 0 till 500 (kvaternioner)
  granser.json  plattgränserna var tionde miljon år, 0 till 500: r = sprids isär, s = dyker ner, o = övriga"""
import sys, json, os, numpy as np, pygplates as g
from PIL import Image, ImageDraw
from scipy import ndimage as nd
M = sys.argv[1]; UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "kontinentdrift", "data")
R = g.RotationModel(f"{M}/Rotations/Rotations/1000_0_rotfile_Merdith_etal.rot"); W, H = 2048, 1024; TID = list(range(0, 501, 5))

def kvat(t, p):
    q = R.get_rotation(float(t), int(p), 0)
    m = np.array([(q * g.PointOnSphere(*v)).to_xyz() for v in ((1, 0, 0), (0, 1, 0), (0, 0, 1))]).T
    w = np.sqrt(max(0, 1 + m[0, 0] + m[1, 1] + m[2, 2])) / 2
    if w > .05: k = np.array([(m[2, 1] - m[1, 2]) / (4 * w), (m[0, 2] - m[2, 0]) / (4 * w), (m[1, 0] - m[0, 1]) / (4 * w), w])
    else:
        a, v = np.linalg.eigh((m + m.T) / 2); ax = v[:, 2]; tr = np.clip((np.trace(m) - 1) / 2, -1, 1); an = np.arccos(tr)
        s = np.dot(ax, [m[2, 1] - m[1, 2], m[0, 2] - m[2, 0], m[1, 0] - m[0, 1]]); ax = ax if s >= 0 else -ax; k = np.array([*(ax * np.sin(an / 2)), np.cos(an / 2)])
    return k / np.linalg.norm(k)

def lager(fil, S=2):
    """rutnät med platt-id per punkt. Polygonen klipps vid datumgränsen."""
    ut = np.zeros((H * S, W * S), np.int32); d = g.DateLineWrapper(0.0); L = []
    for f in g.FeatureCollection(fil):
        if not f.is_valid_at_time(0): continue
        for q in f.get_geometries():
            if isinstance(q, g.PolygonOnSphere): L.append((q.get_area(), f.get_reconstruction_plate_id(), q))
    for _, p, q in sorted(L, key=lambda e: -e[0]):
        for r in d.wrap(q, 1.0):
            im = Image.new("1", (W * S, H * S)); ImageDraw.Draw(im).polygon([((x.get_longitude() + 180) / 360 * W * S, (90 - x.get_latitude()) / 180 * H * S) for x in r.get_exterior_points()], fill=1); ut[np.asarray(im)] = p
    return ut

if "granser" not in sys.argv:
    kust = lager(f"{M}/Coastlines/Coastlines/shapes_coastlines_Merdith_et_al_v2.gpmlz"); kont = lager(f"{M}/ContinentalPolygons/ContinentalPolygons/shapes_continents.gpml")
    land = kust > 0; alla = np.where(land, kust, kont)[::2, ::2]; ids, n = np.unique(alla[alla > 0], return_counts=True)
    lat = np.cos(np.radians(90 - (np.arange(H) + .5) / H * 180)); yta = {int(p): float((lat[:, None] * (alla == p)).sum()) for p in ids}
    prov = [t for t in range(0, 501, 20)]; K = {p: np.array([kvat(t, p) for t in prov]) for p in yta}
    grp, led = {}, []                                                                    # bitar som rör sig lika slås ihop med den största
    for p in sorted(yta, key=lambda p: -yta[p]):
        bast = None
        for l in led:
            v = np.degrees(2 * np.arccos(np.clip(np.abs((K[p] * K[l]).sum(1)), 0, 1)));
            tal = 1.2 if yta[p] > 900 else 3 if yta[p] > 200 else 7
            if v.max() < tal and (bast is None or v.max() < bast[0]): bast = (v.max(), l)
        if bast: grp[p] = bast[1]
        else: led.append(p); grp[p] = p
    sm = [l for l in led if sum(yta[p] for p in yta if grp[p] == l) < 60]                  # flisor följer närmaste granne på kartan
    nr = {l: i + 1 for i, l in enumerate([l for l in led if l not in sm])}; bild = np.zeros((H, W), np.uint8)
    for p in yta:
        if grp[p] in nr: bild[alla == p] = nr[grp[p]]
    bort = (alla > 0) & (bild == 0); idx = nd.distance_transform_edt(bild == 0, return_distances=False, return_indices=True); bild[bort] = bild[tuple(i[bort] for i in idx)]
    # bitens kant fylls en punkt utåt så att inga glipor syns mellan grannar
    assert len(nr) < 255; print(len(yta), "platt-id ->", len(nr), "bitar,", len(sm), "flisor")
    Image.fromarray(bild).save(f"{UT}/id.png", optimize=True)
    din, dut = nd.distance_transform_edt(land), nd.distance_transform_edt(~land); a = np.clip(128 + (din - dut) * 12, 0, 255).reshape(H, 2, W, 2).mean((1, 3)); Image.fromarray(a.astype(np.uint8)).save(f"{UT}/kust.png", optimize=True)
    dag = np.asarray(Image.open(os.path.join(UT, "../../ovriga/solsystemet/bilder/2k_earth_daymap.jpg")).convert("RGB").resize((W, H))).astype(int); r, gr, b = dag[..., 0], dag[..., 1], dag[..., 2]
    hav = ((b > r + 12) & (b >= gr - 8) & (r < 125)) | (a < 118); hav = nd.binary_dilation(hav, iterations=1) & ~nd.binary_erosion(a > 150, iterations=3) | (hav & (a < 160)); idx = nd.distance_transform_edt(hav, return_distances=False, return_indices=True)
    f = dag[idx[0], idx[1]].astype(np.float32); m = nd.gaussian_filter(hav.astype(np.float32), 1.2)[..., None]; f = f * (1 - m) + np.stack([nd.gaussian_filter(f[..., c], 1.5) for c in range(3)], -1) * m
    Image.fromarray(np.clip(f, 0, 255).astype(np.uint8)).save(f"{UT}/land.webp", quality=84, method=6)
    Q = []
    for l in nr:
        q = np.array([kvat(t, l) for t in TID])
        for i in range(1, len(q)):
            if np.dot(q[i], q[i - 1]) < 0: q[i] *= -1
        Q.append([round(float(v), 4) for v in q.ravel()])
    json.dump({"tid": TID, "id": list(nr), "yta": [round(sum(yta[p] for p in yta if grp[p] == l)) for l in nr], "medlem": {str(p): nr.get(grp[p], 0) for p in yta if p in (302, 101, 201, 701, 501, 801, 802, 503, 601, 102, 702, 301, 401)}, "q": Q}, open(f"{UT}/plattor.json", "w"), separators=(",", ":"))
else:
    T = f"{M}/Topologies/Topologies/"; F = [g.FeatureCollection(T + f) for f in sorted(os.listdir(T))]; ut = {}
    def forenkla(P, tol=.6):
        P = np.array(P)
        if len(P) < 3: return P
        a, b = P[0], P[-1]; d = b - a; L = np.hypot(*d) or 1e-9; h = np.abs(d[0] * (P[:, 1] - a[1]) - d[1] * (P[:, 0] - a[0])) / L if L > 1e-6 else np.hypot(*(P - a).T); i = int(h.argmax())
        return np.vstack([forenkla(P[:i + 1], tol)[:-1], forenkla(P[i:], tol)]) if h[i] > tol else P[[0, -1]]
    for t in (range(*map(int, sys.argv[3].split("-")), 10) if len(sys.argv) > 3 else range(0, 501, 10)):
        top, dela = [], []; g.resolve_topologies(F, R, top, float(t), dela); L = {"r": [], "s": [], "o": []}
        for s in dela:
            ty = s.get_feature().get_feature_type(); k = "r" if ty == g.FeatureType.gpml_mid_ocean_ridge else "s" if ty == g.FeatureType.gpml_subduction_zone else "o"
            for u in s.get_shared_sub_segments():
                if len({x.get_feature().get_reconstruction_plate_id() for x in u.get_sharing_resolved_topologies()}) < 2: continue
                d = g.DateLineWrapper(0.0)
                for r in d.wrap(u.get_resolved_geometry()):
                    P = [(x.get_longitude(), x.get_latitude()) for x in r.get_points()]
                    if len(P) > 1: L[k].append([round(float(v) * 10) for v in forenkla(P).ravel()])
        ut[t] = L; print(t, {k: len(v) for k, v in L.items()}, flush=True)
    json.dump(ut, open(f"{UT}/granser{('-' + sys.argv[3]) if len(sys.argv) > 3 else ''}.json", "w"), separators=(",", ":"))
