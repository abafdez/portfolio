---
title: Guarda la receta junto a la imagen
description: Mi herramienta de portadas guardaba sus datos en una carpeta oculta que Git ignoraba. Ahora cada portada hecha con IA tiene al lado su prompt, sus créditos y su original, y nada de eso se publica.
cover: Imprenta
reviewed: false
---

Cuando ya había elegido la mayoría de las portadas en [mi selector](./2026-11-30-a-small-tool-only-i-can-open), me hice una pregunta sencilla: ¿qué hago ahora con su carpeta? Tenía 434 MB de borradores, una lista de artículos para volver a intentarlo y un archivo que decía de qué borrador salía cada portada. Git lo ignoraba todo, así que **la única información sobre cómo había hecho mis portadas estaba en un solo ordenador**.

No quería tener que cuidar de otra carpeta. Mis artículos ya tienen una, y de ella se encarga Git. Así que ahora la herramienta saca de ahí lo que necesita.

## Tres tipos de archivo

Lo principal fue decidir cuánto tenía que durar cada cosa:

- **Las portadas terminadas** tienen que conservar sus datos mientras exista la portada. Van junto al artículo, en `cover.yaml`.
- **Las portadas que me faltan** necesitan una escena y, si acaso, un motivo. Están todas en una lista, `content/covers.yaml`. Cuando elijo una portada, su artículo sale de la lista y la escena pasa a su `cover.yaml`.
- **Los borradores** solo importan hasta que elijo uno. Van en `node_modules/.cache/`, y al elegir una portada se borran los de su artículo.

Los datos de una portada son así:

```yaml
top: DESIGN TOKENS
bottom: NAMES, NOT COLOURS
scene: >-
  The machine is a labelling machine, with its parts read from left to right…
reviewed:
  picture: true
  alt: false
made:
  date: 2026-11-30
  seed: 6001
  steps: 8
  prompt: >-
    A highly detailed, realistic isometric 3D render of precise miniature hardware…
credits:
  model:
    name: Krea 2 Turbo
    by: Krea
    licence: Krea 2 Community
  app: SwarmUI 0.9.8.4
```

He quitado algunas líneas, como el tamaño de la imagen y el hash del archivo del modelo. La herramienta no necesita guardar un estado. Si un artículo no tiene `cover.yaml`, o está en la lista, le falta una portada. Si `alt` es `false`, hay que revisar su texto alternativo. **Un estado que se calcula siempre coincide con los archivos.**

## ¿Por qué no en el frontmatter?

Mi primera idea fue ponerlo todo en el frontmatter de cada artículo. Ninguna página lo mostraría, así que pensé que no llegaría a quien visita la web. Antes de hacerlo, busqué el texto alternativo de un artículo en los archivos generados de mi web. Estaba en la página, como debe ser, pero **también en el JavaScript del artículo, con el resto de su frontmatter**.

Eso pasa porque [mdsvex](https://mdsvex.pngwn.at) convierte cada artículo en un componente y exporta su frontmatter como `metadata`. Un prompt de 3 KB que nadie ve se habría enviado a todas las personas que abrieran el artículo.

Había otro problema. Mis artículos muestran cuándo se actualizaron por última vez, según el último commit de su archivo `.md`. **Marcar una portada como revisada habría hecho que el artículo pareciera actualizado.** Un archivo aparte que nadie importa resuelve los dos problemas.

Eso no lo convierte en un secreto. Mi repositorio es público, así que cualquiera puede leerlo ahí. Simplemente no forma parte de la web.

## Guarda lo que pasó, no los ajustes de hoy

Un prompt se forma con la escena del artículo y un estilo que comparten todas mis portadas. Podría haber guardado solo la escena y volver a montar el resto más adelante, pero el estilo cambia. Al compararlos, **los ajustes de hoy daban un prompt distinto para dos de mis 69 portadas**.

No tuve que adivinar cuáles eran los prompts reales. SwarmUI, la aplicación con la que hago las imágenes, guarda el prompt, la semilla, el modelo y los ajustes dentro de cada PNG. Los leo con [sharp](https://sharp.pixelplumbing.com/api-input/#metadata):

```ts
const { comments = [] } = await sharp(draft).metadata();
const text = comments.find(({ keyword }) => keyword === 'parameters')?.text;
```

Cada portada guarda las dos cosas: la escena, para poder editarla, y el prompt exacto, para saber qué recibió el modelo. Si con los ajustes de hoy saldría otro prompt, el selector me avisa de que la portada usa un estilo anterior.

Con los créditos pasa lo mismo. Si un borrador se hizo con un modelo que no está en mis créditos, o con un LoRA añadido, la herramienta **no me deja usarlo**. Es mejor que dar el crédito equivocado sin avisar.

## Guarda el original, pero no lo publiques

Mis portadas [cambian de color con el tema de la web](./2026-11-30-covers-that-change-with-the-theme), gracias a unas máscaras que salen de la imagen original en magenta y lima. Si algún día cambio la forma de hacer las máscaras, volveré a necesitar esa imagen, y puede que la misma semilla no dé exactamente la misma. Por eso guardo el borrador que elegí.

Un WebP **sin pérdida** conserva todos los píxeles del PNG y ocupa menos. Mis 69 originales ocupan 61 MB, cerca de un 40 % menos que en PNG. Git guarda todas las versiones de una imagen, así que el repositorio crece un poco más cada vez que cambio una portada.

Había una trampa más. Mi web busca todas las imágenes que hay junto a un artículo, y [todos los archivos que encuentra esa búsqueda se publican](./2026-11-26-a-glob-is-a-list-you-ship), aunque ninguna página los use. Sin ese cambio, habría publicado los 61 MB. Ahora la búsqueda se salta los originales, y una prueba comprueba que siga siendo así.

## Comprueba antes de borrar

Antes de borrar la carpeta antigua, quería saber con seguridad que podía prescindir de ella. Copiar los archivos no bastaba para demostrarlo. Para las 69 portadas, un script comparó cada píxel del nuevo original con el PNG antiguo, y cada dato guardado con lo que decía el PNG. Después, **volvió a hacer cada portada y sus máscaras a partir del nuevo original, y las comparó byte a byte con las de mi web**. Esto solo funciona porque [después del modelo de imágenes no hay nada aleatorio](./2026-11-30-covers-that-change-with-the-theme).

Si usas imágenes hechas con IA en tu web, no guardes solo la imagen final. **Guarda el original, cómo se hizo y a quién hay que dar crédito, todo junto a ella.** Lo necesitarás cuando quieras cambiar algo, o cuando alguien te pregunte cómo la hiciste.
