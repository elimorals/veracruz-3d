// Monumentos de la ciudad abierta. Cada ficha sale de monumentos/expedientes/indice.json.
import { CIUDAD } from './ciudad.js';
export const FICHAS = __FICHAS__.filter(f => f.ciudad === CIUDAD.id && Array.isArray(f.centro));
export const fichaDe = id => FICHAS.find(f => f.id === id);
