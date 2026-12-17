# Transición entre páginas con cortina curva

Una sola cortina azul noche sube desde el borde inferior. Su curva asimétrica cambia de forma durante el recorrido. El logo oficial de LPM aparece en el centro, se mantiene durante la carga y se desvanece mientras la cortina sigue hacia arriba. El menú móvil permanece detrás de la cortina hasta que la cobertura se completa.

El cierre dura 300 ms y la apertura, 440 ms en todas las páginas y tamaños de pantalla. El logo blanco se mantiene centrado durante la carga y mide entre 180 y 360 px de ancho, con límites adicionales para pantallas pequeñas o apaisadas.

En los accesos directos y las recargas, la cortina cubre la pantalla desde el primer pintado y se abre cuando la página está lista. Al activar un enlace interno, el navegador recibe una sugerencia de precarga durante el cierre. La navegación entre documentos comienza cuando termina el cierre. La espera por fuentes e imágenes visibles tiene un límite de 350 ms. Si el módulo de llegada falla, la protección inicial se libera a los cuatro segundos. En el documento de origen la recuperación se activa a los doce segundos.

El cambio de idioma conserva el borrador del formulario y usa la misma cortina tras un fundido de 180 ms en el selector. El botón de repetición del menú móvil reproduce el cierre y la apertura sin recargar la página.

Los fragmentos locales mantienen su desplazamiento original. El paso entre la galería y las fichas mantiene las transiciones de imagen compartida. Los enlaces externos, descargas, nuevas pestañas y clics modificados mantienen su destino nativo. Se omite la cortina al restaurar el historial, con movimiento reducido o con colores forzados.

## Lo que nos mueve

En escritorio las tres ilustraciones de Nosotros y About se reproducen una sola vez como secuencia escalonada. Cada una dura 3,3 segundos y comienza 2,2 segundos después de la anterior. Al terminar mantienen su forma final y no se repiten solas. Un clic o toque sobre una ilustración terminada la repite junto con su sonido, tras un fundido de 0,55 s hacia el primer cuadro. Interactuar mientras espera o se mueve no la reinicia. La mano pixelada de la marca solo aparece sobre las ilustraciones terminadas. No hay botones de pausa ni de repetición. En una sola columna, cada ilustración avanza con su propio reloj cuando al menos el 25 % está visible. La reproducción se detiene al salir del área visible, abrir el menú o cambiar de pestaña.

Cada ilustración tiene un sonido continuo que la acompaña desde el primer movimiento hasta su forma final y se resuelve exactamente a los 3,3 segundos, y se apaga con un fundido suave de 1 segundo. El último sonido cierra la secuencia con un fundido más largo, de 1,8 segundos. Web Audio sintetiza los tres sonidos al habilitarse el audio, sin archivos externos. Los tres están en re mayor para que los tramos superpuestos de las escenas escalonadas suenen consonantes. Cada uno empieza casi en silencio y crece hacia el final. Solo usan tonos suaves de mazo y un acorde limpio, sin glisandos, batidos ni ruido:

- Combinar miradas, unión: dos voces a izquierda y derecha alternan toques que se acercan en el tiempo y en el estéreo hasta encontrarse en un acorde.
- Entender el problema, revelación: un acorde suave aparece desde el silencio y su timbre se aclara a medida que la elipse se vuelve nítida. Una nota aguda tenue marca la forma final.
- Articular soluciones, sintonía: toques que suben por una escala pentatónica y se asientan en el acorde final.

Los tres se equilibran por energía y tienen un pico limitado para mantenerse en segundo plano.

En escritorio los sonidos empiezan a los 0, 2,2 y 4,4 segundos de la secuencia. En una sola columna cada sonido sigue el reloj de su ilustración y los inicios se separan al menos 600 ms.

El audio se habilita automáticamente si el navegador reconoce la interacción previa al navegar por el sitio. En una visita directa o cuando el navegador exige una nueva interacción, el primer clic o toque real en la página lo habilita sin reiniciar las escenas. Si una ilustración está en movimiento, su sonido se une en el punto exacto de la animación con una entrada de 120 ms, salvo en los últimos 0,6 segundos. Cada ilustración suena una vez por reproducción. Salir del área visible, abrir el menú o cambiar de pestaña silencia el sonido en curso y, al volver, este se une de nuevo a la animación. Con movimiento reducido, colores forzados o sin WebGL 2, las ilustraciones conservan su versión estática y permanecen en silencio.

Las pruebas de navegación están en `tests/e2e/page-transitions.spec.ts` y las de reproducción en `tests/e2e/about-motion.spec.ts`.
