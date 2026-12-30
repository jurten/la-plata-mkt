# Portfolio con índice y fichas de proyecto

## Actualización del 30 de diciembre de 2026

En las dos fichas, «Las piezas» es un acordeón de cinco paneles (`WorkPieces.astro`). Reemplaza al rompecabezas, al par de imágenes y a la barra de capítulos.

- Las imágenes están en `public/work/<tipo>-photos/piece-N.webp`. Al cambiar una, `npm run assets:grain` vuelve a imprimir su copia en grano azul; el tamaño y el punto que debe quedar a la vista se anotan en `piecePhotos` (`src/lib/projects.ts`).
- Brios usa las fotos de su sitio, generadas con IA. Hay que reemplazarlas, junto con la nota, cuando la clínica entregue las suyas.
- Laumann usa las ilustraciones de su sitio, ampliadas sobre sus colores.
- La elección usa botones de opción nativos, así que funciona con teclado y sin JavaScript. El script solo agrega que el mouse abra al señalar.

## Actualización del 28 de diciembre de 2026

A pedido del usuario, `/trabajos/` y `/en/work/` muestran solo trabajos entregados: Brios Clínica Veterinaria, con su diseño nuevo, y Laumann & Asociados. Se quitaron los tres estudios conceptuales, sus fichas, sus PNG y el generador de esos PNG. Después el usuario pidió sumarlos también a la landing: `PortfolioReveal` usa los mismos datos y capturas en lugar de los mockups conceptuales, y conserva el recorrido Trionn, Coverflow y el equipo. El recorrido horizontal se calcula según la cantidad de paneles. Esta sección reemplaza lo que el resto del documento dice sobre estudios conceptuales, cantidad de fichas, columnas y filtros.

- El índice usa dos columnas y capturas 16:9. Los filtros aparecen solo cuando alguno reduce la lista (`usefulWorkFilters`); con los dos trabajos actuales no se muestran.
- `npm run assets:work` captura los sitios publicados: portada, detalle, video y póster. Necesita `ffmpeg`. El video de Brios termina antes de la sección del equipo, que todavía tiene nombres pendientes.
- La ficha de Laumann enlaza a `https://laumannasociados.com.ar/`. Brios no tiene enlace porque su sitio es una vista previa con `noindex`.

Implementación del 20 de noviembre de 2026 a partir de las referencias elegidas: [Studio Size](https://studio-size.com/work/) para el índice y [Granola de Ragged Edge](https://raggededge.com/partnerships/granola) para la ficha y la curvatura inferior de las imágenes. Alcance corregido explícitamente por el usuario: únicamente `/trabajos/`, `/en/work/` y sus fichas. La landing conserva intactos su recorrido Trionn, Coverflow táctil y equipo. No se alteran sus componentes, escenas ni animaciones, ni los tokens globales.

El índice comparte `WorkGallery.astro` entre `/trabajos/` y `/en/work/`. Usa tres columnas en escritorio, dos en tablet y una en móvil, con filtros de contenido, web y sistemas. Cada proyecto muestra rubro y servicios. Sin JavaScript se ven todos y los enlaces siguen funcionando. No se importa desde la landing.

Las seis fichas estáticas se generan desde `src/lib/projects.ts`, en `/trabajos/[project]/` y `/en/work/[project]/`. `WorkDetailPage.astro` presenta contexto, problema, propuesta, visuales y alcance, con capítulos y navegación al siguiente proyecto. La vuelta guarda un enlace a la posición del proyecto de origen. El selector de idioma conserva la ficha y el fragmento. Los títulos y subtítulos no llevan punto final.

## Contenido

Los tres ejemplos existentes siguen siendo estudios conceptuales. No se publican identidades de clientes, resultados, testimonios ni destinos externos inventados. Los enlaces web, Instagram y otros se añaden a `projectDetails[type].links` únicamente con destinos reales suministrados. El bloque de enlaces no se muestra cuando está vacío.

`public/work/` contiene capturas de los mockups HTML/CSS originales y paneles tipográficos en español e inglés. No contienen imágenes de las agencias de referencia. `scripts/generate-work-previews.mjs` los vuelve a generar usando el servidor local en el puerto 4321 y elimina sus rutas temporales al finalizar. Cada PNG lleva su origen en metadatos; al regenerarlos debe conservarse ese origen.

## Movimiento y respaldos

Actualización del 29 de diciembre de 2026: la lente no se usa en pantallas táctiles. El teléfono desplaza la página antes de que el script redibuje el canvas, y las imágenes quedaban atrasadas y tapaban los títulos. Ahí se ven siempre las imágenes HTML.

Actualización del 28 de diciembre de 2026: la curva inferior (`work-curve.ts`) se reemplazó por la lente compartida `image-lens.ts`, porque dos páginas deformaban las imágenes de dos maneras distintas y la curva las dejaba deformadas en reposo. Las piezas de Brios se arman una vez al llegar, sin seguir el scroll. La ficha abre con el nombre del cliente y el sitio debajo. «Siguiente proyecto» usa la cortina porque no comparte imagen. Las reglas vigentes están en `DESIGN.md`, “Inner pages: one role, one look”.

La imagen del índice y la portada de su ficha comparten un nombre de View Transition. Los navegadores compatibles expanden el preview al navegar entre documentos; el resto conserva navegación HTML normal. La navegación de proyectos evita la transición circular del menú, que sigue disponible para las demás rutas.

`work-curve.ts` presenta las imágenes visibles mediante OGL. El fragment shader desplaza el muestreo horizontal progresivamente en el borde inferior del viewport. El scroll sigue siendo nativo y solo programa un dibujo cuando cambia la posición, el tamaño, la visibilidad o el filtro. El canvas compone por encima de las barras fijas y recorta esa zona explícitamente para evitar cortes por oclusión del compositor. El botón de WhatsApp permanece encima. No hay un bucle permanente de renderizado.

Las imágenes HTML conservan espacio, texto alternativo y carga nativa. Movimiento reducido, colores forzados, entrada táctil, falta o pérdida de WebGL, y ausencia de JavaScript muestran las imágenes normales. Los recursos gráficos y observadores se liberan al salir; la caché de navegación los restaura al volver.

## Validación

`tests/e2e/portfolio-reveal.spec.ts` comprueba filtros y teclado, las tres composiciones responsivas, navegación de fichas e idiomas, View Transitions en Chromium, pérdida de contexto y movimiento reducido, navegación sin JavaScript y reversibilidad del hold del equipo. Los respaldos se prueban también en Firefox; no se atribuye a Firefox una comprobación del zoom nativo ni de WebGL.

`scripts/work-showcase-audit.mjs` captura escritorio de 1440 px, tablet de 820 px y móvil de 390 px, detalle, filtros, hover, tema oscuro y efecto real. Las capturas completas usan las imágenes HTML para no confundir una capa fija de un viewport con el documento entero. La curvatura se verifica en una captura independiente del viewport. Evidencia en `.impeccable/review/work-showcase/`. La antigua captura `desktop-home-work.png` fue invalidada por la corrección de alcance y no representa el resultado final.

El build genera y verifica las 16 páginas públicas de la navegación y del portfolio. El test unitario preexistente de favicon espera un azul que el SVG actual no contiene; ni ese SVG ni ese test se modificaron en este trabajo.
