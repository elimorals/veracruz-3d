import fs from 'node:fs';
import path from 'node:path';
const AQUI = import.meta.dirname, DATOS = path.join(AQUI, 'public/datos'), MON = path.join(AQUI, 'public/monumentos'), CIU = path.join(AQUI, '../ciudades');
// La lista de archivos presentes se fija al construir: así el visor sabe qué puede encender sin pedir nada de más.
const lista = d => fs.existsSync(d) ? fs.readdirSync(d) : [], leer = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const ORDEN = ['veracruz', 'xalapa', 'cordoba'];
export default () => {
  const ciudades = ORDEN.map(id => leer(path.join(CIU, id + '.json')));
  const datos = Object.fromEntries(ORDEN.map(id => [id, lista(path.join(DATOS, id)).filter(f => fs.statSync(path.join(DATOS, id, f)).isFile())]));
  const monumentos = lista(MON).filter(id => fs.existsSync(path.join(MON, id, 'manifest.json')));
  const EXP = path.join(AQUI, '../monumentos/expedientes/indice.json'), fichas = leer(EXP);
  // Datos, detalles y breve historia de cada lugar, cada renglón con su fuente
  const masDe = id => { try { const { datos, mira, historia } = leer(path.join(path.dirname(EXP), id + '.datos.json')); return { datos, mira, historia }; } catch { return {}; } };
  return {
    root: AQUI, base: './', publicDir: 'public',
    define: { __CIUDADES__: JSON.stringify(ciudades), __DATOS__: JSON.stringify(datos), __MONUMENTOS__: JSON.stringify(monumentos), __FICHAS__: JSON.stringify(fichas.map(({ huellas, ...f }) => ({ ...f, ...masDe(f.id) }))), __VERSION__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
    build: { outDir: path.join(AQUI, 'dist'), emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 2200, assetsInlineLimit: 0, rolldownOptions: { output: { assetFileNames: a => /\.mjs$/.test(a.names?.[0] ?? a.name ?? '') ? 'assets/[name]-[hash].js' : 'assets/[name]-[hash][extname]' } } },
    worker: { format: 'es' },
  };
};
