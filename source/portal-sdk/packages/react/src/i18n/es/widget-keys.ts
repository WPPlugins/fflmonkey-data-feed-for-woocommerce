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

/* Spanish for the widget-keys strings, by their English. */
export const WIDGET_KEYS: Catalog = {
    "\"{origin}\" is not a valid origin. Use scheme://host[:port] with no path.": "\"{origin}\" no es un origen válido. Usa scheme://host[:port] sin ruta.",
    "+ Mint key": "+ Generar clave",
    "Actions": "Acciones",
    "active": "activa",
    "Allowed origins": "Orígenes permitidos",
    "Cancel": "Cancelar",
    "Comma-separated. Use {format} only, no paths. An empty list refuses every request.": "Separados por comas. Usa solo {format}, sin rutas. Una lista vacía rechaza todas las solicitudes.",
    "Copied": "Copiado",
    "Copy": "Copiar",
    "Copy failed. Select the value and copy manually.": "No se pudo copiar. Selecciona el valor y cópialo a mano.",
    "Delete": "Eliminar",
    "Delete failed": "No se pudo eliminar",
    "Delete {name}": "Eliminar {name}",
    "e.g. Storefront, Staging": "p. ej., Tienda, Pruebas",
    "Edit": "Editar",
    "Edit \"{name}\"": "Editar \"{name}\"",
    "Existing widgets stop working immediately.": "Los widgets existentes dejan de funcionar de inmediato.",
    "Failed to load widget keys.": "No se pudieron cargar las claves del widget.",
    "Hard-delete \"{name}\"?": "¿Eliminar \"{name}\" definitivamente?",
    "Internal label. Not visible to widget users.": "Etiqueta interna. Los usuarios del widget no la ven.",
    "Key": "Clave",
    "Last used": "Último uso",
    "Loading widget keys…": "Cargando las claves del widget…",
    "Mint key": "Generar clave",
    "Mint widget key": "Generar clave del widget",
    "Mint your first key": "Generar tu primera clave",
    "Name": "Nombre",
    "Never": "Nunca",
    "No widget keys yet.": "Todavía no hay claves del widget.",
    "none (refuses every request)": "ninguno (rechaza todas las solicitudes)",
    "Publishable {prefix} keys for the FFL Checkout widget. The key value rides in client-side JS on your storefront, so protection is origin-locked CORS via {field}, not key secrecy.": "Claves publicables {prefix} para el widget de FFL Checkout. El valor de la clave viaja en el JS que el navegador carga en tu tienda, así que la protección es un CORS limitado por origen mediante {field}, no el secreto de la clave.",
    "Revoke": "Revocar",
    "Revoke \"{name}\"?": "¿Revocar \"{name}\"?",
    "Revoke failed": "No se pudo revocar",
    "revoked": "revocada",
    "Save changes": "Guardar cambios",
    "Save failed": "No se pudo guardar",
    "Saving…": "Guardando…",
    "Status": "Estado",
    "This removes the audit row too.": "Esto también elimina el registro de auditoría.",
    "Widget key minted.": "Clave del widget generada.",
    "Widget key updated.": "Clave del widget actualizada.",
    "Widget keys": "Claves del widget",
    "{name} deleted.": "{name} eliminada.",
    "{name} revoked.": "{name} revocada.",
};
