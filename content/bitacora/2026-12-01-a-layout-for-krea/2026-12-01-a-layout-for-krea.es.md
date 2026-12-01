---
title: Un boceto para que Krea empiece
reviewed: false
---

## Qué hicimos

- **Ahora las portadas parten de un boceto,** para que quepan en las tarjetas, que solo muestran el centro de cada portada. Tiene los lados oscuros, una barra borrosa donde va cada título y un bloque para la máquina. Krea dibuja la portada encima, y el prompt no ha cambiado.
- **Está activado por defecto** en `pnpm covers draft` y en el selector, y puedo desactivarlo. Sus ajustes se guardan con cada borrador y en `cover.yaml`.
- **En las pruebas** (9 artículos, 4 semillas), los 36 títulos cabían y sobraban al menos 15 px. En la primera comparación, no cabía ninguna de las 8 portadas hechas sin boceto.
- Por primera vez hice borradores con el botón del selector y el Krea real, y funcionó.

## Qué aprendí

- **Las palabras dicen qué dibujar, pero una imagen explica mejor dónde.** Los primeros pasos definen las formas grandes y los últimos añaden el detalle. Saltarse solo el primero bastó para que Krea siguiera mi boceto y mantuviera mi estilo.
- **Con menos control salió mejor.** Al saltarse 2 pasos, las máquinas eran más simples. Con 3, las letras salían borrosas y se veía mi bloque gris.
- Basta con un boceto sencillo. Unas barras lisas funcionaron un poco mejor que el texto real de los títulos, y no necesitan ninguna fuente.
- En un prompt, lo que va primero y tiene más palabras ocupa más espacio. El mío no mencionaba los lados vacíos hasta la palabra 499 de 581.
- Una semilla buena no demuestra nada. Un prompt con el que cabían 4 de 4 portadas con una semilla se quedó en 5 de 8 al probar más.

## Problemas y soluciones

- **Describir primero el espacio** lo hacía todo diminuto o cambiaba el estilo. Un LoRA para el espacio negativo inclinaba los títulos y también cambiaba el estilo.
- **Cuatro máquinas seguían saliéndose de la tarjeta,** todas con la misma semilla. Un bloque más estrecho no ayudó, así que dejé el tamaño como estaba y descarto esos borradores.
- En la prueba final, medí hasta dónde llegan los títulos de color marfil y el neón. Al medir el neón, salieron las mismas máquinas demasiado anchas que ya había visto a ojo. La ortografía y los detalles pequeños los sigo comprobando yo, a tamaño completo.
- Un reinicio borró mis primeras imágenes de prueba, porque estaban en `/tmp`. Ahora las pruebas están en una carpeta que no se borra al reiniciar, aunque no está en Git.

## Enlaces

- [Controlling "Zoom" With Words Alone, de Loraholic](https://civitai.com/articles/32410/controlling-zoom-with-words-alone)
- [Krea: controles deslizantes generativos](https://www.krea.ai/docs/developers/krea-2/generative-sliders)
- [SDEdit, el artículo científico en el que se basa la técnica de imagen a imagen](https://arxiv.org/abs/2108.01073)

## Siguiente

- Hacer borradores nuevos para los artículos que todavía esperan una portada, y elegir sus portadas.
