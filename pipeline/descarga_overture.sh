#!/bin/sh
# Baja los temas de Overture que usa el atlas, con un pequeño margen. Uso: descarga_overture.sh <ciudad>
set -e; cd "$(dirname "$0")/.."; C=$1; D=trabajo/$C/raw; mkdir -p "$D"
B=$(.venv/bin/python -c "import json;b=json.load(open('ciudades/$C.json'))['bbox'];m=.16 if json.load(open('ciudades/$C.json'))['costa'] else .03;print(','.join(str(round(v,4)) for v in (b[0]-m,b[1]-m,b[2]+m,b[3]+m)))")
E=$(.venv/bin/python -c "import json;b=json.load(open('ciudades/$C.json'))['bbox'];print(','.join(map(str,b)))")
for t in building place water land land_use infrastructure segment division division_area; do
  [ -s "$D/$t.parquet" ] && continue
  case $t in water|land|infrastructure|division_area) b=$B;; *) b=$E;; esac
  .venv/bin/overturemaps download --bbox="$b" -f geoparquet --type=$t -o "$D/$t.tmp" && mv "$D/$t.tmp" "$D/$t.parquet"; echo "$C $t $(du -h "$D/$t.parquet" | cut -f1)"
done
