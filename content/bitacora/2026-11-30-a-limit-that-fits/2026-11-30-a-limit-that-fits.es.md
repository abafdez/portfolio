---
title: Un límite de memoria a la medida del ordenador
reviewed: false
---

## Qué hicimos

- **El límite de memoria ya no es fijo, de 52 GB.** En cada comprobación, el script lee cuánta memoria puede prometer Windows y se queda 4 GB por debajo. Con un archivo de paginación más grande, el límite sube y el margen de seguridad no cambia.
- **La comprobación antes de empezar reserva ahora 25 GB para Krea,** en vez de 22. Si una tanda no cabe, no empieza, y dice cuánta memoria tengo que liberar.
- **Solo lo vuelve a intentar una vez por tanda.** Si supera el límite por segunda vez, se para y conserva los borradores terminados.
- Si el script no puede leer la memoria, cancela la imagen. Nunca sigue sin esa comprobación.

## Qué aprendí

- **La memoria confirmada es la que Windows ha prometido a los programas, no la RAM que están usando.** Lo máximo que puede prometer es la RAM más el archivo de paginación. Me acerqué a ese límite, pero ese día el archivo de paginación nunca había tenido más de 3,7 GB.
- No basta con medir la primera imagen. A partir de la segunda, Krea necesita cerca de 1 GB más, así que una comprobación basada en la primera puede dejar que empiece una tanda que no puede terminar.
- Volver a intentarlo solo sirve si algo puede cambiar la próxima vez.

## Problemas y soluciones

- Con casi todas las imágenes, el script cargaba Krea, hacía una imagen, superaba el límite en la siguiente, descargaba Krea y volvía a empezar. Cada imagen tardaba unos 121 segundos en vez de 20, y solo se pasaba del límite entre 0,4 y 0,7 GB.
- Probé la solución sin usar la GPU, con sustitutos de SwarmUI y de las lecturas de memoria. Reprodujeron el mismo problema y después superaron el límite dos veces, probaron un archivo de paginación de 40 GB e hicieron fallar una lectura. **Actualización, 2026-12-01:** ya he hecho 201 imágenes de prueba reales con el archivo de paginación de 40 GB. Ninguna se canceló por falta de memoria, y el máximo fue de 47 GB, con el límite en 67,9 GB. Desde que arrancó Windows, el archivo de paginación nunca había tenido más de 3,8 GB, así que ampliarlo sirvió sobre todo para subir el límite.

## Enlaces

- [Microsoft: introducción al archivo de paginación](https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/introduction-to-the-page-file)

## Siguiente

- Probar Krea en el SSD NVMe, para que cargue más rápido.
