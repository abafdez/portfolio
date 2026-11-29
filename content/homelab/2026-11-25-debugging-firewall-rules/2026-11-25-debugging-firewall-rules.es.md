---
title: 'Depurar reglas de firewall: lo que la lista no te dice'
description: 'Una regla de firewall puede parecer correcta y no hacer nada. Cuatro comprobaciones me ayudaron a saber por qué: el puerto, el tipo de fallo, las reglas cargadas de verdad y la máscara de la dirección.'
reviewed: false
---

Una lista de reglas de firewall muestra lo que querías que pasara. Cuando la red hace otra cosa, releer la lista rara vez ayuda, porque sueles ver lo que querías escribir.

Estas son cuatro comprobaciones que hice mientras configuraba OPNsense. Las direcciones son ejemplos.

## 1. ¿El puerto está en el lado correcto?

Tenía una regla para que los dispositivos pudieran usar DNS y NTP. Los puertos eran correctos, pero estaban en el campo del puerto de **origen** en lugar del de **destino**. Cometí el error al copiar otra regla.

Normalmente, un cliente se conecta _desde_ un puerto temporal, con un número alto, _hasta_ el puerto conocido del servicio:

```text
192.0.2.25:51514  →  192.0.2.1:53
     origen            destino
```

Una regla que pide el puerto de origen 53 casi nunca coincidirá con esa petición. La petición sigue bajando por la lista, y puede que la bloquee una regla posterior. Para indicar **qué servicio puede usar un dispositivo**, usa el puerto de destino.

No lo vi en la página de la regla, pero sí en una exportación. OPNsense puede exportar las reglas a un archivo CSV, y con reglas parecidas en líneas seguidas, la que es distinta se ve enseguida. Además, es un archivo mucho más pequeño que la configuración completa, que contiene secretos. Aun así, describe tu red, así que no lo compartas en público.

## 2. ¿Agota el tiempo de espera o falla al momento?

La forma en que falla una conexión es una pista:

| Qué ves                         | Qué puede significar                                                              |
| ------------------------------- | --------------------------------------------------------------------------------- |
| Espera y agota el tiempo        | Algo descartó el tráfico sin responder, como hace una regla **Block**             |
| "Connection refused" al momento | Algo respondió, como una regla **Reject** o un dispositivo sin nada en ese puerto |

Este comando prueba un puerto TCP y se rinde a los cinco segundos:

```sh
nc -vz -w 5 192.0.2.10 443
```

Si esperas un Block y la conexión se rechaza al instante, puede que haya respondido otra cosa. Pero agotar el tiempo de espera no demuestra que tu regla funcione. El dispositivo podría estar apagado, o su respuesta podría perderse. Mira el registro del firewall para saber qué regla se aplicó a la conexión.

También me gusta **probar un bloqueo antes de añadirle una excepción**. Si la excepción ya está puesta, que la conexión funcione no te dice nada del bloqueo.

## 3. ¿La regla está cargada de verdad?

Una vez pasaba tráfico que las reglas que yo veía deberían haber parado. El orden era correcto, y había borrado los estados del firewall, así que no era por conexiones antiguas. El registro en vivo tampoco mostraba nada, pero una captura de paquetes demostró que el tráfico pasaba.

El firewall de OPNsense se llama `pf`, y este comando muestra las reglas que tiene cargadas:

```sh
pfctl -vvsr
```

El problema desapareció más o menos cuando lo ejecuté. **No puedo demostrar por qué.** El comando solo muestra las reglas, así que no debería haber arreglado nada. Lo más probable, creo, es que hubiera un cambio guardado pero sin aplicar, y que se aplicara en torno a ese momento. Después repetí la prueba, y el tráfico se bloqueaba como debía.

Desde entonces, lo compruebo en este orden:

1. Aplicar el cambio.
2. Borrar los estados de ese tráfico. Las conexiones que ya existen pueden sobrevivir a un cambio de reglas.
3. Repetir la prueba.
4. Si sigue mal, comparar las reglas de la página con las que tiene cargadas `pf`.

## 4. ¿La dirección lleva su máscara?

La última era una regla de NAT, que cambia las direcciones del tráfico que pasa por ella. La necesitaba para llegar a un dispositivo que no tenía ruta de vuelta a mi red. Con NAT, el dispositivo vería una dirección de su propia red y podría responderle.

Como destino, había escrito la dirección de la red sin máscara:

| Lo que escribí    | Con qué coincide                  |
| ----------------- | --------------------------------- |
| `198.51.100.0`    | Solo con esa dirección (`/32`)    |
| `198.51.100.0/24` | Con toda la red, de `.0` a `.255` |

La regla era válida, pero nunca coincidía con el dispositivo, que estaba en `198.51.100.1`. Una captura de paquetes en la interfaz de salida mostró que los paquetes salían con su **dirección de origen original**, así que NAT no los estaba cambiando. Se arregló al añadir `/24`.

## Mira lo que está pasando

Cada comprobación mira algo distinto:

- **Una exportación** ayuda a ver las diferencias entre reglas.
- **El tipo de fallo** sugiere si algo ha respondido.
- **`pfctl`** muestra las reglas que están cargadas.
- **Una captura de paquetes** muestra lo que pasa por el cable.

Después, haz dos pruebas: **lo que debería funcionar y algo parecido que no debería**. Si solo haces la primera, una regla que lo permite todo parece perfecta.

## Enlaces

- [OPNsense: reglas del firewall](https://docs.opnsense.org/manual/firewall.html)
- [OPNsense: traducción de direcciones de red](https://docs.opnsense.org/manual/nat.html)
- [FreeBSD: `pfctl`](https://man.freebsd.org/cgi/man.cgi?query=pfctl&sektion=8)
