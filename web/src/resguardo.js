// Con poca memoria, el sistema le quita los gráficos a la página, casi siempre al cambiar de app. Entonces se vuelve a abrir donde estaba, sin caer en un ciclo.
// Adaptado de resguardo.js de Tampico 3D, de manuelrdz16 (MIT): https://github.com/manuelrdz16/tampico-3d
const CLAVE = 'veracruz3d.recarga', LIGERO = 'veracruz3d.ligero', PAUSA = 5 * 60e3;
/** ¿Se puede recargar sola? Una vez cada cinco minutos; sin almacenamiento no se arriesga. */
export function puede(ahora = Date.now(), caja = null) { try { const s = caja ?? sessionStorage, a = +(s.getItem(CLAVE) ?? 0); if (ahora - a < PAUSA) return false; s.setItem(CLAVE, String(ahora)); return s.getItem(CLAVE) === String(ahora); } catch { return false; } }
let yendo = false;
function volver(enlace) { if (yendo) return; yendo = true; try { const u = enlace?.(); if (u) history.replaceState(history.state, '', u); } catch { /* dirección fija */ } location.reload(); }
function letrero(texto, enlace) {
  let d = document.querySelector('.pausa'); if (!d) { d = document.createElement('div'); d.className = 'pausa'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-label', 'El mapa está en pausa'); d.innerHTML = '<p></p><button type="button" class="boton">Abrir de nuevo</button>'; d.querySelector('button').addEventListener('click', () => volver(enlace)); document.body.append(d); } d.querySelector('p').textContent = texto;
}
/**
 * Vigila la pérdida de los gráficos. Al volver a la pestaña abre el mapa en la misma vista y un poco más ligero.
 * Se escucha al mapa y no al lienzo porque MapLibre avisa igual cuando el sistema le cerró sus hilos: los rehace, pero sin lo que dibuja Three.js.
 */
export function vigilar(mapa, enlace) {
  let perdido = false; const seguir = () => { if (!perdido || document.hidden) return; if (puede()) { letrero('El mapa se pausó para liberar memoria. Se está abriendo de nuevo donde estabas.', enlace); try { sessionStorage.setItem(LIGERO, '1'); } catch { /* */ } setTimeout(() => volver(enlace), 900); } else letrero('El mapa se pausó para liberar memoria. Cierra otras pestañas y ábrelo de nuevo: regresas a la misma vista.', enlace); };
  mapa.on('webglcontextlost', () => { perdido = true; seguir(); }); document.addEventListener('visibilitychange', seguir);
}
/** Después de una pausa por memoria se arranca un nivel abajo, solo en esa pestaña */
export function trasPausa(nivel) { try { if (sessionStorage.getItem(LIGERO)) return { alta: 'media', media: 'ligera' }[nivel] ?? nivel; } catch { /* */ } return nivel; }
