---
title: Una sección de homelab, y un ejemplo de código que nombraba mis borradores
reviewed: false
---

## Qué hicimos

- Añadimos una **sección de homelab** en `/homelab`, con el formato del blog: los mismos campos, borradores, portadas, etiquetas y traducciones al español. Los artículos van en `content/homelab/`. La navegación, las migas de pan, el mapa del sitio y la búsqueda la incluyen.
- Añadimos una **colección Homelab** a Sveltia, con los mismos campos y la misma vista previa que los artículos del blog.
- Planificamos **una serie de 13 artículos** (`.claude/homelab-series.md`) y dejamos por escrito qué no debe aparecer nunca en ellos (`content/homelab/README.md`).
- Redujimos el espacio de los enlaces de la navegación por debajo de 90rem, porque un séptimo enlace hacía más alta la cabecera.

## Qué aprendí

- **`draft: true` oculta un artículo en el sitio, no en un repositorio público.** El texto y las imágenes están en GitHub en cuanto se suben, y corregirlos después no los borra del historial. Hay que limpiar un artículo antes de su primer commit.
- **Una lista de lo que está en espera también cuenta algo.** Un título marcado como "en espera" puede señalar lo que no está terminado, así que el repositorio solo lista los artículos que se pueden publicar sin riesgo.
- **Una sección que solo tiene borradores no genera páginas de artículos en un build.** SvelteKit falla con las rutas `[slug]` y `tags/[tag]` a las que nunca llega. `handleUnseenRoutes` permite solo esas dos, hasta que se publique el primer artículo.

## Problemas y soluciones

- **Los nombres de las carpetas de los borradores llegaban al build.** Hice un build con un borrador de prueba y busqué su nombre en el resultado. Estaba en un artículo publicado: el plugin de borradores cambia una marca por la lista de carpetas de borradores en todos los archivos, y ese artículo enseña la marca en un ejemplo de código. Ahora el plugin se salta el markdown, con un test. Tras el arreglo, la misma búsqueda no encontró nada.

## Enlaces

- [SvelteKit: opciones de prerender](https://svelte.dev/docs/kit/configuration#prerender)
- [Vite: el hook transform](https://vite.dev/guide/api-plugin)
- [Documentación de Sveltia CMS](https://sveltiacms.app/en/docs)

## Siguiente

- Escribir el primer artículo del homelab.
