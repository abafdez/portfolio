---
title: Instantáneas de ZFS como versiones anteriores en Windows
description: Haz clic derecho en un archivo de Windows y vuelve a una versión antigua, directamente desde una instantánea de ZFS. Cómo elegir qué conservar con sanoid y hacer que Samba reconozca sus nombres.
reviewed: false
---

Las instantáneas son más útiles cuando cada persona puede restaurar sus propios archivos. Windows ya tiene un sitio para eso: la pestaña **Versiones anteriores** de las propiedades de un archivo.

Lo hacen posible dos herramientas. [sanoid](https://github.com/jimsalterjrs/sanoid) crea y borra las instantáneas de ZFS, y el módulo `shadow_copy2` de Samba se las muestra a Windows. Los nombres y los tiempos de conservación de este artículo son ejemplos.

## Decide qué conservar

No todo necesita las mismas instantáneas:

| Datos                           | Ejemplo de qué conservar                                                        |
| ------------------------------- | ------------------------------------------------------------------------------- |
| Documentos                      | Cada hora durante un día, diarias durante un mes y mensuales durante seis meses |
| Fotos                           | Lo mismo, con un año de mensuales                                               |
| Archivos compartidos temporales | Diarias durante una semana                                                      |
| Películas y descargas           | Ninguna                                                                         |

Una instantánea conserva el espacio que ocupan los archivos borrados. Merece la pena con un documento, pero no con una película que podrías volver a conseguir.

En sanoid, cada política es una plantilla:

```ini
[tank/documents]
	use_template = documents
	recursive = yes
	process_children_only = yes

[template_documents]
	frequently = 0
	hourly = 24
	daily = 30
	weekly = 0
	monthly = 6
	yearly = 0
	autosnap = yes
	autoprune = yes
```

`recursive` incluye los datasets que hay dentro de `tank/documents`. Con `process_children_only`, sanoid se salta el propio `tank/documents`, algo útil si solo está ahí para contener a los demás.

> [!tip]
> Configura todos los tipos de instantánea, también los que no quieras. Lo que no pongas usará los valores predeterminados de sanoid. En el momento de escribir esto, incluyen 48 instantáneas por hora y 90 diarias.

El paquete de Debian ejecuta sanoid con un temporizador, que puede activarse con más frecuencia que las instantáneas. Cada vez, sanoid calcula cuáles tiene que crear o borrar.

## Comprueba que Samba las ve

ZFS pone las instantáneas en una carpeta oculta de cada dataset:

```sh
ls /srv/family/.zfs/snapshot
```

Puedes abrir `.zfs` por su nombre aunque no aparezca en los listados normales. Mi Samba está en un contenedor, así que ejecuté esto **dentro del contenedor, con una de las cuentas que iban a restaurar archivos**. Si esa cuenta no puede abrir la carpeta, Windows tampoco podrá.

Aquí me atasqué con un pequeño detalle. Abrí una terminal con `pct enter`, y ni siquiera root podía leer algunas de las carpetas compartidas. Esa terminal no tenía los grupos adicionales de root. `su -` inicia una sesión completa, que los carga:

```sh
su -
id
```

`id` muestra los grupos que tienes.

## Haz que coincidan los nombres

Las instantáneas de sanoid tienen nombres como este:

```text
autosnap_2026-11-25_01:22:52_hourly
```

Samba tiene que encontrar la fecha en ese nombre. Estos ajustes van en el recurso compartido:

```ini
vfs objects = shadow_copy2
shadow:snapdir = .zfs/snapshot
shadow:sort = desc
shadow:snapprefix = ^autosnap
shadow:delimiter = _
shadow:format = _%Y-%m-%d_%H:%M:%S
shadow:localtime = yes
```

| Ajuste       | Qué hace                                                      |
| ------------ | ------------------------------------------------------------- |
| `snapdir`    | Indica dónde están las instantáneas                           |
| `sort`       | Pone primero las más recientes                                |
| `snapprefix` | Coincide con el principio del nombre, `autosnap`              |
| `delimiter`  | Marca dónde empieza la fecha. `format` también empieza con él |
| `format`     | Describe cómo están escritas la fecha y la hora               |
| `localtime`  | Indica que los nombres usan la hora local y no UTC            |

Si el recurso ya tiene módulos en `vfs objects`, añádeles `shadow_copy2`. Si sustituyes esa línea, los demás se desactivan. Si Samba guarda los recursos en el registro, como hace el módulo de Cockpit, configura estos ajustes con `net conf setparm`. Dejé desactivada la opción Shadow Copy de Cockpit, porque mis ajustes tenían que coincidir con los nombres de sanoid.

### Recursos con varios datasets

De forma predeterminada, Samba busca las instantáneas en el punto donde empieza el recurso. Si el recurso contiene más datasets, cada uno tiene su propia carpeta `.zfs/snapshot`. Para esos casos, el manual de Samba describe dos ajustes que funcionan juntos:

```ini
shadow:snapdirseverywhere = yes
shadow:crossmountpoints = yes
```

El primero hace que Samba busque en la carpeta actual y en las superiores. El segundo permite que esa búsqueda siga más allá del punto donde está montado un dataset, y el manual dice que **solo funciona si el primero está activado**. Los dos necesitan un `snapdir` relativo, como el de arriba. Prueba un archivo de cada dataset, no solo uno del nivel superior del recurso.

## Prueba primero el servidor y después Windows

Modifica un archivo después de una instantánea y espera a que se cree otra. Después, pregunta a Samba qué versiones ve:

```sh
smbclient //files.example.com/family -U sam -c 'allinfo "notes.txt"'
```

Cada versión tiene una etiqueta que empieza por `@GMT-`. Esas etiquetas están en **UTC**, así que puede que su hora no coincida con la de tu reloj. Es normal.

En mi caso, el servidor mostraba las versiones, pero al principio Windows no. Era una pista útil: las instantáneas, los nombres y los permisos funcionaban en el servidor. Windows puede mantener abierta una conexión de Samba después de que cambien los ajustes del recurso, así que empieza con una conexión nueva antes de cambiar nada más. Guarda tu trabajo, cierra los archivos del NAS que tengas abiertos y cierra la sesión de Windows, o reinícialo.

**Las versiones anteriores ya funcionan en Windows.** Haz clic derecho en un archivo, elige **Propiedades**, abre **Versiones anteriores** y elige una. Antes de sustituir el archivo actual, ábrela o cópiala en otro sitio para comprobar que es la correcta.

## Fácil de restaurar, pero no es una copia de seguridad

Ahora, cualquier persona que pueda usar el recurso compartido puede recuperar un archivo sin tener que pedírmelo. Pero las instantáneas siguen en el mismo pool que los archivos originales. Si se pierde el pool, se pierden las dos cosas, así que **los archivos importantes siguen necesitando una copia de seguridad en otro sitio**.

## Enlaces

- [sanoid](https://github.com/jimsalterjrs/sanoid) y sus [ajustes predeterminados](https://github.com/jimsalterjrs/sanoid/blob/master/sanoid.defaults.conf)
- [Samba: `shadow_copy2`](https://www.samba.org/samba/docs/current/man-html/vfs_shadow_copy2.8.html)
- [OpenZFS: `zfs snapshot`](https://openzfs.github.io/openzfs-docs/man/master/8/zfs-snapshot.8.html)
