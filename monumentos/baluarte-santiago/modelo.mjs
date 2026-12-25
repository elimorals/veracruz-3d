// Baluarte de Santiago. Planta: OpenStreetMap vía Overture (080ca005), con el caballero como hueco. Forma: fotografías públicas en Wikimedia Commons.
import { FONDO, cara, cupula, arco, encoge, mezcla, largo } from '../piezas.mjs';
export const paneles = { piedra: { color: '#A39A87', rugosidad: .95 }, oscura: { color: '#7D7767', rugosidad: .97 }, clara: { color: '#C2B69C', rugosidad: .93 }, piso: { color: '#B0A58E' }, vano: { color: '#2B2926' }, madera: { color: '#54382A' }, bronce: { color: '#4B4A40', metal: .4 }, herreria: { color: '#2A2A28' } };
const P = [[-21.6, 9.3], [-10.3, 22.2], [22.1, 14.8], [17.5, -18.4], [2.9, -21.7], [-13.4, -20], [-25.2, -5.5]], C = [-1, .5], Q = [[-10.8, 2.2], [-19.8, -4.6], [-13.4, -12.9], [-4.1, -7.1]];
export const ficha = { name: 'Baluarte de Santiago', center: [-96.133255, 19.198088], height_m: 13.5, height_source: 'https://sites.research.google/gr/open-buildings/temporal/', author: 'Veracruz 3D' };
export function construir(m, nivel) {
  const f0 = FONDO(nivel), H = 5.4, tal = 1.3; // muros en talud: de la huella al borde alto
  const A = P.map(p => { const d = largo(C, p); return [p[0] - (p[0] - C[0]) / d * tal, p[1] - (p[1] - C[1]) / d * tal]; }); m.prisma('oscura', P, f0, .3 - f0); m.prisma('piso', A, 0, H);
  P.forEach((p, i) => { const q = P[(i + 1) % P.length]; cara(m, p, q, C, (m, L) => { m.en({ y: .15, rx: -Math.atan(tal / H) }, () => { const h = Math.hypot(H, tal), r = tal * .62; m.placa('oscura', [[0, 0], [L, 0], [L - r, h], [r, h]], .6); if (nivel) m.caja('piedra', L / 2, h - .5, .05, L - 2 * r, .3, .3); }); });
    const a = A[i], b = A[(i + 1) % A.length]; cara(m, a, b, C, (m, L) => { const n = Math.max(2, Math.round(L / 4.2)), w = L / n; for (let j = 0; j < n; j++) m.caja('piedra', w * (j + .5), H - .1, -.6, w - (nivel ? 1.1 : .9), 1.3, 1.2); m.caja('piedra', L / 2, H - .1, -.6, L, .6, 1.2); if (nivel) for (let j = 1; j < n; j++) { m.en({ x: w * j, y: H + .65, z: -.8, rx: Math.PI / 2 }, () => m.cil('bronce', 0, -1.4, 0, .22, .16, 2.2, 8)); } }); });
  // caballero alto y su fachada con campana
  m.prisma('piedra', Q, 0, 11); m.prisma('clara', encoge(Q, -.25), 10.7, .4); const c = [-12, -5.6]; Q.forEach((p, i) => cara(m, p, Q[(i + 1) % 4], c, (m, L) => { m.caja('piedra', L / 2, 11, -.3, L, .8, .6); if (nivel) for (const x of [L * .3, L * .7]) { m.caja('vano', x, 7.6, .02, .8, 1.2, .06); m.caja('clara', x, 8.85, .05, 1.3, .22, .16); } }));
  const e = mezcla(Q[0], Q[1], .5), f = [-.602, -.8]; // garita
  { const g = Q[3]; m.cil('clara', g[0] - .4, 11, g[1] + .3, .85, .85, 1.5, 10); cupula(m, 'clara', g[0] - .4, 12.5, g[1] + .3, .95, 1, 10); }
  const s = [-.83, -.56], g0 = mezcla(Q[1], Q[2], .5), ry = Math.atan2(s[0], s[1]); m.en({ x: g0[0], z: g0[1], ry }, () => { // +z hacia afuera: puerta, espadaña y rampa
    m.en({ z: 1.8 }, () => { m.placa('clara', [[-3.2, H - .2], [3.2, H - .2], [3.2, 10.4], [2, 11], [1.5, 12.6], [.6, 13.5], [-.6, 13.5], [-1.5, 12.6], [-2, 11], [-3.2, 10.4]], .9, [arco(0, 10.9, 1, 1.7)]); m.caja('madera', 0, H, .03, 2.1, 3, .1); m.caja('piedra', 0, H + 3.05, .12, 3, .35, .35); m.torno('bronce', 0, 11.1, -.45, [[0, .8], [.18, .7], [.25, .3], [.38, 0], [0, .02]], 10); }); m.caja('piedra', 0, H - .2, .5, 6.2, 5, 2); m.caja('piso', 0, 0, 1.6, 6.4, H, 3);
    m.en({ z: 3, ry: -Math.PI / 2 }, () => m.en({ z: 2.5 }, () => m.placa('clara', [[0, f0], [15, f0], [15, .05], [0, H]], 5))); for (const x of [-2.5, 2.5]) m.en({ x: x + .25, z: 3, ry: -Math.PI / 2 }, () => m.placa('piedra', [[0, H - .2], [15, 0], [15, .5], [0, H + .7]], .5)); });
}
