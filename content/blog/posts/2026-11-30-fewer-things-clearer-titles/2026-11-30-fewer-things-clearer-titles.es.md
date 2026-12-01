---
title: 'Menos cosas, títulos más claros: en busca de un estilo para mis portadas'
description: Mis primeras portadas con IA parecían juguetes y contaban muy poco. Cómo pasé de cinco estilos a uno, con un fondo más tranquilo, máquinas que explican el artículo y títulos que se leen en una tarjeta pequeña.
cover: Una fila de cinco pequeñas estaciones con bordes luminosos que convierte un montón de piezas diminutas en tres formas sencillas bajo una gran lupa, entre los títulos «Less noise» y «Clearer titles»
reviewed: false
---

[Mi primer día haciendo portadas en mi ordenador](./2026-11-30-blog-covers-from-my-own-gpu) terminó con 24 portadas que parecían de la misma serie. A la mañana siguiente volví a mirarlas y descarté el estilo. Eran demasiado caricaturescas y habían perdido algo que las antiguas sí tenían: **información**.

Así es como encontré un estilo que puedo usar en todos los artículos. Lo más importante que aprendí es que una portada necesita una cosa que se lea primero, y debería ser el título.

## Estaba copiando lo que no era

Para que se parecieran a las antiguas, había partido de una descripción corta: «un objeto isométrico en 3D en el centro». Pero al poner 12 juntas, vi que no era así. **Solo dos eran claramente escenas isométricas.** La mayoría eran infografías, con pasos conectados, paneles de interfaz, iconos y etiquetas cortas. Mostraban _cómo funciona algo_.

Mis prompts hacían lo contrario. Pedían «miniaturas gruesas y redondeadas», como «juguetes de colección», con superficies «lisas y sin marcas» y «solo los objetos descritos». El modelo hizo lo que le pedí: juguetes, y nada más en la escena.

Esperaba que una LoRA recuperara el detalle, pero las de detalle sobre todo añaden texturas, como arañazos o vetas de madera. No saben de qué trata el artículo. **La información tiene que venir del prompt.** Por eso ahora cada portada empieza como un pequeño diagrama. Para un artículo sobre un glob que enviaba demasiado, son archivos, un embudo, un paquete demasiado lleno y una báscula.

## Cinco estilos, un diagrama

Mantuve el mismo diagrama, título y semilla, y cambié solo el estilo. Elige dos:

:::image-picker[El mismo artículo en cinco estilos, sin LoRA.](a=2, b=5)
![Una infografía plana de neón con archivos, un embudo, un paquete y un indicador, y paneles a los lados](./style-infographic.avif 'Infografía de neón')
![Los mismos pasos como máquinas realistas de cristal y metal sobre una placa de circuito muy cargada, con títulos luminosos](./style-hardware.avif 'Hardware isométrico')
![Los mismos pasos como un dibujo técnico sobre papel azul oscuro](./style-blueprint.avif 'Plano técnico')
![Los mismos pasos como un cartel atrevido en azul, crema y naranja, con títulos enormes](./style-poster.avif 'Cartel')
![A la izquierda, los pasos como un dibujo técnico verde que se convierte en una máquina real a la derecha](./style-half-built.avif 'Mitad dibujo, mitad máquina')
:::

Todos cuentan mucho más que los juguetes, incluso sin una LoRA. El **mitad dibujo, mitad máquina** es el más llamativo, pero usar el mismo truco en todas las portadas sería ir a lo fácil. Lo guardo para artículos especiales.

El que más me gustó fue el **hardware**: detallado y realista, sin parecer un dibujo animado. Pero tenía dos problemas. La placa de circuito llenaba todo el fondo, así que la vista no tenía dónde descansar. Y **el título usaba el mismo brillo cian y naranja que las máquinas**, así que no destacaba.

## Menos fondo, más máquina

Lo primero fue fácil de arreglar. Mantuve las máquinas detalladas y usé el fondo del estilo mitad dibujo, mitad máquina: casi negro, con una cuadrícula tenue.

