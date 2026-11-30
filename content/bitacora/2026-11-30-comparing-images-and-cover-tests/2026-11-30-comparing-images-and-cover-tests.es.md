---
title: Portadas hechas en mi GPU y dos componentes para compararlas
reviewed: false
---

## Qué hicimos

- **Las primeras portadas hechas en mi ordenador**, con Krea 2 Turbo en SwarmUI. Un script las pide por su API, con el `curl.exe` de Windows desde WSL. Antes de las pruebas, el archivo de paginación de Windows y el de intercambio de WSL salieron de C:.
- **95 imágenes de prueba**, cambiando una sola cosa cada vez cuando se podía: los prompts de cada escena, el prompt común, las LoRA y su intensidad, los títulos y el tamaño. Elegí portadas con títulos en 3D, con Typnosis 0,8 + Detail Slider +0,5. Ahora miden 2048 × 1152 y usan 8 pasos. Los resultados y los prompts están en `design/cover-generation.md`.
- **Una primera portada para cada uno de los 24 artículos publicados que no tenían** (con una semilla). Parecen de la misma serie, pero cerca de la mitad de los títulos no cabe en el recorte cuadrado y algunos están inclinados o curvados. Las escenas están en `design/cover-scenes.json`.
- **`:::image-slider`**: dos imágenes apiladas, con un control de rango invisible que decide cuánto se ve de A.
- **`:::image-picker`**: el mismo deslizador para tres imágenes o más. Un grupo de botones de opción elige el lado que se cambia y otro elige la imagen. Si eliges la que está en el otro lado, se intercambian.
- En un artículo, los dos contienen imágenes normales de markdown. El plugin de directivas las comprueba, las saca y se las pasa al componente. Sus archivos se cargan igual que los de los bloques de vídeo y YouTube (`bodies.ts`, `media.ts`).
- Un borrador usa los dos, en inglés y en español.

## Qué aprendí

- **CFG 0 en el código de Krea y CFG 1 en ComfyUI significan lo mismo** (sin guía adicional), porque sus fórmulas son distintas.
- **El tamaño del archivo de paginación no es lo que se usa de él.** Windows había reservado 22 GB, pero había 448 MB en uso.
- El botón de un control de rango se detiene a la mitad de su ancho antes de cada extremo. Si el control sobresale medio botón por cada lado, la línea queda bajo el puntero.
- `touch-action: pan-y` mantiene el desplazamiento vertical cuando hay un dedo sobre el deslizador.
- El hash de un archivo `.safetensors` cambia cuando cambian sus metadatos. Calcularlo solo con los datos que van después de la cabecera comprueba el modelo en sí.

## Problemas y soluciones

- **Con movimiento reducido, la línea podía quedarse un paso por detrás del puntero.** En ese modo, la web da a cada elemento una transición de 0,01 ms. Lo arregló `transition-property: none` en la línea y en el recorte. Al principio parecía un problema de tiempos de mi prueba, pero esperar a que la página estuviera lista no cambió nada. Comparar los dos ajustes de movimiento mostró la causa real.
- **Las portadas se veían poco nítidas** porque medían 1344 × 768 y había que ampliarlas. Con un tamaño mayor son más nítidas. Con 12 pasos en vez de 8 no noté más nitidez.
- **Un lote de portadas se detuvo solo después de 8 imágenes.** El uso de memoria superó el límite de 52 GB del script mientras yo también exportaba imágenes y usaba un servidor de desarrollo y un navegador. La RAM libre de Windows bajó a 0,5 GB durante la compilación de producción, incluso con el lote parado, porque Krea seguía cargado. El trabajo pesado y los lotes de portadas no deberían coincidir. El lote se detuvo otra vez tras una imagen más, y el proceso de Python de SwarmUI usaba 23 GB. Su llamada `FreeBackendMemory` a la API liberó unos 19 GB, y el resto terminó.
- **El nombre de un borrador llegó a la compilación.** Un artículo publicado muestra el marcador de borradores en sus ejemplos de código, y `drafts.ts` también lo reemplazaba ahí, con el nombre de la carpeta del borrador (pero nada de su contenido). Ahora el plugin se salta los archivos `.md`. Lo encontré al buscar dentro de todos los archivos compilados. Buscar solo en sus nombres no lo había detectado.

## Enlaces

- [MDN: `<input type="range">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range)
- [MDN: `clip-path`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/clip-path)
- [MDN: `touch-action`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action)
- [MDN: `@media (scripting)`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/scripting)
- [ComfyUI: VRAM dinámica](https://blog.comfy.org/p/dynamic-vram-in-comfyui-saving-local)

## Siguiente

- Revisar las primeras portadas de los demás artículos y arreglar los títulos inclinados y los que no caben en el recorte cuadrado.
- Convertir los ajustes en un preset de SwarmUI (el paso 2 del plan).
