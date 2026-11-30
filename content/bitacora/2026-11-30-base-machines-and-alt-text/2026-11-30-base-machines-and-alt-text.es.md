---
title: Máquinas base y texto alternativo del modelo de imágenes
reviewed: false
---

## Qué hicimos

- **Cinco máquinas base** en `covers.yaml`. Ahora a una portada le bastan sus dos títulos y una base. También puedo elegir el objeto brillante y describir algunos cambios, o convertir la base en una escena propia.
- **«Write it for me»** propone el texto alternativo de una portada en inglés y en español, igual que `pnpm covers alt <artículo>`. Lo escribe el codificador de texto de Krea, en mi propio PC. No se guarda nada hasta que lo reviso.
- **El brillo es más suave** al pasar el puntero por una portada: 0,6 en vez de 1.
- Ahora la guía empieza explicando cómo ponerlo todo en marcha. La página necesita `pnpm dev`, los comandos de la terminal no, y SwarmUI tiene que estar abierto para hacer borradores o proponer el texto alternativo.

## Qué aprendí

- Krea solo crea imágenes. Pero quien lee sus prompts es Qwen3-VL 4B, un modelo de lenguaje que también puede ver, y ComfyUI tiene un nodo que escribe texto con él. No hizo falta descargar nada.
- Un modelo de visión pequeño describe mucho mejor una imagen si también recibe la escena. Pero puede repetir partes de la escena que no están en la imagen, así que alguien tiene que revisarlo.
- Si el código ya sabe algo, debe escribirlo el código. Es el código el que añade los títulos, así que el modelo no puede escribirlos mal.
- El código del navegador no puede importar un archivo que lee del disco, así que el código de las escenas tiene ahora su propio archivo, `scene.ts`.

## Problemas y soluciones

- Las seis respuestas copiaron un ejemplo del prompt («A sorting machine with…»), así que lo quité.
- Traducir al español en una segunda petición daba peores resultados. Ahora una sola petición pide los dos idiomas. El español sigue teniendo errores, como «un palanca».
- La primera base `hub` tenía las estaciones alrededor de una torre, y perdió el neón y los cables. Con las estaciones en fila, volvieron los dos.

## Enlaces

- [ComfyUI](https://github.com/Comfy-Org/ComfyUI)
- [Qwen3-VL](https://github.com/QwenLM/Qwen3-VL)
- [W3C: árbol de decisión para el texto alternativo](https://www.w3.org/WAI/tutorials/images/decision-tree/)

## Siguiente

- Elegir el resto de las portadas y mejorar los textos alternativos más cortos.
