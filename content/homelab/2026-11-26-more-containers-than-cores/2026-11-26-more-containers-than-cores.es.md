---
title: Más contenedores que núcleos
description: Diez contenedores con dos núcleos cada uno pueden compartir un equipo de ocho. En Proxmox, esos números son límites, no reservas, pero quedarse sin memoria es muy distinto de quedarse sin CPU.
reviewed: false
---

Antes de añadir más servicios a mi mini PC, me hice una pregunta: **¿podrían funcionar diez contenedores con dos núcleos cada uno en ocho núcleos físicos?**

En total son veinte núcleos, así que parece imposible. No lo es, porque un contenedor no reserva sus núcleos.

Este artículo explica cómo funcionan los límites de Proxmox. No es una prueba de cuántos servicios puede ejecutar mi mini PC.

## Un límite no es una reserva

Los contenedores LXC de Proxmox usan una función de Linux llamada **cgroups** para limitar lo que pueden usar:

- **`cores: 2`** significa que el contenedor puede usar hasta dos núcleos a la vez. No se apartan para él.
- **`memory: 1024`** significa que puede usar hasta 1024 MB de memoria. Si usa 150 MB, el resto de ese límite no se le quita a nadie.

Los servicios de casa pasan mucho tiempo esperando. Si solo están ocupados dos de esos diez contenedores, usan cuatro núcleos como máximo. Los límites suman veinte, pero el equipo no está haciendo el trabajo de veinte núcleos.

Las máquinas virtuales también comparten el tiempo de CPU, pero con la memoria es distinto. Cada una tiene su propio sistema operativo, que puede usar la memoria libre como caché. Una vez que ha usado esa memoria, puede que el equipo anfitrión no la recupere aunque los programas de dentro ya no la necesiten. Funciones como el **ballooning** pueden devolver una parte, pero no puedes contar con ello como con un contenedor que no usa todo su límite.

## Demasiada CPU: todo va más lento

Si los diez contenedores están ocupados a la vez, quieren hasta veinte núcleos y solo hay ocho. Linux reparte entre ellos el tiempo de CPU. Las páginas tardan más en cargar y las tareas en terminar, pero **que la CPU esté ocupada normalmente no hace que Linux detenga un programa**.

Ir lento también puede ser un problema. Un servicio puede tardar tanto que otros programas dejen de esperarlo, así que comprueba los que tienen que responder rápido.

## Demasiada memoria: algo se detiene

La memoria no se puede repartir por turnos de la misma manera. Hay dos problemas distintos:

1. **Un contenedor llega a su propio límite.** Linux intenta liberar parte de la memoria de ese contenedor. Si no puede, es posible que detenga un programa **dentro de él**.
2. **El equipo entero se queda sin memoria.** Linux puede detener un programa **en cualquier parte del equipo**, incluso en un contenedor que no ha llegado a su límite.

De esto se encarga el **OOM killer** de Linux (_out of memory_, sin memoria). La swap puede retrasarlo pasando parte de la memoria al disco, pero eso puede hacer que todo vaya mucho más lento. No sustituye a la memoria.

De ahí saco dos reglas:

- **Los límites de CPU pueden sumar más de lo que tiene el equipo**, siempre que los servicios no estén todos ocupados a la vez.
- **Con la memoria hay que tener mucho más cuidado.** Compara lo que usan de verdad los servicios cuando están ocupados con lo que tiene el equipo, y deja margen para Proxmox, su caché de archivos y los aumentos repentinos. ZFS también necesita margen para su caché.

Que los límites de memoria sumen más de lo que tiene el equipo todavía no es un problema. Lo es cuando **el uso real** sube demasiado.

## ¿Quién va primero?

Proxmox tiene tres ajustes de CPU para los contenedores:

| Ajuste     | Qué hace                                                                |
| ---------- | ----------------------------------------------------------------------- |
| `cores`    | Indica cuántos núcleos puede usar el contenedor                         |
| `cpulimit` | Indica el máximo de tiempo de CPU que puede usar. `0.5` es medio núcleo |
| `cpuunits` | Indica qué parte le toca cuando los contenedores compiten por la CPU    |

