"""P1.4  Relieve acondicionado -> trabajo/<ciudad>/dem.tif

Base: Copernicus GLO-30, un modelo de SUPERFICIE. Se resta el sesgo por edificios y arbolado con los coeficientes que
Tampico 3D ajustó contra LiDAR del INEGI (no se volvieron a calibrar aquí) y se sigue la pendiente con una regresión local.
En la costa el agua baja a -2 m. Tierra adentro se resta `datum`, una altitud base guardada en ciudades/<ciudad>.json,
porque el visor trabaja cerca de cero; la altitud real es la del modelo más `datum`."""
import json

import numpy as np
import rasterio
import shapely
from rasterio.enums import MergeAlg
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject
from scipy import ndimage as nd

from p1_comun import CFG, CIUDAD, COSTA, RAIZ, BBOX, CRUDO, DEM, TMP, agua_poligonos

AGUA = -2.0
M = 0.03
rng = np.random.default_rng(7)

# --- malla de trabajo: 1" (nativa de GLO-30) ---
with rasterio.open(TMP / "glo30.tif") as s:
    w = rasterio.windows.from_bounds(BBOX[0] - M, BBOX[1] - M, BBOX[2] + M, BBOX[3] + M, s.transform).round_offsets().round_lengths()
    Z = s.read(1, window=w).astype("f4")
    T = s.window_transform(w)
H, W = Z.shape
DX, DY = 30.92 * np.cos(np.radians(CFG["centro"][1])), 30.75


def a_malla(ruta, res, arr=None, t0=None, crs=None):
    d = np.full((H, W), np.nan, "f4")
    if arr is None:
        with rasterio.open(ruta) as s:
            reproject(rasterio.band(s, 1), d, dst_transform=T, dst_crs=4326, resampling=res, dst_nodata=np.nan)
    else:
        reproject(arr, d, src_transform=t0, src_crs=crs, dst_transform=T, dst_crs=4326, resampling=res, dst_nodata=np.nan)
    return d


# --- fracciones por pixel ---
def fraccion_construida():
    r = TMP / "frac_edificios.npy"
    if r.exists():
        return np.load(r)
    import pyarrow.parquet as pq
    g = shapely.from_wkb(pq.read_table(CRUDO / "building.parquet", columns=["geometry"])["geometry"].to_pylist())
    k = 6  # submuestras por lado, ~5 m
    t = T * rasterio.Affine.scale(1 / k)
    a = rasterize(((x, 1) for x in g), (H * k, W * k), transform=t, dtype="uint8", merge_alg=MergeAlg.replace)
    f = a.reshape(H, k, W, k).mean((1, 3)).astype("f4")
    np.save(r, f)
    return f


BF = fraccion_construida()
with rasterio.open(TMP / "worldcover.tif") as s:
    wc, twc = s.read(1), s.transform
ARB = np.nan_to_num(a_malla(None, Resampling.average, np.isin(wc, (10,)).astype("f4"), twc, 4326))
MAN = np.nan_to_num(a_malla(None, Resampling.average, (wc == 95).astype("f4"), twc, 4326))
URB = np.nan_to_num(a_malla(None, Resampling.average, (wc == 50).astype("f4"), twc, 4326))

from pyproj import Transformer
tr = Transformer.from_crs(3857, 4326, always_xy=True)
agua = agua_poligonos(margen=0.05)
agua = [shapely.transform(p, lambda c: np.column_stack(tr.transform(c[:, 0], c[:, 1]))) for p, _, _ in agua]
k = 3
ag3 = rasterize(((g, 1) for g in agua), (H * k, W * k), transform=T * rasterio.Affine.scale(1 / k), dtype="uint8")
FA = ag3.reshape(H, k, W, k).mean((1, 3))
TIERRA = FA < 0.5

# --- regresión local lineal asimétrica ---
def local_lineal(z, w0, sigma, vueltas=6, tau=0.8, piso=0.03):
    """Plano local por mínimos cuadrados ponderados con núcleo gaussiano.
    Los residuos positivos (techos, copas) pierden peso; los bajos lo conservan."""
    yy, xx = np.mgrid[0:H, 0:W].astype("f8")
    xx, yy = (xx - W / 2) * DX / 1000, (yy - H / 2) * DY / 1000
    sg = (sigma / DY, sigma / DX)
    G = lambda a: nd.gaussian_filter(a, sg, truncate=3)
    w = w0.copy()
    for _ in range(vueltas):
        s0 = G(w) + 1e-6
        mx, my, mz = G(w * xx) / s0, G(w * yy) / s0, G(w * z) / s0
        cxx, cyy, cxy = G(w * xx * xx) / s0 - mx * mx + 1e-6, G(w * yy * yy) / s0 - my * my + 1e-6, G(w * xx * yy) / s0 - mx * my
        cxz, cyz = G(w * xx * z) / s0 - mx * mz, G(w * yy * z) / s0 - my * mz
        det = np.maximum(cxx * cyy - cxy ** 2, 1e-9)
        bx, by = (cxz * cyy - cyz * cxy) / det, (cyz * cxx - cxz * cxy) / det
        f = mz + bx * (xx - mx) + by * (yy - my)
        r = z - f
        w = w0 * np.where(r > 0, np.exp(-np.clip(np.nan_to_num(r), 0, 40) / tau) + piso, 1.0)
    return f.astype("f4")


