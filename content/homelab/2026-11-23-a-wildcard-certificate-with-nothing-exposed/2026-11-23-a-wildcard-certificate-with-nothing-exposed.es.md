---
title: Un certificado comodín sin exponer nada
description: Los servicios de una red doméstica pueden tener un certificado de confianza sin abrir ningún puerto. El mío solo cubre una rama de mi dominio, así que una clave filtrada no pone en riesgo el resto.
reviewed: false
---

Las páginas web de una red doméstica suelen mostrar un aviso de certificado. Saltárselo cada vez es una mala costumbre, porque un problema de verdad se ve exactamente igual.

Yo quería certificados en los que confiara el navegador, **sin que se pudiera llegar a ninguna de esas páginas desde internet**. Solo hacen falta un dominio y un proveedor de DNS con API.

Tampoco quería que un solo certificado cubriera todo mi dominio. El mío es para `*.home.example.com`, no para `*.example.com`. (`example.com` representa mi dominio real).

## Dos formas de demostrar que controlas un dominio

Antes de que [Let's Encrypt](https://letsencrypt.org) emita un certificado, tienes que demostrar que controlas el dominio. Estas son dos de las formas de hacerlo:

|                              | HTTP-01                             | DNS-01                                  |
| ---------------------------- | ----------------------------------- | --------------------------------------- |
| Qué haces                    | Poner un archivo en un servidor web | Añadir un registro TXT a tu DNS         |
| Puerto 80 abierto a internet | Sí                                  | No                                      |
| Certificados comodín         | No                                  | Sí                                      |
| Qué necesita                 | Un servidor web público             | Un proveedor de DNS, mejor si tiene API |

Con **DNS-01**, Let's Encrypt busca un registro TXT, aquí en `_acme-challenge.home.example.com`. Nunca se conecta al servicio que va a usar el certificado, así que ese servicio puede quedarse por completo dentro de la red.

## Por qué `*.home` y no todo el dominio

Cualquier equipo que use un certificado comodín necesita su **clave privada**. Quien robe esa clave puede hacerse pasar por cualquier nombre que cubra el certificado, siempre que también consiga desviar el tráfico a su propio servidor. Así que, cuantos menos nombres cubra, menos se puede hacer con una clave robada:

| Nombre                 | `*.example.com` | `*.home.example.com` |
| ---------------------- | --------------- | -------------------- |
| `nas.home.example.com` | No cubierto     | Cubierto             |
| `blog.example.com`     | **Cubierto**    | No cubierto          |
| `shop.example.com`     | **Cubierto**    | No cubierto          |

Con `*.example.com`, una clave robada en casa podría servir para suplantar un sitio público. Con `*.home.example.com`, **el daño se queda en la parte del dominio dedicada a la casa**. Seguiría teniendo que revocar el certificado y sustituirlo junto con su clave, pero la clave no serviría para ninguna otra parte.

También deja sitio para tener **subdominios públicos** más adelante. `blog.example.com` puede tener su propio certificado y su propia clave, en el servidor que lo aloje. Los servicios de casa y los públicos nunca tienen que compartir una clave, y el nombre muestra en qué lado está cada servicio.

Un comodín cubre exactamente un nivel, así que `*.home.example.com` no cubre el propio `home.example.com` ni `files.nas.home.example.com`.

## Cómo configurarlo en OPNsense

Usé el cliente ACME de OPNsense, con mi DNS en Cloudflare:

1. En Cloudflare, crea un token de API **solo para este certificado**. Solo debería poder editar el DNS de la zona del dominio.
2. En el cliente ACME, añade una cuenta de Let's Encrypt.
3. Añade un desafío DNS-01 que use el token.
4. Pide un certificado para `*.home.example.com`, con renovación automática.
5. Emítelo una vez a mano y comprueba que aparece con los demás certificados de OPNsense.

Para cada certificado, el cliente añade el registro TXT y después lo borra.

## Sustituir el comodín antiguo

El certificado más pequeño no anula el de `*.example.com`. Cambiar el token tampoco: **el token y el certificado son independientes, y hay que revocar los dos**. Sustituí ambos, en un orden que permite que todo siga funcionando:

1. Crear el token nuevo y usarlo para emitir el certificado de `*.home.example.com`.
2. Pasar los servicios a sus nuevos nombres y al nuevo certificado, y comprobarlos.
3. Asegurarse de que nada usa ya el token ni el certificado antiguos, y de que el certificado nuevo se puede renovar con el token nuevo.
4. Revocar el certificado antiguo y después borrarlo junto con todas las copias de su clave privada.
5. Revocar el token antiguo en Cloudflare.

Si es posible que se hayan filtrado el token o la clave antiguos, no esperes: revoca de inmediato lo que esté afectado, aunque algo deje de funcionar durante un rato. No todos los programas comprueban si un certificado está revocado, así que también es importante borrar la clave antigua.

## Nombres que solo funcionan en casa

El certificado cubre los nombres, pero algo tiene que convertirlos en direcciones. En casa lo hace Unbound, el servidor DNS de OPNsense. Cada **host override** asigna una dirección interna a un nombre:

```text
nas.home.example.com  →  192.0.2.10
```

La dirección de arriba es solo un ejemplo. El DNS público no necesita ninguna entrada para ese nombre. Los dispositivos de casa reciben la respuesta de Unbound, siempre que lo usen como DNS.

## Con qué hay que tener cuidado

**Un token aparte no es un token solo para `home`.** El token nuevo solo se _usa_ para el certificado de `*.home`, así que puedo revocarlo sin que falle nada más. Pero Cloudflare limita los tokens por **zona**, no por subdominio. Quien lo tenga puede seguir cambiando cualquier registro DNS de `example.com`, y podría superar el desafío DNS-01 de cualquiera de sus nombres. Para que `home.example.com` sea una zona propia en Cloudflare hace falta un plan Enterprise.

Yo no lo tengo, y **en mi homelab acepto ese riesgo**. El comodín más pequeño sigue cumpliendo su función: si alguien roba la clave del certificado, solo le sirve para los nombres de `home`. El token necesita el mismo cuidado que antes: que solo pueda editar el DNS de esa zona, y no lo pongas nunca en un artículo, una captura de pantalla o un repositorio.

Si ese riesgo es demasiado para ti, puedes evitar que el token tenga acceso al dominio principal. Para eso, **delega el desafío** en otro dominio que uses solo para esto. Yo no lo he configurado, pero estos son los pasos:

1. En el dominio principal, añade un registro CNAME de `_acme-challenge.home.example.com` a `_acme-challenge.example.net`. Aquí, `example.net` representa el otro dominio. En Cloudflare, configura el registro como **DNS only**.
2. Crea un token que solo pueda editar la zona del otro dominio.
3. En la configuración del certificado en OPNsense, elige **Challenge Alias** en **DNS Alias Mode** y escribe `example.net`.

Ese token no puede cambiar el DNS del dominio principal. Sí puede servir para superar el desafío de `*.home.example.com`, porque es lo que permite el CNAME, pero no el de los nombres fuera de `home` que no apunten ahí.

**Cada copia de la clave es un riesgo.** Con un comodín más pequeño, una filtración es menos grave, no menos probable. Copia la clave en el menor número de equipos posible.

**Los certificados son públicos.** Let's Encrypt publica los que emite en los registros de Certificate Transparency. Con un comodín, el registro muestra `*.home.example.com` en lugar del nombre de cada servicio. Tu dominio y su parte `home` siguen apareciendo, así que esto no sirve para ocultarlo.

**Dos clientes pueden convivir.** Un proxy inverso podría conseguir su propio certificado para el mismo dominio. Let's Encrypt no asigna un nombre a un solo cliente, aunque sus límites de uso se siguen aplicando.

## Que cada certificado cubra poco

Un certificado de confianza no hace público un servicio. **Quién puede llegar a él lo sigue decidiendo tu red.** Los nombres del certificado deciden otra cosa: hasta dónde se puede llegar con una clave robada. Agrupar los servicios de casa bajo su propio nombre limita ese alcance y deja el resto del dominio libre para sitios públicos.

## Enlaces

- [Let's Encrypt: tipos de desafío](https://letsencrypt.org/docs/challenge-types/)
- [Let's Encrypt: registros de Certificate Transparency](https://letsencrypt.org/docs/ct-logs/)
- [Cloudflare: crear un token de API](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
- [Cloudflare: configuración de subdominios](https://developers.cloudflare.com/dns/zone-setups/subdomain-setup/) y el plan que necesita
- [acme.sh: modo de alias DNS](https://github.com/acmesh-official/acme.sh/wiki/DNS-alias-mode), al que enlaza la página de ajustes de OPNsense
- [OPNsense: Unbound DNS](https://docs.opnsense.org/manual/unbound.html)
- [OPNsense y Let's Encrypt con el plugin ACME](https://blog.botum.ca/opnsense-lets-encrypt-acme-certificates/), la guía que seguí
