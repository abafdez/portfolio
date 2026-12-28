---
title: Un servidor de copias de seguridad para dos equipos con Proxmox
description: Un solo Proxmox Backup Server puede encargarse de dos equipos sin mezclar sus copias. Cómo configuré los espacios de nombres y los usuarios, por qué eliminar copias antiguas no libera el espacio al momento y qué no pueden proteger las copias guardadas en el mismo equipo.
reviewed: false
---

Tengo Proxmox en dos equipos, un NAS y un mini PC. Los dos necesitan un sitio donde guardar las copias de seguridad de sus contenedores y máquinas virtuales, que Proxmox llama **invitados**. Guardar los archivos en una carpeta compartida serviría, pero elegí [Proxmox Backup Server](https://pbs.proxmox.com/docs/) (PBS).

Un solo PBS basta para los dos equipos. Lo importante es **mantener separadas sus copias**.

Los nombres, números y rutas de este artículo son ejemplos.

## ¿Por qué no usar una carpeta compartida?

Proxmox puede guardar una copia completa de cada invitado en una carpeta compartida. Es sencillo, pero cada copia vuelve a guardar casi los mismos datos.

PBS divide las copias en **fragmentos** y guarda una sola vez los que son idénticos. Si ha cambiado poco desde la última copia, la nueva necesita poco espacio adicional. Aun así, cada copia se puede restaurar por sí sola. PBS también puede comprobar que los datos guardados siguen intactos.

A cambio, es otro servicio que mantener. Si solo tienes uno o dos invitados pequeños, puede que te baste con una carpeta compartida.

## Ponlo junto a su almacenamiento

PBS está en un contenedor sin privilegios del NAS, donde se guardan las copias. El almacenamiento está disponible en el contenedor a través de un **bind mount**, así que PBS no necesita acceder a él por la red.

En Proxmox, el usuario root de un contenedor sin privilegios es el usuario 100000. Antes de montar el dataset, **nuevo y vacío**, se lo asigné a ese usuario:

```sh
chown -R 100000:100000 /tank/backups
pct set 102 -mp0 /tank/backups,mp=/mnt/datastore
```

> [!warning]
> `-R` cambia el propietario de todo lo que hay en la carpeta. Comprueba la ruta y no ejecutes esto en una carpeta que ya se esté usando.

En el contenedor, la carpeta aparecía como propiedad de `root`, como debía ser. Después la añadí a PBS como **datastore**, el lugar donde PBS guarda las copias.

El disco del propio contenedor está en el almacenamiento del sistema del NAS. Ahí está PBS, mientras que las copias están en el datastore.

## Un espacio de nombres para cada equipo

Proxmox identifica a los invitados con un número, y dos equipos independientes pueden usar el mismo. Si los dos tienen un invitado 101, sus copias no deberían acabar en el mismo sitio.

Eso se resuelve con los **espacios de nombres**, que son como secciones separadas de un mismo datastore:

```text
backups
├── host-a
│   └── ct/101
└── host-b
    └── ct/101
```

Comparten los fragmentos guardados, así que PBS no tiene que volver a guardar un fragmento cuando es el mismo en los dos equipos.

## Un usuario para cada equipo

Los espacios de nombres organizan las copias. Los **permisos** controlan quién puede usarlas. Cada equipo tiene su propio usuario de PBS, con el rol `DatastoreBackup` **solo en su espacio de nombres**.

Ese rol puede crear copias y restaurar las que le pertenecen. No está pensado para borrar las antiguas: de eso se encarga el propio PBS. Si alguien consigue los datos de acceso de un equipo, los permisos de ese usuario no le dan acceso a las copias del otro.

Eso solo se cumple si ninguno de los dos usuarios tiene permisos más amplios en otro sitio. Comprueba en PBS los **permisos efectivos**, no solo el que has añadido.

En cada equipo, añadí PBS como almacenamiento, con su propio usuario y su espacio de nombres. Después abrí la página de contenido de ese almacenamiento. Una lista sin copias y **sin errores** era buena señal, porque Proxmox se había conectado, había iniciado sesión y había leído el espacio de nombres. No demuestra que se puedan hacer ni restaurar copias.

## Incluye los invitados nuevos automáticamente

Cada tarea de copia incluye **todos los invitados**, en lugar de una lista que yo elija a mano. Si más adelante añado uno, se incluye sin que tenga que acordarme.

Hay una excepción. La tarea del NAS deja fuera el contenedor de PBS, porque guardar su copia en él mismo sería circular. Anota cómo volver a montarlo y guarda **en otro sitio** las claves de cifrado y las contraseñas. Si algún día tienes que rehacer PBS, no pueden estar solo dentro de él.

Además, las tareas de los dos equipos empiezan a horas distintas, para que sea menos probable que compitan por el NAS.

## Eliminar copias antiguas no libera el espacio

Quitar las copias antiguas requiere dos pasos:

1. **La limpieza de copias** (_prune_) decide cuáles se conservan y quita las demás de la lista.
2. **La recolección de basura** (_garbage collection_) busca los fragmentos que ya no necesita ninguna copia y los borra.

Puede que otras copias sigan necesitando un fragmento, así que PBS no puede borrarlo solo porque haya desaparecido una de ellas. También espera algo más de **24 horas** desde el último uso de un fragmento, para proteger las copias que estén en marcha. Por eso, puede que el espacio no se recupere al momento, ni siquiera después de la recolección de basura.

Hay que programar **las dos cosas**. Creé una sola tarea de limpieza que empieza en el nivel superior e incluye todos los espacios de nombres que hay debajo. También cubre los que añada más adelante, siempre que todos puedan seguir las mismas reglas. La recolección de basura se configura aparte, en los ajustes del datastore.

Conservar 20 copias no significa usar 20 veces el espacio. El total depende de cuánto cambien los datos, así que mira el uso real del datastore en lugar de multiplicar.

## Lo que no puede proteger

Un servidor de copias que está en uno de los equipos que protege no los cubre por igual. Esto es lo que cubre **cualquier configuración con ese único servidor y sin más copias**:

| Qué falla                                      | Invitados del mini PC                         | Invitados del NAS                            |
| ---------------------------------------------- | --------------------------------------------- | -------------------------------------------- |
| Una mala actualización o un archivo borrado    | Cubierto                                      | Cubierto                                     |
| Falla el mini PC                               | Cubierto                                      | No les afecta                                |
| Falla el NAS o su almacenamiento               | Se pierden sus copias, pero no los originales | Se pueden perder los originales y sus copias |
| Un incendio o un robo afecta a los dos equipos | No cubierto                                   | No cubierto                                  |

Lo que aparece como "no cubierto" o se puede perder necesita una segunda copia. "Cubierto" significa que tienes una copia reciente en buen estado y que puedes restaurarla. **Cuando una copia está en el mismo equipo que el original, no puede protegerte si pierdes ese equipo.** Hace falta otra copia en un equipo distinto y, para cubrir un incendio o un robo, una en otro lugar. PBS puede usar tareas de sincronización para llevar las copias a otro PBS.

El firewall también va aparte. No es un invitado de Proxmox, así que estas tareas no lo incluyen. Necesita su propia copia de la configuración, guardada en privado porque contiene secretos.

## Una copia no está terminada hasta que la restauras

Que una tarea de copia termine bien solo demuestra que se han guardado datos. Restaura un invitado con **otro número y con la red desconectada**, para que no choque con el original. Arráncalo y comprueba que están los datos que necesitas.

Hazlo antes de que te haga falta, y repítelo de vez en cuando. **El objetivo no es tener copias, sino poder restaurarlas.**

## Enlaces

- [Proxmox Backup Server: almacenamiento y espacios de nombres](https://pbs.proxmox.com/docs/storage.html)
- [Proxmox Backup Server: usuarios y permisos](https://pbs.proxmox.com/docs/user-management.html)
- [Proxmox Backup Server: limpieza de copias y recolección de basura](https://pbs.proxmox.com/docs/maintenance.html)
- [Proxmox Backup Server: tareas de sincronización](https://pbs.proxmox.com/docs/managing-remotes.html)