Que el fondo esté vacío no significa que la portada también tenga que estarlo. **Llevé el detalle a la máquina.** Tiene cinco o seis partes conectadas, cada una con un paso, y todo lo que la rodea queda tranquilo. El detalle ya no está repartido por toda la imagen, sino en la parte que explica el artículo.

## El título va primero

Arreglar lo segundo llevó mucho más tiempo, porque quería que el título formara parte de la escena y también que fuera fácil de leer.

### Sólido, sin brillo

Cuando todo brilla, nada destaca. Cambié el neón de los títulos por un material sólido, como metal pintado o cerámica. Las máquinas se quedaron con la luz, y el título pasó a ser la forma más limpia y tranquila de la imagen.

### Dónde va cada palabra

Unas pocas palabras decidían si el título se podía leer o no:

| En el prompt                                                              | Qué pasó                                                       |
| ------------------------------------------------------------------------- | -------------------------------------------------------------- |
| «Letras grandes de pie en el suelo»                                       | Se inclinaban con la máquina, que tapaba parte del título      |
| «Letras grandes y sólidas en 3D que forman parte de la escena»            | Se convertían en un muro enorme de letras detrás de la máquina |
| «Arriba…», «abajo…» y «delante de todo lo demás»                          | Se leían, pero algunas seguían inclinadas                      |
| «Fuera de la perspectiva isométrica… como el título de un cartel de cine» | **Rectas y de frente en las 20 portadas que hice así**         |

:::image-slider[El mismo artículo, la misma semilla y la misma paleta. Solo cambia el texto que describe el título.]
![Una mesa de dibujo delante de unas letras enormes de color crema, que tapa en parte](./title-behind.avif 'Letras que forman parte de la escena')
![Una mesa parecida entre dos líneas de título más pequeñas y claras](./title-solid.avif 'Delante de todo lo demás')
:::

La última de la tabla funcionó porque dejé de dar al modelo dos instrucciones que no encajaban. Una escena isométrica tiene un ángulo, y un título que te mira de frente no. Al llamarlo **título de cartel**, dejó de seguir las mismas reglas que la máquina:

:::image-slider[Glob con «delante de todo lo demás» y con el cartel de cine. La escena y los colores también cambiaron, así que fíjate en los títulos.]
![Una línea de producción de cristal y metal, con gruesos títulos de color crema que bajan hacia la derecha como la máquina](./title-tilted.avif 'Se inclina con la máquina')
![Una línea parecida con luz magenta, entre dos títulos rectos y de frente](./title-front.avif 'Como un cartel de cine')
:::

### De frente, pero en 3D

Eso arregló el ángulo, pero los títulos se veían **planos**, como texto pegado encima. También había pedido «solo las caras planas de delante», así que las letras habían perdido la profundidad. Al pedir letras «gruesas y macizas» la recuperaron, pero eran tan anchas que no cabían en la tarjeta.

**La profundidad y el ángulo son cosas distintas**, así que el prompt describe cada una por separado. Las letras son altas y estrechas, con bordes suaves, y su poca profundidad «va recta hacia atrás, alejándose de quien mira». El prompt también coloca la línea de arriba cerca del borde superior, con un espacio claro sobre la máquina:

:::image-picker[Tres formas de pedir el título para el mismo artículo. Las semillas también son distintas.](a=1, b=3)
![Títulos claros y planos de color crema que parecen pegados sobre la mesa](./title-flat.avif 'Solo caras planas')
![Títulos en 3D muy gruesos y anchos que casi llenan la imagen](./title-chunky.avif 'Gruesas y macizas')
![Títulos en 3D altos y estrechos, con bordes suaves, encima y debajo de la mesa](./title-final.avif 'Altas y con poca profundidad')
:::

En la última prueba, **10 de las 12** portadas tenían los títulos así. Las otras dos estaban inclinadas, así que sigo eligiendo entre unos cuantos borradores.

Que algo se superponga un poco no es un problema. Me gusta que una lámpara cruce una letra, siempre que se pueda leer cada palabra.

## Mira los colores en gris

Probé seis parejas de colores, uno para los títulos y otro para las máquinas. Al principio todas parecían funcionar, hasta que las miré **como tarjetas pequeñas en gris**.

