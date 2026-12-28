---
title: Vista previa en vivo en Sveltia CMS en un sitio estático con SvelteKit
description: Cómo conectar el protocolo Live Preview de Sveltia CMS a un sitio estático con SvelteKit y mdsvex, con recursos en origen opaco, respaldo en 404 para borradores nuevos y compilación en el navegador.
reviewed: false
---

Antes, la vista previa de mi CMS dibujaba una imitación del artículo dentro del propio marco de Sveltia. Funcionaba, pero no tenía la cabecera del sitio, ni el pie, ni el fondo `<Blueprint />`, y las listas Awesome solo se actualizaban al guardar.

El [protocolo Live Preview](https://sveltiacms.app/docs/api/live-preview) de Sveltia CMS le da la vuelta: el CMS carga la **página real del sitio** en un iframe y envía los cambios sin guardar por un `MessageChannel`. Hacerlo funcionar en un sitio estático con SvelteKit y `mdsvex` requiere algunas piezas extra más allá de la guía básica.

## Activar Live Preview en `config.yml`

Hacen falta dos ajustes en `src/lib/cms/config.yml`. Primero, cada colección recibe su `preview_path`, e `i18n` añade `omit_default_locale_from_preview_path: true` para que las páginas en inglés resuelvan a `/blog/...` y las de español a `/es/blog/...`:

```yaml
i18n:
  structure: multiple_files
  locales: [en, es]
  default_locale: en
  omit_default_locale_from_file_path: true
  omit_default_locale_from_preview_path: true

collections:
  - name: posts
    preview_path: '/{{locale}}/blog/{{slug}}'
```

Segundo, Sveltia comprueba `editor.live_preview: true` antes de activar el panel de vista previa en vivo. Sin esa clave, `preview_path` se ignora y el editor se queda en la plantilla de respaldo.

En `src/lib/cms/main.ts`, `import.meta.env.DEV` también sobrescribe `config.site_url = location.origin` para que en desarrollo apunte al servidor local de Vite en vez de a GitHub Pages.

## El handshake por `MessageChannel`

Cuando el sitio se carga dentro de un iframe (`window.parent !== window`), `src/lib/live-preview.svelte.ts` abre un `MessageChannel` y envía `{ type: 'sveltia-cms:ready', version: 1 }` a la ventana padre junto con `port2`.

Por `port1` gestiona cuatro mensajes:

- **`sveltia-cms:ping`**: responde al instante con `sveltia-cms:pong` para que Sveltia sepa que el marco sigue vivo.
- **`sveltia-cms:entry`**: guarda el borrador `version: 1` en una runa `$state.raw` de Svelte.
- **`sveltia-cms:scroll-to`**: desplaza `[data-key-path="..."]` a la vista cuando enfocas un campo en el editor.
- **`sveltia-cms:focus`**: envía el `[data-key-path]` pulsado de vuelta al CMS al hacer clic en un título, etiqueta o cuerpo en la vista previa.

Como la cabecera, el pie y las migas de pan siguen visibles, un listener en fase de captura llama a `event.preventDefault()` en enlaces que no empiezan por `#`, clics centrales y envíos de formulario, evitando que el iframe navegue fuera de la entrada.

## Orígenes opacos e imágenes sin guardar

Cuando el CMS y la vista previa comparten origen, Sveltia aplica `sandbox` al iframe _sin_ `allow-same-origin`. Eso le da un origen opaco `null`, por lo que las URLs `blob:` creadas en la ventana padre del CMS no tienen garantizado funcionar dentro del marco.

En su lugar, `buildAssetMap()` toma los objetos `File` de `message.assets`, llama a `URL.createObjectURL(asset.file)` dentro del propio iframe e indexa cada archivo por `./nombre`, ruta completa del repositorio y la URL `blob:` del padre. Las URLs anteriores se revocan en cada actualización y al limpiar.

## Compilar `mdsvex` solo al previsualizar

Campos de texto como `title`, `description`, `date` y `tags` se actualizan directamente mediante props de Svelte. El cuerpo en markdown es distinto: en este sitio los artículos se compilan con `mdsvex` a componentes Svelte con callouts, directivas y demos `svelte run` en sandbox.

`LiveArticle.svelte` mantiene intacto el paquete normal para visitantes importando de forma dinámica `src/lib/cms/mdsvex.svelte.ts` (`compilePost`) **solo** cuando `liveEntry` está activo, con un debounce de 150 ms. Si falla alguna comprobación del build (como HTML suelto o un callout desconocido), la vista previa muestra el error en línea sin romperse.

> [!NOTE]
> Al actualizar Svelte a 5.63.0, los módulos compilados en cliente empezaron a emitir `import 'svelte/internal/init-operations'`. Añadirlo a `svelte-runtime.ts`, `mdsvex.svelte.ts` y `demo-runner.ts` resolvió el error de importación tanto en la vista previa como en las demos en sandbox.

## Borradores nuevos y rutas 404

Un artículo recién creado (`isNew: true`) o un borrador que no está en el build estático todavía no existe en disco, así que abrir su URL en el iframe cae en `+error.svelte`.

Comprobar `getLiveEntry()` dentro de `+error.svelte` permite que esas rutas 404 dibujen `LiveArticle` o `LiveAwesome` directamente en cuanto el CMS envía el borrador, manteniendo la página 404 normal para cualquier otra visita.
