# Veracruz 3D

Atlas abierto en 3D de tres ciudades de Veracruz, hecho para [México 3D](https://github.com/CoyStan/mexico-3d): el Puerto de Veracruz con Boca del Río, Xalapa, y Córdoba con Fortín.

| Ciudad | Edificios | Monumentos |
|---|---|---|
| Puerto de Veracruz | 205,926 | San Juan de Ulúa, Faro Carranza, Catedral, Palacio Municipal, Baluarte de Santiago |
| Xalapa | 194,318 | Catedral, Palacio de Gobierno, Museo de Antropología |
| Córdoba | 120,187 | Catedral, Portal de Zevallos, Palacio Municipal |

- 11 monumentos modelados a mano, con giro de 360 grados, vista de cerca y datos con fuente
- Modo Manejar: auto en las tres ciudades y lancha en el puerto
- Capas de datos, buscador, recorrido guiado, y sol por hora y fecha

## Correrlo

```
npm install
npm run dev
npm run build        # sale en web/dist, sitio estático
npm run monumentos   # vuelve a generar los modelos
```

No usa claves ni servicios externos: los datos están en `datos/`, una carpeta por ciudad. La ciudad se elige arriba a la izquierda o con `?ciudad=veracruz`, `xalapa` o `cordoba`.

## Rehacer los datos

`pipeline/todo.sh veracruz` descarga y procesa todo a partir de `ciudades/veracruz.json`. Necesita tippecanoe, osmium-tool, gdal y pmtiles, y un entorno de Python en `.venv`.

## Qué es dato y qué es dibujo

La huella de los edificios, el relieve, la orilla, las calles y los nombres son datos. Las alturas tienen tres orígenes:

| Ciudad | OpenStreetMap | Estimación de satélite | Supuesta por tamaño |
|---|---|---|---|
| Puerto de Veracruz | 1,392 | 184,516 | 20,018 |
| Xalapa | 231 | 177,494 | 16,593 |
| Córdoba | 107 | 109,174 | 10,906 |

Colores, ventanas, especies de árbol, olas, barcos y nubes son dibujo. Los monumentos se modelaron con su planta y fotos públicas: su detalle es aproximado, y la ficha dice "aprox." cuando la altura es estimada. No sirve para calcular inundaciones, navegar ni construir.

## Créditos y licencias

Se basa en [Tampico 3D](https://github.com/manuelrdz16/tampico-3d), de manuelrdz16 (MIT): de ahí vienen el visor, el agua y el proceso de datos.

Código MIT. Modelos de monumentos CC BY 4.0. Los datos conservan sus términos: OpenStreetMap y Overture (ODbL y CDLA Permissive 2.0), Google Open Buildings (CC BY 4.0), Copernicus DEM y Sentinel-2, JRC Global Surface Water, ESA WorldCover (CC BY 4.0), Meta y WRI (CC BY 4.0). El detalle está en "Acerca de", dentro del mapa.
