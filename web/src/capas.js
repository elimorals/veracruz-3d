// Capas temáticas: qué se enciende, su leyenda, su fuente y su fecha.
import { hay, json } from './datos.js';
import { PALETA, MODOS } from './edificios.js';
import { RAMPA_RELIEVE } from './estilo.js';
import { CIUDAD } from './ciudad.js';
import { t, getLocale } from './i18n/index.js';

export const usoTexto = i => t(`use.${i}`);
export const USOS = Array.from({ length: 11 }, (_, i) => usoTexto(i));
const cel = () => hay('celdas.pmtiles');

export const CAPAS = [
  { id: 'ciudad', icono: 'ciudad', modo: 'ciudad' },
  { id: 'altura', icono: 'altura', modo: 'altura', rampa: true },
  { id: 'crecimiento', icono: 'crecimiento', modo: 'crecimiento', capas: ['capa-crecimiento'] },
  { id: 'uso', icono: 'uso', modo: 'uso' },
  { id: 'poblacion', icono: 'poblacion', modo: 'maqueta', capas: ['capa-poblacion'], pide: cel, rampa: true },
  { id: 'relieve', icono: 'relieve', modo: 'maqueta', capas: ['capa-elevacion'], pide: cel, rampa: true },
  { id: 'agua', icono: 'agua', modo: 'maqueta', capas: ['capa-agua_historica'], pide: () => hay('agua_historica.pmtiles'), sinAgua3D: true, rampa: true },
  { id: 'cobertura', icono: 'cobertura', modo: 'maqueta', capas: ['capa-cobertura'], pide: () => hay('cobertura.pmtiles'), sinAgua3D: true },
  { id: 'servicios', icono: 'servicios', modo: 'maqueta', capas: ['servicios', 'nombre-servicios'], pide: () => hay('servicios.json') },
  { id: 'puerto', icono: 'puerto', modo: 'uso', resalta: ['puerto', 'industria'] },
];

export function infoCapa(c) {
  const id = typeof c === 'string' ? c : c.id;
  const base = CAPAS.find(x => x.id === id) ?? CAPAS[0];
  const suf = CIUDAD.costa ? '_coast' : '_inland';
  const nombre = (id === 'relieve' || id === 'puerto') ? t(`layer.${id}.name${suf}`) : t(`layer.${id}.name`);
  const texto = (id === 'relieve' || id === 'puerto') ? t(`layer.${id}.text${suf}`) : t(`layer.${id}.text`);
  const fuente = t(`layer.${id}.source`);
  const fecha = t(`layer.${id}.date`);
  let leyenda;
  if (id === 'altura') {
    const labels = [t('layer.altura.leg_0'), t('unit.meters', { n: 6 }), t('unit.meters', { n: 10 }), t('unit.meters', { n: 16 }), t('unit.meters', { n: 28 }), t('layer.altura.leg_5')];
    leyenda = PALETA.altura.map((col, i) => [col, labels[i]]);
  } else if (id === 'crecimiento') {
    leyenda = [...PALETA.crecimiento.map((col, i) => [col, i ? String(2016 + i) : t('layer.crecimiento.leg_2016')]), ['#c4c5c5', t('layer.crecimiento.leg_no_signal')]];
  } else if (id === 'uso') {
    leyenda = PALETA.uso.map((col, i) => [col, usoTexto(i)]);
  } else if (id === 'poblacion') {
    leyenda = [['#fbe9c4', '1'], ['#f6c177', '40'], ['#ea8551', '90'], ['#c94b4b', '160'], ['#7d2a5c', t('layer.poblacion.leg_max')]];
  } else if (id === 'relieve') {
    const loc = getLocale();
    leyenda = RAMPA_RELIEVE.map(([m, col]) => [col, t('unit.meters', { n: m.toLocaleString(loc) })]);
  } else if (id === 'agua') {
    leyenda = [['#f3dfb8', t('layer.agua.leg_start')], ['#f0b26b', ''], ['#dd7d6a', ''], ['#9a6fa8', t('layer.agua.leg_mid')], ['#4a78b5', ''], ['#17627f', ''], ['#0b4a5e', t('layer.agua.leg_end')]];
  } else if (id === 'cobertura') {
    leyenda = [
      ['#2f6b4a', t('cover.arbolado')], ['#9a9a5b', t('cover.matorral')], ['#b9c77a', t('cover.pastizal')],
      ['#e2b866', t('cover.cultivo')], ['#c8553d', t('cover.construido')], ['#e8dcc3', t('cover.suelo_desnudo')],
      ['#2f7f95', t('cover.agua')], ['#5fae9b', t('cover.humedal')], ['#1f8a70', t('cover.manglar')],
    ];
  } else if (id === 'servicios') {
    leyenda = [
      ['#d1495b', t('service.salud')], ['#2b7a9b', t('service.educacion')],
      ['#c98a1b', t('service.cultura')], ['#6a5a8c', t('service.transporte')],
    ];
  } else if (id === 'puerto') {
    leyenda = [
      ['#c9b6d6', t('layer.puerto.leg_industrial')],
      ...(CIUDAD.costa ? [['#f0a98e', t('layer.puerto.leg_port')]] : []),
      ['#7a6a8a', t('layer.puerto.leg_warehouse')], ['#8a8f98', t('layer.puerto.leg_tank')],
    ];
  }
  return { ...base, nombre, texto, fuente, fecha, leyenda };
}

export const porId = id => CAPAS.find(c => c.id === id) ?? CAPAS[0];
const TODAS = [...new Set(CAPAS.flatMap(c => c.capas ?? []))]; let serviciosCargados = false;
export async function encender(id, { mapa, edificios, agua, suelo }) {
  const c = porId(id); edificios.modo = MODOS[c.modo]; for (const k of TODAS) if (mapa.getLayer(k)) mapa.setLayoutProperty(k, 'visibility', c.capas?.includes(k) ? 'visible' : 'none'); agua?.oculta(!!c.sinAgua3D); if (mapa.getLayer('agua')) mapa.setLayoutProperty('agua', 'visibility', c.sinAgua3D ? 'none' : 'visible');
  if (mapa.getLayer('suelo-amplio')) mapa.setPaintProperty('suelo-amplio', 'fill-color', c.resalta ? ['match', ['get', 'tipo'], 'industria', '#c9b6d6', 'puerto', '#f0a98e', '#eee9de'] : ['match', ['get', 'tipo'], ...Object.entries(suelo).flat(), '#eee9de']);
  if (id === 'servicios' && !serviciosCargados) { serviciosCargados = true; const l = await json('servicios.json', []); mapa.getSource('servicios').setData({ type: 'FeatureCollection', features: (Array.isArray(l) ? l : l.puntos ?? []).map(([t, n, x, y]) => ({ type: 'Feature', properties: { t, n }, geometry: { type: 'Point', coordinates: [x, y] } })) }); }
  return infoCapa(c);
}
