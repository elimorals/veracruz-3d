"""P1.6  Sentinel-2 L2A (COG de Element 84 en AWS), sin claves. Elige solo las fechas con menos nubes SOBRE LA CIUDAD:
filtra por la nubosidad de la escena y luego mide nubes, sombras y vacíos de la clasificación SCL dentro del recuadro."""
import json
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import rasterio
from rasterio.transform import from_origin
from rasterio.vrt import WarpedVRT
from rasterio.warp import Resampling

import re
import urllib.request

from p1_comun import CFG, BBOX, MUNDO, TMP, malla_3857, teselas

B = "/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/"
D = TMP / "s2"
D.mkdir(exist_ok=True)
S3 = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/"


def lista(p):
    sal, tok = [], ""
    while True:
        u = S3 + "?list-type=2&delimiter=/&prefix=" + p + ("&continuation-token=" + urllib.request.quote(tok) if tok else "")
        x = urllib.request.urlopen(u, timeout=60).read().decode()
        sal += [q for q in re.findall(r"<Prefix>([^<]+/)</Prefix>", x) if q != p]
        m = re.search(r"<NextContinuationToken>([^<]+)<", x)
        if not m:
            return sal
        tok = m[1]


def ficha(e):
    n = e.rstrip("/").split("/")[-1]
    try:
        q = json.load(urllib.request.urlopen(S3 + e + n + ".json", timeout=60))["properties"]
    except Exception:
        return None
    return dict(id=n, pre=e, cc=q.get("eo:cloud_cover", 100), dt=(q.get("datetime") or "")[:10], boa=q.get("earthsearch:boa_offset_applied"))


def limpieza(r):
    from rasterio.warp import transform_bounds
    try:
        with rasterio.open(B + r["pre"] + "SCL.tif") as s:
            w = rasterio.windows.from_bounds(*transform_bounds(4326, s.crs, *BBOX), s.transform)
            a = s.read(1, window=w, out_shape=(300, 300), boundless=True, fill_value=0)
        return {**r, "mal": round(float(np.isin(a, (0, 1, 3, 8, 9, 10)).mean()), 4)}
    except Exception:
        return {**r, "mal": 1.0}


def inventario():
    f = TMP / "s2_inventario.json"
    if not f.exists():
        q = CFG["mgrs"][0]  # la tesela que cubre casi toda la ciudad manda en la elección de fechas
        with ThreadPoolExecutor(16) as ex:
            meses = [m for a in (2024, 2025, 2026) for m in lista(f"sentinel-s2-l2a-cogs/{q[:2]}/{q[2]}/{q[3:]}/{a}/")]
            r = [x for x in ex.map(ficha, [e for l in ex.map(lista, meses) for e in l]) if x and x["boa"]]
            r = sorted(r, key=lambda x: x["cc"])[:70]
            r = sorted(ex.map(limpieza, r), key=lambda x: x["mal"])
        f.write_text(json.dumps(r, indent=0))
    vistas, sal = set(), []
    for r in json.loads(f.read_text()):
        if r["dt"] not in vistas:
            vistas.add(r["dt"]); sal.append(r)
    return sal


def malla_z14():
    ts = list(teselas(BBOX, 14))
    x0, x1 = min(t[0] for t in ts), max(t[0] for t in ts) + 1
    y0, y1 = min(t[1] for t in ts), max(t[1] for t in ts) + 1
    l = MUNDO / 2 ** 14
    return from_origin(x0 * l - MUNDO / 2, MUNDO / 2 - y0 * l, l / 256, l / 256), (x1 - x0) * 256, (y1 - y0) * 256, (x0, y0)


INV = inventario()
FECHAS_SAT = sorted(r["dt"] for r in INV[:5])
FECHAS_COLOR = sorted(r["dt"] for r in INV[:9]) if CFG["costa"] else []
FECHAS_LLUVIAS = []


def escenas(fecha):
    """La escena elegida y, si la ciudad cruza a otra tesela MGRS, la del mismo día que completa el borde."""
    r = next(r for r in INV if r["dt"] == fecha)
    sal = [r]
    for q in CFG["mgrs"][1:]:
        a, m = int(fecha[:4]), int(fecha[5:7])
        p = f"sentinel-s2-l2a-cogs/{q[:2]}/{q[2]}/{q[3:]}/{a}/{m}/"
        sal += [dict(pre=e) for e in lista(p) if fecha.replace("-", "") in e]
    return sal


def baja(arg):
    juego, fecha, banda = arg
    r = D / f"{juego}_{fecha}_{banda}.tif"
    if r.exists():
        return
    t, w, h = malla_z14()[:3] if juego == "sat" else malla_3857(2048)[:3]
    sal = np.zeros((h, w), "u2")
    for e in escenas(fecha):
        with rasterio.open(B + e["pre"] + banda + ".tif") as s:
            rs = Resampling.nearest if banda == "SCL" else (Resampling.cubic if juego == "sat" else Resampling.average)
            with WarpedVRT(s, crs="EPSG:3857", transform=t, width=w, height=h, resampling=rs, nodata=0, warp_mem_limit=128) as v:
                a = v.read(1)
        sal = np.where(sal == 0, a, sal)
    with rasterio.open(r, "w", driver="GTiff", height=h, width=w, count=1, dtype="uint16", crs="EPSG:3857", transform=t,
                       compress="deflate", predictor=2, tiled=True) as d:
        d.write(sal, 1)
    print(juego, fecha, banda, f"{(sal > 0).mean():.3f}", flush=True)


if __name__ == "__main__":
    print([(r["dt"], r["cc"], r["mal"]) for r in INV[:9]])
    t = [("sat", f, b) for f in FECHAS_SAT for b in ("B02", "B03", "B04", "SCL")]
    t += [("color", f, b) for f in FECHAS_COLOR + [x for x in FECHAS_LLUVIAS if x not in FECHAS_COLOR] for b in ("B02", "B03", "B04", "B11", "SCL")]
    if len(sys.argv) > 1:
        t = [x for x in t if x[0] == sys.argv[1]]
    list(ThreadPoolExecutor(4).map(baja, t))
