---
title: Un sistema para el NAS, y una copia del antiguo
description: Cambié el sistema de un NAS UGREEN por Proxmox. Antes copié por SSH todo su disco de 128 GB, en un archivo de menos de 3 GB que puedo restaurar.
reviewed: false
---

Mi NAS es un UGREEN DXP4800 Plus de cuatro bahías. Viene con el sistema propio de UGREEN, UGOS. Yo quería otro, pero también quería poder volver atrás.

Así que había dos tareas: elegir un sistema y **hacer una copia exacta del antiguo antes de borrarlo**.

## Cuatro opciones

| Sistema            | Qué me gustaba                                                             | A qué renunciaría                                                                                               |
| ------------------ | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **UGOS**           | Cuidado y ya instalado                                                     | Su forma de organizar los discos está ligada a su propio sistema, y sus aplicaciones se solapan con mi servidor |
| **TrueNAS**        | La forma más fácil de tener ZFS con instantáneas, comprobaciones y alertas | El sistema base está pensado para no tocarlo                                                                    |
| **OpenMediaVault** | Ligero y basado en Debian                                                  | ZFS es un añadido, no el centro del sistema                                                                     |
| **Proxmox VE**     | ZFS integrado, con contenedores y máquinas virtuales                       | No tiene una página de NAS para carpetas compartidas y usuarios: eso lo configuro yo                            |

Elegí **Proxmox VE**. Pensaba usarlo también en mi servidor, así que solo tendría que aprender una plataforma. Y si este NAS se estropea algún día, otro sistema con una versión compatible de OpenZFS puede leer mis discos ZFS.

El precio es más trabajo. Si solo quieres carpetas compartidas y un panel de control sencillo, TrueNAS es una opción más fácil.

También miré la garantía. La [wiki de Debian](https://wiki.debian.org/InstallingDebianOn/Ugreen) cita la política de UGREEN: instalar otro sistema no cambia la garantía del hardware, pero puede haber problemas de compatibilidad. Comprueba la política actual para tu modelo y tu país.

## Primero, desactiva el watchdog

La placa de UGREEN tiene un **watchdog**, un temporizador que reinicia el NAS si el sistema deja de responder. UGOS pone a cero ese temporizador continuamente. Puede que otro sistema no lo haga, y entonces el NAS se reinicia a los pocos minutos, quizá a mitad de una copia.

Lo desactivé en la BIOS antes de hacer nada más. En mi NAS, Ctrl+F2 abre la BIOS durante el arranque.

También dejé fuera los discos duros hasta tener Proxmox instalado. Así, los únicos discos conectados eran el SSD interno y la memoria USB, y el instalador permite excluir la memoria. **Un disco que no está conectado no se puede borrar por error.**

## Copia el disco entero

Arranqué el NAS desde una memoria USB con [GRML](https://grml.org), un sistema Linux para reparaciones. El disco interno no se estaba usando, así que nada cambiaría mientras lo copiaba. GRML me permitió poner una contraseña temporal y activar SSH.

Primero, localiza el disco correcto. Comprueba el tamaño y el modelo, no solo el nombre:

```sh
lsblk -o NAME,SIZE,MODEL,FSTYPE
```

Después ejecuté esto desde Linux en mi PC (WSL, en Windows). Aquí, `nas.example.com` representa el NAS:

```sh
ssh root@nas.example.com \
  'dd if=/dev/nvme0n1 bs=4M status=progress | tee >(sha256sum > /tmp/disk.sha256) | zstd -T0' \
  > nas-system.img.zst
```

Todo lo que está entre comillas se ejecuta en el NAS:

1. `dd` lee el disco entero.
2. `tee` envía los datos a dos sitios: a `sha256sum`, que calcula su suma de comprobación, y al paso siguiente.
3. `zstd` los comprime antes de que pasen por la red.

La copia comprimida se guarda en mi PC. El disco de 128 GB se quedó en un archivo de **menos de 3 GB**, porque la mayor parte del disco estaba vacía y ese espacio vacío se comprimió hasta ocupar casi nada.

> [!warning]
> No lo ejecutes en Windows PowerShell 5.1. Su `>` trata la salida como texto y la cambia, y eso estropea la copia. Yo usé WSL.

## Comprueba la copia

Una copia sin comprobar podría no ser una copia. Primero mostré la suma de comprobación del disco original:

```sh
ssh root@nas.example.com cat /tmp/disk.sha256
```

Después descomprimí el archivo y calculé la suya, sin escribirlo en ningún disco:

```sh
zstd -dc nas-system.img.zst | sha256sum
```

**Las dos coincidían.** El archivo contiene exactamente los datos que `dd` leyó del disco.

Para restaurarlo, vuelve a arrancar GRML en el NAS, comprueba otra vez el nombre del disco y envía los datos en el otro sentido:

```sh
zstd -dc nas-system.img.zst | ssh root@nas.example.com 'dd of=/dev/nvme0n1 bs=4M status=progress conv=fsync'
```

Esto **sobrescribe el disco entero**. No he necesitado restaurarlo, así que la suma demuestra que el archivo es correcto, no que haya practicado la recuperación. La imagen también contiene la configuración del sistema antiguo y puede incluir contraseñas, así que guárdala con el mismo cuidado que cualquier otra copia de seguridad privada.

## Instala Proxmox

Instalé Proxmox en ese SSD con ZFS, en un pool de un solo disco. Con una sola copia de los datos, ZFS puede detectar daños, pero normalmente no puede repararlos. Para un sistema que puedo reinstalar, está bien. Los archivos que me importan necesitan un pool con redundancia **y** copias de seguridad.

## Poder volver atrás hace más fácil empezar

Copiar el disco fue un solo comando, y comprobarlo, otros dos. A partir de ahí, elegir un sistema nuevo ya no parecía algo definitivo. Si me hubiera equivocado, seguía teniendo el original.

## Enlaces

- [Wiki de Debian: instalación en UGREEN NASync](https://wiki.debian.org/InstallingDebianOn/Ugreen)
- [Proxmox VE: ZFS en Linux](https://pve.proxmox.com/wiki/ZFS_on_Linux)
- [GRML](https://grml.org) y [Ventoy](https://www.ventoy.net), con el que lo puse en la memoria USB
