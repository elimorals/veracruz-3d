// Interfaz: barra, paneles, tarjeta, leyenda y recorrido. Sin dependencias.
import { icono } from './iconos.js';
import { CAPAS, infoCapa } from './capas.js';
import { esc, num, enlace, deMonumento, deEdificio, deLugar } from './ficha.js';
import { preparar, buscar } from './buscar.js';
import { renderAcerca } from './acerca.js';
import { cifras } from './cifras.js';
import { NIVELES } from './calidad.js';
import { TEXTO } from './contenido.js';
import { CIUDAD, CIUDADES, enlaceA } from './ciudad.js';
import { salidaPuesta } from './sol.js';
import { LANGS, t, getLang, setLang, onLangChange, tSite, tPlaceType, tCityName, tCityShort, tCityMotto, tMon } from './i18n/index.js';

const $ = s => document.querySelector(s), hhmm = h => { const m = Math.round(h * 60) % 1440; return `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const fechaDe = d => { const f = new Date(2026, 0, d); return `${f.getDate()} ${t(`month.${f.getMonth()}`)}`; };
const VIENTOS = ['brisa', 'norte', 'calma'];
const herramientas = () => [
  ['buscar', t('dock.buscar')],
  ['lugares', t('dock.lugares')],
  ['capas', t('dock.capas')],
  ['manejar', t('dock.manejar')],
  ['recorrido', t('dock.recorrido')],
  ['luz', t(CIUDAD.costa ? 'dock.luz_agua' : 'dock.luz')],
  ['cifras', t('dock.cifras')],
  ['acerca', t('dock.acerca')],
];
/** Salidas sugeridas: [nombre, nota, lon, lat, rumbo] */
const SALIDAS = TEXTO.salidas;
const marca = (b, on) => b.setAttribute('aria-checked', String(on));

export function crearInterfaz(api) {
  const marcaEl = $('.marca'), dock = $('.dock'), panel = $('.panel'), ficha = $('.ficha'), tour = $('.tour'), leyenda = $('.leyenda'), ctrl = $('.controles'), aviso = $('.aviso'), chico = matchMedia('(max-width: 720px)'), e = api.estado;
  let vehiculo = 'auto', abierto = null, origen = null, parada = -1, tAviso = 0, diaBase = null, fichaActual = null, aguja = null;

  // Estructura de la cabecera: título + selector de idioma arriba, ciudades abajo
  if (marcaEl && !marcaEl.querySelector('.marca-top')) {
    const h1 = marcaEl.querySelector('h1'), navC = marcaEl.querySelector('.ciudades');
    const top = document.createElement('div'); top.className = 'marca-top';
    const langNav = document.createElement('div'); langNav.className = 'idiomas'; langNav.setAttribute('role', 'group');
    if (h1) top.append(h1);
    top.append(langNav);
    marcaEl.insertBefore(top, navC);
  }
  const idiomasEl = $('.idiomas');

  const pintarIdiomas = () => {
    if (!idiomasEl) return;
    const cur = getLang();
    idiomasEl.setAttribute('aria-label', t('aria.language'));
    idiomasEl.innerHTML = LANGS.map(l => `<button type="button" data-lang="${l.code}" aria-pressed="${l.code === cur}" title="${esc(l.label)}" aria-label="${esc(l.label)}">${esc(l.short)}</button>`).join('');
  };

  const pintarCromo = () => {
    const cur = getLang();
    const cityName = tCityName(CIUDAD.id, CIUDAD.nombre);
    const motto = tCityMotto(CIUDAD.id, TEXTO.lema);
    document.title = t('meta.city_title', { city: cityName, motto });
    const metaDesc = $('meta[name="description"]'); if (metaDesc) metaDesc.setAttribute('content', t('meta.description'));
    $('#mapa')?.setAttribute('aria-label', t('aria.map_city', { city: cityName }));
    $('.ciudades')?.setAttribute('aria-label', t('aria.cities'));
    dock?.setAttribute('aria-label', t('aria.tools'));
    ctrl?.setAttribute('aria-label', t('aria.controls'));
    const credBtn = $('.creditos button'); if (credBtn) credBtn.textContent = t('credits.button');
    const cargaSpan = $('.carga span'); if (cargaSpan) cargaSpan.textContent = t('loading.preparing');

    pintarIdiomas();
    $('.ciudades').innerHTML = CIUDADES.map(c => `<a href="${enlaceA(c.id, cur)}"${c.id === CIUDAD.id ? ' aria-current="page"' : ''}>${esc(tCityShort(c.id, c.nombre))}</a>`).join('');
    dock.innerHTML = herramientas().map(([id, n]) => `<button type="button" data-abrir="${id}" aria-expanded="${String(id === abierto || (id === 'recorrido' && parada >= 0))}">${icono(id)}<span>${esc(n)}</span></button>`).join('');
    ctrl.innerHTML = `<button type="button" class="solo-escritorio" data-c="mas" aria-label="${esc(t('ctrl.zoom_in'))}">${icono('mas')}</button><button type="button" class="solo-escritorio" data-c="menos" aria-label="${esc(t('ctrl.zoom_out'))}">${icono('menos')}</button><button type="button" data-c="norte" aria-label="${esc(t('ctrl.north'))}"><span class="aguja" style="display:grid">${icono('norte')}</span></button><button type="button" data-c="satelite" aria-pressed="${e.satelite}" aria-label="${esc(t('ctrl.satellite'))}">${icono('satelite')}</button><button type="button" data-c="compartir" aria-label="${esc(t('ctrl.share'))}">${icono('compartir')}</button><button type="button" class="hora" data-abrir="luz" aria-label="${esc(t('ctrl.time'))}">${hhmm(e.hora)}</button>`;
    aguja = ctrl.querySelector('.aguja');
    aguja.style.transform = `rotate(${-api.mapa.getBearing()}deg)`;
  };

  pintarCromo();
  api.mapa.on('rotate', () => { if (aguja) aguja.style.transform = `rotate(${-api.mapa.getBearing()}deg)`; });

  const decir = txt => { aviso.textContent = txt; aviso.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => { aviso.hidden = true; }, 2600); };
  const cab = txt => `<div class="cabeza"><h2>${esc(txt)}</h2><button type="button" class="cerrar" data-cerrar-panel aria-label="${esc(t('aria.close'))}">${icono('cerrar')}</button></div>`;

  const pintarLeyenda = id => {
    if (id === 'ciudad') { leyenda.hidden = true; return; }
    const c = infoCapa(id), l = c.leyenda ?? [], n = l.length;
    leyenda.innerHTML = `<h3>${esc(c.nombre)}</h3><p class="texto">${esc(c.texto)}</p>` + (c.rampa ? `<div class="rampa" style="background:linear-gradient(90deg,${l.map(x => x[0]).join(',')})"></div><div class="marcas"><span>${esc(l[0][1])}</span>${n > 4 ? `<span>${esc(l[n >> 1][1])}</span>` : ''}<span>${esc(l[n - 1][1])}</span></div>` : `<ul>${l.map(([k, lbl]) => `<li><i style="background:${k}"></i>${esc(lbl)}</li>`).join('')}</ul>`) + `<p class="fuente">${esc(c.fuente)}. ${esc(c.fecha)}.</p>`;
    leyenda.hidden = false;
  };

  const pintarParada = () => {
    const p = TEXTO.paradas[parada];
    const titulo = t(`tour.${CIUDAD.id}.${parada}.title`);
    const texto = t(`tour.${CIUDAD.id}.${parada}.text`);
    const fuenteHtml = esc(t('tour.source', { source: '__SRC__' })).replace('__SRC__', enlace(p.fuente, tSite(p.nombre)));
    const ultimo = parada === TEXTO.paradas.length - 1;
    tour.innerHTML = `<div class="cabeza"><h2>${esc(titulo)}</h2><button type="button" class="cerrar" data-t="fin" aria-label="${esc(t('tour.end_aria'))}">${icono('cerrar')}</button></div><p>${esc(texto)}</p><p class="nota" style="margin-top:4px">${fuenteHtml}</p><div class="pasos"><button type="button" class="boton claro" data-t="-1" ${parada ? '' : 'disabled'}>${icono('anterior')}${esc(t('tour.prev'))}</button><span class="nota">${esc(t('tour.step', { n: parada + 1, total: TEXTO.paradas.length }))}</span><button type="button" class="boton" data-t="1">${esc(t(ultimo ? 'tour.finish' : 'tour.next'))}${ultimo ? '' : icono('siguiente')}</button></div>`;
    tour.hidden = false;
  };

  const VISTAS = {
    buscar(valorPrevio = '') {
      panel.innerHTML = cab(t('search.title')) + `<label class="nota" for="q">${esc(t(CIUDAD.costa ? 'search.label_coast' : 'search.label_inland'))}</label><input id="q" class="campo" type="search" autocomplete="off" enterkeyhint="search"><ul class="lista" style="margin-top:8px"></ul>`;
      const i = panel.querySelector('#q'), ul = panel.querySelector('ul');
      if (valorPrevio) i.value = valorPrevio;
      let r = [];
      const pintar = () => {
        r = buscar(i.value);
        ul.innerHTML = r.map((x, k) => `<li><button type="button" data-r="${k}"><span><b>${esc(x.n)}</b><small>${esc(tPlaceType(x.t))}</small></span></button></li>`).join('') || (i.value.trim().length > 1 ? `<li class="nota" style="padding:10px">${esc(t('search.no_results'))}</li>` : '');
      };
      preparar(api.monumentos.l).then(pintar);
      i.addEventListener('input', pintar);
      i.addEventListener('keydown', k => { if (k.key === 'Enter' && r[0]) ir(r[0]); });
      ul.addEventListener('click', ev => { const b = ev.target.closest('[data-r]'); if (b) ir(r[+b.dataset.r]); });
      if (!valorPrevio) i.focus();
    },
    lugares() {
      panel.innerHTML = cab(t('places.title')) + `<ul class="lista">${api.monumentos.l.map(f => {
        const sub = f.medida ? tMon(f.id, 'medida.corto', f.medida.corto) : t(f.altura_tipo === 'publicada' ? 'unit.meters' : 'unit.meters_approx', { n: num(f.altura_m, 1) });
        return `<li><button type="button" data-m="${f.id}"><span class="anio">${esc(f.anio_corto ?? f.anio)}</span><span><b>${esc(tMon(f.id, 'nombre', f.nombre))}</b><small>${esc(sub)}</small></span></button></li>`;
      }).join('')}</ul>`;
    },
    manejar() {
      const pintar = () => {
        panel.innerHTML = cab(t('drive.title')) +
          `<div class="opciones" role="radiogroup" aria-label="${esc(t('drive.vehicle_group'))}">${[['auto', t('drive.auto')], ['lancha', t('drive.boat')]].filter(([k]) => k === 'auto' || CIUDAD.costa).map(([k, n]) => `<button type="button" role="radio" data-vehiculo="${k}" aria-checked="${k === vehiculo}">${icono(k)}${esc(n)}</button>`).join('')}</div>` +
          `<p class="nota" style="margin:10px 0 4px">${esc(t(vehiculo === 'auto' ? 'drive.note_auto' : 'drive.note_boat'))}</p>` +
          `<ul class="lista salidas"><li><button type="button" data-salida="-1"><span><b>${esc(t('drive.from_here'))}</b><small>${esc(t(vehiculo === 'auto' ? 'drive.from_here_auto' : 'drive.from_here_boat'))}</small></span></button></li>` +
          SALIDAS[vehiculo].map((_, i) => `<li><button type="button" data-salida="${i}"><span><b>${esc(t(`start.${CIUDAD.id}.${vehiculo}.${i}.name`))}</b><small>${esc(t(`start.${CIUDAD.id}.${vehiculo}.${i}.note`))}</small></span></button></li>`).join('') +
          `</ul>`;
      };
      pintar();
      panel.onclick = ev => { const b = ev.target.closest('[data-vehiculo]'); if (b && abierto === 'manejar') { vehiculo = b.dataset.vehiculo; pintar(); } };
    },
    capas() {
      panel.innerHTML = cab(t('layers.title')) + `<ul class="lista" role="radiogroup" aria-label="${esc(t('layers.group'))}">${CAPAS.filter(c => !c.pide || c.pide()).map(raw => {
        const c = infoCapa(raw);
        return `<li><button type="button" role="radio" data-capa="${c.id}" aria-checked="${c.id === e.capa}">${icono(c.icono)}<span><b>${esc(c.nombre)}</b><small>${esc(c.fuente)}. ${esc(c.fecha)}</small></span></button></li>`;
      }).join('')}</ul>`;
    },
    luz() {
      const [s, p] = salidaPuesta(e.dia);
      panel.innerHTML = cab(t(CIUDAD.costa ? 'dock.luz_agua' : 'dock.luz')) +
        `<div class="grupo" style="margin-top:0"><label for="h">${esc(t('light.hour'))} <output id="ho">${hhmm(e.hora)}</output></label><input id="h" type="range" min="0" max="23.75" step=".25" value="${e.hora}"></div>` +
        `<div class="grupo"><label for="d">${esc(t('light.date'))} <output id="do">${esc(fechaDe(e.dia))}</output></label><input id="d" type="range" min="1" max="365" step="1" value="${e.dia}"><p class="nota" id="sp"></p></div>` +
        `<div class="grupo"${CIUDAD.costa ? '' : ' hidden'}><h3 id="tv">${esc(t('light.wind'))}</h3><div class="opciones" role="radiogroup" aria-labelledby="tv">${VIENTOS.map(k => `<button type="button" role="radio" data-viento="${k}" aria-checked="${k === e.viento}">${esc(t(`wind.${k}.name`))}</button>`).join('')}</div><p class="nota" id="vn" style="margin-top:6px">${esc(t(`wind.${e.viento}.desc`))}</p></div>` +
        `<div class="grupo"><h3 id="tc">${esc(t('light.quality'))}</h3><div class="opciones" role="radiogroup" aria-labelledby="tc">${Object.keys(NIVELES).map(k => `<button type="button" role="radio" data-calidad="${k}" aria-checked="${k === e.calidad}">${esc(t(`quality.${k}`))}</button>`).join('')}</div><p class="nota" style="margin-top:6px">${esc(t('light.quality_note'))}</p></div>`;
      const sp = panel.querySelector('#sp'), pon = ([a, b]) => { sp.textContent = t('light.sun_times', { rise: hhmm(a), set: hhmm(b) }); };
      pon([s, p]);
      panel.querySelector('#h').addEventListener('input', ev => { api.hora(+ev.target.value); panel.querySelector('#ho').textContent = hhmm(e.hora); ctrl.querySelector('.hora').textContent = hhmm(e.hora); });
      panel.querySelector('#d').addEventListener('input', ev => { api.dia(+ev.target.value); panel.querySelector('#do').textContent = fechaDe(e.dia); pon(salidaPuesta(e.dia)); });
    },
    cifras(elegido = 'zona') { panel.innerHTML = cab(t('stats.title')) + '<div class="cuerpo"></div>'; cifras(panel.querySelector('.cuerpo'), elegido); },
    acerca() { panel.innerHTML = cab(t('about.title')) + `<div class="acerca">${renderAcerca()}</div>`; },
  };

  function abrir(id, desde) {
    if (id === 'recorrido') { cerrarPanel(); return parada >= 0 ? finTour() : irParada(0); }
    if (abierto === id) return cerrarPanel(true);
    origen = desde ?? origen; abierto = id;
    if (parada >= 0) finTour();
    if (chico.matches) cerrarFicha();
    panel.hidden = false; document.body.classList.add('con-panel'); panel.scrollTop = 0;
    panel.setAttribute('aria-label', herramientas().find(h => h[0] === id)[1]);
    panel.onclick = null;
    VISTAS[id]();
    for (const b of dock.children) b.setAttribute('aria-expanded', String(b.dataset.abrir === id));
    if (id !== 'buscar') panel.focus({ preventScroll: true });
  }
  function cerrarPanel(foco) { if (!abierto) return; abierto = null; panel.hidden = true; document.body.classList.remove('con-panel'); panel.innerHTML = ''; panel.onclick = null; for (const b of dock.children) b.setAttribute('aria-expanded', 'false'); if (foco) origen?.focus?.(); }
  function mostrarFicha(html, actual) { if (chico.matches) cerrarPanel(); if (parada >= 0) finTour(); fichaActual = actual; ficha.innerHTML = html; ficha.hidden = false; ficha.scrollTop = 0; }
  function cerrarFicha() { if (ficha.hidden) return; fichaActual = null; ficha.hidden = true; ficha.innerHTML = ''; api.giro.detener(); api.giro.soltarMargen(); api.soltar(); }
  function mostrarMonumento(f) { mostrarFicha(deMonumento(f), { tipo: 'monumento', f }); api.elegir(f.id); }
  /** Elegir un lugar: vuela, lo encuadra según su tamaño y al llegar da la vuelta completa a su alrededor */
  function irMonumento(id) {
    const f = api.monumentos.l.find(m => m.id === id); if (!f) return; if (chico.matches) cerrarPanel(); mostrarMonumento(f);
    const { vista, margen } = api.giro.encuadre(f, chico.matches ? ficha.offsetHeight + 63 : 0); api.volar(vista, undefined, margen); if (!api.quieto.matches) api.giro.alLlegar();
  }
  function deCerca(id) { const f = api.monumentos.l.find(m => m.id === id); if (!f) return; api.giro.detener(); const { vista, margen } = api.giro.cerca(f, chico.matches ? Math.min(ficha.offsetHeight, innerHeight * .46) + 63 : 0); api.volar(vista, 2200, margen); }
  const botonGiro = si => { for (const b of document.querySelectorAll('[data-giro]')) { b.setAttribute('aria-pressed', String(si)); b.innerHTML = icono(si ? 'pausa' : 'giro') + esc(t(si ? 'card.stop' : 'card.rotate_360')); } };
  api.giro.oyentes.push(botonGiro);
  function ir(x) { if (x.id) return irMonumento(x.id); if (chico.matches) cerrarPanel(); mostrarFicha(deLugar(x), { tipo: 'lugar', l: x }); api.soltar(); api.pinchar(x); api.volar([x.lon, x.lat, Math.min(17.5, x.z), 55, api.mapa.getBearing()]); }

  function irParada(i) {
    parada = Math.max(0, Math.min(TEXTO.paradas.length - 1, i)); const p = TEXTO.paradas[parada]; cerrarPanel(); cerrarFicha(); parada = Math.max(0, Math.min(TEXTO.paradas.length - 1, i));
    pintarParada();
    api.elegir(p.id ?? null);
    { diaBase ??= e.dia; const D = p.dia ?? diaBase; if (D !== e.dia) api.dia(D); const h = p.hora === 'ocaso' ? salidaPuesta(e.dia)[1] - .42 : p.hora; api.hora(h); ctrl.querySelector('.hora').textContent = hhmm(h); } api.volar(p.vista); if (p.id && !api.quieto.matches) api.giro.alLlegar(); for (const b of dock.children) b.setAttribute('aria-expanded', String(b.dataset.abrir === 'recorrido'));
  }
  function finTour() { parada = -1; api.giro.detener(); if (diaBase != null && diaBase !== e.dia) api.dia(diaBase); diaBase = null; tour.hidden = true; api.elegir(null); for (const b of dock.children) if (b.dataset.abrir === 'recorrido') b.setAttribute('aria-expanded', 'false'); }
  async function manejar(tipo, i) {
    const s = Array.isArray(i) ? [0, 0, ...i] : i == null || i < 0 ? null : SALIDAS[tipo][i]; cerrarPanel(); cerrarFicha(); if (parada >= 0) finTour(); if (e.capa !== 'ciudad') await capa('ciudad'); decir(t(tipo === 'auto' ? 'drive.preparing_auto' : 'drive.preparing_boat'));
    try { const x = await api.manejar(tipo, s && s.slice(2)); if (x) decir(x); else { aviso.hidden = true; ctrl.querySelector('.hora').textContent = hhmm(e.hora); } } catch (x) { console.error('manejar', x); decir(t('drive.start_error')); }
  }
  async function capa(id) {
    await api.capa(id); for (const b of panel.querySelectorAll('[data-capa]')) marca(b, b.dataset.capa === id);
    pintarLeyenda(id);
  }
  async function compartir() { const u = api.enlace(); try { if (navigator.share && chico.matches) { await navigator.share({ title: document.title, url: u }); return; } await navigator.clipboard.writeText(u); decir(t('share.copied')); } catch (x) { if (x?.name === 'AbortError') return; try { history.replaceState(null, '', u); decir(t('share.in_address_bar')); } catch { decir(t('share.error')); } } }

  // Re-pintar la interfaz cuando cambia el idioma
  onLangChange(() => {
    pintarCromo();
    if (abierto) {
      const qVal = abierto === 'buscar' ? panel.querySelector('#q')?.value ?? '' : '';
      const munVal = abierto === 'cifras' ? panel.querySelector('#mun')?.value ?? 'zona' : 'zona';
      panel.setAttribute('aria-label', herramientas().find(h => h[0] === abierto)[1]);
      panel.onclick = null;
      if (abierto === 'buscar') VISTAS.buscar(qVal);
      else if (abierto === 'cifras') VISTAS.cifras(munVal);
      else VISTAS[abierto]();
    }
    if (!leyenda.hidden) pintarLeyenda(e.capa);
    if (!ficha.hidden && fichaActual) {
      const detAbierto = ficha.querySelector('.sobre')?.open;
      if (fichaActual.tipo === 'monumento') {
        ficha.innerHTML = deMonumento(fichaActual.f);
        const det = ficha.querySelector('.sobre'); if (det && detAbierto != null) det.open = detAbierto;
        if (api.giro.activo) botonGiro(true);
      } else if (fichaActual.tipo === 'edificio') {
        ficha.innerHTML = deEdificio(fichaActual.e);
      } else if (fichaActual.tipo === 'lugar') {
        ficha.innerHTML = deLugar(fichaActual.l);
      }
    }
    if (parada >= 0 && !tour.hidden) pintarParada();
  });

  document.addEventListener('click', ev => {
    const b = ev.target.closest?.('button'); if (!b) return; const d = b.dataset;
    if (d.lang) { setLang(d.lang); return; }
    if (d.abrir) abrir(d.abrir, b); else if (d.salida) manejar(vehiculo, +d.salida); else if (d.cerca) deCerca(d.cerca); else if (d.ir) { const f = api.monumentos.l.find(m => m.id === d.ir), [a, , tLen] = f.frente ?? [180, 0, 60], r = a * Math.PI / 180, m = Math.min(75, tLen * .7 + (f.frente?.[3] ?? 0)); manejar('auto', [f.centro[0] + Math.sin(r) * m / 105300, f.centro[1] + Math.cos(r) * m / 110700, (a + 180) % 360]); } else if ('cerrarPanel' in d) cerrarPanel(true); else if ('cerrar' in d) cerrarFicha(); else if (d.m) irMonumento(d.m); else if ('giro' in d) api.giro.activo ? api.giro.detener() : api.giro.girar(); else if (d.capa) { capa(d.capa); if (chico.matches) cerrarPanel(true); }
    else if (d.viento) { api.viento(d.viento); for (const x of panel.querySelectorAll('[data-viento]')) marca(x, x === b); panel.querySelector('#vn').textContent = t(`wind.${d.viento}.desc`); } else if (d.calidad) { api.calidad(d.calidad); for (const x of panel.querySelectorAll('[data-calidad]')) marca(x, x === b); }
    else if (d.t) { if (d.t === 'fin' || (d.t === '1' && parada === TEXTO.paradas.length - 1)) finTour(); else irParada(parada + +d.t); }
    else if (d.c === 'mas') api.mapa.zoomIn(); else if (d.c === 'menos') api.mapa.zoomOut(); else if (d.c === 'norte') api.mapa.easeTo({ bearing: 0 }); else if (d.c === 'compartir') compartir(); else if (d.c === 'satelite') { const si = !e.satelite; api.satelite(si); b.setAttribute('aria-pressed', String(si)); }
  });
  document.addEventListener('keydown', ev => { if (ev.key !== 'Escape' || document.body.classList.contains('manejando')) return; if (abierto) cerrarPanel(true); else if (parada >= 0) finTour(); else cerrarFicha(); });
  return { capa, abrir, manejar, SALIDAS, setLang, alSalirDeManejar() { ctrl.querySelector('.hora').textContent = hhmm(e.hora); }, mostrarMonumento, irMonumento, mostrarEdificio: x => mostrarFicha(deEdificio(x), { tipo: 'edificio', e: x }), cerrarFicha, irParada, decir, cargado() { const c = $('.carga'); if (!c || c.classList.contains('fuera')) return; c.classList.add('fuera'); setTimeout(() => c.remove(), 600); } };
}
