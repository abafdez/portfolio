---
title: Un servidor de archivos en un contenedor sin privilegios
description: Ejecutar Samba en un contenedor de Proxmox sin privilegios añade protección, pero hay que cuidar los propietarios de los archivos. Después, uno de los recursos predeterminados de Debian llevaba a la carpeta equivocada.
reviewed: false
---

Proxmox no tiene una página para las carpetas compartidas, así que necesitaba un servidor de archivos. Podría haber instalado Samba directamente en Proxmox, pero se conectan a él muchos dispositivos. Si alguien lograra entrar en Samba, no quería que llegara al sistema que controla todo mi almacenamiento.

Por eso Samba se ejecuta en un **contenedor sin privilegios**. Para tener una interfaz web, añadí Cockpit con los módulos de 45Drives. El planteamiento general viene de la [guía de apalrd](https://apalrd.net/posts/2023/ultimate_nas).

Todos los nombres, números y rutas de este artículo son ejemplos.

## ¿Por qué sin privilegios?

Linux identifica a los usuarios con un número, y root es el 0. Un contenedor sin privilegios desplaza esos números. De forma predeterminada, Proxmox les suma 100000:

| En el contenedor | En Proxmox |
| ---------------- | ---------- |
| root, `0`        | `100000`   |
| usuario `3000`   | `103000`   |

Si alguien saliera del contenedor como root, Proxmox lo trataría como el usuario 100000, que no tiene permisos especiales. No es una protección perfecta, porque los contenedores comparten el kernel de Proxmox y siguen teniendo acceso a las carpetas que les des. Es una barrera más.

La desventaja es que los archivos dejan de coincidir con sus propietarios. Si en Proxmox un archivo pertenece al usuario 3000, el contenedor no tiene ningún usuario para ese número y muestra `nobody` como propietario.

## Deja pasar algunos números

La solución es dejar sin cambios **solo los usuarios y grupos que necesites**. Este ejemplo deja pasar los usuarios del 3000 al 3004, sus propios grupos con los mismos números y un grupo compartido, el 4000. Va en el archivo del contenedor, `/etc/pve/lxc/101.conf`:

```text
lxc.idmap = u 0 100000 3000
lxc.idmap = u 3000 3000 5
lxc.idmap = u 3005 103005 62531
lxc.idmap = g 0 100000 3000
lxc.idmap = g 3000 3000 5
lxc.idmap = g 3005 103005 995
lxc.idmap = g 4000 4000 1
lxc.idmap = g 4001 104001 61535
```

Cada línea tiene el tipo (`u` para usuarios, `g` para grupos), el primer número en el contenedor, el primero en Proxmox y cuántos se asignan. **Cada tipo tiene que sumar 65536**, sin huecos ni solapamientos.

Proxmox también tiene que permitir que root use esos números. Añade estas líneas y conserva las que ya haya:

```text
# /etc/subuid
root:3000:5

# /etc/subgid
root:3000:5
root:4000:1
```

Root no está en la lista, así que sigue desplazado. Los archivos del root de Proxmox siguen apareciendo como `nobody` en el contenedor. Eso es **la protección haciendo su trabajo**. En las carpetas compartidas, el acceso se da a través del grupo.

## Un montaje por dataset

Un **bind mount** hace que una carpeta de Proxmox esté disponible en el contenedor. Los datasets de ZFS que están dentro de otros son sistemas de archivos independientes, y al montar el principal no se incluían. Por eso, cada uno de los que comparto tiene su propio montaje:

```sh
pct set 101 -mp0 /tank/documents/family,mp=/srv/family
pct set 101 -mp1 /tank/media/photos,mp=/srv/photos
```

Con la opción de protección del contenedor activada, Proxmox no me dejaba añadir montajes. La desactivé, los añadí y la volví a activar.

## Permisos para una carpeta compartida

En una carpeta compartida, cualquier persona del grupo debería poder editar cualquier archivo. En Proxmox, eso se hace así:

```sh
chown root:4000 /tank/documents/family
chmod 2770 /tank/documents/family
setfacl -m d:g::rwx,d:o::- /tank/documents/family
```

- El `2` de `2770` es el bit **setgid**: los archivos nuevos reciben el grupo de la carpeta, no el de quien los crea.
- `setfacl` establece los **permisos predeterminados** de los archivos nuevos. Puede que antes tengas que instalar el paquete `acl`.

Las carpetas privadas son más sencillas, porque solo puede abrirlas la persona a la que pertenecen. Las cuentas solo tienen una contraseña de Samba y no pueden abrir una terminal.

## Samba tenía otros planes

Incluso con esa ACL predeterminada, el resto del grupo **no podía editar los archivos nuevos** de las carpetas compartidas. La causa era `create mask`, de Samba, que limita los permisos de los archivos nuevos. Su valor predeterminado, `0744`, quita al grupo el permiso de escritura.

Cada carpeta compartida necesitaba estos ajustes:

```ini
create mask = 0660
directory mask = 2770
```

Solo afectan a los archivos nuevos, así que corregí aparte los que ya existían. Comprueba bien la ruta, porque esto cambia todo lo que hay en la carpeta:

```sh
chmod -R g+rwX /tank/documents/family
```

La `X` mayúscula permite abrir las carpetas sin hacer ejecutables los archivos normales.

## El recurso que llevaba a la carpeta equivocada

El problema más raro lo dieron los recursos privados. En el móvil, el mío se abría como una carpeta vacía, y cada vez que intentaba guardar algo fallaba con `ACCESS_DENIED`. El recurso de la familia funcionaba perfectamente.

Parecía un problema de permisos, pero no lo era. Desde la línea de comandos, mostré el contenido de la carpeta e intenté subir un archivo. Aquí, `sam` es tanto el usuario como el recurso compartido:

```sh
smbclient //files.example.com/sam -U sam -c 'ls; put test.txt'
```

En la lista aparecía `.bashrc`, y el tamaño de disco que se mostraba era de 8 GB. Ese era el disco del propio contenedor, no el NAS. **Me había conectado a otra carpeta.**

La configuración de Samba que trae Debian incluye un recurso especial llamado `[homes]`. Crea un recurso para cada usuario, con su nombre de usuario, que abre su carpeta personal. De forma predeterminada, es de solo lectura. Mis recursos privados se llamaban igual que sus usuarios, así que chocaban.

Hice una copia de `smb.conf`, quité la sección `[homes]` y reinicié Samba. También quité los recursos de impresora predeterminados, que no necesitaba. El módulo de Cockpit para compartir archivos guarda sus recursos en el **registro de Samba**, no en ese archivo, así que no se vieron afectados. Este comando los muestra:

```sh
net conf list
```

## Si no aparece en Windows

Para encontrar los dispositivos de su página Red, Windows usa mensajes que normalmente no pasan de una red a otra. Si el NAS está en otra distinta, puede que no aparezca aunque el recurso compartido funcione. En ese caso, conecta una unidad de red usando el nombre del servidor.

## Primero, comprueba qué carpeta es

Había dedicado mucho tiempo a los permisos, así que pensé que eran la causa. El contenido de la carpeta y el tamaño de su disco me dijeron más que el error. **Antes de arreglar los permisos de una carpeta, asegúrate de que es la correcta.**

## Enlaces

- [apalrd: NAS con Proxmox, LXC y Cockpit](https://apalrd.net/posts/2023/ultimate_nas)
- [Proxmox VE: contenedores LXC sin privilegios](https://pve.proxmox.com/wiki/Unprivileged_LXC_containers)
- [Samba: `smb.conf`](https://www.samba.org/samba/docs/current/man-html/smb.conf.5.html)
- [45Drives: compartir archivos con Cockpit](https://github.com/45Drives/cockpit-file-sharing)
