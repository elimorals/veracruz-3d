// Atrás cierra lo que está abierto, en vez de salir de la ciudad. Es la versión de esta ciudad de un archivo que propuse para México 3D: https://github.com/CoyStan/mexico-3d/pull/50
const abiertas = []; // la función que cierra cada cosa abierta, de la primera a la última
let pasos = history.state?.pasos ?? 0, turno = 0, regreso = null; // regreso: la dirección de antes, mientras el navegador quita pasos
/** Deja en el historial un paso por cada cosa abierta. Espera un instante: si al cerrar una se abre otra, usan el mismo. */
function cuadrar() {
  turno ||= setTimeout(() => {
    turno = 0; if (regreso) return; // al llegar, popstate llama aquí otra vez
    while (pasos < abiertas.length) { // cada paso lleva anotado cuántas cosas quedan abiertas al volver a él; se anota al dejarlo porque compartir lo puede borrar
      history.replaceState({ ...history.state, pasos }, ''); history.pushState({ pasos: ++pasos }, '');
    }
    const sobran = pasos - abiertas.length; if (sobran) { pasos -= sobran; regreso = location.href; history.go(-sobran); }
  });
}
addEventListener('popstate', ({ state }) => {
  pasos = state?.pasos ?? pasos; // un paso sin anotar no es de aquí: es un enlace de la página
  if (regreso) { history.replaceState(state, '', regreso); regreso = null; } // se quitaron los que sobraban: la dirección se queda igual
  else while (abiertas.length > pasos) abiertas.pop()(); // alguien tocó Atrás
  cuadrar();
});
cuadrar(); // al volver a cargar la página ya no hay nada abierto, pero el historial lo recuerda
/** cerrar esconde algo. Regresa una función para avisar que eso se mostró (true) o se escondió (false), sin importar cómo. Repetir el aviso no hace nada. */
export function conAtras(cerrar) {
  return si => { const i = abiertas.indexOf(cerrar); if (si === (i >= 0)) return; if (si) abiertas.push(cerrar); else abiertas.splice(i, 1); cuadrar(); };
}
