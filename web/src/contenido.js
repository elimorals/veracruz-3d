// Lo que cambia de una ciudad a otra: vista inicial, salidas para manejar y recorrido. Cada frase lleva su fuente.
import { CIUDAD } from './ciudad.js';
const MONTE = 'https://www.inegi.org.mx/app/cuadroentidad/Ver/2018/01/1_2';
const TODO = {
  veracruz: {
    lema: 'El puerto, el Golfo y la ciudad que creció a su orilla',
    inicio: [-96.13480, 19.20080, 15.9, 70, 236], inicioMovil: [-96.13520, 19.20060, 15.2, 64, 236],
    salidas: {
      auto: [['Malecón', 'Frente al faro y los muelles', -96.13230, 19.20060, 300], ['Bulevar Ávila Camacho', 'Por la costa, hacia Villa del Mar', -96.12640, 19.18820, 160], ['Playa Mocambo', 'Boca del Río', -96.10560, 19.13560, 340], ['Zócalo', 'Entre la catedral y el palacio', -96.13880, 19.20080, 150], ['San Juan de Ulúa', 'La entrada a la fortaleza', -96.13080, 19.21060, 200]],
      lancha: [['Dársena del puerto', 'Frente al malecón', -96.12840, 19.20290, 70], ['Isla de Sacrificios', 'Aguas al norte de la isla', -96.09200, 19.18300, 180], ['Villa del Mar', 'Frente a la playa', -96.11700, 19.18350, 200], ['Playa Mocambo', 'Mar abierto hacia Boca del Río', -96.09300, 19.13400, 190], ['Entrada del puerto', 'Entre los rompeolas', -96.11300, 19.20400, 265]],
    },
    paradas: [
      { titulo: 'El malecón y el faro', vista: [-96.13332, 19.20156, 17.1, 68, 148], hora: 16.5, id: 'faro-carranza', texto: 'La Gran Plaza Malecón nació de las obras del puerto inauguradas en 1902. Enfrente está el faro que en 1914 fue sede del gobierno de Venustiano Carranza.', fuente: 'https://www.hmdb.org/m.asp?m=137377', nombre: 'HMDB (placa histórica)' },
      { titulo: 'La plaza y la catedral', vista: [-96.13825, 19.19995, 17.6, 62, 60], hora: 16, id: 'catedral-veracruz', texto: 'La catedral se terminó en 1731 y da directo a la calle, sin atrio. La torre es posterior. Sus candiles de Baccarat fueron un regalo del Imperio austrohúngaro.', fuente: 'https://desdelafe.mx/noticias/turismo-religioso/catedral-de-veracruz-arquitectura-historia/', nombre: 'Desde la Fe' },
      { titulo: 'Palacio Municipal', vista: [-96.13795, 19.20060, 17.7, 62, 56], hora: 15.5, id: 'palacio-municipal-veracruz', texto: 'Se empezó en 1609 y se terminó en 1627. En 1758 se le añadió una torre con reloj.', fuente: 'https://veracruz.mx/atractivo.php?idnota=1508', nombre: 'Gobierno de Veracruz' },
      { titulo: 'Baluarte de Santiago', vista: [-96.13326, 19.19809, 18, 58, 124], hora: 10, id: 'baluarte-santiago', texto: 'Es lo que queda en pie de los baluartes que rodeaban la ciudad. La muralla se terminó de demoler en 1880.', fuente: 'https://www.hmdb.org/m.asp?m=137401', nombre: 'HMDB (placa histórica)' },
      { titulo: 'San Juan de Ulúa', vista: [-96.13110, 19.20920, 16.5, 60, 20], hora: 17, id: 'san-juan-de-ulua', texto: 'Fue fortaleza, prisión y taller del Arsenal Nacional. Aquí entregó las armas la última guarnición española, el 23 de noviembre de 1825.', fuente: 'https://revistas.inah.gob.mx/index.php/anales/article/download/7118/7961', nombre: 'Anales del INAH' },
      { titulo: 'El puerto nuevo', vista: [-96.16500, 19.23500, 13.7, 66, 320], hora: 11, texto: 'La bahía norte empezó a operar en julio de 2019. Su rompeolas poniente mide 4 kilómetros 245 metros.', fuente: 'https://expansion.mx/empresas/2019/07/03/la-modernizacion-del-puerto-de-veracruz-inicia-operaciones', nombre: 'Expansión' },
      { titulo: 'Isla de Sacrificios', vista: [-96.09210, 19.17500, 15.7, 66, 300], hora: 9, texto: 'La expedición de Juan de Grijalva la registró en 1518. Mide unos 450 metros de largo y está cerrada al público.', fuente: 'https://es.wikipedia.org/wiki/Isla_de_Sacrificios', nombre: 'Wikipedia' },
      { titulo: 'Villa del Mar', vista: [-96.12350, 19.18300, 16.2, 70, 335], hora: 'ocaso', texto: 'Playa urbana de 900 metros de largo y arena gris compacta, buena para caminar.', fuente: 'https://www.verplayas.com/playa-villa-del-mar-veracruz-boca-del-rio/', nombre: 'VerPlayas' },
      { titulo: 'Boca del Río', vista: [-96.10250, 19.10100, 15.3, 68, 230], hora: 16.5, texto: 'Se llama así porque aquí desemboca el río Jamapa. En 1518 la gente de Grijalva lo llamó río de las Banderas.', fuente: 'https://en.wikipedia.org/wiki/Boca_del_R%C3%ADo,_Veracruz', nombre: 'Wikipedia (inglés)' },
    ],
  },
  xalapa: {
    lema: 'La capital entre cerros, lagos y niebla',
    inicio: [-96.92270, 19.52800, 16.2, 68, 8], inicioMovil: [-96.92270, 19.52780, 15.5, 62, 8],
    salidas: { auto: [['Calle Enríquez', 'Entre la catedral y el palacio', -96.92260, 19.52740, 90], ['Paseo de los Lagos', 'Junto al agua', -96.92050, 19.51640, 180], ['Museo de Antropología', 'Avenida Xalapa', -96.92990, 19.55030, 200], ['Estadio Xalapeño', 'Zona universitaria', -96.92030, 19.52090, 120], ['Coatepec', 'El centro del pueblo cafetalero', -96.96100, 19.45300, 0]], lancha: [] },
    paradas: [
      { titulo: 'Catedral de Xalapa', vista: [-96.92300, 19.52777, 17.6, 64, 13], hora: 11, id: 'catedral-xalapa', texto: 'La llaman la catedral de la torre mocha: la segunda torre nunca se levantó. La fachada neogótica es de 1896.', fuente: 'https://es.wikipedia.org/wiki/Catedral_de_Xalapa', nombre: 'Wikipedia' },
      { titulo: 'Palacio de Gobierno', vista: [-96.92252, 19.52701, 17.4, 62, 172], hora: 15, id: 'palacio-gobierno-xalapa', texto: 'La obra empezó en 1855, pero la forma de hoy viene de la reconstrucción de 1936 a 1940.', fuente: 'https://www.posta.com.mx/mexico/palacio-de-gobierno-de-xalapa-estara-en-rehabilitacion-por-que/v-vl1767681', nombre: 'POSTA' },
      { titulo: 'Paseo de los Lagos', vista: [-96.91950, 19.51480, 16.3, 66, 330], hora: 16.5, texto: 'Se inauguró el 16 de septiembre de 1974, junto al dique que en el siglo XIX movía una fábrica textil. La fábrica es hoy la Casa del Lago.', fuente: 'https://www.uv.mx/cluv/historia-2', nombre: 'Casa del Lago UV' },
      { titulo: 'Estadio Xalapeño', vista: [-96.91933, 19.52017, 17.1, 60, 40], hora: 10, texto: 'Se inauguró el 20 de septiembre de 1925. Es obra en concreto armado de Modesto C. Rolland y se levantó en unos tres meses.', fuente: 'https://www.excelsior.com.mx/cultura/riesgo-estadio-xalapeno-joya-patrimonio-veracruz', nombre: 'Excélsior' },
      { titulo: 'Cerro Macuiltépetl', vista: [-96.92060, 19.54780, 15.3, 72, 350], hora: 9, texto: 'Un volcán dentro de la ciudad: va de unos 1,500 metros de altitud en la base del parque a unos 1,600 en la cima. Ahí se han registrado 182 especies de aves.', fuente: 'https://es.wikipedia.org/wiki/Macuilt%C3%A9petl', nombre: 'Wikipedia' },
      { titulo: 'Museo de Antropología', vista: [-96.93119, 19.55051, 16.8, 58, 331], hora: 15.5, id: 'museo-antropologia-xalapa', texto: 'El edificio abrió el 30 de octubre de 1986. Su forma alargada es un homenaje a la geografía de Veracruz.', fuente: 'https://www.uv.mx/max/historia-del-max', nombre: 'MAX, Universidad Veracruzana' },
      { titulo: 'La ciudad en la ladera', vista: [-96.91500, 19.53000, 13.2, 72, 300], hora: 'ocaso', texto: 'La cabecera municipal está a 1,392 metros sobre el nivel del mar.', fuente: MONTE, nombre: 'INEGI' },
    ],
  },
  cordoba: {
    lema: 'La ciudad de los Treinta Caballeros, al pie de la sierra',
    inicio: [-96.93460, 18.89400, 16.6, 66, 320], inicioMovil: [-96.93460, 18.89400, 15.9, 60, 320],
    salidas: { auto: [['Parque 21 de Mayo', 'Entre la catedral y los portales', -96.93500, 18.89400, 45], ['Avenida 1', 'Frente al Portal de Zevallos', -96.93480, 18.89450, 130], ['Fortín de las Flores', 'El centro', -96.99900, 18.90100, 90], ['Barranca de Metlac', 'La orilla poniente de Fortín', -97.00700, 18.89860, 270], ['Amatlán de los Reyes', 'El centro del pueblo', -96.91540, 18.84450, 0]], lancha: [] },
    paradas: [
      { titulo: 'Parque 21 de Mayo', vista: [-96.93486, 18.89431, 17.3, 62, 320], hora: 11, texto: 'Empezó como tianguis y a fines del siglo XIX ya era un parque de estilo inglés. Su nombre honra la defensa de Córdoba en 1821.', fuente: 'https://turismo.cordoba.gob.mx/en', nombre: 'Turismo Córdoba (ayuntamiento)' },
      { titulo: 'Catedral de Córdoba', vista: [-96.93409, 18.89336, 17.6, 62, 131], hora: 16.5, id: 'catedral-cordoba', texto: 'Se construyó de 1621 a 1725. Un temblor tiró sus primeras campanas; hoy se exhiben en el atrio.', fuente: 'https://es.wikipedia.org/wiki/Catedral_de_C%C3%B3rdoba_(M%C3%A9xico)', nombre: 'Wikipedia' },
      { titulo: 'Portal de Zevallos', vista: [-96.93463, 18.89462, 18.1, 60, 41], hora: 15.5, id: 'portal-zevallos', texto: 'Agustín de Iturbide y Juan O’Donojú se reunieron aquí el 24 de agosto de 1821 y firmaron los Tratados de Córdoba.', fuente: 'https://turismo.cordoba.gob.mx/en', nombre: 'Turismo Córdoba (ayuntamiento)' },
      { titulo: 'Palacio Municipal', vista: [-96.93529, 18.89445, 17.5, 60, 312], hora: 10, id: 'palacio-municipal-cordoba', texto: 'Es de 1905. Sus 21 arcos recuerdan la batalla del 21 de mayo de 1821.', fuente: 'https://turismo.cordoba.gob.mx/en', nombre: 'Turismo Córdoba (ayuntamiento)' },
      { titulo: 'Fortín de las Flores', vista: [-96.99800, 18.90100, 15.2, 68, 280], hora: 9.5, texto: 'Debe su nombre a un fortín español del siglo XVIII junto al río Metlac y a sus jardines, famosos por las gardenias.', fuente: 'https://escapadas.mexicodesconocido.com.mx/veracruz/fortin-de-las-flores/', nombre: 'México Desconocido' },
      { titulo: 'Al pie de la sierra', vista: [-96.94500, 18.89600, 13.2, 72, 315], hora: 'ocaso', texto: 'La cabecera municipal está a 861 metros sobre el nivel del mar.', fuente: MONTE, nombre: 'INEGI' },
    ],
  },
};
export const TEXTO = TODO[CIUDAD.id];
