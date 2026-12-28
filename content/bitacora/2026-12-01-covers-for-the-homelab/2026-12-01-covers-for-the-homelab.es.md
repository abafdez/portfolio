---
title: Portadas para la sección de homelab
reviewed: false
---

## Qué hicimos

- **Las herramientas de portadas ya funcionan también con los artículos de homelab.** El selector puede mostrar solo el blog o solo la sección de homelab, y `pnpm covers` encuentra los artículos en las dos carpetas.
- He juntado en una misma rama la sección de homelab y las herramientas de portadas.
- Las escenas solo muestran máquinas genéricas. El repositorio es público, así que la escena y el prompt de una portada tienen que seguir las mismas normas de privacidad que su artículo.

## Qué aprendí

- **Una fusión sin conflictos puede tener un error.** La sección de homelab se hizo antes de que las portadas pudieran seguir el tema. A su página le faltaba una línea, así que sus portadas no habrían cambiado de color ni brillado. Git solo compara texto. No puede saber que una página más reciente necesita el mismo cambio.
- Comparar dos páginas que deberían ser casi iguales es una forma rápida de encontrar la línea que falta.
- Para comprobar que un archivo no está en la web, hay que buscar también su contenido, y no solo su nombre. Al generar la web, los archivos pueden cambiar de nombre.

## Problemas y soluciones

- Las dos ramas habían arreglado la misma filtración en el plugin de borradores, así que había un conflicto. Me quedé con la versión que tiene sus propias pruebas.
- Lo probé con una portada real y generé la web dos veces: una con el artículo aún como borrador y otra con él publicado, solo en mi ordenador. El original no estaba en ninguna de las dos.

## Enlaces

- [Git: cómo funcionan las fusiones](https://git-scm.com/docs/git-merge)

## Siguiente

- Hacer y elegir las portadas de homelab.
