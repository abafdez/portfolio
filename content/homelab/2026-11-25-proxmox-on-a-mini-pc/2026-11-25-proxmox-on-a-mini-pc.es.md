---
title: 'Proxmox en un mini PC: por qué esta vez no usé ZFS'
description: Mi NAS usa ZFS y guarda las copias de seguridad del mini PC. No hacía falta pagar otra vez por las mismas garantías, así que el mini PC usa ext4 y LVM. Además, había puesto Proxmox en el puerto de red más lento.
reviewed: false
---

Mi NAS usa Proxmox con ZFS. Cuando instalé Proxmox en un mini PC, podría haber repetido la misma configuración. En su lugar, elegí **ext4 y LVM-thin**.

No fue porque ZFS sea demasiado pesado. **No quería pagar dos veces por sus garantías**, cuando otra parte de mi sistema ya le daba a este equipo la recuperación que necesita.

## Una tarea distinta

El NAS cuida de los archivos, así que comprobar y proteger los datos es su tarea principal. El mini PC tiene un SSD interno y 16 GB de memoria, y su tarea es ejecutar muchos servicios pequeños.

|                                                    | ZFS en un solo disco            | ext4 y LVM-thin                                              |
| -------------------------------------------------- | ------------------------------- | ------------------------------------------------------------ |
| Detecta datos dañados                              | Sí                              | No en el contenido de los archivos                           |
| Los repara a partir de otro disco                  | No, solo hay uno                | No                                                           |
| Instantáneas de contenedores y máquinas virtuales  | Sí                              | Sí                                                           |
| Replicación de almacenamiento integrada en Proxmox | Sí, si los dos equipos usan ZFS | No                                                           |
| Memoria adicional para su caché                    | Sí, para la ARC                 | No tiene ARC; Linux sigue usando la memoria libre como caché |

En una instalación normal de Proxmox con LVM, el sistema usa ext4. Los discos de los contenedores y las máquinas virtuales van en **LVM-thin**, que ocupa espacio a medida que se escriben datos en lugar de reservarlo todo al principio.

## No pagar dos veces

ZFS comprueba los datos con sumas de comprobación, nunca los sobrescribe en su sitio (**copy-on-write**) y tiene su propia caché de lectura, la **ARC**. Todo eso requiere algo de trabajo y de memoria. Merece la pena cuando necesitas lo que te da a cambio: formas de detectar datos dañados y de volver a una versión anterior.

En este equipo, miré lo que ya hace el resto de mi sistema:

| Qué necesito                                                              | Qué me lo da ya                                                           |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Proteger los archivos que importan                                        | Están en el NAS, en un pool ZFS con redundancia                           |
| Poder restaurar un contenedor o una máquina virtual a un momento anterior | Proxmox Backup Server (PBS), que guarda sus copias en el pool ZFS del NAS |
| Una forma rápida de deshacer un cambio                                    | Las instantáneas de LVM-thin en el mini PC                                |

El mini PC ejecuta servicios, pero no es el sitio principal de los archivos importantes. Si falla su SSD, el plan es **reinstalar Proxmox y restaurar los invitados desde PBS**. Las instantáneas locales de ZFS no servirían para eso, porque se perderían con el SSD.

Aun así, las instantáneas locales y las copias de seguridad cumplen funciones distintas. Una instantánea es una forma rápida de volver al momento justo antes de una actualización, mientras que PBS solo puede volver a los momentos en que se hicieron las copias. Lo que haya cambiado desde la última copia podría perderse. LVM-thin cubre la opción rápida, así que tampoco necesitaba ZFS para eso.

## ¿Y la memoria?

Es fácil resumirlo como "ZFS gasta demasiada memoria", pero su consumo no es fijo. Desde la versión 8.1, **el instalador de Proxmox limita la ARC al 10 % de la memoria, con un máximo de 16 GiB**. En este mini PC son unos 1,6 GB. Puedes cambiar el límite, y la ARC puede reducirse cuando otros programas necesitan memoria, aunque no siempre al instante.

Así que ZFS podría funcionar en este equipo. La cuestión es **si lo que aporta compensa aquí lo que cuesta**. En mi caso, no.

## A qué renuncié

PBS no sustituye todo lo que hace ZFS:

