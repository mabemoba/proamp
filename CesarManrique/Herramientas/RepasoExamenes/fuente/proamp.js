// Copia local con estilo ProAMP: las flechas del teclado funcionan en toda la página,
// sin tener que hacer clic antes en el carrusel o en el selector.
// En el inicio giran el carrusel; dentro de una asignatura cambian entre Examen, Resumen y Ayuda.
document.addEventListener('keydown', ev => {
  if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
  const activo = document.activeElement;
  if (activo && (activo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(activo.tagName))) return;
  const destino = document.querySelector('#app .escena') || document.querySelector('#app .selector');
  if (!destino || destino.contains(activo)) return;
  ev.preventDefault();
  destino.dispatchEvent(new KeyboardEvent('keydown', { key: ev.key, bubbles: true, cancelable: true }));
});
