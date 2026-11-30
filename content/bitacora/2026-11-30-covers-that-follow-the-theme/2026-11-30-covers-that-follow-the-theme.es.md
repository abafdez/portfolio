---
title: Un comando para las portadas, y portadas que siguen el tema
reviewed: false
---

## Qué hicimos

- **`pnpm covers`** (`scripts/covers/`, con un README) sustituye a los scripts temporales de Python. `draft` pide borradores a SwarmUI y prepara una hoja para compararlos. `use` convierte uno en la portada y sus máscaras, sin IA. Los ajustes, el estilo y las escenas están en `covers.yaml`.
- **Los borradores miden 1600 × 912 y se recortan a 1600 × 900**, lo más ancho que muestra la web, así que nunca se amplían.
- **Probamos cuatro parejas de colores para las máscaras** (12 borradores). Ganaron el magenta y el lima: dos grupos de tonos separados, y no teñían los títulos de color marfil.
- **Portadas con el color del tema:** `cover.avif` está pintada con los colores del tema predeterminado. `ThemedCover.svelte` le pone encima `--brand` y `--code-type` con dos máscaras y `mix-blend-mode: color`. Con `data-theme="dark"` usa los colores oscuros del tema, también en modo claro. Las portadas antiguas no tienen máscaras y no cambian.
- **Un brillo tenue y lento** (un bucle de 6 s), que se ilumina al pasar el puntero por una portada o al llegar a su tarjeta con el teclado. La primera versión se detenía a los 4,8 s (WCAG 2.2.2). Creo que un cambio tan tenue y lento no cuenta como parpadeo, pero es mi interpretación. Con el movimiento reducido, el bucle no se reproduce.
- **`:::theme-demo`** muestra una portada en todos los temas, y la imagen y las máscaras que la forman.
- Los dos artículos nuevos tienen portadas hechas así. Un borrador explica cómo funciona, en inglés y en español.

## Qué aprendí

- Los colores de una imagen pueden ser datos. El modelo solo tiene que marcar dónde está la luz.
- Con OKLCH, «este tono y lo bastante intenso» son dos comprobaciones sencillas. Los grises y el marfil casi no tienen croma.
- `color` usa toda la saturación de la capa, por débil que fuera el color de debajo.
- En Chromium, la máscara de un elemento con `display: none` no se descargó.
- Al hacer más transparente una capa de color, aparece el color de la propia imagen. Para añadir luz hace falta otra capa con `screen`.

## Problemas y soluciones

- **Un número mejor y una imagen peor.** Al ampliar la máscara, los restos morados pasaron de cerca del 5 % al 0,15 %, pero todo el suelo brillaba. Ahora la máscara sigue la intensidad de la luz, y los restos más débiles se vuelven grises por separado. Queda alrededor de un 0,15 % de morado en ambos casos, y el suelo es oscuro.
- El margen y el borde de la portada estaban en la imagen, así que las capas no coincidían con ella. Ahora están en el contenedor.
- Las máscaras son negras sobre un fondo transparente, así que sin JavaScript no se veían en una página oscura. Ahora tienen ahí un fondo blanco.
- **Al pasar el puntero, la luz daba un salto y no llegaba a su máximo.** El bucle controlaba la opacidad, así que el resultado dependía de su momento: desde 0 saltaba a 0,55 y tardaba casi tres segundos en llegar a 0,8. Mi prueba solo había comprobado que los ajustes cambiaban con suavidad. El salto se vio al medir la opacidad en cada fotograma. Ahora la luz del puntero es otra capa, que llega a plena intensidad en medio segundo.

## Enlaces

- [MDN: `mix-blend-mode`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mix-blend-mode)
- [MDN: `mask-image`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mask-image)
- [La especificación de los modos de fusión](https://www.w3.org/TR/compositing-1/#blendingnonseparable)
- [Oklab, de Björn Ottosson](https://bottosson.github.io/posts/oklab/)
- [WCAG 2.2.2: pausar, detener, ocultar](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)

## Siguiente

- Probarlo en Firefox y Safari, y medir `/blog` con muchas tarjetas así.
