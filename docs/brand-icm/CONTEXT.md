# Cómo trabajar con la biblioteca

Biblioteca ligera de [ICM Architect](https://github.com/RinDig/icm-architect/tree/8bc2f5610d3843b3ffa31a142effe6b6337fef3c). Un solo contrato cubre las cuatro colecciones porque se consultan de forma independiente. Cada plan termina en un brief editable. La publicación queda fuera de este recurso.

## Inputs

- Working · pedido actual y, si hay una actualización, fuente pública original.
- Reference · `AGENTS.md` y la ficha indicada por la tarea. Para una pieza elegí una ruta en `plans/map.md`.
- Reference · al crear una ficha copiá sólo la plantilla correspondiente de `_templates/source.md`, `_templates/concept.md`, `_templates/claim.md` o `_templates/plan.md`.

## Proceso

1. Para un encargo, copiá [el brief](_templates/brief.md) al espacio de trabajo de la campaña. Completalo con el plan elegido y las fichas enlazadas. Ante una diferencia con documentos del repositorio, priorizá [la web publicada](sources/web.md) y [el perfil oficial](sources/instagram.md) para cada canal. Mantené los datos privados y los borradores fuera de este repositorio público.
2. Para actualizar evidencia, guardá el fragmento público en texto plano en `sources/raw/` con una clave nueva y separadores `Page N`. Registrá URL, fecha, alcance y página en la ficha de fuente. Conservá las capturas de texto previas para validar citas antiguas.
3. Enlazá una idea por ficha y separá la lectura editorial de las palabras exactas. Usá comillas rectas y la referencia `(clave p1)`. En textos literales conservá la ortografía original. Usá nombres de archivo en minúsculas con guiones. Describí personas por rol.
4. Si una afirmación depende de un resultado, un cliente o una fuente externa, registrá su alcance en `claims/` antes de usarla. Si cambia la evidencia, revisá las fichas y los planes que la citan.

## Outputs

El brief vive con el encargo. La biblioteca conserva fuentes, conceptos, afirmaciones y planes. El campo `status` indica el alcance de cada ficha. Un plan en estado `propuesta` espera una decisión editorial.

## Check

Desde esta carpeta, con Python 3.10 o posterior, regenerá los índices y verificá los cambios.

```sh
python -I _tools/index.py sources concepts claims plans
python -I _tools/quotes.py --show-cuts
python -I _tools/links.py
```

Quien edita coteja el sentido y la puntuación de las citas con la página indicada, abre los enlaces externos modificados y confirma que cada promesa esté respaldada. Los scripts normalizan el texto y comprueban rutas locales. Corregí cualquier diferencia antes de entregar. El control final de cada brief figura en su plan.

Los tres scripts se distribuyen con su [licencia MIT](_tools/LICENSE).
