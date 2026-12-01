---
title: Una pequeña herramienta que solo puedo abrir yo
description: Tenía más de 200 borradores de portadas, así que hice una página para elegir. Es un plugin de Vite que solo funciona en desarrollo, usa el mismo código que mis comandos y rechaza las peticiones de otras webs.
cover: Caja de herramientas
reviewed: false
---

Puedo hacer [portadas que siguen el tema de mi web](./2026-11-30-covers-that-change-with-the-theme) con dos comandos, uno para hacer borradores y otro para usar el que más me guste. Funciona, pero elegir era lento. Tenía más de 200 borradores en decenas de carpetas, y son magenta y lima hasta que uso uno. No podía verlos como los verá quien visite la web.

Así que hice una página para eso. Muestra cada borrador en cualquier tema, con su brillo y su tarjeta real, junto a la portada actual. Puedo usar un borrador, descartarlo, corregir el título o hacer más.

![El selector de portadas: una lista de artículos, un borrador grande junto a la portada actual, una tira de borradores y formularios para la escena y los borradores nuevos](./picker.avif 'El selector con el tema Dracula, con el borrador a la izquierda y la portada actual a la derecha.')

## Una página que nunca se compila

Mi web es estática, así que todas las rutas de SvelteKit acaban en la compilación. Esta página puede cambiar archivos de mi ordenador, así que no quiero que nada de ella llegue ahí. Por eso es un pequeño [plugin de Vite](https://vite.dev/guide/api-plugin.html) con `apply: 'serve'`, que solo funciona con el servidor de desarrollo. Responde a `/covergen` con una página HTML mínima, y Vite sirve el componente de Svelte como cualquier otro archivo. Nada de la web lo importa, así que nunca llega a la compilación.

Aun así, puede usar el código de la web. Las vistas previas usan **el mismo componente y el mismo CSS que las portadas reales**, así que no hay una copia que pueda acabar siendo distinta.

## Local no significa privado

Es fácil pensar que una página en `localhost` solo la puedes usar tú. Pero **cualquier web abierta en tu navegador puede enviarle una petición**. Normalmente no puede leer la respuesta, pero mi página no solo muestra cosas. También cambia portadas e inicia programas, así que la propia petición ya podría hacer daño. Estas son las comprobaciones:

```ts
if (!localAddress.includes(address) || !localHost.test(headers.host ?? '')) return false;
if (method === 'GET') return true;
return (
	method === 'POST' &&
	headers.origin === `http://${headers.host}` &&
	headers['content-type'] === 'application/json'
);
```

- **La dirección** tiene que ser la de este ordenador.
- **`Host`** tiene que ser un nombre local. Una web puede apuntar su propio nombre a `127.0.0.1` para que el navegador crea que las dos son la misma web. Se llama DNS rebinding.
- **[`Origin`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Origin)** dice qué página ha enviado la petición. Lo pone el navegador, y el JavaScript de la página no puede cambiarlo. Solo mi selector puede cambiar algo.
- **Solo JSON:** un formulario HTML normal no puede enviar ese tipo de contenido.

Después, el servidor solo acepta artículos y borradores que existen, y números dentro de unos límites. Inicia el comando con [`spawn()`](https://nodejs.org/api/child_process.html#child_processspawncommand-args-options) y sin una shell, así que cada valor es solo un argumento. `next; ls` no puede convertirse en un segundo comando. Las comprobaciones son una función pequeña, y sus pruebas incluyen todas las peticiones que debe rechazar.

## Una sola forma de hacer borradores

La página podría haber hecho los borradores por su cuenta, pero tendría dos versiones del mismo código. En vez de eso, **ejecuta el mismo comando que escribiría en una terminal** y muestra lo que responde. También muestra el comando, para poder copiarlo.

Los borradores se hacen en otro proceso, así que el servidor de desarrollo sigue yendo rápido. Pero ahora podía empezar borradores desde la página y desde una terminal a la vez, y dos trabajos usarían demasiada memoria. Por eso, el comando crea ahora un archivo de bloqueo con el id de su proceso. Si ese proceso ya no existe, el bloqueo se ignora, así que un fallo no impide empezar el siguiente trabajo.

El botón **Stop** envía una señal al comando, que cancela la imagen, guarda lo terminado y acaba. Ahora, `Ctrl+C` en una terminal hace lo mismo.

## Dos archivos que solo funcionan juntos

Mi web no carga si un artículo tiene portada pero no texto alternativo. Es una buena regla, pero un botón que solo guardara la portada **rompería la web hasta que escribiera el texto**.

Por eso, **Use this cover** pide antes el texto alternativo en todos los idiomas del artículo. El servidor lo prepara y lo comprueba todo, y solo entonces escribe los archivos. Si el texto tiene algún problema, no cambia nada. No puede evitar un fallo del disco a mitad de camino, pero los errores se detectan antes de escribir nada.

Guardar una escena también tenía su truco. Al principio, todas las escenas estaban en un único archivo de ajustes. Una librería de YAML reescribía el archivo entero y cambiaba los saltos de línea de casi todas, así que un solo título nuevo habría llenado el diff de Git. Lo evité sustituyendo solo las líneas de esa escena, pero la verdadera solución fue [guardar los datos de cada portada junto a su artículo](./2026-11-30-keep-the-recipe-with-the-picture). Ahora cada archivo tiene una sola función, así que se puede reescribir sin problemas.

## Probar el botón sin una GPU

Cuando fui a probar el botón Stop, no había memoria libre suficiente para cargar el modelo de imágenes. No quería saltarme mi propio límite de seguridad y, además, lo que quería probar no era el modelo.

Así que escribí un **servidor sustituto de unas 15 líneas** que responde como el de verdad. Espera unos segundos y devuelve una imagen que ya tengo. La página, el comando, el bloqueo y el botón eran los reales. También guardaba una lista de las peticiones, así que pude comprobar que el primer borrador se guardaba, el segundo se cancelaba y la memoria se liberaba.

No puede decirme si el modelo real funciona desde la página. Eso todavía tengo que probarlo. Pero es una forma mucho mejor de probar el botón, porque los tiempos son siempre los mismos.

Una herramienta así no tiene que ser bonita. Solo tiene que cumplir su función, usar el mismo código que todo lo demás y **tener tanto cuidado como cualquier cosa que pueda cambiar tus archivos**.