- **Las comprobaciones en el disco local.** ext4 y LVM-thin no calculan sumas de comprobación del contenido de los archivos. Si el SSD daña algún dato sin avisar, **PBS puede guardar la versión dañada**. PBS y el ZFS del NAS protegen los datos que reciben, pero no pueden saber que ya estaban mal. Puede que las copias más antiguas conserven una versión buena, siempre que me dé cuenta antes de que se eliminen.
- **La replicación de almacenamiento integrada en Proxmox**, que necesita ZFS en los dos equipos.

Incluso con ZFS, un solo disco normalmente no tiene una segunda copia con la que reparar los datos. ZFS podría **avisarme** del daño, pero por lo general seguiría necesitando una copia de seguridad para arreglarlo.

Puedo aceptarlo en servicios que puedo restaurar. Si este equipo fuera el sitio principal de datos importantes, o si necesitara replicación, elegiría otra cosa. Además, todo el plan depende de tener **copias recientes y haber probado a restaurarlas**.

## El puerto rápido que no estaba usando

El mini PC tiene dos puertos de red por cable: uno de 2,5 Gbps y otro de 1 Gbps. Quería que Proxmox usara el más rápido. Después de instalarlo, descubrí que su puente de red, `vmbr0`, estaba en **el más lento**.

Todo funcionaba, así que nada parecía ir mal. Los nombres tampoco ayudaban: `nic0` y `nic1` no dicen qué puerto es más rápido. Primero, comprueba qué puerto usa el puente:

```sh
grep -A8 'iface vmbr0' /etc/network/interfaces
```

Busca la línea que empieza por `bridge-ports`. Después, averigua qué controlador usa cada puerto:

```sh
ethtool -i nic0
ethtool -i nic1
```

En mi caso, el puerto rápido, de Intel, usaba `igc`, y el más lento, de Realtek, `r8169`. Eso me sirvió para saber cuál era cuál en este equipo, pero **un controlador no demuestra la velocidad de un puerto**. `r8169` también sirve para algunos puertos Realtek de 2,5 Gbps. Para saberlo con seguridad, pregúntaselo al propio puerto:

```sh
ethtool nic0
```

- **Supported link modes** muestra las velocidades que puede usar el puerto. Busca `2500baseT/Full`.
- **Speed** muestra la velocidad que usa en ese momento. También depende del cable y de lo que haya en el otro extremo.

Puede que tus puertos tengan otros nombres. `ip -br link` los muestra.

## Mover el puente

Cambié `bridge-ports` al puerto rápido. No cambié el nombre de los puertos, porque los contenedores de Proxmox se conectan al **puente**. Cuando el puente usa el puerto correcto, no hay que cambiar nada en ellos.

> [!warning]
> Esto puede cortar tu conexión con Proxmox. Antes de aplicarlo, asegúrate de que puedes usar un teclado y una pantalla en el equipo, guarda una copia de la configuración anterior y ten en cuenta que quizá debas pasar el cable de red al otro puerto.

Después, comprobé que seguía pudiendo acceder a Proxmox. Ejecuta también `ethtool` en el puerto nuevo para comprobar su velocidad.

## Mira el sistema completo

El mejor sistema de archivos para un equipo depende de lo que ya hacen los demás. Mi NAS y PBS cubren la recuperación que este necesita, así que no pagué dos veces por las garantías de ZFS. El puerto de red me enseñó otra cosa: **que algo funcione no significa que funcione como lo habías planeado**.

## Enlaces

- [Proxmox VE: ZFS en Linux](https://pve.proxmox.com/wiki/ZFS_on_Linux), incluido su límite de memoria
- [Proxmox Backup Server: introducción](https://pbs.proxmox.com/docs/introduction.html)
- [Proxmox VE: almacenamiento LVM-thin](https://pve.proxmox.com/wiki/Storage:_LVM_Thin)
- [Proxmox VE: replicación de almacenamiento](https://pve.proxmox.com/wiki/Storage_Replication)
- [Proxmox VE: configuración de red](https://pve.proxmox.com/wiki/Network_Configuration)
- [Manual de Linux: `ethtool`](https://man7.org/linux/man-pages/man8/ethtool.8.html)
