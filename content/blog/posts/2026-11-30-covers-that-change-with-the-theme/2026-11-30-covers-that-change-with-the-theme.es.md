---
title: Portadas que cambian con tu tema
description: Mi web tiene siete temas de color, pero una portada es una sola imagen. Un modelo de IA pinta la luz con dos colores que nunca muestro, un script los convierte en máscaras y CSS les da el color del tema.
cover: Una máquina con un pequeño proyector y placas de cristal cuadradas, una con una cuadrícula luminosa y otra con un disco brillante, entre los títulos «One cover» y «Every theme»
reviewed: false
---

Mi web tiene siete temas de color. El texto, los bordes y hasta el código cambian con ellos. Pero una portada es una sola imagen, así que una portada verde sigue siendo verde junto al morado de Dracula.

Podría hacer una copia para cada tema, pero serían siete imágenes por portada, en todos los tamaños. En vez de eso, hago **una imagen y dos máscaras pequeñas**, y CSS se encarga del resto. Pruébalo:

:::theme-demo[Elige un tema, o mira la imagen y las dos máscaras. Esto solo cambia la demo, no el resto de la página. Pasa el puntero por la portada para iluminarla.]
![La máquina con luz verde en los bordes y en una cuadrícula de cristal, y un disco verde azulado](./demo.avif 'Portada')
![Una máscara con la luz de la máquina: los bordes, la cuadrícula de cristal y reflejos tenues en el suelo](./demo-neon.webp 'Máscara del neón')
![Una máscara con un disco redondo y casi nada más](./demo-detail.webp 'Máscara del detalle')
:::

La portada de este artículo, al principio de la página, funciona igual. Cambia el tema de la web desde la cabecera y fíjate en ella.

**La idea principal es sencilla: la imagen dice _dónde_ está la luz y CSS decide _de qué color_ es.**

## ¿Por qué no `hue-rotate()`?

