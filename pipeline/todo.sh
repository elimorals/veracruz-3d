#!/bin/sh
# Rehace todos los datos de una ciudad. Uso: pipeline/todo.sh veracruz
set -e; cd "$(dirname "$0")"; export CIUDAD=$1 PYTHONWARNINGS=ignore GDAL_CACHEMAX=256; PY=../.venv/bin/python
./descarga_overture.sh $1
mkdir -p ../trabajo/$1/tmp_p1 ../trabajo/$1/tmp_p2 ../trabajo/$1/obt ../datos/$1
costa=$($PY -c "import json;print(int(json.load(open('../ciudades/$1.json'))['costa']))")
p() { echo "== $1 $(date +%T)"; $PY "$@"; }
p p1_02_descarga_glo30.py; p p1_03_descarga_cobertura_jrc.py; p p1_04_dem.py; p p1_05_relieve_pmtiles.py
p p1_06_descarga_sentinel.py; p p1_10_satelite.py; p p1_11_agua_historica_cobertura.py
if [ "$costa" = 1 ]; then p p1_07_agua_campo.py; p p1_09_agua_color.py; p p1_12_agua_json_estadisticas.py; fi
p p2_01_openbuildings.py; p p2_02_huellas.py; p p2_03_muestreo.py; rm -f ../trabajo/$1/tmp_p2/color.npy
p p2_04_atributos.py; p p2_09_color.py; p p2_04_atributos.py; p p2_05_edificios_teselas.py
p p2_06_agua.py; p p2_07_base.py; p p2_08_arboles.py; p p2_10_celdas.py; p p2_11_resumen.py; echo "LISTO $1"