El gris quita las diferencias de tono y deja solo lo clara u oscura que es cada parte. Si un título solo destaca porque es de otro color, resulta mucho más difícil de leer para algunas personas con daltonismo, en una pantalla mala o a un tamaño pequeño. [La relación de contraste de las WCAG](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) también compara la luminosidad, no el tono. Esto no es una prueba de las WCAG, pero sirve para encontrar enseguida un título que no destaca.

:::image-picker[Las seis parejas en la misma escena. El primer color es el del título.](a=1, b=3)
![Títulos de color marfil y una máquina gris con luz verde azulada y una tecla naranja](./palette-ivory.avif 'Marfil + verde azulado')
![Títulos amarillos y una máquina de acero con una tecla amarilla](./palette-yellow.avif 'Amarillo + acero')
![Títulos rojo anaranjado y una máquina plateada](./palette-vermilion.avif 'Bermellón + plata')
![Títulos blancos y una máquina negra con partes verdes](./palette-white.avif 'Blanco + verde')
![Títulos azul claro y una máquina de cobre](./palette-ice.avif 'Hielo + cobre')
![Títulos verde lima y una máquina violeta](./palette-lime.avif 'Lima + violeta')
:::

El bermellón quedaba genial en color. En gris, era casi igual que la máquina. El marfil apenas cambió:

:::image-slider[Cada lado muestra dos veces la misma tarjeta: en color a la izquierda y en gris a la derecha.]
![Los títulos rojo anaranjado se ven bien en color, pero en gris se confunden con la máquina](./card-vermilion.avif 'Bermellón')
![Los títulos de color marfil se ven igual de bien en gris que en color](./card-ivory.avif 'Marfil')
:::

Elegí **títulos de color marfil sobre máquinas oscuras**. El marfil y el blanco eran los más claros en gris, y con el marfil los colores vivos quedan libres para algo más útil.

## Un color para una idea

Cuando el título ya estaba claro, quise añadir un detalle de color vivo que llevara la vista a la idea principal, como el único archivo que una página necesita de verdad.

Al principio describía la escena y, casi al final del prompt, decía que «la pieza clave» era verde. **El verde aparecía donde no debía.** Cubría un bloque entero de archivos y no llegaba a la tecla que yo quería. Incluso hizo que algunos títulos de color marfil parecieran verdes.

![Una línea de producción en la que es verde un bloque entero de archivos, no uno solo](./colour-misplaced.avif 'Pedí exactamente una ficha verde. El color llegaba al final del prompt y se extendió.')

Lo que funcionó fue **poner el color en la misma frase que presenta el objeto**, y no usarlo en ningún otro sitio. Ahora, el prompt de ese artículo pide «una sola ficha fina y luminosa» de color lima, colocada sola sobre el estante. En las primeras ocho portadas que hice así, el color cayó en la idea correcta en siete.

## Lo que tienen ahora todas las portadas

- **Un fondo tranquilo:** casi negro, con una cuadrícula tenue y nada más.
- **Una máquina que explica el artículo,** con cinco o seis partes conectadas.
- **Un título en dos líneas cortas,** con letras sólidas en 3D de color marfil, rectas y de frente. Tienen que leerse bien en una tarjeta de 192 px, también en gris.
- **Un solo detalle de color vivo** para la idea principal.
- **Luz de un solo color** que recorre la máquina.

Las hago a su tamaño final, 1600 × 912. Probé a ampliar y refinar portadas ya terminadas, pero **cambiaba las letras y algunos objetos**, así que lo descarté. Además, mi web nunca muestra una portada de más de 1600 px de ancho, así que no necesito que sean más grandes. Solo recorto unas filas para que midan 1600 × 900.

El modelo sigue cometiendo errores, como escribir «THEMEE» en un título, así que hago unos cuantos borradores y elijo uno. Ahora puedo hacerlo con un comando:

```sh
pnpm covers draft fewer-things --from 5001
pnpm covers use fewer-things 5001
```

Quizá hayas notado que la portada de este artículo tiene los colores del tema de la web. Prueba a cambiar el tema desde la cabecera. [En el siguiente artículo explico cómo funciona](./2026-11-30-covers-that-change-with-the-theme), con una imagen y dos máscaras pequeñas.
