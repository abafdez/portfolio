---
title: Vista previa en vivo en Sveltia CMS
reviewed: false
---

## Qué hicimos

- Activamos Live Preview en Sveltia CMS (`editor.live_preview: true` y `preview_path` en `posts`, `homelab`, `devlog`, `awesome` y `site`, con `omit_default_locale_from_preview_path: true`).
- Sobrescribimos `config.site_url` con `location.origin` en desarrollo (`src/lib/cms/main.ts`) para que el iframe cargue desde el servidor local en lugar de GitHub Pages.
- Añadimos el cliente del protocolo en `src/lib/live-preview.svelte.ts` y lo conectamos en `src/routes/+layout.svelte`: handshake por `MessageChannel` (`sveltia-cms:ready`), latido (`sveltia-cms:ping` / `sveltia-cms:pong`), borradores (`sveltia-cms:entry`), sincronización de scroll (`sveltia-cms:scroll-to`), foco al hacer clic (`sveltia-cms:focus`) y URLs locales con `URL.createObjectURL` para archivos sin guardar.
- Creamos `LiveArticle.svelte` y `LiveAwesome.svelte` para actualizar artículos y listas Awesome en vivo dentro del diseño real del sitio, además de un respaldo en `+error.svelte` para entradas nuevas sin guardar.
- Mantuvimos visibles la cabecera, el pie y el fondo `<Blueprint />` en la vista previa, bloqueando la navegación accidental en enlaces y envíos de formulario.

## Qué aprendí

- Configurar `preview_path` no basta en `@sveltia/cms`: también hace falta `editor.live_preview: true` para que se active `canLivePreview`.
- Cuando la vista previa y el CMS comparten origen, Sveltia aplica `sandbox` al iframe sin `allow-same-origin`, dejándolo con un origen opaco `null`. Los `File` sin guardar que llegan por `MessageChannel` necesitan un `URL.createObjectURL()` nuevo dentro del iframe.
- Importar `mdsvex.svelte.ts` de forma dinámica en `LiveArticle.svelte` solo durante la vista previa evita enviar el compilador a quienes visitan el sitio.

## Problemas y soluciones

- **Error `init-operations` en Svelte 5.63.0:** Al actualizar Svelte, los componentes compilados empezaron a emitir `import 'svelte/internal/init-operations'`, que `blobModules` rechazaba (`The preview can't import svelte/internal/init-operations`). Añadimos `'svelte/internal/init-operations'` en `svelte-runtime.ts`, `mdsvex.svelte.ts` y `demo-runner.ts`.
- **Seguía viéndose la plantilla anterior:** Añadir `editor.live_preview: true` en `src/lib/cms/config.yml` hizo que Sveltia pasara de la plantilla de respaldo al iframe de Live Preview.

## Enlaces

- [API de Live Preview de Sveltia CMS](https://sveltiacms.app/docs/api/live-preview)

## Siguiente

- Conectar `site.ts` para que también se actualice en vivo al editar el singleton `site`.
