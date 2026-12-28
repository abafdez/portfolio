---
title: Un ejemplo de código que nombraba mis borradores
description: Mi build deja fuera los borradores, pero un artículo publicado mostraba los nombres de sus carpetas. Un plugin de Vite cambiaba el ejemplo de código que lo explicaba.
reviewed: false
---

En este sitio, los borradores están junto a los artículos publicados, con `draft: true` al principio. Un build tiene que dejarlos fuera: ni página, ni texto, ni imágenes. Al añadir una sección nueva, lo comprobé con un borrador de prueba. Su texto no estaba en ninguna parte del build. El nombre de su carpeta sí, dentro de un artículo que ya había publicado.

## Cómo se quedan fuera los borradores

`import.meta.glob`, de Vite, busca los archivos por su nombre, así que no puede mirar su frontmatter. Mis globs terminan con una marca, y un pequeño plugin de Vite la cambia durante el build:

```ts
// What I write
import.meta.glob(['/content/blog/posts/*/*.md', '!/:drafts:']);

// What Vite sees in a build, with one draft
import.meta.glob(['/content/blog/posts/*/*.md', '!/content/blog/posts/my-draft/**']);
```

Después, Vite resuelve el glob, y el nombre de la carpeta del borrador desaparece del código final.

## Dónde fallaba

El hook `transform` del plugin se ejecuta en **todos los módulos**, y cambiaba la marca allí donde la encontraba:

```ts
transform(code) {
	if (build && code.includes(marker)) return { code: excludeDrafts(code, folders), map: null };
}
```

Aquí los artículos también son módulos: [mdsvex](https://mdsvex.pngwn.at) compila cada uno como un componente de Svelte. Un artículo publicado explica estos globs, así que su ejemplo de código contiene la marca. El plugin también cambió esa. En un ejemplo no hay ningún glob que Vite tenga que resolver, así que los nombres de las carpetas se quedaron ahí como texto, a la vista de cualquiera.

## El arreglo

El segundo argumento del hook es el id del módulo, que suele ser su ruta. Ahora el plugin se salta el markdown, incluidas las importaciones que terminan en una consulta como `?raw`:

```ts
export const isMarkdown = (id: string) => /\.md(\?|$)/.test(id);

transform(code, id) {
	if (isMarkdown(id)) return;
	// …
}
```

Un test unitario cubre los dos tipos de id, y también comprueba que los archivos de código se siguen cambiando.

## Busca en el resultado

Todos los tests del plugin pasaban, porque cada cambio era correcto. El error estaba en dónde se hacía, y eso solo se veía en el build terminado. Esta comprobación es sencilla y sirve para cualquier build que tenga que dejar algo fuera:

1. Añade un borrador con una palabra que no aparezca en ningún otro sitio, tanto en el texto como en el nombre de la carpeta.
2. Haz el build del sitio.
3. Busca en todo el resultado, incluidos los archivos JavaScript: `grep -rlia "esa-palabra" build`.

Busca el nombre de la carpeta además del texto. Si solo hubiera buscado el texto, no habría visto este fallo.

> [!warning]
> Esto solo comprueba el sitio generado. Si el repositorio es público, el borrador se puede leer allí en cuanto se sube.
