---
title: Portadas hechas en mi propia GPU, comparadas con un deslizador
description: 24 de mis artículos no tenían portada, así que pasé un día probando Krea 2 en mi ordenador. Qué hizo cada cambio de prompt y cada LoRA, adónde fue la memoria y los dos componentes que hice para comparar las imágenes.
cover: Maquinas para generación de imágenes
reviewed: false
---

24 de mis artículos publicados no tenían portada. Las antiguas salieron de un servicio de IA en línea, y quería hacer las demás en mi ordenador: el mismo estilo, sin copiar y pegar y, algún día, con un solo comando que las haga todas.

Este es el primer día de ese camino. Hice 95 imágenes de prueba y, cuando pude, cambié una sola cosa cada vez. Compararlas en carpetas era imposible, así que también hice dos componentes para verlas, y este artículo usa los dos. **Arrastra la línea, o pon el foco en la imagen y usa las flechas:**

:::image-slider[La misma semilla y los mismos ajustes. Solo cambia el prompt.]
![Una recreativa pequeña y oscura en una escena grande y vacía, con un muro de bloques oscuros alrededor de la base](./prompt-first.avif 'Mi primer prompt')
![Una recreativa naranja, grande y luminosa, con un juego de ladrillos claro en la pantalla y una serpiente verde de juguete al lado](./prompt-rewritten.avif 'El prompt reescrito')
:::

## El montaje

