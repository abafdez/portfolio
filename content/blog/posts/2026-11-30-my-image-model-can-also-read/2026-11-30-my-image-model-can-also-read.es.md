---
title: Mi modelo de imágenes ya podía escribir texto alternativo
description: Escribir el texto alternativo en dos idiomas era lo más lento de hacer mis portadas. El codificador de texto del modelo ya podía hacerlo en mi PC, siempre que yo revise cada respuesta.
cover: Imprenta
reviewed: false
---

Hago las portadas de mi blog en mi propio PC con un modelo de imágenes llamado Krea 2, y las elijo en [una pequeña página que hice](./2026-11-30-a-small-tool-only-i-can-open). Elegir es rápido. Lo que me frenaba era el texto alternativo: cada portada lo necesita en inglés y en español. Después de decenas de portadas, escribía cosas como «Máquina con botones». Es verdad, pero no ayuda a nadie que no pueda ver la imagen.

Cada portada empieza con una descripción escrita, así que me pregunté si el modelo de imágenes también podría escribir el texto alternativo. **No puede, pero una parte de él sí.**

## La parte que lee el prompt

Un modelo de imágenes no puede usar las palabras directamente. Primero, un **codificador de texto** convierte el prompt en números que guían la imagen. Los modelos más antiguos solían usar codificadores que solo podían hacer eso. Krea 2 usa Qwen3-VL 4B, que es **un modelo de lenguaje completo que también puede ver imágenes**. Para crear imágenes solo tiene que leer, pero sigue sabiendo escribir.

El archivo ya estaba en mi disco, y [ComfyUI](https://github.com/Comfy-Org/ComfyUI), que es lo que ejecuta el modelo, tiene un nodo llamado `TextGenerateV2`. Este es todo el flujo de trabajo:

```ts
const workflow = {
	clip: { class_type: 'CLIPLoader', inputs: { clip_name: encoder, type: 'krea2' } },
	image: { class_type: 'SwarmLoadImageB64', inputs: { image_base64: image } },
	write: {
		class_type: 'TextGenerateV2',
		inputs: {
			clip: ['clip', 0],
			'images.image1': ['image', 0],
			prompt,
			max_length: 400,
			sampling_mode: 'off'
		}
	},
	show: { class_type: 'PreviewAny', inputs: { source: ['write', 0] } }
};
```

Cada `['clip', 0]` significa «la primera salida del nodo llamado `clip`». `SwarmLoadImageB64` viene con SwarmUI, la aplicación con la que uso ComfyUI. Gracias a él, puedo enviar la imagen en la petición sin guardar otro archivo. Con el muestreo desactivado, el modelo elige siempre la siguiente palabra más probable, así que la misma pregunta debería dar la misma respuesta.

No tuve que descargar nada, y mis imágenes no salen de mi PC. La primera respuesta tarda unos 45 segundos mientras se carga el codificador, y después cada una tarda unos 4. El modelo que crea las imágenes no hace falta, así que la memoria adicional que usa es más o menos la mitad que al crear una.

## Qué preguntar

Probé tres formas con seis portadas.

**Solo con la imagen, las respuestas eran vagas.** Esta es de una máquina en la que un embudo lleva tarjetas a una caja:

> The machine features interconnected components with labeled sections, including a "GLOB" unit and a "BUNDLE" container.

**Con la imagen y la descripción con la que se hizo,** el modelo sabía lo que estaba viendo:

> A machine processes glass file cards through five stations: rack, cable fan, star-funnel, press, and bundle crate on a scale.

**Pedir el español en una segunda petición dio peores resultados,** incluso con una lista de palabras. El embudo se convirtió en «funil», que no es una palabra española, y las tarjetas en «cartas». Pedir los dos idiomas a la vez funcionó mejor.

También había puesto un ejemplo en el prompt en inglés, «A sorting machine with…» (una máquina clasificadora con…). **Las seis respuestas empezaron con «A sorting machine».** Ninguna de mis máquinas lo es. Es fácil que un modelo pequeño copie un ejemplo en vez de aprender de él, así que lo quité.

## Lo que sabe el código lo escribe el código

Cada portada tiene un título en letras grandes, y tiene que estar en el texto alternativo. Pero mi código ya sabe cuál es, así que no hay motivo para dejar que un modelo lo escriba mal. El modelo solo describe la máquina, y el código añade el resto:

```ts
return {
	en: `${lines[0]} Its title says “${top} ${bottom}”.`,
	es: `${lines[1]} El título dice «${top} ${bottom}».`
};
```

El prompt también le dice al modelo que no mencione colores, porque [cada tema cambia el color de la luz](./2026-11-30-covers-that-change-with-the-theme). No siempre hace caso: una respuesta hablaba igualmente de «cilindros grises». Si la respuesta no tiene exactamente dos líneas, mi código muestra un error en vez de adivinar qué idioma es cada una.

## Solo hace sugerencias

La descripción mejora las respuestas, pero **también le da al modelo algo que repetir**. Una descripción pedía dos pantallas con diseños de página oscuros. Krea dibujó dos pantallas vacías, y el texto alternativo seguía diciendo «dos pantallas con diseños oscuros». El español también tiene pequeños errores, como «un palanca» en vez de «una palanca».

Por eso el botón se llama **Write it for me** («Escríbelo por mí») y solo rellena el formulario. La imagen está justo encima del texto, y soy yo quien lo revisa, lo corrige y lo guarda. Un texto alternativo equivocado puede ser peor que uno corto, porque quien no puede ver la imagen no puede saber que está mal.

Sigo teniendo que leer cada sugerencia, pero corregir una frase es mucho más fácil que empezar de cero por quincuagésima vez. Antes de descargar otro modelo, **mira qué pueden hacer los que ya tienes**.
