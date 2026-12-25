// Piezas arquitectónicas comunes. Una fachada se dibuja en su plano local: x a lo largo, y arriba, +z hacia la calle.
import { THREE, arco, vano } from './kit.mjs';
export { arco, vano };
export const FONDO = nivel => nivel ? +(process.env.FONDO ?? -1.5) : 0;
export const largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const centroide = P => P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]);
/** Dibuja fn(m, L) en el plano de la arista a-b, vista desde afuera (lejos de `dentro`). x va de 0 a L, de izquierda a derecha. */
export function cara(m, a, b, dentro, fn, y = 0) {
  let ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); const c = mezcla(a, b, .5);
  if (Math.sin(ry) * (c[0] - dentro[0]) + Math.cos(ry) * (c[1] - dentro[1]) < 0) { [a, b] = [b, a]; ry += Math.PI; }
  return m.en({ x: a[0], z: a[1], y, ry }, () => fn(m, largo(a, b)));
}
/** Marco local de un edificio: origen en o, +x por (dx,dz). Devuelve ry para en(). */
export const rumbo = (dx, dz) => Math.atan2(-dz, dx);
/** Muro con vanos y su fondo oscuro. vanos: [{x, y, w, h, arco, panel}] */
export function muro(m, panel, L, h, vanos, { esp = .5, y = 0, x = 0, nivel = 1, marco, balcon, reja, hondo = .35 } = {}) {
  const hueco = v => v.arco ? arco(v.x, y + v.y, v.w, v.h, v.arco === true ? 1 : v.arco) : vano(v.x, y + v.y, v.w, v.h), calado = esp >= 1; // con volumen macizo detrás, el vano va pintado al frente
  m.placa(panel, [[x, y], [x + L, y], [x + L, y + h], [x, y + h]], esp, calado ? vanos.map(hueco) : [], nivel ? 8 : 4); if (!calado) hondo = -.09;
  for (const v of vanos) {
    if (calado) m.caja(v.panel ?? 'vidrio', v.x, y + v.y, -hondo - .06, v.w + .1, v.h + .05, .08); else m.en({ z: .05 }, () => m.placa(v.panel ?? 'vidrio', new THREE.Shape(hueco(v).getPoints(nivel ? 8 : 4)), .08));
    if (!nivel) continue;
    if (marco) { const g = .22; m.caja(marco, v.x - v.w / 2 - g / 2, y + v.y, .04, g, v.h, .14); m.caja(marco, v.x + v.w / 2 + g / 2, y + v.y, .04, g, v.h, .14); m.caja(marco, v.x, y + v.y + v.h, .07, v.w + .9, .26, .26); }
    if (!v.arco && v.h > 1.4) { m.caja(marco ?? panel, v.x, y + v.y, -hondo + .02, .09, v.h, .07); m.caja(marco ?? panel, v.x, y + v.y + v.h * .68, -hondo + .02, v.w, .08, .07); }
    if (balcon && v.balcon !== false) { m.caja(balcon, v.x, y + v.y - .18, .42, v.w + .9, .18, .84); balcones(m, reja ?? 'herreria', v.x, y + v.y, v.w + .8); }
  }
}
export function balcones(m, p, x, y, w, sal = .78, alto = 1) { for (const [a, b] of [[[x - w / 2, sal], [x + w / 2, sal]], [[x - w / 2, 0], [x - w / 2, sal]], [[x + w / 2, 0], [x + w / 2, sal]]]) { m.barra(p, [a[0], y + alto, a[1]], [b[0], y + alto, b[1]], .035, 4); const n = Math.max(1, Math.round(largo(a, b) / .32)); for (let i = 0; i <= n; i++) { const q = mezcla(a, b, i / n); m.barra(p, [q[0], y, q[1]], [q[0], y + alto, q[1]], .018, 3); } } }
/** Portal: arcos iguales con pilares, techo y pared al fondo. */
export function portal(m, { panel, pilar = panel, fondo = panel, L, n, h, clave, claro = .74, y = 0, x = 0, hondo = 4, esp = .7, columna = false, nivel = 1, puertas = 'madera', rebaje = 1, hp = 2.9 }) {
  const p = L / n, w = p * claro, H = []; for (let i = 0; i < n; i++) H.push(arco(x + (i + .5) * p, y, w, clave, rebaje));
  if (columna) { // columnas redondas: el muro empieza en la imposta
    const r = w / 2, imp = clave - r * rebaje, s = new THREE.Shape(); s.moveTo(x, y + imp); for (let i = 0; i < n; i++) { const c = x + (i + .5) * p; s.lineTo(c - r, y + imp); s.absellipse(c, y + imp, r, r * rebaje, Math.PI, 0, true); } s.lineTo(x + L, y + imp); s.lineTo(x + L, y + h); s.lineTo(x, y + h); s.lineTo(x, y + imp);
    m.placa(panel, s, esp, [], nivel ? 8 : 4); const d = Math.min(p - w, esp) * .46;
    for (let i = 0; i <= n; i++) { const c = Math.min(x + L - d, Math.max(x + d, x + i * p)); m.cil(pilar, c, y, -esp / 2, d, d * .9, imp, nivel ? 12 : 6); m.caja(pilar, c, y, -esp / 2, d * 2.5, .35, d * 2.5); m.caja(pilar, c, y + imp - .28, -esp / 2, d * 2.6, .3, d * 2.6); }
  } else m.placa(panel, [[x, y], [x + L, y], [x + L, y + h], [x, y + h]], esp, H, nivel ? 8 : 4);
  m.caja(fondo, x + L / 2, y, -hondo - .15, L, h, .3); m.caja(fondo, x + L / 2, y + h - .25, -hondo / 2, L, .25, hondo); for (const e of [x + .15, x + L - .15]) m.caja(fondo, e, y, -hondo / 2 - esp / 2, .3, h, hondo - esp);
  if (nivel) for (let i = 0; i < n; i++) if (puertas) m.caja(puertas, x + (i + .5) * p, y, -hondo + .04, Math.min(1.7, w * .6), hp, .1);
}
/** Cornisa corrida de tres hiladas */
export function cornisa(m, panel, L, y, { x = 0, sal = .45, alto = .6 } = {}) { [[.4, .35], [.32, .7], [.28, 1]].reduce((q, [a, s]) => { m.caja(panel, x + L / 2, q, sal * s / 2 - .1, L + sal * s * 1.2, alto * a, sal * s + .2); return q + alto * a; }, y); }
/** Balaustrada con pedestales y remates */
export function balaustrada(m, panel, L, y, { x = 0, alto = 1.1, cada = 4, remate = true, z = -.25, nivel = 1 } = {}) {
  const n = Math.max(1, Math.round(L / cada)); m.caja(panel, x + L / 2, y, z, L, .2, .4); m.caja(panel, x + L / 2, y + alto - .18, z, L, .18, .42); if (!nivel) m.caja(panel, x + L / 2, y + .2, z, L, alto - .38, .16);
  for (let i = 0; i <= n; i++) { const c = x + L * i / n; m.caja(panel, c, y, z, .52, alto + .06, .52); if (remate) florero(m, panel, c, y + alto + .06, z, .24, nivel); if (nivel && i < n) { const k = Math.max(2, Math.round(L / n / .42)); for (let j = 1; j < k; j++) m.cil(panel, c + L / n * j / k, y + .2, z, .09, .07, alto - .38, 5); } }
}
export function florero(m, panel, x, y, z, r = .25, nivel = 1) { m.torno(panel, x, y, z, [[0, 0], [r * .9, 0], [r * .45, r * .7], [r, r * 1.6], [r * .8, r * 2.5], [r * .25, r * 3], [0, r * 3.7]], nivel ? 8 : 5); }
export function pilastra(m, panel, x, y, h, w = .7, sal = .22) { m.caja(panel, x, y, sal / 2 - .02, w, h, sal); m.caja(panel, x, y, sal / 2 + .05, w * 1.25, h * .06, sal + .14); m.caja(panel, x, y + h * .95, sal / 2 + .05, w * 1.25, h * .05, sal + .14); }
export function fronton(m, panel, x, y, w, alto, { esp = .5, z = 0, curvo = false } = {}) { if (curvo) { const s = new THREE.Shape(); s.moveTo(x - w / 2, y); s.absellipse(x, y, w / 2, alto, Math.PI, 0, true); s.lineTo(x - w / 2, y); m.en({ z }, () => m.placa(panel, s, esp, [], 10)); } else m.en({ z }, () => m.placa(panel, [[x - w / 2, y], [x + w / 2, y], [x, y + alto]], esp)); }
/** Cuerpo de campanario: cuatro caras con arcos. Origen al centro. n arcos por cara */
export function campanario(m, panel, y, a, h, { n = 1, w = a * .42, ha = h * .68, base = h * .12, remate = panel, nivel = 1, campana = 'bronce', esp = .55 } = {}) {
  for (let i = 0; i < 4; i++) m.en({ y, ry: i * Math.PI / 2 }, () => m.en({ x: -a / 2, z: a / 2 }, () => { const H = []; for (let k = 0; k < n; k++) H.push(arco(a * (k + .5) / n, base, w / (n > 1 ? n * .62 : 1), ha)); m.placa(panel, [[0, 0], [a, 0], [a, h], [0, h]], esp, H, nivel ? 8 : 4); if (nivel) for (const q of [.35, a - .35]) pilastra(m, remate, q, 0, h, .5, .16); cornisa(m, remate, a, h - .05, { sal: .4, alto: .5 }); }));
  m.caja(panel, 0, y, 0, a - .2, .2, a - .2); m.caja(panel, 0, y + h - .1, 0, a - .1, .5, a - .1); if (nivel) m.torno(campana, 0, y + base + ha * .25, 0, [[0, ha * .42], [a * .07, ha * .4], [a * .1, ha * .18], [a * .15, 0], [0, .02]], 12);
}
export function cupula(m, panel, x, y, z, r, alto, lados = 24, pliegue = 40) { const P = []; for (let i = 0; i <= 8; i++) { const t = i / 8 * Math.PI / 2; P.push([Math.max(1e-3, r * Math.cos(t)), alto * Math.sin(t)]); } m.torno(panel, x, y, z, P, lados, pliegue); }
export function linterna(m, panel, tapa, x, y, z, r, h, nivel = 1) { m.cil(panel, x, y, z, r, r, h, 8); if (nivel) for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 6.2832; m.caja('vidrio', x + Math.sin(a) * r * .93, y + h * .2, z + Math.cos(a) * r * .93, r * .34, h * .62, .06, a); } m.cil(panel, x, y + h, z, r * 1.25, r * 1.25, h * .08, 8); cupula(m, tapa, x, y + h * 1.08, z, r * 1.05, r * .95, 12); }
export function cruz(m, panel, x, y, z, h, ry = 0) { m.en({ x, y, z, ry }, () => { m.caja(panel, 0, 0, 0, h * .09, h, h * .09); m.caja(panel, 0, h * .6, 0, h * .55, h * .09, h * .09); }); }
/** Reloj redondo sobre la cara, centro en y */
export function reloj(m, x, y, r, z = .06, aro = 'blanco') { m.en({ x, y, z, rx: Math.PI / 2 }, () => { m.cil(aro, 0, 0, 0, r * 1.18, r * 1.18, .1, 24); m.cil('caratula', 0, .02, 0, r, r, .14, 24); }); m.barra('herreria', [x, y, z + .2], [x, y + r * .8, z + .2], .04, 4); m.barra('herreria', [x, y, z + .2], [x + r * .5, y - r * .15, z + .2], .05, 4); }
export function asta(m, x, y, z, h) { m.barra('herreria', [x, y, z], [x, y + h, z], .07, 5, .04); }
/** Losa con pretil sobre una huella */
export function azotea(m, P, y, { losa = 'azotea', huecos = [] } = {}) { m.prisma(losa, P, y - .3, .32, huecos); }
/** Metros de la huella hacia adentro */
export function encoge(P, d) { const c = centroide(P); return P.map(p => { const L = largo(c, p), k = (L - d * 1.35) / L; return [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]; }); }
/** Arco apuntado como hueco */
export function ojiva(x, y, w, h) { const r = w / 2, k = Math.max(0, h - w * .87), p = new THREE.Path(); p.moveTo(x - r, y); p.lineTo(x - r, y + k); p.absarc(x + r, y + k, w, Math.PI, Math.PI * 2 / 3, true); p.absarc(x - r, y + k, w, Math.PI / 3, 0, true); p.lineTo(x + r, y); p.lineTo(x - r, y); return p; }
