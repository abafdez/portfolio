---
title: Un selector de portadas, solo en desarrollo
reviewed: false
---

## Qué hicimos

- **`/covergen`**, una página que solo existe con `pnpm dev`. Muestra los borradores de cada artículo como los mostrará la web: en cualquier tema, con el brillo, las máscaras y la tarjeta real en color y en gris, junto a la portada actual.
- **Desde la página puedo** usar un borrador (con su texto alternativo), descartarlo, añadir el artículo a la lista de reintentos, cambiar los títulos y la escena, y hacer borradores para uno o varios artículos. Puedo elegir cuántos, las semillas y los pasos.
- **Es un pequeño plugin de Vite,** como el CMS, y no una ruta de SvelteKit. La página y `pnpm covers` comparten `scripts/covers/library.ts`, y los borradores se hacen con el mismo comando.
- **Los comandos también han mejorado:** varios artículos a la vez, `--from next`, `--steps` y `--free`. `Ctrl+C` también cancela la imagen en SwarmUI. Un bloqueo evita que la página y una terminal hagan borradores a la vez.

## Qué aprendí

- Una página en `localhost` no es privada sin más: otras webs abiertas en el mismo navegador pueden enviarle peticiones. Comprobar `Origin` impide que cambien algo, y comprobar `Host` frena a una web que apunte su propio nombre a mi ordenador.
- `spawn()` sin una shell pasa cada valor tal cual, así que un valor no puede convertirse en otro comando.
- Un archivo de bloqueo con el id del proceso distingue un trabajo en marcha de uno que falló: `process.kill(pid, 0)` solo comprueba que existe.
- Cuando dos archivos solo funcionan juntos, hay que preparar y comprobar los dos antes de escribir ninguno.

## Problemas y soluciones

- Al guardar una escena con la librería de YAML, cambiaban los saltos de línea de todo `covers.yaml`. Ahora solo se sustituyen las líneas de esa escena, y después se vuelve a leer el archivo para comprobar que no ha cambiado nada más.
- Una vista previa tardaba 6 segundos, sobre todo por crear el AVIF. Ahora usan WebP y tardan 1,2 segundos. Las portadas finales siguen siendo exactamente iguales.
- No había memoria suficiente para un borrador real (34 GB en uso, y Krea necesita unos 22 GB más), así que el script no quiso empezar. Probé a hacer borradores y a pararlos con un pequeño sustituto de SwarmUI. **Falta probar a hacer borradores reales desde la página.**

## Enlaces

- [Vite: `configureServer`](https://vite.dev/guide/api-plugin.html#configureserver)
- [MDN: `Origin`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Origin)
- [Node: `child_process.spawn()`](https://nodejs.org/api/child_process.html#child_processspawncommand-args-options)
- [MDN: `<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)

## Siguiente

- Elegir las portadas de los artículos.
