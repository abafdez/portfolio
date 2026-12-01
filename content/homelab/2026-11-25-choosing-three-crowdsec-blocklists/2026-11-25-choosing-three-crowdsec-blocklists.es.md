---
title: Cómo elegí tres listas de bloqueo de CrowdSec
description: El plan gratuito de CrowdSec me dejaba elegir tres listas de bloqueo entre decenas. Busqué tres tipos de amenaza distintos y comprobé que el firewall las bloqueaba de verdad.
reviewed: false
---

[CrowdSec](https://www.crowdsec.net) lee registros, detecta ataques y bloquea las direcciones de las que vienen. También puedes suscribirte a listas de bloqueo, para que algunas direcciones maliciosas conocidas queden bloqueadas antes de que intenten nada en tu red.

Cuando lo configuré, el plan gratuito permitía **tres** listas y el catálogo tenía más de cuarenta. Los planes y los catálogos cambian, así que este artículo explica cómo elegí, no qué listas copiar.

## Cómo encajan las piezas

En OPNsense, un solo plugin lo instala todo:

1. **El procesador de registros** los lee y busca ataques.
2. **La API local** guarda las decisiones, como "bloquea esta dirección durante cuatro horas".
3. **El bouncer del firewall** pasa esas decisiones a una tabla que el firewall usa para bloquear tráfico.

Las listas de bloqueo también añaden decisiones. No sustituyen al primer paso: CrowdSec sigue buscando ataques en tus propios registros.

## Tres tipos de amenaza

Si hubiera elegido las tres listas más populares, podría haber acabado con el mismo tipo de direcciones tres veces. En su lugar, elegí una amenaza distinta para cada una:

| Lista                           | Qué cubre                                                       |
| ------------------------------- | --------------------------------------------------------------- |
| GreenSnow (de FireHOL)          | Escaneos e intentos de adivinar contraseñas en muchos servicios |
| Cybercrime tracker (de FireHOL) | Servidores que controlan dispositivos infectados                |
| Tor                             | Direcciones por las que sale el tráfico de Tor                  |

La primera ayuda con los ataques habituales que llegan de internet. La segunda cubre servidores de control conocidos, con los que podría intentar contactar un dispositivo infectado. Que un bloqueo corte esas conexiones de salida depende de las reglas del firewall, así que comprueba los dos sentidos en lugar de darlo por hecho.

Tor es distinto, porque usarlo no es un ataque. Mucha gente lo necesita por privacidad. Bloquearlo tenía sentido en una red doméstica sin ninguna web pública, pero en un sitio público podría dejar fuera a visitantes reales.

## Lo que descarté

- **Listas que se solapaban.** Una tenía un propósito parecido al de GreenSnow, pero cubría menos.
- **Protección para cosas que no uso**, como el spam en formularios web o las centralitas telefónicas por internet.
- **Listas sobre una sola vulnerabilidad** en programas que no uso.
- **Una lista sin ninguna dirección.** Aun así tenía muchos suscriptores, así que la popularidad no demuestra que una lista se siga actualizando.

El catálogo mezcla listas de la comunidad con muestras de las de pago de CrowdSec. Antes de suscribirme, miré **quién mantiene cada lista, qué cubre y si contiene direcciones**.

Tampoco hace falta siempre una suscripción. Algunos proveedores publican sus listas, y OPNsense puede descargar una como **alias de tipo URL table** para usarla en una regla del firewall. Antes, consulta las condiciones de uso del proveedor.

## Comprueba toda la cadena

Que una página diga "activado" no demuestra que se bloquee nada. Comprobé cada paso, empezando por una decisión de prueba. Aquí usa una dirección reservada para documentación:

```sh
cscli decisions add --ip 203.0.113.10 --duration 10m --reason "test"
cscli decisions list
cscli bouncers list
```

La decisión debería estar en la primera lista, y el bouncer del firewall en la segunda. Después, mira la tabla del propio firewall:

```sh
pfctl -t crowdsec_blocklists -T show
```

La tabla se llama `crowdsec_blocklists`. Primero probé con `crowdsec` y me dio un error que decía que no existía. El nombre estaba mal; la instalación, no.

Si la dirección de prueba todavía no aparece, dale un momento al bouncer para que se actualice. Cuando termines, borra la decisión:

```sh
cscli decisions delete --ip 203.0.113.10
```

> [!warning]
> No hagas la prueba con la dirección desde la que te conectas, o podrías quedarte fuera.

Esto demuestra que una decisión llega al firewall. No envía tráfico desde la dirección bloqueada, así que no prueba la regla de bloqueo en sí. Además, CrowdSec ya había encontrado por su cuenta dos escáneres de puertos reales antes de esta prueba, así que la detección en los registros también funcionaba.

## Cubre más, no lo mismo dos veces

Si solo puedes elegir tres, pregúntate qué aporta cada lista a las demás. Después, sigue una decisión hasta el firewall, porque **es ahí donde se bloquea**.

## Enlaces

- [CrowdSec en OPNsense](https://docs.crowdsec.net/docs/getting_started/install_crowdsec_opnsense/)
- [`cscli decisions add`](https://docs.crowdsec.net/docs/cscli/cscli_decisions_add/)
- [Listas de IP de FireHOL](https://github.com/firehol/blocklist-ipsets)
- [OPNsense: alias](https://docs.opnsense.org/manual/aliases.html)
