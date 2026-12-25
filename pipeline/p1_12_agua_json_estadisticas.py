"""P1.12  agua.json, estadísticas del relieve por municipio y del agua."""
import json

import numpy as np
import pyarrow.parquet as pq
import rasterio
import shapely
from rasterio.features import rasterize

from p1_comun import BBOX, CENTRO, CRUDO, DEM, SALIDA, TMP, bbox_merc

J = lambda n: json.loads((TMP / f"{n}.json").read_text())
campo, color, cal = J("campo"), J("agua_color"), J("dem_calidad")
from p1_06_descarga_sentinel import FECHAS_SAT

ft = campo["f_tope_m"]
agua = {
    "version": 1,
    "bbox": list(bbox_merc()), "bbox_nota": "[x0, y0, x1, y1] Mercator normalizado 0..1, y0 = norte. u=(x-x0)/(x1-x0), v=(y-y0)/(y1-y0) con v=0 en la primera fila de la imagen.",
    "bbox_lonlat": list(BBOX), "centro": list(CENTRO),
    "campo": {"archivo": "agua_campo.png", "ancho": campo["ancho"], "alto": campo["alto"], "metros_por_pixel": campo["m_por_pixel"],
              "carga": "Usar premultiplyAlpha 'none' (createImageBitmap) y colorSpace lineal: G y B siguen ~100 m tierra adentro con A = 0. Filtro lineal, sin mipmaps en R.",
              "R": "distancia a la orilla en metros reales (0..255, satura); rompeolas cuentan como orilla",
              "G": "sqrt(F/F_tope), F = alcance eficaz del viento del ESE", "B": "sqrt(F/F_tope), viento del norte", "A": "fracción de agua",
              "f_tope_m": ft, "recuperar": "F = f_tope_m * (valor/255)^2"},
    "viento": {"brisa": {"viene_de_grados": 110, "ms_sugerido": 6, "canal": "G"}, "norte": {"viene_de_grados": 5, "ms_sugerido": 14, "canal": "B"},
               "calma": {"viene_de_grados": 110, "ms_sugerido": 2, "canal": "G"},
               "nota": "Los rumbos definen los canales. Las rapideces son valores de escena sugeridos, no mediciones."},
    "oleaje": {"nota": "Oleaje limitado por alcance (JONSWAP), agua honda; en la orilla la profundidad manda más.",
               "Hs_m": "0.0016 * sqrt(g*F/U^2) * U^2/g", "Tp_s": "0.286 * (g*F/U^2)^(1/3) * U/g", "g": 9.81},
    "color": {"archivo": "agua_color.webp", "ancho": 1024, "alto": round(campo["alto"] / 2), "espacio": "sRGB",
              "formula": f"sRGB(reflectancia * {color['ganancia']}); para volver a reflectancia: lineal / {color['ganancia']}", **color},
    "agua_elevada": {"nota": "Cuerpos a más de 2.5 m de altura: el relieve NO baja a -2 ahí; el agua 3D a y=0 quedaría enterrada. Dibujarlos en 2D.", "cuerpos": cal["agua_elevada"]},
    "satelite": {"fechas": FECHAS_SAT},
    "fuentes": ["Overture Maps / © colaboradores de OpenStreetMap (ODbL)", "Contiene datos Copernicus Sentinel-2 modificados 2024-2026",
                "Copernicus DEM GLO-30 © DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018"],
}
(SALIDA / "agua.json").write_text(json.dumps(agua, ensure_ascii=False, indent=1))

