/**
 * FFL Monkey merchant screens (@fflmonkey/portal-sdk).
 *
 * The merchant's admin screens for Data Feed and FFL Checkout, compiled into
 * the plugins and the backend.
 *
 * This program is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License as published by the Free
 * Software Foundation; either version 2 of the License, or (at your option)
 * any later version.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
 * more details.
 *
 * @author    FFL Monkey <support@fflmonkey.com>
 * @copyright 2026 FFL Monkey
 * @license   https://www.gnu.org/licenses/gpl-2.0.html GPL-2.0-or-later
 * @link      https://fflmonkey.com
 */

import type { Catalog } from '../../../../core/src/index';

/* Spanish for the sentences the backend sends in English, by their English. */
export const BACKEND_WORDING: Catalog = {
    "Your {name} login stopped working": "Tu acceso a {name} dejó de funcionar",
    "1 product has stopped updating.": "1 producto dejó de actualizarse.",
    "{count} products have stopped updating.": "{count} productos dejaron de actualizarse.",
    "{name} refused the login saved for your store.": "{name} rechazó el acceso guardado para tu tienda.",
    "None of your distributors are active": "Ninguno de tus distribuidores está activo",
    "Nothing is updating. Your store still shows the last prices we sent.": "Nada se está actualizando. Tu tienda sigue mostrando los últimos precios que enviamos.",
    "Your site's scheduled tasks stopped": "Las tareas programadas de tu sitio se detuvieron",
    "We have not heard from your store for {count} days. WP-Cron not running is the usual cause.": "No tenemos noticias de tu tienda desde hace {count} días. La causa habitual es que WP-Cron no se está ejecutando.",
    "We have not heard from your store for {count} hours. WP-Cron not running is the usual cause.": "No tenemos noticias de tu tienda desde hace {count} horas. La causa habitual es que WP-Cron no se está ejecutando.",
    "We have not heard from your store for {count} days. Magento's cron not running is the usual cause.": "No tenemos noticias de tu tienda desde hace {count} días. La causa habitual es que el cron de Magento no se está ejecutando.",
    "We have not heard from your store for {count} hours. Magento's cron not running is the usual cause.": "No tenemos noticias de tu tienda desde hace {count} horas. La causa habitual es que el cron de Magento no se está ejecutando.",
    "1 product is priced above MSRP": "1 producto tiene un precio superior al MSRP",
    "{count} products are priced above MSRP": "{count} productos tienen un precio superior al MSRP",
    "Your markup takes them past the manufacturer's price.": "Tu margen los lleva por encima del precio del fabricante.",
    "{name} needs your login": "{name} necesita tu acceso",
    "You chose {name}, but your login for it is not saved.": "Elegiste {name}, pero tu acceso no está guardado.",
    "It stopped at {progress}. Settings says why and how to restart it.": "Se detuvo en {progress}. Ajustes explica por qué y cómo reiniciarla.",
    "{imported} of about {total} products": "{imported} de unos {total} productos",
    "1 product": "1 producto",
    "We stopped sending updates": "Dejamos de enviar actualizaciones",
    "We stopped sending updates after {attempts} failed attempts in a row. Check that your site is online and that no security, cache or maintenance plugin blocks our updates, then reconnect the plugin to resume.": "Dejamos de enviar actualizaciones tras {attempts} intentos fallidos seguidos. Comprueba que tu sitio esté en línea y que ningún plugin de seguridad, caché o mantenimiento bloquee nuestras actualizaciones, y vuelve a conectar el plugin para reanudar.",
    "We stopped sending updates after {attempts} failed attempts in a row. Check that your site is online and that no security or cache module blocks our updates, then reconnect the extension to resume.": "Dejamos de enviar actualizaciones tras {attempts} intentos fallidos seguidos. Comprueba que tu sitio esté en línea y que ningún módulo de seguridad o caché bloquee nuestras actualizaciones, y vuelve a conectar la extensión para reanudar.",
    "Your site is refusing our updates": "Tu sitio está rechazando nuestras actualizaciones",
    "1 update was refused with {status} since yesterday. A security plugin is the usual cause.": "1 actualización fue rechazada con {status} desde ayer. La causa habitual es un plugin de seguridad.",
    "{count} updates were refused with {status} since yesterday. A security plugin is the usual cause.": "{count} actualizaciones fueron rechazadas con {status} desde ayer. La causa habitual es un plugin de seguridad.",
    "Your site answers our updates with a web page": "Tu sitio responde a nuestras actualizaciones con una página web",
    "1 update since yesterday reached a page on your site instead of the plugin. A security, cache or maintenance plugin is answering in our plugin's place. Check that it lets our updates through, or reconnect the plugin.": "1 actualización desde ayer llegó a una página de tu sitio en lugar del plugin. Un plugin de seguridad, caché o mantenimiento está respondiendo en lugar del nuestro. Comprueba que deje pasar nuestras actualizaciones, o vuelve a conectar el plugin.",
    "{count} updates since yesterday reached a page on your site instead of the plugin. A security, cache or maintenance plugin is answering in our plugin's place. Check that it lets our updates through, or reconnect the plugin.": "{count} actualizaciones desde ayer llegaron a una página de tu sitio en lugar del plugin. Un plugin de seguridad, caché o mantenimiento está respondiendo en lugar del nuestro. Comprueba que deje pasar nuestras actualizaciones, o vuelve a conectar el plugin.",
    "1 update since yesterday reached a page on your site instead of the extension. Reconnect the extension so we have its current address.": "1 actualización desde ayer llegó a una página de tu sitio en lugar de la extensión. Vuelve a conectar la extensión para que tengamos su dirección actual.",
    "{count} updates since yesterday reached a page on your site instead of the extension. Reconnect the extension so we have its current address.": "{count} actualizaciones desde ayer llegaron a una página de tu sitio en lugar de la extensión. Vuelve a conectar la extensión para que tengamos su dirección actual.",
    "1 update did not reach your store": "1 actualización no llegó a tu tienda",
    "{count} updates did not reach your store": "{count} actualizaciones no llegaron a tu tienda",
    "Those products may show an old price or stock level.": "Esos productos pueden mostrar un precio o unas existencias antiguos.",
    "{name} has no category in your store": "{name} no tiene categoría en tu tienda",
    "{count} departments have no category in your store": "{count} departamentos no tienen categoría en tu tienda",
    "Its 1 product is in {where}, until you choose where it goes.": "Su 1 producto está en {where}, hasta que elijas adónde va.",
    "Its {count} products are in {where}, until you choose where they go.": "Sus {count} productos están en {where}, hasta que elijas adónde van.",
    "{names}: 1 product is in {where}, until you choose where it goes.": "{names}: 1 producto está en {where}, hasta que elijas adónde va.",
    "{names}: {count} products are in {where}, until you choose where they go.": "{names}: {count} productos están en {where}, hasta que elijas adónde van.",
    "{name}, your default category": "{name}, tu categoría predeterminada",
    "Update login": "Actualizar acceso",
    "Connect a distributor": "Conectar un distribuidor",
    "How to fix": "Cómo solucionarlo",
    "See the products": "Ver los productos",
    "Add your login": "Añadir tu acceso",
    "Check your connection": "Comprobar la conexión",
    "Prohibited in {where}": "Prohibido en {where}",
    "Needs review in {where}": "Requiere revisión en {where}",
    "Prohibited in {where}, needs review in {other}": "Prohibido en {where}, requiere revisión en {other}",
    "Prohibited in {where} (unverified)": "Prohibido en {where} (sin verificar)",
    "Needs review in {where} (unverified)": "Requiere revisión en {where} (sin verificar)",
    "Prohibited in {where}, needs review in {other} (unverified)": "Prohibido en {where}, requiere revisión en {other} (sin verificar)",
    "{count} states": "{count} estados",
    "FFL Monkey's rules.": "Reglas de FFL Monkey.",
    "FFL Monkey's rules, not yet verified.": "Reglas de FFL Monkey, aún sin verificar.",
};
