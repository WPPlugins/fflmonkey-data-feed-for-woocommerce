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

/* Spanish for the frame around every screen (the tabs, the session and loading states, dialogs and shared helpers), by its English. */
export const FRAME: Catalog = {
    "Home": "Inicio",
    "Distributors": "Distribuidores",
    "Product feed": "Feed de productos",
    "Pricing rules": "Reglas de precios",
    "Exclusions": "Exclusiones",
    "Categories mapping": "Asignación de categorías",
    "In-house inventory": "Inventario propio",
    "Settings": "Ajustes",
    "Dealer licences": "Licencias FFL",
    "Subscription": "Suscripción",
    "Widget keys": "Claves del widget",
    "Loading…": "Cargando…",
    "These screens could not load": "Estas pantallas no se pudieron cargar",
    "Reload the page to try again. If it keeps happening, contact FFL Monkey support.": "Vuelve a cargar la página para intentarlo de nuevo. Si sigue pasando, contacta con el soporte de FFL Monkey.",
    "Portal session expired": "La sesión del portal caducó",
    "Your portal session is no longer valid. This is normal after a long idle window or a credential change.": "Tu sesión del portal ya no es válida. Es normal tras un largo periodo de inactividad o un cambio de credenciales.",
    "Reload this page in your WordPress admin to sign in again.": "Vuelve a cargar esta página en la administración de WordPress para iniciar sesión de nuevo.",
    "Reload this page in your store admin to sign in again.": "Vuelve a cargar esta página en la administración de tu tienda para iniciar sesión de nuevo.",
    "Reload this page to open these settings again.": "Vuelve a cargar esta página para abrir de nuevo estos ajustes.",
    "Restart from {portal} to mint a new session cookie.": "Vuelve a empezar desde {portal} para crear una nueva cookie de sesión.",
    "Restart": "Volver a empezar",
    "You are viewing {store}": "Estás viendo {store}",
    "You are acting as {store}": "Estás actuando como {store}",
    "as {operator}.": "como {operator}.",
    "Read only: nothing here can be changed from this session.": "Solo lectura: desde esta sesión no se puede cambiar nada.",
    "Every change applies to their store.": "Cada cambio se aplica a su tienda.",
    "Ends at {time}.": "Termina a las {time}.",
    "Stopping…": "Deteniendo…",
    "Stop and go back to the console": "Detener y volver a la consola",
    "Update the FFL Monkey plugin to use this screen": "Actualiza el plugin de FFL Monkey para usar esta pantalla",
    "This screen needs a newer version of the plugin than this store runs. Update it from {where}, then reload this page. Everything else here keeps working.": "Esta pantalla necesita una versión del plugin más nueva que la que usa esta tienda. Actualízalo desde {where} y luego vuelve a cargar esta página. Todo lo demás sigue funcionando.",
    "This screen is unavailable": "Esta pantalla no está disponible",
    "It is switched off for now. Everything else here keeps working.": "Está desactivada por ahora. Todo lo demás sigue funcionando.",
    "Plugins in your WordPress admin": "Plugins, en la administración de WordPress",
    "your store admin": "la administración de tu tienda",
    "This page could not reach FFL Monkey, or FFL Monkey did not accept this page's address.": "Esta página no pudo conectar con FFL Monkey, o FFL Monkey no aceptó la dirección de esta página.",
    "FFL Monkey did not accept this page's address for this store's licence.": "FFL Monkey no aceptó la dirección de esta página para la licencia de esta tienda.",
    "FFL Monkey answered with an error ({status}).": "FFL Monkey respondió con un error ({status}).",
    "This store cannot be reached.": "No se puede conectar con esta tienda.",
    "The store did not answer. Reload this page and try again.": "La tienda no respondió. Vuelve a cargar esta página e inténtalo de nuevo.",
    "no rounding": "sin redondeo",
    "prices end in .{cents}": "los precios terminan en .{cents}",
    "rounded to the dollar": "redondeados al dólar",
    "rounded to the nearest {amount}": "redondeados a los {amount} más cercanos",
    "{count} minute": ["{count} minuto", "{count} minutos"],
    "{count} hour": ["{count} hora", "{count} horas"],
    "{count} day": ["{count} día", "{count} días"],
    "just now": "ahora mismo",
    "{time} ago": "hace {time}",
    "Type {word} to confirm:": "Escribe {word} para confirmar:",
    "Type {word} in the box above to enable this.": "Escribe {word} en la casilla de arriba para activar esto.",
    "Cancel": "Cancelar",
    "Confirm": "Confirmar",
    "Close": "Cerrar",
    "Leave without saving?": "¿Salir sin guardar?",
    "Your changes on this page will be lost.": "Se perderán los cambios de esta página.",
    "Leave": "Salir",
    "Stay": "Quedarse",
    "Prices and stock are {age} old.": "Los precios y las existencias tienen {age} de antigüedad.",
    "Prices and stock have stopped updating.": "Los precios y las existencias han dejado de actualizarse.",
    "Prices and stock may be falling behind.": "Puede que los precios y las existencias se estén quedando atrás.",
    "Open Settings": "Abrir Ajustes",
    "This page is open at an address other than your store's address on its licence, so it cannot save. Open your store's admin at its own address and try again.": "Esta página está abierta en una dirección distinta de la de tu tienda en su licencia, así que no puede guardar. Abre la administración de tu tienda en su propia dirección e inténtalo de nuevo.",
    "You opened this store as FFL Monkey staff, read only, so nothing is saved.": "Abriste esta tienda como personal de FFL Monkey, en solo lectura, así que no se guarda nada.",
    "This screen belongs to the other product's licence, so it cannot save here. Reload the page and try again.": "Esta pantalla pertenece a la licencia del otro producto, así que no puede guardar aquí. Recarga la página e inténtalo de nuevo.",
    "This store's licence changed after this page opened. Reload the page and try again.": "La licencia de esta tienda cambió después de abrir esta página. Recarga la página e inténtalo de nuevo.",
    "Your session ended. Reload the page and try again.": "Tu sesión terminó. Recarga la página e inténtalo de nuevo.",
    "FFL Monkey refused this for your store. Reload the page and try again.": "FFL Monkey rechazó esto para tu tienda. Recarga la página e inténtalo de nuevo.",
    "This is no longer there. Reload the page to see what is.": "Esto ya no está. Recarga la página para ver lo que hay.",
    "Too many attempts in a short time. Wait a minute and try again.": "Demasiados intentos en poco tiempo. Espera un minuto e inténtalo de nuevo.",
    "FFL Monkey could not be reached. Check your connection and try again.": "No se pudo contactar con FFL Monkey. Revisa tu conexión e inténtalo de nuevo.",
    "Something went wrong on our side. Try again in a moment.": "Algo falló de nuestro lado. Inténtalo de nuevo en un momento.",
    "Reference: {reference}": "Referencia: {reference}",
};
