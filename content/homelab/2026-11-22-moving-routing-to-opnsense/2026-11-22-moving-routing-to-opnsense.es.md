---
title: Cómo pasé el enrutamiento de casa a OPNsense
description: Ahora un solo equipo hace todo el enrutamiento de casa, y mi antiguo router es un switch y un punto de acceso wifi. Qué falló por el camino y dónde tendría que haber mirado primero.
reviewed: false
---

Mi antiguo router lo hacía todo: internet, wifi, direcciones y firewall. Yo quería redes separadas para cada tipo de dispositivo, y un solo sitio desde el que gestionarlas. Así que pasé el enrutamiento a [OPNsense](https://opnsense.org), en un PC pequeño sin ventilador, con un Intel N100 y seis puertos de 2,5 GbE.

## Un solo equipo enruta

Ahora OPNsense hace la conexión a internet, enruta entre las redes, reparte las direcciones y lleva el firewall. El antiguo router usa [OpenWrt](https://openwrt.org) y tiene dos tareas más sencillas: switch de red y punto de acceso wifi.

Un único cable lleva varias redes entre los dos, y cada una es una **VLAN**. Cada paquete de ese cable lleva una etiqueta que dice a qué red pertenece. OpenWrt tiene un puente para cada VLAN, que une su etiqueta con los puertos y las redes wifi que le tocan. Añadir una red wifi ya no supone añadir otro router.

Las direcciones siguen el mismo patrón en todas las redes: una para la puerta de enlace, un bloque para DHCP y el resto para los dispositivos con dirección fija. Cuando algo falla, la dirección ya me dice mucho.

## La primera instalación se estropeó sola

Primero instalé OPNsense con el sistema de archivos UFS. Al poco tiempo, `pkg install` empezó a fallar con violaciones de segmento. Lo primero de lo que sospechar era la memoria, pero Memtest no encontró nada en tres pasadas. Todo apuntaba a una instalación corrupta, aunque nunca supe qué la había corrompido.

Reinstalé con **ZFS**, en el mismo disco. Eso aporta dos cosas:

- **Sumas de comprobación:** ZFS puede detectar que unos datos están dañados. Con un solo disco y sin una segunda copia, normalmente no puede repararlos.
- **Entornos de arranque:** puedo volver a un sistema anterior si una actualización sale mal.

Ninguna de las dos sustituye a una copia de seguridad de la configuración.

## El problema del wifi que no estaba en el wifi

Después del cambio, algunos dispositivos se conectaban al wifi pero nunca recibían una dirección. Acababa de rehacer el punto de acceso, así que le eché la culpa. Pasé mucho tiempo revisando sus puentes, sus etiquetas y su configuración inalámbrica.

La causa estaba en OPNsense. Dnsmasq, que reparte las direcciones, tenía un rango para cada red, pero **no escuchaba en todas sus interfaces**. En las demás, los dispositivos pedían una dirección y nadie respondía.

El rango dice qué direcciones se reparten. La lista de interfaces dice dónde se escuchan las peticiones. Hacen falta las dos cosas.

La próxima vez seguiré la petición en orden:

1. ¿El servicio DHCP escucha en esta interfaz?
2. ¿La petición llega a OPNsense? Se ve con una captura de paquetes.
3. Solo si no llega, revisar las etiquetas VLAN, los puentes y el wifi.

## Cuando la página web no guarda

En OpenWrt, restaurar una copia desde la interfaz web no siempre aplicaba mis cambios. Editar directamente los archivos de `/etc/config/`, sí.

El modo a prueba de fallos de OpenWrt ayuda cuando un ajuste te deja fuera, pero no arranca los servicios normales. Sirve para arreglar archivos, no para probar si el arreglo funciona. Para eso hay que reiniciar con normalidad.

## Con qué me quedo

Que un solo equipo se encargara del enrutamiento hizo que este problema fuera más fácil de entender, pero solo cuando miré ahí. **Revisa el equipo que toma la decisión antes que los que transportan el tráfico.**

## Enlaces

- [OPNsense: DHCP con Dnsmasq](https://docs.opnsense.org/manual/dnsmasq.html)
- [OpenWrt: minitutorial de DSA](https://openwrt.org/docs/guide-user/network/dsa/dsa-mini-tutorial), sobre VLAN y puentes
- [OpenWrt: modo a prueba de fallos](https://openwrt.org/docs/guide-user/troubleshooting/failsafe_and_factory_reset)
