---
title: Un pool ZFS para el NAS de la familia
description: 'Cómo organicé tres discos para los archivos de la familia: pools, vdevs y datasets, cuándo usar un dataset en lugar de una carpeta y qué decisiones cuesta cambiar después.'
reviewed: false
---

Tenía tres discos usados de 3 TB y los archivos de toda la familia para guardar en ellos. ZFS tiene muchos ajustes, pero al principio solo importaban unos pocos. Lo importante era saber **qué decisiones podría cambiar después**.

Los nombres y los comandos de este artículo son ejemplos, no una copia de mi configuración.

## Primero, comprueba los discos usados

Hice dos comprobaciones antes de crear nada:

- **El estado SMART.** Los sectores reasignados, pendientes e incorregibles estaban a cero, y las pruebas cortas salieron bien. Los discos tenían entre unas 2700 y 16 000 horas de uso. Nada de eso garantiza que sigan bien en el futuro, pero un mal resultado habría sido un buen motivo para parar.
- **Cómo escriben los datos.** Estos discos son **CMR**. Los **SMR** superponen sus pistas, y eso puede hacer muy lentas las reescrituras grandes. ZFS hace una cuando reconstruye un disco sustituido. En esta gama de WD Red, mis modelos `EFRX` son CMR y los `EFAX` son SMR, pero comprueba el modelo exacto, porque los nombres varían.

## Pool, vdev y dataset

ZFS tiene tres capas:

1. Los discos forman un **vdev**.
2. Uno o más vdevs forman un **pool**.
3. Los **datasets** son sistemas de archivos que comparten el espacio del pool.

Mis tres discos forman un vdev **RAIDZ1**. Más o menos el espacio de un disco se dedica a la paridad, así que quedan unos 5,2 TiB para usar. El pool puede sobrevivir a la pérdida de un disco. Hasta que ese disco se sustituya y se reconstruya, perder otro supondría perder el pool entero.

Usé `ashift=12`, adecuado para discos con sectores de 4K, y compresión **zstd**.

## Un dataset donde cambian las reglas

Un dataset parece una carpeta, pero puede tener sus propias instantáneas, límites, compresión y permisos. De ahí salió una regla sencilla: **un dataset donde cambian las reglas y una carpeta para todo lo demás**.

| Datos                                                 | Por qué necesitan reglas distintas                 |
| ----------------------------------------------------- | -------------------------------------------------- |
| Documentos, con un dataset por persona                | Privados, pequeños e imposibles de reemplazar      |
| Fotos                                                 | Archivos grandes, también imposibles de reemplazar |
| Películas                                             | Archivos grandes que puedo volver a conseguir      |
| Discos de máquinas virtuales                          | Muchas escrituras pequeñas                         |
| Archivos compartidos con gente de fuera de la familia | Temporales y con un límite de tamaño               |

La música y los audiolibros pueden ser carpetas del mismo dataset si los tratas igual.

## Los ajustes que cambié

**`recordsize`** es el tamaño máximo de los bloques en los que se divide un archivo. Lo puse en 1M para los archivos multimedia grandes. Para los documentos y los archivos variados, dejé los 128K predeterminados. Cambiarlo solo afecta a los archivos que se escriban después.

**La compresión** es zstd para la mayoría de los datos. Los documentos y las imágenes TIFF sin comprimir pueden reducirse mucho, mientras que las fotos JPEG y la mayoría de los vídeos apenas cambian, porque ya están comprimidos. Para los discos de máquinas virtuales elegí **lz4**, que es más ligero.

**Una cuota** limita cuánto espacio puede usar un dataset. **Una reserva** le aparta espacio. Resuelven problemas opuestos:

```sh
zfs create -o quota=200G tank/exchange
zfs create -o refreservation=100G -o mountpoint=none tank/reserved
```

La primera evita que un dataset llene el pool. La segunda es un dataset vacío que **aparta 100 GB para emergencias**. ZFS se vuelve más lento cuando un pool está muy lleno, e incluso para borrar archivos necesita algo de espacio libre. Si el resto se llena, puedo liberar esa reserva para tener margen y hacer limpieza.

## Por qué las instantáneas ocupan tan poco

ZFS nunca modifica los datos en su sitio. Escribe la versión nueva en otro lugar y después apunta a ella. Eso se llama **copy-on-write**.

Una instantánea le dice a ZFS que conserve los bloques que se usan en ese momento. Al principio está casi vacía y crece a medida que se modifican o se borran archivos, porque sus bloques antiguos tienen que quedarse.

Eso también significa que borrar un archivo grande no libera su espacio mientras alguna instantánea lo necesite. Por eso no hago instantáneas de las películas, que podría volver a conseguir.

## Lo que cuesta cambiar

| Decisión                                   | ¿Se puede cambiar después?                           |
| ------------------------------------------ | ---------------------------------------------------- |
| Compresión, `recordsize`                   | Sí, pero solo para los datos que se escriban después |
| Cuotas y reservas                          | Sí                                                   |
| Añadir un disco a un vdev RAIDZ            | Sí, desde OpenZFS 2.3                                |
| Convertir RAIDZ1 en RAIDZ2                 | No                                                   |
| Quitar un disco para reducir un vdev RAIDZ | No                                                   |
| El `ashift` de un vdev                     | No                                                   |

Si te equivocas en una decisión sobre un vdev, normalmente hay que crear un pool nuevo y copiarlo todo. Dedica el tiempo a esas decisiones y no te preocupes demasiado por el resto.

## RAIDZ no es una copia de seguridad

Cada protección cubre un problema distinto:

- **RAIDZ1** cubre el fallo de un disco.
- **Las instantáneas** cubren un archivo modificado o borrado por error, mientras el pool siga funcionando.
- **Las copias de seguridad en otro equipo** cubren la pérdida del NAS entero, y **una copia en otro lugar** cubre también un incendio o un robo.

Las instantáneas están en el mismo pool que los archivos, así que perder el pool significa perder ambas cosas. Comprueba que tus datos más importantes tienen toda la protección que necesitan y **prueba a restaurarlos**.

## Enlaces

- [OpenZFS: conceptos básicos](https://openzfs.github.io/openzfs-docs/Basic%20Concepts/index.html)
- [OpenZFS: propiedades de los datasets](https://openzfs.github.io/openzfs-docs/man/master/7/zfsprops.7.html)
- [OpenZFS: `zpool attach`](https://openzfs.github.io/openzfs-docs/man/master/8/zpool-attach.8.html), que puede añadir un disco a un vdev RAIDZ
- [Proxmox VE: ZFS en Linux](https://pve.proxmox.com/wiki/ZFS_on_Linux)