[SwarmUI](https://github.com/mcmonkeyprojects/SwarmUI) funciona en Windows, con una tarjeta gráfica de 12 GB de memoria (VRAM). Es una interfaz más cómoda sobre ComfyUI y tiene una API HTTP, así que un script puede pedirle imágenes. Mi código está en WSL, que en su modo de red predeterminado tiene su propio `localhost` y no llega al de SwarmUI. El `curl.exe` de Windows, lanzado desde WSL, sí llega, y para las pruebas fue suficiente.

**Elegí el modelo por su licencia, además de por sus imágenes.** Me gusta Qwen-Image 2.1, pero su licencia solo cubre investigación y evaluación y, tal como la entiendo, un blog público no encaja. Usé [Krea 2 Turbo](https://github.com/krea-ai/krea-2): su licencia comunitaria permite publicar las imágenes con algunas condiciones, como filtrar el contenido e indicar que una imagen está hecha con IA cuando la ley lo exige. Turbo solo necesita 8 pasos.

### El mismo ajuste con dos números

Las instrucciones de Krea dicen que Turbo se usa con **CFG 0**. SwarmUI dice **CFG 1**. Los dos significan «sin guía adicional», porque cada programa usa una fórmula distinta:

```text
Krea:     cond + g × (cond − uncond)      g = 0 deja cond
ComfyUI:  uncond + g × (cond − uncond)    g = 1 deja cond
```

`cond` es lo que predice el modelo con tu prompt, y `uncond`, lo que predice sin él. Con CFG 0 en ComfyUI solo queda `uncond`, así que **el prompt no influiría en la imagen**. Hay que copiar lo que significa un ajuste, no solo su número. Además, aquí un prompt negativo no hace nada, así que describo lo que quiero ver («paneles lisos y sin marcas») en vez de lo que no quiero («sin texto»).

## Adónde va la memoria

Los archivos del modelo no caben todos a la vez en la VRAM, así que esperaba que Windows escribiera mucho en su archivo de paginación. Estaba en la unidad del sistema, y quería evitar allí esas escrituras.

Resulta que el **tamaño** del archivo de paginación y lo que se **usa** de él son cosas distintas. Windows había reservado 22 GB, pero solo había 448 MB en uso. Windows necesita ese espacio para respaldar la memoria que ha prometido a los programas, aunque nunca se escriba nada ahí. La [VRAM dinámica](https://blog.comfy.org/p/dynamic-vram-in-comfyui-saving-local) de ComfyUI también evita gran parte de las escrituras: los archivos del modelo se asignan a la memoria, y Windows puede descartar esas partes y volver a leerlas del archivo del modelo.

Aun así, pasé el archivo de paginación y el de intercambio de WSL a otro SSD, y medí cada imagen:

| Qué medí                                 | Resultado                                            |
| ---------------------------------------- | ---------------------------------------------------- |
| Primera imagen                           | 158 s, con 11,8 GB leídos de un disco duro           |
| Imágenes siguientes, a 1344 × 768        | de 11 a 15 s cada una                                |
| Uso de la paginación, seis primeras      | de 111 a 418 MB                                      |
| Primera imagen con una LoRA              | 27 s, con 1,4 GB escritos en el SSD de la paginación |
| Uso de la paginación después             | unos 1,8 GB, y ahí se quedó                          |
| Máximo de memoria prometida (confirmada) | 49,8 GB, con un límite de 55,9 GB                    |

Los totales de cada unidad incluyen todo lo demás que hacía el ordenador. Lo lento fue **leer** el modelo de un disco duro, no escribir en el archivo de paginación. Cuando SwarmUI llevaba un rato sin usarse, la primera imagen volvía a tardar (de 100 a 112 s), así que conviene hacer cada lote de una vez.

## Lo que aprendí de los prompts

Escribí los prompts nuevos con la ayuda de [krea2-prompt-suite](https://github.com/AI-KSK/krea2-prompt-suite), una skill de prompts para asistentes de IA. El modelo entiende frases completas, así que el prompt dice dónde está cada cosa y qué hace. En el primero pedí un objeto «compacto» con «espacio oscuro casi vacío» a los lados, y eso fue justo lo que obtuve. El segundo dice cuánto ocupa el objeto y de dónde viene la luz, y da un sitio a cada cosa.

La tercera ronda solo cambió la parte que comparten todas las portadas. «Ilustración» pasó a ser «un render 3D isométrico y realista de miniaturas gruesas y redondeadas», y la luz que «perfila cada forma» pasó a ser una luz suave que la envuelve. Aquí hay dos artículos en las tres rondas. Elige dos imágenes:

:::image-picker[La recreativa es para un artículo sobre una página 404. El paquete lleno de archivos, para otro sobre un glob que enviaba demasiado.](a=4, b=5)
![Una recreativa pequeña y oscura en una escena grande y vacía](./prompt-first.avif 'Recreativa: primer prompt')
![Una recreativa naranja y grande con una serpiente verde de juguete, cortada por arriba](./prompt-rewritten.avif 'Recreativa: reescrito')
![Una recreativa redondeada, beis y naranja, en 3D suave, con formas borrosas a los lados de la imagen](./prompt-soft-3d.avif 'Recreativa: 3D suave')
![Un paquete pequeño y abierto sobre una báscula, del que salen unas fichas cian y una naranja](./glob-first.avif 'Paquete: primer prompt')
![Un paquete grande y de aspecto plano sobre una báscula, con una larga fila de archivos cian y uno grande naranja](./glob-rewritten.avif 'Paquete: reescrito')
![El paquete y la báscula como juguetes 3D redondeados, con una fila más corta de archivos cian y uno naranja](./glob-soft-3d.avif 'Paquete: 3D suave')
:::

El prompt reescrito arregló las ideas, pero el paquete parecía un dibujo plano al lado de la recreativa. Con el nuevo texto común ya parecen de la misma serie.

### Las palabras hacen más de lo que pides

Algunas palabras tuvieron efectos que no esperaba. Son mis mejores suposiciones al comparar imágenes con unas pocas semillas, no una demostración:

- **Luz que se convirtió en pintura.** Pedí que las letras proyectaran «una luz suave cian y naranja». Con tres de las cuatro semillas, parte de la línea naranja salió cian. Quité la luz, indiqué el color de cada línea y las cuatro salieron bien.
- **Un tamaño que fue al revés.** Pedí títulos de «alrededor del cuarenta por ciento del ancho», y salieron más anchos.
- **Un cuadrado dentro de la imagen.** Las tarjetas recortan mis portadas en un cuadrado, así que repetía «el cuadrado central». Una vez, a mayor tamaño, el modelo pintó una imagen cuadrada con los lados borrosos. Con la misma semilla y 12 pasos en vez de 8 no pasó, así que puede que las palabras sean solo parte de la causa. Ahora pido «una escena continua de borde a borde».

:::image-slider[El primer texto para el título y el que indica el color de cada línea. La semilla y los ajustes son los mismos, pero también pedí dos paneles y cambié el tamaño y la posición del título.]
![La línea inferior del título en dos colores: «ON A» en cian y «404 PAGE» en naranja](./words-two-colours.avif 'Las letras proyectan luz cian y naranja')
![La misma escena con toda la línea inferior en naranja y un título más ancho](./words-all-orange.avif 'Cada letra de la línea inferior es naranja')
:::

![Una recreativa en un cuadrado nítido en el centro de la imagen, con colores borrosos a la izquierda y a la derecha](./size-blurred-sides.avif 'El cuadrado que pintó el modelo, a 1920 × 1088 y con 8 pasos.')

## Qué hizo cada LoRA

Una LoRA es un archivo pequeño que empuja un modelo hacia un estilo, y su intensidad decide cuánto. Aquí cada una va sola, con el mismo prompt (más sus palabras de activación, si las tiene) y la misma semilla:

:::image-picker[Todas con la semilla 1001. «Sin LoRA» es el prompt del 3D suave sin nada más.](a=1, b=3)
![Una recreativa beis y naranja con formas borrosas a los lados](./prompt-soft-3d.avif 'Sin LoRA')
![Una recreativa azul claro y naranja con tres paneles de cristal](./lora-diorama-06.avif 'Isometric Diorama 0,6')
![Una recreativa azul marino y naranja con un brillo cian y naranja más intenso](./lora-diorama-10.avif 'Isometric Diorama 1,0')
![Una recreativa naranja y plana, casi sin sombras ni detalles](./lora-detail-minus-3.avif 'Detail Slider -3')
![Una recreativa con mucho contraste, cortada por arriba y con franjas borrosas a los lados](./lora-detail-plus-3.avif 'Detail Slider +3')
![Una recreativa naranja cortada por arriba](./lora-octane-04.avif 'Octane Render 0,4')
![Una recreativa vista muy de cerca y cortada por arriba](./lora-octane-08.avif 'Octane Render 0,8')
![Una recreativa naranja, sencilla, redondeada y bien encuadrada](./lora-isometric-06.avif 'Isometric 3D 0,6')
![La misma recreativa redondeada con barras blancas a los lados de la imagen](./lora-isometric-10.avif 'Isometric 3D 1,0')
:::

- **[Isometric Diorama](https://civitai.com/models/2786400)** a 1,0 dio los colores más coherentes y el brillo más intenso. Fue mi favorita hasta que probé los títulos.
- **[Detail Slider](https://civitai.com/models/2729908)** funciona en los dos sentidos. A -3 todo se aplana, y a +3 la imagen es más nítida, pero el encuadre es malo.
- **[Octane Render](https://civitai.com/models/1883576)**, de ArsMachina, se acercó demasiado y la recreativa ya no cabe. Su licencia pide que se cite a su autor o autora.
- **[Isometric skeuomorphic 3D](https://huggingface.co/linoyts/krea2-isometric-3d-lora)** queda limpia a 0,6. A 1,0 añade barras o manchas blancas.

> [!tip] Comprueba los datos de una LoRA, no el archivo entero
> Comparé el hash del archivo de Diorama con el de su página de descarga. Después de usarlo ya no coincidía, porque habían cambiado sus metadatos, probablemente por SwarmUI. Un archivo `.safetensors` empieza con una cabecera que contiene los metadatos y después van los datos del modelo. Calcula el hash solo de lo que va después de la cabecera para comprobar que los datos del modelo no han cambiado.

## Títulos que forman parte de la escena

**Las 47 portadas con título que hice lo escriben bien**, incluso sin ninguna LoRA. Pero solo probé un título corto, así que los largos, los nombres de código y las tildes todavía podrían fallar.

Pensaba decidir solo por la ortografía, y por eso estuve a punto de descartar [Typnosis](https://civitai.com/models/2840653), una LoRA de tipografía. Entonces vi la portada con Typnosis a 0,8. Sus letras son objetos 3D grandes y suaves que parecen parte de la escena. Esa es la que elegí, y después probé otras LoRA con ella:

:::image-picker[Todas con la semilla 2002 y el mismo título. Typnosis 0,8 es la que elegí como referencia.](a=4, b=6)
![Una recreativa azul y naranja entre las dos líneas del título](./title-no-lora.avif 'Sin LoRA')
![Una recreativa azul marino y naranja, con un título casi tan ancho como su recorte cuadrado](./title-diorama.avif 'Diorama 1,0')
![Una recreativa redondeada y pálida entre las dos líneas del título](./title-typnosis-04.avif 'Typnosis 0,4')
![Una recreativa azul claro y naranja con una serpiente verde, erguida y sonriente, y letras en 3D](./title-typnosis-08.avif 'Typnosis 0,8')
![La misma escena con colores más apagados y formas más planas](./title-typnosis-detail-minus-1.avif 'Typnosis 0,8 + Detail -1')
![La escena con colores más vivos y formas más nítidas, y la serpiente enroscada más abajo](./title-typnosis-detail-1.avif 'Typnosis 0,8 + Detail +1')
![Una escena más oscura con un brillo más intenso, y la serpiente enroscada más abajo](./title-typnosis-detail-2.avif 'Typnosis 0,8 + Detail +2')
![Una recreativa azul marino y naranja, con el título tapando la parte de arriba](./title-typnosis-diorama.avif 'Typnosis 0,8 + Diorama 1,0')
:::

Un poco de detalle hizo los colores más vivos, pero también se perdió la serpiente erguida. Al describirla en el prompt volvió en las 12 imágenes de la siguiente prueba. En esa prueba, **la semilla importó más que la intensidad de Detail Slider**. Me quedé con Typnosis a 0,8 y Detail Slider a +0,5.

## Por qué se veían poco nítidas

Las portadas se veían un poco pixeladas, y la causa era sencilla. El formato 16:9 de SwarmUI en su tamaño predeterminado es **1344 × 768**. Mis portadas tienen que medir al menos 1600 × 900, así que las pequeñas se estaban estirando.

Hice una a 1920 × 1088 con 8 pasos, otra del mismo tamaño con 12 y otra a 2048 × 1152 con 8. Con otro tamaño, la misma semilla da una imagen distinta, así que compara los bordes y el suelo, no la serpiente:

:::image-slider[La misma zona de una portada de 1920 px de ancho, con la imagen pequeña ampliada. Otro tamaño también da una imagen distinta.]
![Un primer plano de la serpiente y los botones, con bordes poco nítidos y una cuadrícula tenue en el suelo](./size-1344.avif '1344 × 768, ampliada')
![Un primer plano de la serpiente y los botones, con bordes más nítidos](./size-2048.avif '2048 × 1152, reducida')
:::

Con 12 pasos tardó 40 s en vez de 27 s, y no vi detalles más nítidos. **A 2048 × 1152 tardó 31,5 s, es exactamente 16:9 y no hay que recortar nada**, así que es el tamaño que uso.

## Dos componentes para comparar imágenes

Los dos son [directivas](/blog/2026-11-27-components-as-directives) con imágenes normales de markdown dentro:

```md
:::image-slider[El pie de foto]
![Qué muestra la primera](./before.avif 'Antes')
![Qué muestra la segunda](./after.avif 'Después')
:::

:::image-picker[El pie de foto](a=1, b=3)
![Qué muestra](./one.avif 'Sin LoRA')
![Qué muestra](./two.avif 'Diorama 0,6')
![Qué muestra](./three.avif 'Diorama 1,0')
:::
```

En GitHub o en Obsidian las imágenes siguen ahí. Al compilar el artículo, un plugin las saca del markdown y le pasa la lista al componente. Si falta un texto alternativo o una etiqueta, o el número de imágenes no es correcto, la compilación falla e indica el archivo. El texto entre comillas, que normalmente es un pie de foto, aquí es la etiqueta de la imagen.

**El deslizador es un control de rango de verdad.** Las dos imágenes están apiladas en la misma celda de la cuadrícula, y una línea de CSS recorta la de arriba:

```css
.image-slider-a {
	clip-path: inset(0 calc(100% - var(--at)) 0 0);
}
```

Un [`<input type="range">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range) invisible cubre las dos imágenes y cambia `--at`. Arrastrar, tocar y usar las flechas ya vienen incluidos, así que no escribí código para eso. Un lector de pantalla dice «50 % de A, 50 % de B». Tres detalles hacen que resulte natural:

- **La línea tiene que seguir al puntero.** El botón de un control de rango se detiene a la mitad de su ancho antes de cada extremo. El mío mide 2,75rem, así que el control sobresale de las imágenes medio botón por cada lado, y el centro del botón cae justo en la línea.
- **La página se tiene que poder desplazar.** Con `touch-action: pan-y`, un dedo puede desplazar la página hacia arriba y hacia abajo sobre la imagen, y mover la línea hacia los lados.
- **Con movimiento reducido podía ir con retraso.** En ese modo, mi web acorta todas las transiciones a 0,01 ms en vez de quitarlas, así que la línea podía quedarse un paso por detrás del puntero. Lo arregló `transition-property: none` en la línea y en el recorte. Solo lo mostró una prueba en el navegador con el movimiento reducido activado.

**El selector añade dos grupos de botones de opción** al mismo deslizador. Uno elige qué lado cambiar, A o B, y el otro elige la imagen. Si eliges la imagen que ya está en el otro lado, se intercambian, así que nunca se repite la misma. Esa regla es una función pequeña con sus propias pruebas:

```ts
export function pick(choice: Choice, slot: Slot, image: number): Choice {
	const other: Slot = slot === 'a' ? 'b' : 'a';
	return choice[other] === image ? swap(choice) : { ...choice, [slot]: image };
}
```

Sin JavaScript, el deslizador no se puede mover. [`@media (scripting: none)`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/scripting) muestra sus dos imágenes una detrás de otra, y las del selector como una galería.

## Los mismos ajustes en 24 artículos

Mientras hacía los componentes, un script creó una portada para cada uno de los 24 artículos, con un prompt común, una escena para cada uno y la misma semilla. Cada imagen tardó unos 33 s, salvo algunas más lentas cuando había que volver a cargar el modelo. Aquí hay seis, tal como salieron:

:::image-picker[Primeras versiones, no portadas definitivas. El recorte cuadrado de las tarjetas cortaría cerca de la mitad de los 24 títulos.](a=2, b=5)
![Una máquina convierte cubos naranjas en una fila de cubos cian, con el título «Base64 encodes bytes»](./batch-base64.avif 'Base64')
![Un bloc grueso de papel blanco con formas verde tinta y una lámpara de latón, con el título «A light theme like paper»](./batch-light-theme.avif 'Un tema claro')
![Cinco tarjetas gruesas y redondeadas de distintos colores, en abanico, con el título «One panel, five looks»](./batch-five-looks.avif 'Cinco aspectos')
![Una lupa sobre un cajón de fichas, con una que brilla en naranja, y el título «Static search with Pagefind»](./batch-search.avif 'Búsqueda estática')
![Una larga fila de archivos cian sale en curva de un paquete sobre una báscula, con el título curvado «A glob is a list you ship»](./batch-glob.avif 'Un glob es una lista')
![Un ordenador pequeño en un arenero bajo una cúpula de cristal, con el título «Live demos in a sandbox»](./batch-sandbox.avif 'Demos en vivo')
:::

Parecen de la misma serie, y los títulos que he revisado están bien escritos. En ninguna aparece el cuadrado con los lados borrosos. Pero algunos títulos están inclinados o curvados, y los más largos suelen ser demasiado anchos para el recorte cuadrado. Los arreglaré antes de publicar ninguna.

**El lote también se detuvo dos veces.** Mi script se detiene después de una imagen si Windows ha prometido más de 52 GB de memoria a los programas, y eso fue lo que pasó. La primera vez, también tenía en marcha un servidor de desarrollo y un navegador. La segunda vez se detuvo tras una sola imagen, y solo el proceso de Python de SwarmUI usaba 23 GB. Al pedirle a SwarmUI por su API que liberara memoria, el total bajó de 47,9 a 29,0 GB, y el resto del lote terminó con un máximo de 51,9 GB. A este tamaño, el modelo sigue necesitando mucha memoria, así que no queda mucho espacio para nada más.

## Qué pasó después

A la mañana siguiente volví a mirar las 24 portadas y **descarté este estilo**. Parecían de la misma serie, pero eran demasiado caricaturescas y contaban mucho menos que las antiguas. Las pruebas sirvieron igualmente: el modelo, los límites de memoria, los dos componentes y casi todo lo que aprendí sobre los prompts siguen formando parte de cómo hago las portadas.

Hay dos artículos más. [El primero](./2026-11-30-fewer-things-clearer-titles) trata sobre cómo encontré un estilo nuevo, con un fondo más tranquilo y títulos que se pueden leer. [El segundo](./2026-11-30-covers-that-change-with-the-theme) explica cómo una misma portada puede cambiar con el tema de la web. También dejé de hacer portadas de 2048 × 1152. Mi web nunca muestra ninguna de más de 1600 px de ancho, así que ahora las hago casi exactamente a ese tamaño.
