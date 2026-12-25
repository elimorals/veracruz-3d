#!/usr/bin/env python3
"""P2-06. Agua limpia y sin encimes: trabajo/<ciudad>/tmp_p2/agua.parquet. Fuente: Overture water (OpenStreetMap).
Prioridad: mar > rio > laguna > canal > estanque. Los arroyos que OSM trae como línea se vuelven franjas de ancho SUPUESTO."""
from p2_comun import *
import pyarrow as pa
CB = shapely.box(BBOX[0]-.015, BBOX[1]-.015, BBOX[2]+.015, BBOX[3]+.015)
def geo_u(x): return a_utm(shapely.make_valid(shapely.from_wkb(x['geometry'])).intersection(CB))
P = []; L = []
for x in lee('water').to_pylist():
    g = geo_u(x)
    if g.is_empty: continue
    n, c, s = nombre(x), x['class'], x['subtype']
    if 'Line' in g.geom_type or g.geom_type == 'GeometryCollection' and not partes(g): L.append((g, s, c, n, x.get('level') or 0)); continue
    if c in ('swimming_pool', 'fountain') or g.area < 60 or (n or '').lower().startswith(('alberca', 'chapot')): continue
    lo, la = shapely.centroid(a_geo(g)).coords[0]
    if s == 'ocean': t, n = 'mar', 'Golfo de México'
    elif s == 'river': t = 'rio'
    elif c == 'canal': t = 'canal'
    elif c in ('pond', 'reservoir', 'basin') and g.area < 40000: t = 'estanque'
    elif s == 'stream': t = 'canal'
    else: t = 'laguna'
    P.append([t, n, g])
isl = [geo_u(x) for x in lee('land').to_pylist() if x['class'] in ('islet', 'island')]; isl = shapely.union_all([i for i in isl if not i.is_empty and 'Polygon' in i.geom_type])
# franjas de canal
cub = shapely.union_all([p[2] for p in P]) if P else shapely.Polygon()
for g, s, c, n, niv in L:
    if niv < 0: continue
    r = g.difference(cub)
    if r.length < 40: continue
    w = {'canal': 4, 'drain': 2, 'stream': 2, 'river': 6}.get(c, 2); P.append(['canal' if c != 'river' else 'rio', n, r.buffer(w, cap_style='flat')])
ORD = ['mar', 'rio', 'laguna', 'canal', 'estanque']; sal = []; prev = shapely.Polygon()
for t in ORD:
    por = {}
    for q, n, g in P:
        if q == t: por.setdefault(n, []).append(g)
    for n in sorted(por, key=lambda k: -shapely.area(shapely.union_all(por[k])) if k else 1):
        u = shapely.union_all(por[n], grid_size=.05).difference(isl, grid_size=.05)
        # tapa rendijas de menos de 3 m entre polígonos vecinos y con lo ya puesto
        u = shapely.union_all([u, u.union(prev.intersection(u.buffer(20)), grid_size=.05).buffer(1.5, join_style='mitre').buffer(-1.5, join_style='mitre')], grid_size=.05).difference(isl).difference(prev, grid_size=.05)
        for p in partes(u):
            if p.area < 60: continue
            p = shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > 30]); sal.append((t, n, p))
        prev = shapely.union_all([prev, u], grid_size=.05)
sal = [(t, n, shapely.simplify(p, .3)) for t, n, p in sal]
g = [s[2] for s in sal]; ar = np.array([p.area for p in g]); tr = shapely.STRtree(g); a, b = tr.query(g, 'intersects'); m = a < b
print('encimes m2', shapely.area(shapely.intersection(np.array(g)[a[m]], np.array(g)[b[m]])).sum())
for t in ORD: print(t, round(sum(p.area for q, n, p in sal if q == t)/1e6, 3), 'km2', sum(q == t for q, _, _ in sal), {n for q, n, _ in sal if q == t})
pq.write_table(pa.table(dict(tipo=[s[0] for s in sal], nombre=[s[1] for s in sal], wkb=list(shapely.to_wkb(a_geo(np.array(g)))))), TMP+'agua.parquet')
