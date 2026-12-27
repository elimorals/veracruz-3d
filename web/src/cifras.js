// Panel "En cifras": composición de la ciudad a partir de resumen.json y del censo.
import { json } from './datos.js';
import { esc, num, enlace } from './ficha.js';
import { PALETA } from './edificios.js';
import { CIUDAD } from './ciudad.js';
import { t } from './i18n/index.js';
// Censo de Población y Vivienda 2020, INEGI, consultado en DataMéxico: [habitantes, página]
const CENSO = {"Municipio de Veracruz": [607209, "https://www.economia.gob.mx/datamexico/es/profile/geo/30193"], "Boca del Río": [144550, "https://www.economia.gob.mx/datamexico/es/profile/geo/30028"], "Medellín": [95202, "https://www.economia.gob.mx/datamexico/es/profile/geo/30105"], "Alvarado": [57035, "https://www.economia.gob.mx/datamexico/es/profile/geo/alvarado"], "La Antigua": [28682, "https://www.economia.gob.mx/datamexico/es/profile/geo/30016"], "Manlio Fabio Altamirano": [23918, "https://www.economia.gob.mx/datamexico/es/profile/geo/30100"], "Xalapa": [488531, "https://www.economia.gob.mx/datamexico/es/profile/geo/xalapa"], "Coatepec": [93911, "https://www.economia.gob.mx/datamexico/es/profile/geo/30038"], "Banderilla": [25993, "https://www.economia.gob.mx/datamexico/es/profile/geo/30026"], "Emiliano Zapata": [85489, "https://www.economia.gob.mx/datamexico/es/profile/geo/30065"], "Tlalnelhuayocan": [19664, "https://www.economia.gob.mx/datamexico/es/profile/geo/30182"], "Córdoba": [204721, "https://www.economia.gob.mx/datamexico/es/profile/geo/30044"], "Fortín de las Flores": [66372, "https://www.economia.gob.mx/datamexico/es/profile/geo/30068"], "Amatlán de los Reyes": [46955, "https://www.economia.gob.mx/datamexico/es/profile/geo/30014"], "Yanga": [17902, "https://www.economia.gob.mx/datamexico/es/profile/geo/30196"]};
const CORTO = { 'Municipio de Veracruz': 'Veracruz', 'Medellín': 'Medellín de Bravo', 'Fortín de las Flores': 'Fortín' };
// Solo se ve completa la mancha urbana; estos municipios sí caben enteros en el mapa
const ENTEROS = ['Boca del Río'];
const barras = (l, total, color) => { const m = Math.max(...l.map(x => x[1]), 1); return `<ul class="barras">${l.map(([n, v, c], i) => `<li><span>${esc(n)}</span><i><b style="width:${Math.max(.8, v / m * 100).toFixed(1)}%;background:${c ?? color?.[i] ?? '#2f7f95'}"></b></i><em>${num(v)}${total ? ` <small>${v && v / total < .001 ? '&lt;0.1' : num(v / total * 100, v / total < .1 ? 1 : 0)} %</small>` : ''}</em></li>`).join('')}</ul>`; };
let datos = null;
export async function cifras(caja, elegido = 'zona') {
  datos ??= await json('resumen.json'); if (!datos) { caja.innerHTML = `<p class="nota">${esc(t('stats.unavailable'))}</p>`; return; }
  const M = datos.municipios ?? {}, nombres = Object.keys(M).sort((a, b) => M[b].edificios - M[a].edificios), d = elegido === 'zona' ? datos.total : M[elegido], n = d.edificios, h = d.por_altura, o = d.altura_origen, a = d.aparicion, c = d.cobertura_km2, u = d.usos, ce = CENSO[elegido], s = d.superficie_en_el_area_km2, parcial = elegido !== 'zona' && !ENTEROS.includes(elegido);
  const anios = ['2017', '2018', '2019', '2020', '2021', '2022', '2023'], mA = Math.max(...anios.map(k => a[k] ?? 0), 1);
  const USO = { vivienda: t('use.1'), comercio: t('use.2'), industria: t('use.3'), educacion: t('use.4'), salud: t('use.5'), culto: t('use.6'), gobierno_cultura: t('use.7'), hotel: t('use.8'), tanque: t('use.9'), oficina: t('use.10') };
  const CU = { vivienda: 1, comercio: 2, industria: 3, educacion: 4, salud: 5, culto: 6, gobierno_cultura: 7, hotel: 8, tanque: 9, oficina: 10 };
  const COB = [
    ['agua', t('cover.agua'), '#4b8fa6'], ['pastizal', t('cover.pastizal'), '#c8cf7a'],
    ['arbolado', t('cover.arbolado'), '#4f8a4b'], ['construido', t('cover.construido'), '#c9694f'],
    ['cultivo', t('cover.cultivo'), '#d9a55b'], ['manglar', t('cover.manglar'), '#2f7f66'],
    ['humedal_herbaceo', t('cover.humedal'), '#8fbfae'], ['suelo_desnudo', t('cover.suelo_desnudo'), '#c9bfae'],
  ].filter(k => c?.[k[0]] > .05), suma = COB.reduce((q, k) => q + c[k[0]], 0);
  const censusNote = ce ? esc(t('stats.census_note', { link: '__LINK__' })).replace('__LINK__', enlace(ce[1], t('stats.census_link'))) : '';
  caja.innerHTML = `<label class="nota" for="mun">${esc(t('stats.zone'))}</label><select id="mun" class="campo"><option value="zona">${esc(t('stats.all_map'))}</option>${nombres.map(x => `<option value="${x}"${x === elegido ? ' selected' : ''}>${esc(CORTO[x] ?? x)}</option>`).join('')}</select>${parcial ? `<p class="nota" style="margin-top:6px">${esc(t(ce ? 'stats.partial_with_census' : 'stats.partial_no_census'))}</p>` : ''}
<dl class="cifras"><div><dt>${esc(t('stats.footprints'))}</dt><dd>${num(n)}</dd></div><div><dt>${esc(t(ce ? 'stats.inhabitants_census' : 'stats.inhabitants_satellite'))}</dt><dd>${num(ce ? ce[0] : Math.round(d.poblacion_estimada_hrsl / 1000) * 1000)}</dd></div><div><dt>${esc(t('stats.streets'))}</dt><dd>${esc(t('unit.km', { n: num(d.calles_km_total_vehicular) }))}</dd></div>${CIUDAD.costa ? `<div><dt>${esc(t('stats.low_land'))}</dt><dd>${esc(t('unit.sq_km', { n: num(d.relieve.tierra_bajo_2m_km2) }))}</dd></div>` : `<div><dt>${esc(t('stats.median_elevation'))}</dt><dd>${esc(t('unit.meters', { n: num(d.relieve.elevacion_m['50']) }))}</dd></div>`}</dl>
${ce ? `<p class="nota">${censusNote}</p>` : ''}
<h3>${esc(t('stats.heights_heading'))}</h3>${barras([[t('stats.height_up_to_4'), h.hasta_4_m], [t('stats.height_4_7'), h['4_a_7_m']], [t('stats.height_7_10'), h['7_a_10_m']], [t('stats.height_10_20'), h['10_a_20_m']], [t('stats.height_over_20'), h.mas_de_20_m]], h.hasta_4_m + h['4_a_7_m'] + h['7_a_10_m'] + h['10_a_20_m'] + h.mas_de_20_m, ['#e3bf85', '#dd9a5c', '#d06a48', '#a93a45', '#5b2550'])}<p class="nota">${esc(t('stats.heights_note', { assumed: num(o.supuesta), osm: num(o.osm), sat: num(o.satelite) }))}</p>
<h3>${esc(t('stats.yearly_heading'))}</h3><div class="columnas" role="img" aria-label="${anios.map(k => `${k}: ${num(a[k] ?? 0)}`).join(', ')}">${anios.map(k => `<div><em>${num(a[k] ?? 0)}</em><b style="height:${((a[k] ?? 0) / mA * 84).toFixed(0)}px"></b><span>${k}</span></div>`).join('')}</div><p class="nota">${esc(t('stats.yearly_note', { before: num(a['2016_o_antes']), unclear: num(a.sin_senal) }))}</p>
<h3>${esc(t('stats.known_use_heading'))}</h3>${barras(Object.entries(u).filter(([k, v]) => USO[k] && v).sort((x, y) => y[1] - x[1]).map(([k, v]) => [USO[k], v, PALETA.uso[CU[k]]]))}<p class="nota">${esc(t('stats.known_use_note', { pct: num(u.sin_dato / n * 100) }))}</p>
<h3>${esc(t('stats.land_cover_heading'))}</h3><div class="franja">${COB.sort((x, y) => c[y[0]] - c[x[0]]).map(([k, lbl, q]) => `<b style="flex:${c[k]};background:${q}" title="${esc(lbl)}"></b>`).join('')}</div><ul class="claves">${COB.map(([k, lbl, q]) => `<li><i style="background:${q}"></i>${esc(lbl)} <b>${esc(t('unit.percent', { n: num(c[k] / suma * 100) }))}</b></li>`).join('')}</ul><p class="nota">${esc(t('stats.land_cover_note', { area: num(s) }))}</p>
<p class="nota" style="margin-top:14px">${esc(t('stats.sources_note'))}</p>`;
  caja.querySelector('#mun').addEventListener('change', e => { cifras(caja, e.target.value).then(() => caja.querySelector('#mun')?.focus()); });
}
