---
title: Lo que no debe ir en un firewall
description: OPNsense tiene un plugin para casi todo. Toda la casa depende de ese equipo, así que esto es lo que tengo en cuenta para decidir qué va en él y qué va en un servidor.
reviewed: false
---

OPNsense tiene una lista larga de plugins, y dan ganas de instalar todos los que parecen útiles. Pero si el firewall se cae, toda la casa se queda sin internet. Cualquier otra cosa que se ejecute en él puede fallar, gastar su CPU o necesitar una actualización en mal momento.

Por eso mi regla es que **el firewall tiene que ser aburrido**.

## ¿Tiene que estar ahí?

Antes de añadir algo, me hago tres preguntas:

1. **¿Necesita el tráfico, los registros o las reglas del firewall para hacer su trabajo?**
2. **Si gasta mucha CPU, ¿se ralentiza toda la red?**
3. **Si se rompe, ¿puedo seguir entrando para arreglarlo?**

## Lo que se queda en él

- **CrowdSec** lee los registros del firewall y bloquea direcciones ahí mismo. Es útil porque está muy cerca del tráfico.
- **El cliente ACME** consigue y renueva certificados. Da muy poco trabajo.
- **node_exporter** ofrece las estadísticas del equipo a un sistema de monitorización. Es muy ligero, y solo hace falta activarlo si hay algo que las recoja.
- **ntopng** enseña qué dispositivos y aplicaciones usan la red. Necesita ver el tráfico, pero también es el más pesado de los cuatro, así que vigilo la CPU.

## Lo que va mejor en un servidor

- **El filtrado de DNS**, como AdGuard Home o Technitium. Son aplicaciones completas, y el firewall puede dirigir a ellas los dispositivos.
- **El proxy inverso.** Funciona bien cerca de los servicios a los que envía el tráfico, y cambia cada vez que cambian ellos.
- **Los paneles.** El firewall puede ofrecer los datos, pero no hace falta que los guarde ni que dibuje las gráficas.

También dejé fuera **Zenarmor**. Inspecciona el tráfico con mucho más detalle, y eso gasta más CPU. En un N100 sin ventilador que ya enruta y filtra todo, era el plugin con más probabilidades de ralentizar la red. No lo he medido. Si algún día lo pruebo, compararé la velocidad de la red con él y sin él.

## No escondas las herramientas para reparar

Un proxy inverso puede poner todas las páginas web detrás de nombres claros y un solo certificado. La del propio firewall debería ser la excepción. Si solo se llega a ella a través del proxy y el proxy falla, no puedes usar esa página para arreglar el problema.

**Lo que necesitas para reparar algo no debería depender de lo que puede estar roto.**

## Dos cosas que me ahorraron tiempo

**Instalarlo todo y reiniciar una sola vez.** Los menús de los plugins nuevos no siempre aparecían hasta que reiniciaba OPNsense. Al instalarlos todos primero, solo hubo una interrupción.

**ntopng necesita Redis.** Su primera página solo decía que faltaba el plugin de Redis. Instalé `os-redis` y lo activé con el campo de la interfaz **vacío**, para que Redis solo escuche en el propio equipo. ntopng está en el mismo equipo, así que nada más necesita llegar a Redis.

## Decir que no también es una decisión

Que un servicio sea útil no significa que sea útil _en el firewall_. Pasarlo a un servidor no lo hace menos importante. Solo significa que, cuando falla, no se lleva la red por delante.

## Enlaces

- [OPNsense: plugins](https://docs.opnsense.org/plugins.html)
- [CrowdSec en OPNsense](https://docs.crowdsec.net/docs/getting_started/install_crowdsec_opnsense/)
- [node_exporter de Prometheus](https://github.com/prometheus/node_exporter)
