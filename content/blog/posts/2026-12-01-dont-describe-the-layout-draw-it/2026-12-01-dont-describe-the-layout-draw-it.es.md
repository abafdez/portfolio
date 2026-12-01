---
title: No describas la composición, dibújala
description: Mis portadas hechas con IA no cabían en las tarjetas del blog, por mucho que cambiara el prompt. Darle al modelo un boceto borroso como punto de partida arregló los títulos sin cambiar el estilo.
cover: Maquina comparadora
reviewed: false
---

Las portadas de mi blog son de 16:9, pero sus tarjetas solo muestran **el cuadrado del centro**. Las hago con un modelo de imágenes llamado Krea 2, así que el título y la máquina de cada una tienen que estar en el centro, con espacio vacío a ambos lados.

Mi prompt pedía justo eso. Aun así, cuando revisé 113 borradores de mis artículos más difíciles, **94 tenían un título que no cabía en la tarjeta**.

:::image-slider[El mismo prompt con dos semillas distintas. Solo la segunda portada partió de un boceto. Las dos se muestran antes de aplicarles los colores de mi web.]
![Una portada con el título «Pages in Motion, View Transitions» enorme y una máquina que va casi de lado a lado](./without.avif 'Sin boceto')
![Una portada del mismo tipo, con el título y la máquina agrupados en el centro y los lados oscuros y vacíos](./with.avif 'Con boceto')
:::

## Las palabras controlan el zoom

La primera pista fue una guía llamada [Controlling "Zoom" With Words Alone](https://civitai.com/articles/32410/controlling-zoom-with-words-alone) (Controlar el zoom solo con palabras). Dice que **lo que describes primero, y con más palabras, ocupa la mayor parte de la imagen**. Mi prompt empezaba por la máquina y no mencionaba los lados vacíos hasta la palabra 499 de 581.

Así que describí primero el espacio vacío. Funcionó demasiado bien:

![Un suelo oscuro enorme con un título y una máquina diminutos en el centro, imposibles de leer](./tiny.avif 'El prompt «distante»: hay mucho espacio, pero apenas se ve la portada.')

Un prompt que pedía un póster se acercó más, y sus títulos salían rectos. En una prueba, todo cabía en 4 de 4 portadas, así que pensé que ya estaba resuelto. Al probar con más artículos y una segunda semilla, **solo cabían 5 de 8**. Además, el estilo había cambiado: las letras eran más planas y las máquinas, más simples.

También probé un LoRA, un pequeño complemento para el modelo, pensado para añadir espacio negativo. Inclinaba los títulos y también cambiaba mi estilo.

## Dale un boceto

Estaba usando palabras para explicar **dónde** va cada cosa, pero se les da mucho mejor explicar **qué** es cada cosa. Así que dibujé la composición:

![Un boceto muy borroso con dos barras de color marfil, un bloque gris con bordes rosas entre ellas y los lados oscuros](./layout.avif 'El boceto: una barra para cada título, un bloque para la máquina y nada a los lados.')

Los modelos de imágenes como este empiezan con ruido aleatorio y lo convierten en una imagen paso a paso. **Los primeros pasos definen sobre todo las formas grandes, y los últimos añaden el detalle.** Normalmente, ese ruido inicial influye mucho en la composición.

Con la técnica de **imagen a imagen**, le das al modelo una imagen de partida. Se mezcla con ruido, y el modelo se salta los primeros pasos. Se suele usar para cambiar una imagen terminada, pero la idea viene de un artículo científico llamado [SDEdit](https://arxiv.org/abs/2108.01073), que convertía trazos sencillos de color en imágenes realistas. Yo solo la necesitaba para la composición.

Un pequeño script crea mi boceto. Cuanto más largo es un título, más ancha es su barra, hasta un ancho que cabe en la tarjeta:

```ts
export const barWidth = (text: string, { title, letter }: Layout) =>
	Math.min(title, text.length * letter);
```

Después envío el boceto con **exactamente el mismo prompt que antes**. Uso [SwarmUI](https://github.com/mcmonkeyprojects/SwarmUI), así que solo hacen falta dos ajustes más:

```ts
const from = start && {
	initimage: `data:image/png;base64,${start.image.toString('base64')}`,
	initimagecreativity: start.creativity
};
```

## ¿Cuánto control hace falta?

`initimagecreativity` indica cuántos pasos hace el modelo. Con un número más bajo se salta más pasos, así que el resultado se parece más al boceto. Mis portadas usan 8 pasos, y probé a saltarme 1, 2 y 3:

- **1 paso** (0,875): sigue la composición y mantiene mi estilo.
- **2 pasos** (0,75): la composición funciona, pero las máquinas son más simples.
- **3 pasos** (0,625): las letras salen borrosas y se ve mi bloque.

![Una portada con las letras algo borrosas y una máquina que conserva la forma del bloque liso del boceto](./too-close.avif 'Al saltarse 3 pasos, la máquina sigue siendo mi bloque. En esta prueba, el boceto tenía el texto real de los títulos en vez de barras.')

**El boceto guía la composición, y el prompt hace el resto.** Cuanto más copia el modelo mi boceto, menos puede aportar por su cuenta.

También probé a poner el texto real de los títulos, comprimido para que cupiera, en vez de barras lisas. Esperaba que ayudara con la ortografía. En las vistas previas pequeñas que revisé, las dos versiones escribieron bien todos los títulos, pero los de las **barras lisas encajaban algo mejor**. Además, las barras no necesitan ninguna fuente, así que son las que uso.

## Mídelo, y con más de una semilla

Una semilla buena ya me había engañado, así que probé las barras con 9 artículos y 4 semillas para cada uno. Un script comprobó hasta dónde llegaban las letras de color marfil. **Los 36 títulos cabían, con al menos 15 píxeles de margen.** En mi primera comparación, no cabía ninguna de las 8 portadas hechas sin boceto.

No es perfecto. En 4 de esas 36 portadas, la **máquina** se salía del borde de la tarjeta. Las 4 tenían la misma semilla. Pensé que un bloque más estrecho lo arreglaría, pero las máquinas no salieron más estrechas. La escena y la semilla siguen influyendo mucho, así que reviso todos los borradores y descarto los que no caben.

El boceto también deja los títulos casi en el mismo sitio, así que mis portadas se parecen más entre sí. Para una colección me gusta, pero es verdad que hay menos variedad.

## Guarda también los ajustes del boceto

Ahora un prompt y una semilla ya no bastan para volver a hacer la misma portada. SwarmUI guarda el ajuste de creatividad en la imagen, pero **no el boceto**. Por eso mi herramienta guarda los ajustes del boceto con cada borrador y los copia en el archivo de la portada cuando la elijo. Si el ajuste de creatividad no coincide con el de la imagen, no me deja usar ese borrador.

Si tu modelo de imágenes no pone las cosas donde quieres, deja de añadir palabras. **Dibuja unas formas borrosas y deja que el modelo se salte un paso.** Y pruébalo con más de una semilla antes de decidir que funciona.
