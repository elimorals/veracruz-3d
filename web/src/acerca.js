// Texto del cuadro "Acerca de".
import { CIUDAD } from './ciudad.js';
const costa = t => CIUDAD.costa ? t : '';
export const ACERCA = `
<p>Veracruz 3D es un atlas abierto de tres ciudades del estado: el Puerto de Veracruz con Boca del Río, Xalapa y Córdoba con Fortín. Sigue la idea de <a href="https://github.com/CoyStan/mexico-3d" target="_blank" rel="noopener">México 3D</a>, donde cada ciudad publica su propio mapa.</p>
<h3>Qué es dato</h3>
<ul><li>La huella de cada edificio, el relieve, la orilla del agua, las calles y los nombres.</li><li>La altura, con su origen: medida en OpenStreetMap, estimada por satélite o supuesta. Toca un edificio para verlo.</li><li>La posición del sol a cada hora y fecha.</li><li>La forma en planta de los monumentos. Si dice "aprox.", su altura es estimada.</li></ul>
<h3>Qué es dibujo</h3>
<ul><li>Colores, ventanas, puertas, toldos, tinacos y luces de noche. No describen al edificio real.</li><li>La especie de los árboles. Su lugar y altura vienen de un mapa satelital.</li>${costa('<li>Las olas. La dirección del viento es una de tres situaciones típicas.</li><li><b>Los barcos y las lanchas son simulados.</b> No son posiciones reales ni horarios de nadie. Pasan más seguido que en la vida real.</li>')}<li>El cielo y las nubes.</li><li>El auto${costa(' y la lancha')}. Las calles${costa(' y las orillas')} por donde pasan son dato, pero faltan los sentidos viales, los semáforos${costa(', la profundidad')} y el tránsito. No sirve para manejar${costa(' ni para navegar')} de verdad.</li><li>La altura, las pilas y los barandales de los puentes chicos. Por dónde cruzan sí es dato.</li><li>El detalle de los monumentos. Se modelaron a mano a partir de su planta y de fotos públicas: proporciones, adornos y colores son aproximados.</li></ul>
<h3>Lo que no es</h3>
<p>No sirve para calcular inundaciones ni para construir. El relieve abierto tiene errores de varios metros ${CIUDAD.costa ? 'y el puerto es muy bajo' : 'y aquí hay barrancas y laderas'}.</p>
<h3>Fuentes y licencias</h3>
<ul>
<li>Calles, nombres, uso y parte de los edificios: © colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, ODbL.</li>
<li>Edificios y lugares: <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps Foundation</a>, versión 2026-12-16, ODbL y CDLA Permissive 2.0.</li>
<li>Altura y año de los edificios: <a href="https://sites.research.google/gr/open-buildings/temporal/" target="_blank" rel="noopener">Google Open Buildings 2.5D Temporal</a>, CC BY 4.0.</li>
<li>Relieve: Copernicus DEM GLO-30, © DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018, provisto por la Unión Europea y la ESA.</li>
<li>Imagen de satélite y color del agua: contiene datos modificados de Copernicus Sentinel-2.</li>
<li>Agua 1984 a 2021: JRC Global Surface Water, Comisión Europea.</li>
<li>Cobertura del suelo: © ESA WorldCover 2021, CC BY 4.0.</li>
<li>Población y altura de los árboles: Meta y World Resources Institute, CC BY 4.0.</li>
<li>Fotos consultadas para modelar: Wikimedia Commons. No se incluyen en el sitio.</li><li>Cifras: INEGI, INAH y demás sitios citados en cada tarjeta.</li>
</ul>
<h3>Programa</h3>
<p>Código abierto con licencia MIT. Se basa en <a href="https://github.com/manuelrdz16/tampico-3d" target="_blank" rel="noopener">Tampico 3D</a>, de manuelrdz16, y usa MapLibre GL JS, Three.js y PMTiles. Los modelos de los monumentos usan CC BY 4.0. Tipografías Figtree y Bricolage Grotesque, SIL Open Font License. Todo se sirve desde este mismo sitio.</p>`;
