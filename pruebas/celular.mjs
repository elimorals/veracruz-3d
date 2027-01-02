// Lo que se nota con un celular: Atrás cierra lo que está abierto, la ciudad vuelve sin recargar sin parar y cada trozo de un .pmtiles tiene su dirección: node pruebas/celular.mjs
import http from 'node:http';
let mal = 0; const ok = (n, c, d = '') => { console.log(c ? 'bien ' : 'MAL  ', n, d); if (!c) mal++; };
// Un reloj de mentiras, para que no importe qué tan ocupada está la computadora
let ahora = 0; const reloj = setTimeout, cola = [], pasa = ms => { const fin = ahora + ms; for (let s; (s = cola.sort((a, b) => a.t - b.t)[0])?.t <= fin; ahora = s.t, s.f()) cola.shift(); ahora = fin; }; globalThis.setTimeout = (f, ms = 0) => cola.push({ t: ahora + ms, f });
// Y un historial. Como en Chrome, ir para atrás tarda un momento y llega a donde iba aunque entretanto se agregue un paso.
const H = [{ state: null, url: 'https://ciudad/' }], oyen = []; let en = 0; const llega = i => { en = i; for (const f of oyen) f({ state: H[en].state }); };
Object.assign(globalThis, {
  addEventListener: (t, f) => { if (t === 'popstate') oyen.push(f); }, location: { get href() { return H[en].url; } },
  history: { get state() { return H[en].state; }, pushState(state) { H.splice(en + 1, Infinity, { state, url: H[en].url }); en++; }, replaceState(state, _, url = H[en].url) { H[en] = { state, url }; }, go(n) { const i = en + n; setTimeout(() => llega(i), 6); } },
});
const { conAtras } = await import('../web/src/atras.js'), atras = () => { history.go(-1); pasa(20); }, enlace = () => { H.splice(en + 1, Infinity, { state: null, url: 'https://ciudad/#creditos' }); llega(en + 1); };
const caja = () => { const c = { si: false, poner(si) { c.si = si; avisar(si); } }, avisar = conAtras(() => c.poner(false)); return c; };
{ const a = caja(); a.poner(true); a.poner(true); pasa(20); ok('abrir agrega un paso, y cambiar lo que muestra no', en === 1); atras(); ok('Atrás la cierra', !a.si && en === 0); }
{ const a = caja(); a.poner(true); pasa(20); a.poner(false); pasa(20); ok('cerrarla con su botón no deja un paso de más', en === 0); }
{ const a = caja(), b = caja(); a.poner(true); pasa(20); a.poner(false); b.poner(true); pasa(20); ok('pasar de un panel a una ficha usa el mismo paso', en === 1 && H.length === 2); atras(); ok('  y Atrás cierra la ficha', !b.si && en === 0); }
{ const a = caja(), b = caja(); a.poner(true); pasa(20); a.poner(false); pasa(3); b.poner(true); pasa(20); ok('abrir algo mientras se quita el paso de otro', b.si && en === 1); atras(); ok('  y Atrás lo cierra', !b.si && en === 0); }
{ const a = caja(), b = caja(); a.poner(true); pasa(20); history.replaceState(null, ''); /* como al compartir sin portapapeles */ b.poner(true); pasa(20); const n = en; atras(); ok('con dos cosas abiertas, cierra primero la última', n === 2 && a.si && !b.si); atras(); ok('  y luego la otra', !a.si && en === 0); }
{ const a = caja(); a.poner(true); pasa(20); enlace(); const si = a.si; atras(); ok('un enlace de la misma página no la cierra, y Atrás regresa de él', si && a.si && en === 1); atras(); ok('  y luego la cierra', !a.si && en === 0); a.poner(true); pasa(20); enlace(); a.poner(false); pasa(40); ok('  cerrarla desde ahí con su botón no saca de la ciudad', en === 0); }
{ const a = caja(); a.poner(true); pasa(20); history.replaceState(history.state, '', 'https://ciudad/?vista=1'); oyen.length = 0; await import('../web/src/atras.js?otra'); pasa(20); ok('al volver a cargar no sobran pasos y la dirección se queda', en === 0 && location.href.endsWith('?vista=1')); }
const { puede, trasPausa } = await import('../web/src/resguardo.js'), m = new Map(), c = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
ok('se abre sola una vez y no más', puede(1e12, c) && !puede(1e12 + 60e3, c) && puede(1e12 + 6 * 60e3, c)); ok('sin almacenamiento no se arriesga', !puede(1e12, { getItem() { throw new Error('no'); } }));
globalThis.sessionStorage = c; ok('sin pausa, la calidad de siempre', trasPausa('media') === 'media'); m.set('veracruz3d.ligero', '1'); ok('después de una pausa, un nivel abajo', trasPausa('alta') === 'media' && trasPausa('media') === 'ligera' && trasPausa('ligera') === 'ligera');
globalThis.setTimeout = reloj; globalThis.document = { baseURI: 'http://ciudad/' }; globalThis.__DATOS__ = {}; const { FuenteSitio } = await import('../web/src/datos.js'), todo = Uint8Array.from({ length: 1000 }, (_, i) => i % 251);
for (const rangos of [true, false]) {
  const pedidos = [], s = http.createServer((q, r) => { pedidos.push(q.url); const t = rangos && /bytes=(\d+)-(\d+)/.exec(q.headers.range); if (t) r.writeHead(206, { 'Accept-Ranges': 'bytes' }); r.end(t ? todo.subarray(+t[1], +t[2] + 1) : todo); }); await new Promise(f => s.listen(0, '127.0.0.1', f));
  const f = new FuenteSitio(`http://127.0.0.1:${s.address().port}/a.pmtiles`), l = await Promise.all([[0, 100], [100, 50], [300, 20], [500, 5]].map(([a, n]) => f.getBytes(a, n).then(({ data }) => data.byteLength === n && new Uint8Array(data)[0] === a % 251))); s.close(); s.closeAllConnections();
  ok(rangos ? 'cada trozo tiene su dirección' : 'sin Range, el archivo entero se baja una vez', l.every(Boolean) && (rangos ? new Set(pedidos).size === 4 : pedidos.length === 1), pedidos.join(' '));
}
console.log(mal ? `${mal} pruebas mal` : 'todas bien'); process.exit(mal ? 1 : 0);
