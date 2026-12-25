// Palacio Municipal de Veracruz. Planta: OpenStreetMap vía Overture (172fceb5), con su patio. Forma: fotografías públicas en Wikimedia Commons.
import { FONDO, cara, muro, portal, cornisa, balaustrada, campanario, cupula, florero, asta, balcones, arco } from '../piezas.mjs';
export const paneles = { blanco: { color: '#F2F1EC' }, gris: { color: '#A9B2B8' }, zocalo: { color: '#9BA3A8' }, azotea: { color: '#C9C3B6' }, vidrio: { color: '#30393E', rugosidad: .3 }, madera: { color: '#5A3A28' }, bronce: { color: '#6E5A34', metal: .5 }, herreria: { color: '#262B2D' }, caratula: { color: '#F7F3E4' } };
const P = [[-43.2, .5], [-17.5, 39.8], [42.4, -.5], [16.1, -38.9]], Q = [[-13.3, 14], [-20, 3.5], [-3.1, -7.3], [3.7, 3.2]], O = [0, 0], H = 11.6;
export const ficha = { name: 'Palacio Municipal de Veracruz', center: [-96.137947, 19.2006], height_m: 25, height_source: 'https://sites.research.google/gr/open-buildings/temporal/', author: 'Veracruz 3D' };
export function construir(m, nivel) {
  const f0 = FONDO(nivel); m.prisma('zocalo', P, f0, .35 - f0); const k = P.map(p => p.map(v => v * .985)), n = [.836, -.548], ad = p => [p[0] + n[0] * 4.6, p[1] + n[1] * 4.6]; m.prisma('blanco', [ad(k[0]), ad(k[1]), k[2], k[3]], 0, H - .3, [Q]); m.prisma('azotea', P, H - .4, .4, [Q]);
  cara(m, P[0], P[1], O, (m, L) => { // dos pisos de arcos hacia la plaza
    const x = 6.4, l = L - x - 5.6; m.en({ x }, () => { portal(m, { panel: 'blanco', L: l, n: 9, h: 5.8, clave: 4.7, claro: .84, columna: true, hondo: 4.4, nivel }); portal(m, { panel: 'blanco', pilar: 'gris', L: l, n: 9, y: 5.8, h: 5.6, clave: 4.3, claro: .84, columna: true, hondo: 4.4, nivel }); cornisa(m, 'gris', l, 5.6, { sal: .3, alto: .35 }); if (nivel) balcones(m, 'herreria', l / 2, 6, l, .05); });
    muro(m, 'blanco', 5.6, H + .4, [{ x: L - 2.8, y: .1, w: 1.8, h: 3.6, panel: 'madera' }, { x: L - 2.8, y: 6.2, w: 1.7, h: 3 }], { x: L - 5.6, nivel, marco: 'gris', balcon: 'gris', esp: 4 , hondo: .4 });
    cornisa(m, 'gris', L, H - .4); balaustrada(m, 'blanco', L, H + .2, { cada: 3.4, nivel });
    // espadaña con campana en la esquina derecha
    m.en({ x: L - 2.8, y: H + .8 }, () => { m.placa('blanco', [[-2.4, 0], [2.4, 0], [2.4, 2.8], [1.5, 3.4], [1, 5], [0, 5.6], [-1, 5], [-1.5, 3.4], [-2.4, 2.8]], .8, [arco(0, .8, 1.5, 2.7)]); m.torno('bronce', 0, 1.6, -.4, [[0, 1.2], [.25, 1.1], [.35, .5], [.55, 0], [0, .02]], 12); florero(m, 'gris', 0, 5.6, -.4, .3, nivel); for (const q of [-2.1, 2.1]) florero(m, 'gris', q, 2.9, -.4, .22, nivel); });
    asta(m, L * .5, H, -1.5, 6);
  });
  for (const [a, b] of [[P[1], P[2]], [P[2], P[3]], [P[3], P[0]]]) cara(m, a, b, O, (m, L) => { const c = Math.round(L / 5), V = []; for (let i = 0; i < c; i++) V.push({ x: L * (i + .5) / c, y: .1, w: 1.7, h: 3.6, panel: 'madera', balcon: false }, { x: L * (i + .5) / c, y: 6.2, w: 1.5, h: 3 }); muro(m, 'blanco', L, H + .4, V, { nivel, marco: 'gris', balcon: 'gris' }); cornisa(m, 'gris', L, 5.4, { sal: .25, alto: .3 }); cornisa(m, 'gris', L, H - .4); balaustrada(m, 'blanco', L, H + .2, { cada: 5, nivel }); });
  for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[(i + 1) % 4], c = [(a[0] + b[0]) * 1 - 0, 0]; cara(m, a, b, [(a[0] + b[0]) - (-8.2), (a[1] + b[1]) - 3.35], (m, L) => { const q = Math.max(2, Math.round(L / 4)), V = []; for (let j = 0; j < q; j++) V.push({ x: L * (j + .5) / q, y: 0, w: 2.6, h: 4.3, arco: true }, { x: L * (j + .5) / q, y: 5.8, w: 2.6, h: 4, arco: true }); muro(m, 'blanco', L, H, V, { nivel, esp: .12, hondo: .02 }); }); }
  // torre esquinera
  const u = [(P[1][0] - P[0][0]) / 47, (P[1][1] - P[0][1]) / 47], a = 6.2; m.en({ x: P[0][0] + u[0] * a / 2 + n[0] * a / 2, z: P[0][1] + u[1] * a / 2 + n[1] * a / 2, ry: Math.atan2(-u[1], u[0]) }, () => {
    m.caja('blanco', 0, f0, 0, a, 13 - f0, a); for (let i = 0; i < 4; i++) m.en({ ry: i * Math.PI / 2 }, () => m.en({ x: -a / 2, z: a / 2 }, () => { cornisa(m, 'gris', a, 12.6); for (const y of [1.4, 7]) m.caja('vidrio', a / 2, y, .02, 1.2, 2.4, .06); }));
    campanario(m, 'blanco', 13.2, 4.8, 4.2, { ha: 2.9, base: .6, w: 1.7, remate: 'gris', nivel }); m.cil('blanco', 0, 17.9, 0, 2, 1.9, 2.7, 8); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; m.en({ ry: t, y: 19.3, z: 1.84, rx: Math.PI / 2 }, () => m.cil('caratula', 0, 0, 0, .7, .7, .12, 16)); } m.cil('gris', 0, 20.6, 0, 2.3, 2.3, .3, 8); cupula(m, 'blanco', 0, 20.9, 0, 1.8, 1.9, 12); asta(m, 0, 22.7, 0, 2.3);
  });
}