CSS ya puede cambiar los colores de una imagen con [`filter: hue-rotate()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/filter-function/hue-rotate), pero gira **todos** los colores lo mismo. Los títulos de color marfil también cambiarían. Además, tengo dos colores de acento, el del neón y el de un detalle vivo, y necesito cambiar cada uno por separado.

Así que tengo que saber exactamente qué píxeles son de cada uno. Para eso están las máscaras.

## ¿Puede hacer la máscara el modelo de IA?

Fue lo primero que me pregunté. Krea 2, el modelo que uso, me da una imagen normal, sin máscara ni transparencia. Podría pedirle la máscara al lado de la portada, o en una segunda imagen, pero **sería un dibujo nuevo**. Hasta las diferencias más pequeñas dejarían bordes de color alrededor de la luz.

También hay modelos que encuentran un objeto a partir de una descripción, pero lo que suelen dar es su contorno. La luz no termina en un contorno: brilla y se refleja en el suelo.

Por eso no le pido una máscara. **Le pido una imagen que sea fácil de convertir en una.** Es la misma idea que una pantalla verde: el actor no es verde, así que todo lo verde tiene que ser el fondo. En mis portadas, las máquinas son grises, negras y blancas, los títulos son de color marfil y dos colores vivos marcan la luz. Nadie llega a ver esos dos colores, así que **no hace falta que queden bien, solo que sean fáciles de encontrar**.

### Los dos colores adecuados

Hice las mismas tres escenas con cuatro parejas de colores. Después medí el tono de todos los píxeles con un color claro. Una buena pareja forma dos grupos separados, sin nada en medio:

:::image-picker[La misma escena y la misma semilla. Estos colores solo están para que el script los encuentre.](a=1, b=2)
![Una línea de producción con luz verde azulada, una ficha lima y un cristal algo verdoso](./pair-teal-lime.avif 'Verde azulado + lima')
![La misma línea con luz magenta viva, una ficha lima y cristal sin color](./pair-magenta-lime.avif 'Magenta + lima')
![La misma línea con una luz azul más oscura y una ficha lima](./pair-blue-lime.avif 'Azul + lima')
![La misma línea con luz magenta y una ficha azul](./pair-magenta-cyan.avif 'Magenta + cian')
:::

| Pareja               | Qué medí                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Verde azulado + lima | Azul de más en una imagen (cerca del 21 % de sus píxeles de color) y cristal verdoso                                      |
| **Magenta + lima**   | **Dos grupos limpios:** de 310° a 340° y de 100° a 120° (ningún otro tramo de 10° pasaba del 1 % de los píxeles de color) |
| Azul + lima          | Dos grupos separados, pero la luz es oscura y cuesta verla                                                                |
| Magenta + cian       | Los colores cambiaban mucho de una imagen a otra: el magenta iba de 310° hasta 20°, pasando por 0°                        |

Elegí **magenta y lima**. Me preocupaba que el magenta tiñera los títulos de color marfil, pero su color era casi el mismo con las cuatro parejas.

## De los colores a las máscaras

Un script recorre todos los píxeles y hace dos preguntas: _¿es este el color?_ y _¿es lo bastante intenso?_ Con los valores de rojo, verde y azul es difícil responder, porque los números de un magenta claro y los de uno oscuro son muy distintos.

[OKLCH](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch) encaja mucho mejor. Separa un color en luminosidad, **croma** (lo intenso que es) y **tono** (qué color es, en grados). Los dos magentas tienen casi el mismo tono. Los grises, e incluso los títulos de color marfil, casi no tienen croma, así que es fácil dejarlos fuera:

```ts
export function belongs(rgb: Rgb, { hue: [from, to], soft, chroma: [weak, strong] }: Range) {
	const { chroma, hue } = chromaAndHue(rgb);
	const middle = (from + to) / 2;
	const away = Math.abs(((hue - middle + 540) % 360) - 180);
	const half = (to - from) / 2;
	return (1 - smoothstep(half, half + soft, away)) * smoothstep(weak, strong, chroma);
}
```

- **El tono es un círculo:** entre 350° y 10° solo hay 20°. La línea con `% 360` mide la distancia por el camino más corto.
- **El resultado no es solo sí o no:** es un número de 0 a 1. `smoothstep` hace que cambie poco a poco, y así las máscaras tienen bordes suaves. Sin eso, la luz parecería recortada con tijeras.

El resultado se guarda en el canal alfa de un WebP pequeño, que es lo que usa por defecto una [máscara de CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mask-image). Las máscaras miden 800 × 450, la mitad de ancho y de alto que la portada. Cada pareja pesa solo **entre 12 y 21 KB**. En mi primera prueba, con portadas anteriores de luz verde azulada y cristal verdoso, eran entre 34 y 36 KB.

## Cambiar el color con CSS

Cada máscara recorta una capa de un solo color, y las capas van encima de la imagen:

```css
.themed-cover {
	--cover-neon: var(--brand);
	--cover-detail: var(--code-type);
	position: relative;
	isolation: isolate;
}

.cover-neon {
	position: absolute;
	inset: 0;
	background-color: var(--cover-neon);
	mask-image: var(--neon-mask);
	mask-size: cover;
	mix-blend-mode: color;
}
```

(La capa del detalle es igual, con su propio color y su máscara).

[`mix-blend-mode: color`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mix-blend-mode) toma el tono y la saturación de la capa, y **conserva la luminosidad de la imagen**. Un tubo brillante sigue siendo brillante y su reflejo sigue siendo tenue, pero los dos cambian de color. [`isolation: isolate`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/isolation) evita que las capas se mezclen con el resto de la página.

No necesité colores nuevos. Mis temas ya tienen un color principal (`--brand`) y otro para los tipos en el código (`--code-type`). En el tema predeterminado son el verde fósforo y el verde azulado, justo los colores que quería.

Las portadas siempre son oscuras, también en modo claro, así que necesitan los colores oscuros de cada tema. Eso ya lo había resuelto para otra parte de la web: mis tokens se vuelven a definir en cualquier elemento con `data-theme`, así que basta con añadir `data-theme="dark"` a la portada.

### La portada también es la alternativa

En mi primera prueba, la imagen base tenía las luces en gris y CSS siempre añadía el color. Funcionaba, pero si una máscara no se cargaba, aparecía una portada con las luces apagadas. También quedaría mal en las vistas previas de los enlaces, que no pueden usar mi CSS.

Por eso, ahora el script **pinta la portada con los colores del tema predeterminado**. Usa la [fórmula de la especificación](https://www.w3.org/TR/compositing-1/#blendingnonseparable) de `mix-blend-mode: color`, así que debería coincidir con lo que hace el navegador. Eso resuelve varios problemas:

- Si falta una máscara o no se carga, la portada sigue estando terminada.
- Las vistas previas de los enlaces y el CMS reciben una imagen normal.
- El tema predeterminado no necesita las capas de color, así que se quedan con `display: none`. **En mis pruebas, nunca descargó la máscara del detalle.** La del neón sí la necesita, para el brillo del que hablo más abajo.
- Al imprimir, o cuando el navegador usa sus propios colores de alto contraste (`forced-colors`), oculto las capas.

No es perfecto. Donde una máscara es parcialmente transparente, bajo el color nuevo puede asomar un poco del verde predeterminado. Si te fijas bien, se nota en los reflejos más tenues del suelo en Rosé Pine y Gruvbox. Creo que compensa: así hay una alternativa segura y menos que descargar.

## El error que medí

Después de la primera versión, los reflejos más tenues del suelo seguían un poco morados. La máscara solo incluía los colores más intensos, así que se los dejaba fuera. Conté los restos: cerca del **5 % de los píxeles** seguían siendo morados. Hice que la máscara incluyera también colores más débiles y solo quedó un **0,15 %**. El número era mucho mejor.

Entonces miré la imagen:

:::image-slider[El mismo borrador. Las máscaras de la izquierda incluyen también los reflejos más tenues.]
![El suelo bajo la máquina es verde vivo, como si estuviera iluminado](./masks-too-wide.avif 'Queda un 0,15 % de morado, pero se ve mal')
![El suelo es oscuro, con reflejos verdes suaves](./masks-right.avif 'Queda un 0,14 % de morado y se ve bien')
:::

**Todo el suelo brillaba.** `color` da a cada píxel toda la saturación de la capa, aunque el color original fuera muy débil. Un reflejo tenue acababa con tanto color como un tubo de neón.

Intentaba hacer dos cosas con una sola máscara. Para **añadir el color nuevo**, la máscara tiene que seguir la intensidad de la luz. Para **quitar el color antiguo**, hay que encontrar hasta el resto más débil, pero convertirlo en gris y no en otro color. Ahora el script lo hace por separado: queda igual de poco morado y el suelo vuelve a ser oscuro.

Me alegro de haber tenido un número, porque me ayudó a encontrar el problema. Pero también decía que la versión mala era mejor. **Mide, pero mira también el resultado.**

Esto es lo que hizo Krea, antes de todo eso:

![La máquina con luz magenta y un anillo lima alrededor de la lente](./draft.avif 'Un borrador anterior de la portada del otro artículo. El script sustituye el magenta y el lima.')

## Un brillo que respira

Con una máscara de la luz también puedo animarla, sin un GIF ni más fotogramas. Mi primera idea fue hacer que la capa de color apareciera y desapareciera. Pero **eso no atenuaría la luz: mostraría el verde que hay debajo**. Necesitaba otra capa que añadiera luz, con la misma máscara. El brillo es tenue y lento hasta que pasas el puntero por la portada, y entonces se ilumina:

```css
/* Siempre activo: un bucle tenue y lento. */
.cover-glow {
	background-color: var(--cover-neon);
	mask-image: var(--neon-mask);
	mix-blend-mode: screen;
	opacity: 0;
	animation: cover-glow 6s ease-in-out infinite;
}

@keyframes cover-glow {
	50% {
		opacity: 0.2;
	}
}

/* Solo al pasar el puntero: la misma luz, pero más intensa. */
.themed-cover::after {
	content: '';
	position: absolute;
	inset: 0;
	background-color: var(--cover-neon);
	mask: var(--neon-mask) center / cover no-repeat;
	mix-blend-mode: screen;
	opacity: 0;
	transition: opacity 900ms ease-out;
}

.themed-cover:hover::after {
	opacity: 0.6;
	transition-duration: 500ms;
}
```

**El brillo usa dos capas porque hace dos cosas.** Lo intenté con una. Mientras hay una animación en marcha, es ella la que controla `opacity`, así que una regla para el puntero no puede cambiarla. Lo que hice fue cambiar los dos niveles de brillo entre los que se movía la animación, con [`@property`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@property) para que cambiaran poco a poco. En mi prueba, los dos números cambiaban con suavidad, así que pensé que funcionaba.

Pero la **luz** no cambiaba con suavidad. Si pasabas el puntero cuando el bucle estaba en su punto más tenue, el brillo saltaba de 0 a 0,55 casi al instante. Después tardaba casi tres segundos en llegar a 0,8, su máximo. Lo que veías dependía del momento del bucle. Había probado los ajustes, no lo que se veía en pantalla. Solo encontré el problema al medir la opacidad **en cada fotograma**, desde distintos puntos del bucle.

Ahora el bucle no cambia nunca. La segunda capa aparece en medio segundo, se queda en 0,6 mientras el puntero está sobre la portada (con 1 deslumbraba) y se apaga más despacio, como un tubo que se enfría. Las tarjetas hacen lo mismo cuando llegas a ellas con el teclado.

En mi primera versión, el brillo se intensificaba dos veces y se detenía a los 4,8 segundos, por el criterio [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html). Si algo se mueve o parpadea solo durante más de cinco segundos, junto a otro contenido, tiene que haber una forma de pausarlo, detenerlo u ocultarlo. Me gustó tanto el brillo que quise que no parase. Las WCAG describen el parpadeo como un cambio de ida y vuelta **pensado para llamar la atención**. Un cambio tenue de seis segundos busca lo contrario, así que creo que está bien, pero **es mi interpretación, no una garantía**. Si fuera más intenso o más rápido, añadiría un botón de pausa. Con el [movimiento reducido](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) activado, el bucle no se reproduce. La portada se sigue iluminando al pasar el puntero, pero sin transición.

También tiene un coste: ahora todos los temas descargan la máscara del neón, porque el brillo la necesita.

## Después de Krea, nada es aleatorio

El modelo de IA solo hace los borradores, y elegir uno es cosa mía. Todo lo demás es código normal:

```sh
pnpm covers draft change-with-the-theme --from 5001 # cuatro borradores y una hoja para compararlos
pnpm covers use change-with-the-theme 5002
```

El segundo comando hace la portada y las dos máscaras. Lo ejecuté dos veces con el mismo borrador y **los tres archivos eran idénticos**. Además, nada vuelve a dibujar la imagen. Había probado a ampliarla y refinarla con IA, pero eso cambiaba las letras y algunos objetos. Ahora los borradores ya tienen el tamaño final, y el script solo recorta unas filas y cambia el color de la luz. [En el artículo anterior](./2026-11-30-fewer-things-clearer-titles) explico cómo elegí el estilo.

Las portadas antiguas se quedan como están. Usan muchos colores, así que no hay una forma limpia de separar la luz de todo lo demás. **Eso hay que planearlo antes de hacer la imagen**, y es lo primero que le recomendaría a cualquiera: elige los colores primero para el script y después para quienes leen.
