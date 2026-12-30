# Transición entre páginas con cortina curva

Una sola cortina azul noche sube desde el borde inferior. Su curva asimétrica cambia de forma durante el recorrido. El logo oficial de LPM aparece en el centro, se mantiene durante la carga y se desvanece mientras la cortina sigue hacia arriba. El menú móvil permanece detrás de la cortina hasta que la cobertura se completa.

El cierre dura 300 ms y la apertura, 440 ms en todas las páginas y tamaños de pantalla. El logo blanco se mantiene centrado durante la carga y mide entre 180 y 360 px de ancho, con límites adicionales para pantallas pequeñas o apaisadas.

En los accesos directos y las recargas, la cortina cubre la pantalla desde el primer pintado y se abre cuando la página está lista. Al activar un enlace interno, el navegador recibe una sugerencia de precarga durante el cierre. La navegación entre documentos comienza cuando termina el cierre. La espera por fuentes e imágenes visibles tiene un límite de 350 ms. Si el módulo de llegada falla, la protección inicial se libera a los cuatro segundos. En el documento de origen la recuperación se activa a los doce segundos.

El cambio de idioma conserva el borrador del formulario y usa la misma cortina tras un fundido de 180 ms en el selector. El botón de repetición del menú móvil reproduce el cierre y la apertura sin recargar la página.

Los fragmentos locales mantienen su desplazamiento original. El paso entre la galería y las fichas mantiene las transiciones de imagen compartida. Los enlaces externos, descargas, nuevas pestañas y clics modificados mantienen su destino nativo. Se omite la cortina al restaurar el historial, con movimiento reducido o con colores forzados.

## Lo que nos mueve

En escritorio las tres ilustraciones de Nosotros y About se reproducen una sola vez como secuencia escalonada. Cada una dura 3,3 segundos y comienza 2,2 segundos después de la anterior. Al terminar mantienen su forma final y no se repiten solas. Un clic o toque sobre una ilustración terminada la repite, tras un fundido de 0,55 s hacia el primer cuadro. Interactuar mientras espera o se mueve no la reinicia. La mano pixelada de la marca solo aparece sobre las ilustraciones terminadas. No hay botones de pausa ni de repetición. En una sola columna, cada ilustración avanza con su propio reloj cuando al menos el 25 % está visible. La reproducción se detiene al salir del área visible, abrir el menú o cambiar de pestaña.

Las ilustraciones no tienen sonido. En una sola columna los inicios se separan al menos 600 ms. Con movimiento reducido, colores forzados o sin WebGL 2 conservan su versión estática.

Las pruebas de navegación están en `tests/e2e/page-transitions.spec.ts` y las de reproducción en `tests/e2e/about-motion.spec.ts`.
