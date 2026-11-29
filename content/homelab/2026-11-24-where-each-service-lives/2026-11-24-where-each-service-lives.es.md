---
title: Cómo decidir dónde va cada servicio del homelab
description: Un router, un NAS y un mini PC pueden ejecutar servicios. Estas cinco reglas me ayudan a elegir entre ellos y a ver cuándo una opción más rápida sale demasiado cara.
reviewed: false
---

Mi homelab tiene tres equipos principales: un firewall, un NAS y un mini PC. Cada uno podría ejecutar casi cualquier servicio que quiera. Si pongo cada servicio nuevo donde haya sitio hoy, el resultado es cada vez más difícil de entender.

Así que primero escribí unas reglas. **El sitio de un servicio debería tener un motivo**, no solo algo de memoria libre.

## Los tres equipos

| Equipo   | Su tarea principal              | Su límite principal                                 |
| -------- | ------------------------------- | --------------------------------------------------- |
| Firewall | Mantener la red en marcha       | Todo depende de él                                  |
| NAS      | Guardar los datos con seguridad | 8 GB de memoria                                     |
| Mini PC  | Ejecutar aplicaciones           | 16 GB de memoria y ningún almacenamiento redundante |

El NAS y el mini PC usan Proxmox, así que cualquiera de los dos puede alojar contenedores. La cuestión es dónde tiene más sentido cada uno.

## Cinco reglas

### 1. Que el firewall sea aburrido

El firewall solo ejecuta lo que necesita su tráfico, sus registros o sus reglas. Un fallo en cualquier otra cosa no debería poder dejar la casa sin internet.

### 2. Pon el trabajo cerca de sus datos

Algunas aplicaciones leen muchos archivos. Una biblioteca de fotos, por ejemplo, crea miniaturas y analiza cada imagen. Si sus archivos están en otro equipo, todos esos datos tienen que pasar por la red. Si los dos equipos están en redes distintas, **también tienen que pasar por el firewall**.

Por eso mi servidor de archivos está en el NAS. Trabaja con los archivos todo el tiempo, así que su sitio está junto a ellos.

### 3. Que quepa en la memoria que tienes

A veces, la regla 2 y la memoria del NAS apuntan en direcciones distintas. El NAS tiene 8 GB, y la ampliación que miré costaba unos 200 €, así que decidí esperar.

Proxmox necesita parte de esa memoria, y ZFS usa otra parte para su caché de lectura, llamada **ARC**. Limité la ARC a 2 GB. Una caché mayor puede ayudar cuando se leen a menudo los mismos datos, pero sirve de menos para reproducir un vídeo grande de principio a fin.

En el NAS queda sitio para **servicios ligeros que trabajan con sus datos**. Si una aplicación necesita mucha memoria, el mini PC puede ser mejor opción, aunque sus archivos tengan que pasar por la red. Algunas aplicaciones se pueden dividir: el procesamiento pesado se hace en un equipo, y la parte que maneja los archivos, en el otro.

### 4. Nada debería ser lo único que se vigila a sí mismo

Si la única monitorización del NAS está en el propio NAS, un fallo también puede impedir que salga el aviso. Tiene que darse cuenta algo que esté en **otro equipo**. Si toda la casa puede quedarse sin conexión, tiene que ser algo de fuera.

Un servicio externo puede funcionar al revés: el homelab le envía señales con regularidad, y el servicio da la alarma cuando **dejan de llegar**. A eso se le llama **dead man's switch**, o interruptor de hombre muerto.

### 5. Guarda las copias fuera del equipo que protegen

Una copia de seguridad en los mismos discos puede ayudar con una mala actualización, pero no si fallan esos discos. Tiene que estar en otro equipo. Para cubrir un incendio o un robo, también tiene que estar en otro lugar.

Un servidor de copias en un NAS, por ejemplo, mantiene las copias de otro equipo separadas de él. Lo que se ejecuta en el propio NAS también necesita una copia en otro sitio, porque **el mismo servidor puede cumplir esta regla para un equipo y no para otro**.

## El cable rápido que no usé

El NAS y el mini PC tienen un puerto de red libre cada uno. Podría conectarlos con un cable para que su tráfico no pasara por el firewall. Sería rápido, y parecía una mejora fácil.

Pero ese tráfico también **se saltaría las reglas del firewall**. Si alguien tomara el control de un equipo, el cable sería un camino directo al otro. Cada equipo necesitaría sus propias reglas para proteger esa conexión.

He dejado la idea en espera. No tengo ninguna medida que muestre que la ruta normal es demasiado lenta, y "puede que sea más rápido" no es motivo suficiente para saltarse el firewall. Si la retomo, empezaré por medir.

## Elige también cómo compartir los archivos

El lugar de un servicio también influye en cómo accede a sus archivos:

- **SMB** va bien para las personas y sus dispositivos, porque cada una inicia sesión con su propia cuenta.
- **NFS** es habitual entre servidores Linux. En su modo normal (`sec=sys`), el NAS se fía del número de usuario que le envía el otro equipo. Limitar las direcciones que pueden conectarse ayuda, pero **alguien con acceso root en un equipo permitido puede hacerse pasar por otro usuario normal**.

NFS puede usar Kerberos para comprobar quién es cada persona, pero es otro sistema que mantener. Sin él, solo usaría NFS entre equipos que administro y en los que confío. En un equipo donde otra persona tuviera acceso root, usaría SMB con una cuenta aparte que solo pudiera abrir lo necesario.

## Un sitio para cada tipo de datos

Es más fácil decidir cuando cada tipo de datos tiene **un sitio principal**. Por ejemplo, las fotos pueden estar en una biblioteca de fotos y los recibos en un gestor de documentos. Un inventario de la casa puede enlazar a los dos en lugar de guardar sus propias copias.

Las copias que no son copias de seguridad dan problemas. Tarde o temprano, dos de ellas son distintas y hay que averiguar cuál es la buena.

## Pregunta en este orden

Para cada servicio nuevo, me pregunto:

1. ¿De verdad tiene que estar en el firewall?
2. ¿Qué datos usa y dónde están?
3. ¿Cabe en la memoria de ese equipo?
4. Si ese equipo falla, ¿qué se da cuenta?
5. ¿Dónde están sus copias de seguridad?
6. Si alguien consigue entrar en él, **¿a qué más puede llegar?**

A veces, las respuestas tiran en direcciones distintas. No pasa nada: las reglas no deciden por mí, pero me enseñan **a qué estoy renunciando**.

## Enlaces

- [Proxmox VE: contenedores de Linux](https://pve.proxmox.com/wiki/Linux_Container)
- [Proxmox VE: limitar la memoria de ZFS](https://pve.proxmox.com/wiki/ZFS_on_Linux#sysadmin_zfs_limit_memory_usage)
- [Manual de Linux: exports de NFS](https://man7.org/linux/man-pages/man5/exports.5.html)
