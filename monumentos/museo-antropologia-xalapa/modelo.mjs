// Museo de Antropología de Xalapa. Planta: OpenStreetMap vía Overture (ce87958d). El escalonado sigue el terreno de Copernicus GLO-30; la celosía, fotografías públicas. y = 0 es el extremo bajo.
import { FONDO, muro, rumbo } from '../piezas.mjs';
export const paneles = { cantera: { color: '#CFC3B3' }, losa: { color: '#B8AD9E' }, sombra: { color: '#6E675E' }, vidrio: { color: '#2F3B3C', rugosidad: .25 }, planta: { color: '#5E8A46' }, pergola: { color: '#DAD3C6' }, piedra: { color: '#8D8172' } };
export const ficha = { name: 'Museo de Antropología de Xalapa', center: [-96.931192, 19.550511], height_m: 17.5, height_source: 'https://sites.research.google/gr/open-buildings/temporal/', author: 'Veracruz 3D' };
const A = [-124.3, 69.6], u = [.8715, -.4904], LT = 262; // eje de la galería, del extremo bajo al vestíbulo
/** Celosía de vanos cuadrados y hondos: marcos corridos delante de un fondo oscuro */
function celosia(m, L, y, h, nivel) { const f = nivel ? 3 : 1, c = Math.max(1, Math.round(L / (nivel ? 1.35 : 4))), a = .22; m.caja('vidrio', L / 2, y, -.75, L, h, .1); for (let j = 0; j <= f; j++) m.caja('cantera', L / 2, y + (h - a) * j / f, -.35, L, a, .8); for (let i = 0; i <= c; i++) m.caja('cantera', a / 2 + (L - a) * i / c, y, -.35, a, h, .8); }
export function construir(m, nivel) {
  const f0 = FONDO(nivel); m.en({ x: A[0], z: A[1], ry: rumbo(...u) }, () => { // +x sube hacia el vestíbulo, +z al sureste
    const N = 12, l = 218 / N; for (let i = 0; i < N; i++) { const g = 9.6 * (i / (N - 1)) ** 1.05, pat = i % 4 === 2, h = pat ? 5 : i % 2 ? 6.6 : 5.8, an = pat ? 19 : 23, x = l * (i + .5); m.caja('cantera', x, f0, 0, l, (pat ? g + .6 : g + h) - f0, an); if (!pat) m.caja('losa', x, g + h, 0, l + .3, .5, an + .5);
      else { for (const s of [-1, 1]) m.caja('cantera', x, g, s * (an / 2 - .3), l, h, .6); const q = nivel ? 12 : 4; for (let j = 0; j <= q; j++) m.caja('pergola', x - l / 2 + l * j / q, g + h - .3, 0, .22, .5, an); if (nivel) for (let j = 0; j < 14; j++) m.torno('planta', x - l * .42 + (j * 5.3 % (l * .84)), g + .6, -an * .35 + (j * 3.7 % (an * .7)), [[0, 0], [.9, .5], [1.1, 1.4], [.5, 2.4], [0, 2.7]], 6); }
      for (const [z, ry] of [[an / 2 + .02, 0], [-an / 2 - .02, Math.PI]]) m.en({ x: ry ? x + l / 2 : x - l / 2, y: g, z, ry }, () => { if (!pat) m.en({ z: .8 }, () => { celosia(m, l, h - 3.2, 2.5, nivel); m.caja('cantera', l / 2, h - .7, -.4, l, .7, .8); }); }); }
    // vestíbulo y ala
    const g = 10; m.caja('cantera', 240, f0, 0, 44, g + 7 - f0, 24); m.caja('losa', 240, g + 7, 0, 44.6, .5, 24.6); for (const [x, z, ry, L] of [[218, 12, 0, 44], [262, -12, Math.PI, 44], [262, 12, Math.PI / 2, 24]]) m.en({ x, y: g, z, ry }, () => m.en({ z: .8 }, () => { celosia(m, L, 3.1, 3.2, nivel); m.caja('cantera', L / 2, 6.3, -.4, L, .8, .8); }));
    m.en({ x: 247, z: -48 }, () => { m.caja('cantera', 0, f0, 0, 29, g + 6 - f0, 73); m.caja('losa', 0, g + 6, 0, 29.6, .5, 73.6); m.en({ x: 14.5, y: g, z: 36, ry: Math.PI / 2 }, () => m.en({ z: .8 }, () => { celosia(m, 72, 2.6, 2.8, nivel); m.caja('cantera', 36, 5.4, -.4, 72, .7, .8); })); m.en({ x: -14.5, y: g, z: -36.5, ry: -Math.PI / 2 }, () => m.en({ z: .8 }, () => { celosia(m, 48, 2.6, 2.8, nivel); m.caja('cantera', 24, 5.4, -.4, 48, .7, .8); })); });
    m.en({ x: 238, y: g, z: 12.9 }, () => { m.caja('vidrio', 0, 0, .02, 13, 2.9, .12); m.caja('losa', 0, 2.9, 1.2, 15, .3, 3); });
  }); void LT; void muro;
}
