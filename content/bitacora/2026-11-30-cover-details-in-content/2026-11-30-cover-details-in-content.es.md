---
title: Los datos de cada portada, junto a su artículo
reviewed: false
---

## Qué hicimos

- **El selector ya no necesita una carpeta propia.** Todo lo que merece la pena guardar está ahora en `content/`, y lo tiene Git. Los borradores son temporales, y al elegir una portada se borran los de su artículo.
- **Cada artículo tiene un `cover.yaml`:** los títulos y la escena, el prompt exacto, la semilla y los ajustes, los créditos del modelo y dos marcas de revisión, una para la imagen y otra para el texto alternativo. No se muestra en la web.
- **`content/covers.yaml`** solo contiene los artículos que esperan una portada, con sus escenas. Al elegir una portada, su artículo sale de la lista.
- **`cover-original.webp`** es el borrador que elegí, con todos sus píxeles. `pnpm covers remake` lo usa para volver a hacer la portada y las máscaras sin Krea. Nunca se publica.
- **El selector filtra por lo que falta:** portadas por hacer, borradores entre los que elegir, imágenes y textos alternativos por revisar, y portadas hechas con un estilo anterior.
- **Un menú de administración, solo en desarrollo,** con enlaces al CMS y al selector.
- He pasado al nuevo sistema las 69 portadas que ya había elegido y los 15 artículos que todavía esperan una.

## Qué aprendí

- **Todo el frontmatter de un artículo llega al JavaScript público,** aunque ninguna página lo muestre. Encontré el texto alternativo de un artículo en su archivo de JavaScript. Un archivo aparte que nadie importa no llega ahí.
- La fecha de actualización de un artículo depende de los commits de su archivo `.md`, así que una marca de revisión en el frontmatter haría que pareciera actualizado. `cover.yaml` no cambia la fecha.
- SwarmUI escribe el prompt, la semilla, el modelo y los ajustes dentro de cada PNG. Con los ajustes de hoy, dos de las 69 portadas tendrían un prompt distinto, porque el estilo cambió después de hacerlas.
- Un WebP sin pérdida tiene los mismos píxeles que el PNG. Los 69 originales ocupan 61 MB, cerca de un 40 % menos que en PNG.

## Problemas y soluciones

- La web busca todas las imágenes que hay junto a un artículo, así que habría publicado los originales. Ahora se los salta, y una prueba comprueba que siga siendo así.
- Si al descartar un borrador no quedara ni rastro de él, la «siguiente semilla libre» podría repetir la misma imagen. Ahora cada borrador descartado deja un pequeño archivo con su semilla, hasta que su artículo tiene portada.
- El menú de administración no se veía en la versión publicada, pero su código seguía en el JavaScript público. Con `dev` de `$app/env`, el empaquetador no puede saber que siempre es `false`. Con `import.meta.env.DEV` sí puede, y elimina el código.
- Dos cambios rápidos en la lista podían pisarse. Ahora el selector los hace de uno en uno.

## Enlaces

- [WebP: compresión sin pérdida](https://developers.google.com/speed/webp/docs/webp_lossless_bitstream_specification)
- [sharp: metadatos de una imagen](https://sharp.pixelplumbing.com/api-input/#metadata)
- [MDN: Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)

## Siguiente

- Hacer las portadas que quedan en la lista y revisar los textos alternativos.
