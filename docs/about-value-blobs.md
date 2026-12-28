# Valores en cromo líquido

Reemplaza las secuencias de luz de neón (historial en Git). El usuario aprobó el 28 de diciembre de 2026 que los dibujos de Nosotros compartan el material de Enfoque.

## Las tres escenas

- **Combinar miradas:** dos gotas se acercan, se funden y forman unos binoculares.
- **Entender el problema:** una gota cerrada se abre en una lupa.
- **Articular soluciones:** tres gotas encuentran su lugar y engranan.

Cada escena se reproduce una vez al llegar, sostiene el objeto y se repite solo con un clic. Los tiempos, el sonido y la lente del cursor son los que ya tenía la página.

## Cómo funciona

`about-value-blobs.ts` dibuja en dos pasos. El primero mezcla la distancia de las gotas con la del objeto y sombrea el metal con un estudio de luces blancas y banderas negras; al final aparece el objeto renderizado. El segundo es el shader de la hero, sin modificar.

Cada valor tiene dos archivos en `public/about/`:

- `{valor}.webp`: el objeto. Es también la imagen fija, así que se descarga una sola vez.
- `{valor}-shape.png`: su forma. El rojo es la distancia al contorno; verde y azul, la inclinación de la superficie. Si cambia el objeto hay que rehacer este mapa.

Las escenas visibles esperan a que cargue su metal y arrancan juntas, para conservar el orden. Con movimiento reducido, colores forzados, sin JavaScript, sin WebGL2 o si se pierde el contexto queda la imagen fija.

## Origen de las imágenes

Los tres objetos se generaron en Higgsfield (Nano Banana 3) con los objetos de Enfoque como referencia de material, y se recortaron del fondo. Las cinco piezas de `public/work/legal-pieces/` se generaron con GPT Image 2.6 a partir de las de Brios y comparten su contorno.

`tests/e2e/about-motion.spec.ts` revisa la reproducción, el sonido, la repetición y las alternativas fijas.
