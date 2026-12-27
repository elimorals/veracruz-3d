// Texto del cuadro "Acerca de".
import { CIUDAD } from './ciudad.js';
import { t } from './i18n/index.js';
import { esc } from './ficha.js';

const a = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${esc(label)}</a>`;
const pLink = (key, replacements) => {
  let s = esc(t(key));
  for (const [k, html] of Object.entries(replacements)) {
    s = s.replaceAll(`{${k}}`, html);
  }
  return s;
};

export function renderAcerca() {
  const costa = html => CIUDAD.costa ? html : '';
  return `
<p>${pLink('about.intro', { mexico3d: a('https://github.com/CoyStan/mexico-3d', 'México 3D') })}</p>
<h3>${esc(t('about.data_heading'))}</h3>
<ul><li>${esc(t('about.data_1'))}</li><li>${esc(t('about.data_2'))}</li><li>${esc(t('about.data_3'))}</li><li>${esc(t('about.data_4'))}</li></ul>
<h3>${esc(t('about.draw_heading'))}</h3>
<ul><li>${esc(t('about.draw_1'))}</li><li>${esc(t('about.draw_2'))}</li>${costa(`<li>${esc(t('about.draw_waves'))}</li><li><b>${esc(t('about.draw_boats_bold'))}</b> ${esc(t('about.draw_boats_rest'))}</li>`)}<li>${esc(t('about.draw_sky'))}</li><li>${esc(t(CIUDAD.costa ? 'about.draw_vehicle_coast' : 'about.draw_vehicle_inland'))}</li><li>${esc(t('about.draw_bridges'))}</li><li>${esc(t('about.draw_monuments'))}</li></ul>
<h3>${esc(t('about.not_heading'))}</h3>
<p>${esc(t(CIUDAD.costa ? 'about.not_coast' : 'about.not_inland'))}</p>
<h3>${esc(t('about.sources_heading'))}</h3>
<ul>
<li>${pLink('about.src_osm', { link: a('https://www.openstreetmap.org/copyright', 'OpenStreetMap') })}</li>
<li>${pLink('about.src_overture', { link: a('https://overturemaps.org', 'Overture Maps Foundation') })}</li>
<li>${pLink('about.src_google', { link: a('https://sites.research.google/gr/open-buildings/temporal/', 'Google Open Buildings 2.5D Temporal') })}</li>
<li>${esc(t('about.src_dem'))}</li>
<li>${esc(t('about.src_sentinel'))}</li>
<li>${esc(t('about.src_jrc'))}</li>
<li>${esc(t('about.src_esa'))}</li>
<li>${esc(t('about.src_meta'))}</li>
<li>${esc(t('about.src_photos'))}</li><li>${esc(t('about.src_stats'))}</li>
</ul>
<h3>${esc(t('about.program_heading'))}</h3>
<p>${pLink('about.program_body', { tampico3d: a('https://github.com/manuelrdz16/tampico-3d', 'Tampico 3D') })}</p>`;
}
