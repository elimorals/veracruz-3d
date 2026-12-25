// Lo que le da vida al atlas: barcos y lanchas simulados. Se carga cuando la ciudad ya está puesta y solo en la costa.
import * as THREE from 'three';
import { Destellos } from './luces.js';
import { Trafico } from './trafico.js';
export class Vida {
  constructor({ escena, mar, calidad, estado }) {
    Object.assign(this, { escena, mar, calidad, estado }); this.grupo = new THREE.Group(); this.grupo.name = 'vida'; this.luces = new Destellos(); this.trafico = new Trafico({ mar, calidad, estado }); this.topes = [];
    this.grupo.add(this.trafico.grupo); escena.escena.add(this.grupo, this.luces.o, this.trafico.espuma); escena.reflejables.push(this.grupo); this.t = null; this.mueve = false;
  }
  /** Antes de cada cuadro. t: reloj de la animación; quieto: la persona pidió menos movimiento */
  paso(t, quieto, usuario) {
    const e = this.escena, m = e.camara.matrixWorld.elements, ojo = OJO.set(m[12], m[13], m[14]), dt = this.t === null || this.fija ? 0 : Math.min(1.5, Math.max(0, t - this.t)); this.t = t; const L = this.luces;
    L.iniciar(e.h, 2 * Math.atan(1 / Math.abs(e.camara.projectionMatrix.elements[5])), ojo); this.mueve = this.trafico.actualizar(ojo, t, quieto ? 0 : dt, e.frustum, L, usuario); L.cerrar();
  }
  enReflejo() { }
  /** Lo que puede estorbarle a la lancha de la persona alrededor de (x, z) */
  estorbos(x, z) { return this.trafico.estorbos(x, z); }
}
const OJO = new THREE.Vector3();
