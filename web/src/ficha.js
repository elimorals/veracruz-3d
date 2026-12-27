// Tarjetas de detalle: monumento, edificio o punto buscado.
import { icono } from './iconos.js';
import { usoTexto } from './capas.js';
import { t, getLocale, tSite, tPlaceType, tMon } from './i18n/index.js';

export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const num = (n, d = 0) => Number(n).toLocaleString(getLocale(), { maximumFractionDigits: d });
const seguro = u => /^https?:\/\//.test(u ?? '') ? u : null;
export const enlace = (u, tLabel) => seguro(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(tLabel)}</a>` : esc(tLabel);
export const dominio = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return t('card.source_fallback'); } };
const cabeza = titulo => `<div class="cabeza"><h2>${esc(titulo)}</h2><button type="button" class="cerrar" data-cerrar aria-label="${esc(t('aria.close'))}">${icono('cerrar')}</button></div>`;
const anio = f => f.anio_texto ? tMon(f.id, 'anio_texto', f.anio_texto) : f.anio;
const cita = o => ` <span class="cita">${enlace(o.fuente, tSite(o.sitio))}</span>`;

export function deMonumento(f) {
  const est = f.altura_tipo !== 'publicada';
  const nombre = tMon(f.id, 'nombre', f.nombre);
  const frase = tMon(f.id, 'frase', f.frase);
  const medidaHtml = f.medida ? `<dt>${esc(tMon(f.id, 'medida.t', f.medida.t))}</dt><dd>${esc(tMon(f.id, 'medida.v', f.medida.v))}</dd>` : '';
  const alturaStr = est ? t('unit.meters_approx', { n: num(f.altura_m, 1) }) : t('unit.meters', { n: num(f.altura_m, 1) });
  const notaAltura = est
    ? esc(t('card.height_estimated_note')) + ' '
    : esc(t('card.height_published_note', { source: '__SRC__' })).replace('__SRC__', enlace(f.altura_fuente, dominio(f.altura_fuente))) + ' ';
  const notaFrase = esc(t('card.phrase_source_note', { source: '__SRC__' })).replace('__SRC__', enlace(f.fuente_frase, dominio(f.fuente_frase)));

  return cabeza(nombre) +
    `<p class="frase">${esc(frase)}</p>` +
    `<dl class="datos"><dt>${esc(t('card.year'))}</dt><dd>${esc(anio(f))}</dd>${medidaHtml}<dt>${esc(t('card.height'))}</dt><dd>${esc(alturaStr)}</dd></dl>` +
    `<div class="acciones"><button type="button" class="boton claro" data-giro aria-pressed="false">${icono('giro')}${esc(t('card.rotate_360'))}</button><button type="button" class="boton claro" data-cerca="${f.id}">${icono('lupa')}${esc(t('card.close_up'))}</button><button type="button" class="boton claro" data-ir="${f.id}">${icono('auto')}${esc(t('card.drive_to'))}</button></div>` +
    (f.datos ? `<details class="sobre"${matchMedia('(min-width: 721px)').matches ? ' open' : ''}><summary>${esc(t('card.details_summary'))}</summary>` : '') +
    (f.mira?.length ? `<h3>${esc(t('card.look_closely'))}</h3><ul class="mira">${f.mira.map((m, i) => `<li>${esc(tMon(f.id, `mira.${i}`, m.v))}.${cita(m)}</li>`).join('')}</ul>` : '') +
    (f.historia ? `<h3>${esc(t('card.its_history'))}</h3><p class="historia">${[f.historia].flat().map((h, i) => esc(tMon(f.id, `historia.${i}`, h.v)) + cita(h)).join(' ')}</p>` : '') +
    (f.datos?.length ? `<h3>${esc(t('card.facts'))}</h3><dl class="datos mas">${f.datos.map((d, i) => `<dt>${esc(tMon(f.id, `datos.${i}.t`, d.t))}</dt><dd>${esc(tMon(f.id, `datos.${i}.v`, d.v))}${cita(d)}</dd>`).join('')}</dl></details>` : '') +
    `<p class="nota">${notaAltura}${notaFrase}</p>`;
}

export function deEdificio(e) {
  const a = e.anio ? (e.anio <= 2016 ? t('card.seen_2016') : String(e.anio)) : t('card.no_data');
  const como = e.fuente === 1 ? t('card.how_1') : e.fuente === 2 ? t('card.how_2') : e.fuente === 3 ? t('card.how_3') : t('card.no_data');
  const alturaStr = e.fuente === 1 ? t('unit.meters', { n: num(e.altura, 1) }) : t('unit.meters_approx', { n: num(e.altura, 1) });
  return cabeza(e.nombre || (e.uso ? usoTexto(e.uso) : t('card.building_default'))) +
    `<dl class="datos"><dt>${esc(t('card.height'))}</dt><dd>${esc(alturaStr)}</dd><dt>${esc(t('card.how_known'))}</dt><dd>${esc(como)}</dd><dt>${esc(t('card.use'))}</dt><dd>${esc(e.uso ? usoTexto(e.uso) : t('card.no_data'))}</dd><dt>${esc(t('card.seen_since'))}</dt><dd>${esc(a)}</dd><dt>${esc(t('card.footprint'))}</dt><dd>${esc(t('unit.sq_meters', { n: num(e.area) }))}</dd></dl>` +
    `<p class="nota">${esc(t('card.building_note'))}</p>`;
}

export const deLugar = l => cabeza(l.n) + `<p class="nota">${esc(tPlaceType(l.t))}</p>`;
