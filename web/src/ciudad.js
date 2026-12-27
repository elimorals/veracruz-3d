// Qué ciudad se abre. Se decide una vez, al cargar, con ?ciudad=; cambiar de ciudad es abrir otra dirección.
// Vite pone aquí las fichas de ciudades/. Las pruebas en Node no pasan por Vite y usan una costa vacía.
export const CIUDADES = typeof __CIUDADES__ === 'undefined' ? [{ id: 'prueba', nombre: 'Prueba', costa: true, datum: 0, centro: [-96.1337, 19.2003], bbox: [-96.24, 19.04, -96.04, 19.28] }] : __CIUDADES__;
const pedida = new URLSearchParams(globalThis.location?.search ?? "").get('ciudad');
export const CIUDAD = CIUDADES.find(c => c.id === pedida) ?? CIUDADES[0];
/** Altitud real en metros del nivel cero de la escena. En la costa es 0; tierra adentro se resta para que la ciudad quede cerca del origen. */
export const DATUM = CIUDAD.datum ?? 0;
export const COSTA = CIUDAD.costa ? CIUDAD.linea_costa ?? null : null;
/** Mar fuera de los datos: `cruce_z` es donde la costa sale del mapa por el este; `sur`, la costa que sigue de ahí */
export const MAR_FUERA = CIUDAD.mar_fuera ?? null;
export const enlaceA = (id, lang) => lang && lang !== 'es' ? `?ciudad=${id}&lang=${lang}` : `?ciudad=${id}`;