def acondicionar(p, zona=None):
    b_ed, b_ar, b_ma, sigma, tau = p
    z = Z - b_ed * BF - b_ar * ARB - b_ma * MAN
    w0 = np.where(TIERRA, np.maximum(1 - BF, .15) ** 2 * (1 - .8 * np.minimum(ARB + MAN, 1)), 0).astype("f4")
    fuerte = local_lineal(z, w0, sigma, tau=tau)
    suave = local_lineal(z, np.where(TIERRA, 1, 0).astype("f4"), 22, vueltas=1)
    # Cuánto filtro: según lo construido y arbolado alrededor
    m = nd.gaussian_filter(np.clip(BF * 4 + ARB * .3 + URB * .6, 0, 1), 1.5)
    m = np.clip(m * 1.3, 0, 1)
    return fuerte * m + suave * (1 - m)


def suave01(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def rellenar(a, malo):
    """Extiende el valor del pixel bueno más cercano sobre `malo`."""
    i = nd.distance_transform_edt(malo, return_distances=False, return_indices=True)
    return a[tuple(i)]


if __name__ == "__main__":
    S = acondicionar((1.73, .32, 0, 45, 1.0)).astype("f4")
    S = rellenar(S, ~TIERRA)
    calidad = {}
    if not COSTA:
        # en laderas fuertes el filtro no debe apartarse mucho del dato
        S = np.clip(S, Z - 12, Z + 3)
        i0, i1 = int((BBOX[3] - T.f) / T.e), int((BBOX[1] - T.f) / T.e)
        j0, j1 = int((BBOX[0] - T.c) / T.a), int((BBOX[2] - T.c) / T.a)
        datum = int(np.floor(S[i0:i1, j0:j1].min() / 10) * 10) - 10
        S = S - datum; Z = Z - datum
        CFG["datum"] = datum; (RAIZ / "ciudades" / f"{CIUDAD}.json").write_text(json.dumps(CFG, ensure_ascii=False, indent=1) + "\n")
    # --- salida a 1/3" (~10 m) ---
    k3 = 3
    To = T * rasterio.Affine.scale(1 / k3)
    F = nd.zoom(S, k3, order=3, mode="nearest", grid_mode=True).astype("f4")
    # Agua: cada polígono se clasifica por la altura de su superficie en GLO-30
    baja, alta, elevadas = [], [], []
    for (g, (_, cl, no)) in zip(agua, agua_poligonos(margen=0.05)):
        b = g.bounds
        r0, r1 = int((b[3] - T.f) / T.e) - 1, int((b[1] - T.f) / T.e) + 2
        c0, c1 = int((b[0] - T.c) / T.a) - 1, int((b[2] - T.c) / T.a) + 2
        r0, c0, r1, c1 = max(r0, 0), max(c0, 0), min(r1, H), min(c1, W)
        if r1 <= r0 or c1 <= c0:
            continue
        mm = rasterize([(g, 1)], (r1 - r0, c1 - c0), transform=T * rasterio.Affine.translation(c0, r0), all_touched=True, dtype="uint8") > 0
        if not mm.any():
            continue
        nivel = float(np.percentile(Z[r0:r1, c0:c1][mm], 30))
        if not COSTA or nivel > 2.5 and cl not in ("ocean", "river", "lagoon"):
            alta.append((g, nivel))
            ct = g.representative_point()
            elevadas.append(dict(lon=round(ct.x, 5), lat=round(ct.y, 5), nivel_m=round(nivel, 1), clase=cl, nombre=no,
                                 ha=round(g.area * 111320 * 105100 / 1e4, 2)))
        else:
            baja.append(g)
    forma = (H * k3, W * k3)
    mb = (rasterize(((g, 1) for g in baja), forma, transform=To, dtype="uint8") > 0) if baja else np.zeros(forma, bool)
    # Orilla: el terreno bajo baja hacia el agua, sin flotar; las lomas y cantiles se respetan
    d = nd.distance_transform_edt(~mb, sampling=(DY / k3, DX / k3)).astype("f4")
    F = np.maximum(F, 0.4)
    tope = 0.8 + 0.06 * d
    peso = 1 - suave01(F, 4.5, 7)
    if COSTA: F = np.where((F > tope) & (d < 80), F * (1 - peso) + tope * peso, F)
    for g, nivel in alta:  # jagüeyes y presas sobre terreno alto: lámina plana a su altura real
        if not COSTA and g.area * 1.17e10 > 4e5: continue
        mm = rasterize([(g, 1)], forma, transform=To, dtype="uint8") > 0
        F[mm] = nivel
    if COSTA: F[mb] = AGUA
    with rasterio.open(DEM, "w", driver="GTiff", height=forma[0], width=forma[1], count=1, dtype="float32", crs=4326,
                       transform=To, compress="deflate", predictor=3, tiled=True) as s:
        s.write(F.astype("f4"), 1)
        s.update_tags(fuente="Copernicus GLO-30 acondicionado; agua OSM/Overture a -2 m", unidades="m EGM2008")
    calidad["agua_elevada"] = elevadas
    (TMP / "dem_calidad.json").write_text(json.dumps(calidad, indent=1, ensure_ascii=False))
    print(json.dumps({q: v for q, v in calidad.items() if q != "agua_elevada"}, ensure_ascii=False))
    print(len(elevadas), "cuerpos elevados,", sum(e["ha"] for e in elevadas), "ha;", forma, F.min(), F.max())
