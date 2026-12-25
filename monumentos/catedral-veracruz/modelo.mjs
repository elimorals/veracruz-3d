// Catedral de Veracruz. Planta: OpenStreetMap vía Overture (19a8c2e5). Forma: fotografías públicas en Wikimedia Commons; torre y cúpula ubicadas con Google Open Buildings 2.5D.
import { FONDO, cara, muro, cornisa, pilastra, campanario, cupula, linterna, cruz, fronton, florero, mezcla, balaustrada } from '../piezas.mjs';
export const paneles = { blanco: { color: '#F1EFE9' }, moldura: { color: '#FBFAF6' }, zocalo: { color: '#C9C5BC' }, azotea: { color: '#CFC8BA' }, azulejo: { color: '#7D97AD', rugosidad: .45 }, azulejo2: { color: '#E7E3D6', rugosidad: .5 }, vidrio: { color: '#2F3A40', rugosidad: .3 }, madera: { color: '#5B3B26' }, bronce: { color: '#6E5A34', metal: .5 }, herreria: { color: '#23282A' } };
const P = [[32.6, 5.4], [7.3, -32.1], [-32.6, -5.4], [-7.3, 32]], O = [0, 0], H = 15;
export const ficha = { name: 'Catedral de Nuestra Señora de la Asunción, Veracruz', center: [-96.138246, 19.199786], height_m: 41, height_source: 'https://sites.research.google/gr/open-buildings/temporal/', author: 'Veracruz 3D' };
export function construir(m, nivel) {
  const f0 = FONDO(nivel); m.prisma('zocalo', P, f0, 1 - f0); m.prisma('blanco', P.map(p => p.map(v => v * .975)), 0, H - .3); m.prisma('azotea', P, H - .5, .4);
  // costados
  for (const [a, b] of [[P[0], P[1]], [P[1], P[2]], [P[3], P[0]]]) cara(m, a, b, O, (m, L) => { const n = Math.round(L / 6.5), V = []; for (let i = 0; i < n; i++) V.push({ x: L * (i + .5) / n, y: 4.6, w: 1.5, h: 2.6 }); muro(m, 'blanco', L, H + .9, V, { nivel, marco: 'moldura' }); if (nivel) for (let i = 0; i <= n; i++) pilastra(m, 'moldura', Math.min(L - .4, Math.max(.4, L * i / n)), 1, H - 1.4, .6, .18); cornisa(m, 'moldura', L, H - .4); });
  // fachada al suroeste: torre a la izquierda, portada de dos cuerpos al centro
  cara(m, P[2], P[3], O, (m, L) => {
    const c = L * .53, V = [{ x: c, y: 0, w: 3, h: 6, arco: true, panel: 'madera' }, { x: c - 8.4, y: 0, w: 2.3, h: 4.6, arco: true, panel: 'madera' }, { x: c + 8.4, y: 0, w: 2.3, h: 4.6, arco: true, panel: 'madera' }, { x: c, y: 9, w: 2, h: 2.8 }, { x: L - 5, y: 4.4, w: 1.4, h: 2.3 }];
    muro(m, 'blanco', L - 9, H + .4, V, { x: 9, nivel, marco: 'moldura', esp: .8, hondo: .6 }); cornisa(m, 'moldura', L - 9, H, { x: 9 });
    m.placa('blanco', [[c - 7, H], [c + 7, H], [c + 7, H + 2.2], [c, H + 5], [c - 7, H + 2.2]], .8); fronton(m, 'moldura', c, H + 1.8, 12.5, 2.9, { esp: .3, z: .3 }); for (const q of [-7, 0, 7]) florero(m, 'moldura', c + q, H + (q ? 2.2 : 5), -.4, .42, nivel);
    for (const q of [-4.6, -2.7, 2.7, 4.6]) { m.cil('moldura', c + q, .9, .55, .42, .36, 6.2, nivel ? 12 : 6); m.caja('moldura', c + q, 0, .5, 1.2, .9, 1.2); m.cil('moldura', c + q, 8.5, .45, .34, .3, 4, nivel ? 10 : 6); }
    m.caja('moldura', c, 7.1, .4, 11.4, .9, 1.5); m.caja('moldura', c, 12.4, .35, 11, .6, 1.2);
    for (const q of [9.4, L - .5, c - 10.6, c + 10.6]) pilastra(m, 'moldura', q, 0, H, .8, .25);
  });
  // torre de planta cuadrada
  const u = [(P[3][0] - P[2][0]) / 45.2, (P[3][1] - P[2][1]) / 45.2], n = [.829, -.56], a = 8.6, T = [P[2][0] + u[0] * a / 2 + n[0] * (a / 2 - .5), P[2][1] + u[1] * a / 2 + n[1] * (a / 2 - .5)];
  m.en({ x: T[0], z: T[1], ry: Math.atan2(-u[1], u[0]), s: [1, 41 / 36, 1] }, () => {
    m.caja('zocalo', 0, f0 * 36 / 41, 0, a + .3, 1.2 - f0 * 36 / 41, a + .3); m.caja('blanco', 0, 0, 0, a, 16.5, a);
    for (let i = 0; i < 4; i++) m.en({ ry: i * Math.PI / 2, }, () => m.en({ x: -a / 2, z: a / 2 }, () => { cornisa(m, 'moldura', a, 9.6, { sal: .3, alto: .4 }); cornisa(m, 'moldura', a, 16.2); for (const q of [.5, a - .5]) pilastra(m, 'moldura', q, 0, 16.2, .8, .18); for (const y of [4.6, 11.6]) { m.caja('vidrio', a / 2, y, .02, 1.1, 1.9, .06); if (nivel) { m.caja('moldura', a / 2, y - .25, .08, 1.7, .2, .2); m.caja('moldura', a / 2, y + 1.95, .08, 1.7, .25, .22); } } }));
    campanario(m, 'blanco', 17, 7.6, 6, { n: 2, ha: 3.9, base: .9, remate: 'moldura', nivel }); campanario(m, 'blanco', 23.4, 6, 4.9, { n: 2, ha: 3.2, base: .7, remate: 'moldura', nivel });
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) florero(m, 'moldura', x * 3.4, 23.4, z * 3.4, .3, nivel);
    m.cil('blanco', 0, 28.7, 0, 2.5, 2.4, 1.6, 8); cupula(m, 'azulejo2', 0, 30.3, 0, 2.3, 2.2, 16); m.cil('moldura', 0, 32.4, 0, .5, .4, 1.2, 8); cruz(m, 'herreria', 0, 33.6, 0, 2.4);
  });
  // cúpula octagonal con azulejo sobre el crucero
  const D = [-19.95 + n[0] * 36, 13.3 + n[1] * 36]; m.en({ x: D[0], z: D[1], ry: Math.atan2(-u[1], u[0]) + Math.PI / 8 }, () => {
    m.en({ y: H, s: [1, 21 / 15.6, 1] }, () => { m.en({ y: -H }, () => { m.cil('blanco', 0, H - .4, 0, 8.6, 8.6, 5.4, 8); m.cil('moldura', 0, H + 4.8, 0, 9.1, 9.1, .6, 8); for (let i = 0; i < 8; i++) { const t = (i + .5) / 8 * 6.2832, r = 8.6 * .924; m.caja('vidrio', Math.sin(t) * r, H + 1, Math.cos(t) * r, 1.7, 2.6, .12, t); if (nivel) { m.caja('moldura', Math.sin(t) * (r + .05), H + 3.6, Math.cos(t) * (r + .05), 2.5, .3, .3, t); const s = i / 8 * 6.2832; florero(m, 'moldura', Math.sin(s) * 8.7, H + 5.4, Math.cos(s) * 8.7, .34, nivel); } }
    cupula(m, 'azulejo', 0, H + 5.4, 0, 7.8, 5.6, 8, 5); m.cil('azulejo2', 0, H + 5.3, 0, 8.1, 7.9, .5, 8); linterna(m, 'moldura', 'azulejo2', 0, H + 10.8, 0, 1.1, 2.1, nivel); cruz(m, 'herreria', 0, H + 14, 0, 1.6); }); });
  });
  // nave mayor con cañón
  const E = mezcla(P[2], P[3], .53); m.en({ x: E[0], z: E[1], ry: Math.atan2(-n[1], n[0]) }, () => { m.en({ x: 15.5, y: H - .2, rz: Math.PI / 2, s: [.42, 1, 1] }, () => m.cil('blanco', 0, -13, 0, 5.4, 5.4, 25, nivel ? 20 : 10)); });
}