Por ejemplo:

```sh
pct set 101 --cpuunits 200
pct set 102 --cores 2 --cpulimit 0.5
```

Si el contenedor 101 es un proxy web, recibe una parte mayor cuando la CPU está ocupada. El contenedor 102 puede usar hasta dos núcleos, pero su tiempo total de CPU no puede superar el de medio núcleo.

**`cpuunits` solo importa cuando los contenedores compiten.** Si la CPU está libre, un contenedor con un número bajo puede usarla igualmente. `cpulimit` se aplica siempre, aunque el resto de la CPU no esté haciendo nada. Para una tarea en segundo plano, suele ser mejor un `cpuunits` más bajo: puede usar el tiempo de CPU que sobra sin estorbar tanto.

Comprueba qué versión de cgroups usa tu sistema, porque la escala cambia. El valor predeterminado es **100 en cgroup v2** y **1024 en v1**. En mis notas ponía 1024, un valor desactualizado para un sistema con v2. Ahí, ese número daría a un contenedor unas diez veces el peso predeterminado. Para comprobarlo, ejecuta esto en Proxmox:

```sh
stat -fc %T /sys/fs/cgroup
```

`cgroup2fs` significa v2.

Ninguno de estos ajustes hace más rápido un disco lento. Si varias tareas esperan al mismo disco, cambiar los ajustes de CPU puede no servir de nada.

## ¿Tienen que funcionar a la vez?

Algunas tareas pesadas no tienen que estar siempre en marcha, como convertir vídeos, analizar fotos o alojar un juego. Si dos de ellas usarían demasiada memoria juntas, ejecútalas en momentos distintos:

```sh
pct shutdown 103
pct start 104
```

`pct shutdown` deja que los programas se cierren con normalidad. `pct stop` los termina de golpe, como si desenchufaras el equipo, así que es mejor reservarlo para un contenedor que no se apaga.

Puedes programar comandos como estos. La segunda tarea solo debería empezar si la primera **se ha detenido de verdad**. Calcular a ojo cuánto tarda acabará fallando algún día. Proxmox también puede ejecutar un script cuando un contenedor arranca o se detiene, llamado **hookscript**, pero empieza por la opción más sencilla que puedas comprobar.

Con los servicios pequeños que casi siempre hacen muy poco, normalmente no merece la pena. Detenerlos ahorra poco y es una cosa más que puede fallar.

## Mide cuando haya trabajo

Una tarde tranquila no te dice qué va a caber. Mira las gráficas de Proxmox durante una semana normal, incluidas las copias de seguridad, las actualizaciones y cualquier otra cosa que dé mucho trabajo. Estos comandos muestran lo que pasa en ese momento:

```sh
free -h
cat /proc/pressure/cpu
cat /proc/pressure/memory
```

En `free`, fíjate en **available** y no en **free**. Linux usa la memoria libre como caché y a menudo puede devolverla, así que un número bajo en `free` no es necesariamente un problema.

Los otros dos archivos muestran la **presión**: cuánto tiempo pasan los programas esperando CPU o memoria. En cada uno, la línea `some` cuenta el tiempo en que esperaba al menos un programa. Si la presión de memoria se mantiene alta, puede que tengas un problema incluso antes de que se detenga nada.

## Entonces, ¿caben diez?

En cuanto a la CPU, **sí, si no están todos ocupados a la vez**. Cuando lo están, van más lentos. Con la memoria depende de cuánta usen de verdad entre todos en el momento de más trabajo, no de cuántos contenedores haya.

Los límites de CPU ayudan a que los servicios la compartan. **Con los de memoria, hay que tener previsto qué pasa cuando todos están ocupados.**

## Enlaces

- [Proxmox VE: contenedores de Linux](https://pve.proxmox.com/wiki/Linux_Container)
- [Proxmox VE: `pct`](https://pve.proxmox.com/pve-docs/pct.1.html)
- [Linux: cgroup v2](https://docs.kernel.org/admin-guide/cgroup-v2.html)
- [Linux: información sobre la presión](https://docs.kernel.org/accounting/psi.html)
