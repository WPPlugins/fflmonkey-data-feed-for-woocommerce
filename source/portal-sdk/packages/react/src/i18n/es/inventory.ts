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

/* Spanish for the inventory strings, by their English. */
export const INVENTORY: Catalog = {
    "checked": "marcada",
    "unchecked": "sin marcar",
    "Column with Header Selection": "Columna con selección en el encabezado",
    "Press Space to toggle all rows selection": "Pulsa Espacio para cambiar la selección de todas las filas",
    "Press Space to toggle row selection": "Pulsa Espacio para cambiar la selección de la fila",
    "Row Selection is disabled for this row": "La selección está desactivada para esta fila",
    "Press SPACE to toggle cell value": "Pulsa ESPACIO para cambiar el valor de la celda",
    "Page Size": "Tamaño de página",
    "Page Size:": "Tamaño de página:",
    "First Page": "Primera página",
    "Last Page": "Última página",
    "Next Page": "Página siguiente",
    "Previous Page": "Página anterior",
    "Page": "Página",
    "of": "de",
    "to": "a",
    "more": "más",
    "No Rows To Show": "No hay filas para mostrar",
    "Loading...": "Cargando...",
    "+ Add your first item": "+ Añade tu primer artículo",
    "API": "API",
    "Add a price": "Añade un precio",
    "Add failed": "No se pudo añadir",
    "Add your first in-house item": "Añade tu primer artículo propio",
    "Back": "Volver",
    "CSV columns:": "Columnas del CSV:",
    "CSV import complete: {imported} imported, {failed} failed": "Importación del CSV terminada: {imported} importadas, {failed} fallidas",
    "CSV import results": "Resultados de la importación del CSV",
    "Checking…": "Comprobando…",
    "Connect your own system with the API": "Conecta tu propio sistema con la API",
    "Connect": "Conectar",
    "Connected": "Conectado",
    "Continue": "Continuar",
    "Delete inventory row for UPC {upc}?": "¿Eliminar la fila de inventario del UPC {upc}?",
    "Discard": "Descartar",
    "Enter a price above $0.00, like 499.00.": "Introduce un precio mayor que $0.00, como 499.00.",
    "Error": "Error",
    "Export CSV": "Exportar CSV",
    "Exporting…": "Exportando…",
    "Failed rows": "Filas fallidas",
    "Failed to load inventory.": "No se pudo cargar el inventario.",
    "FastBound": "FastBound",
    "Import CSV": "Importar CSV",
    "Importing…": "Importando…",
    "Kept current from FastBound. Editing this row here takes it over, and FastBound stops updating it.": "Se mantiene al día desde FastBound. Editar esta fila aquí la hace tuya, y FastBound deja de actualizarla.",
    "List the products you stock yourself: a UPC, how many you have and your price. When that UPC is in the FFL Monkey catalog, your store sells your own stock whenever it is the cheapest source.": "Añade los productos que tienes tú mismo: un UPC, cuántos tienes y tu precio. Cuando ese UPC está en el catálogo de FFL Monkey, tu tienda vende tus propias existencias siempre que sean el origen más barato.",
    "Loading inventory…": "Cargando el inventario…",
    "No failures.": "Sin fallos.",
    "Not in our catalog": "No está en nuestro catálogo",
    "Notes": "Notas",
    "Price": "Precio",
    "Row #": "Fila n.º",
    "Row added": "Fila añadida",
    "Row deleted": "Fila eliminada",
    "Save": "Guardar",
    "Saved {upc}": "{upc} guardado",
    "Showing {shown} of {total} items": "Mostrando {shown} de {total} artículos",
    "The export could not be downloaded. Try again.": "No se pudo descargar la exportación. Inténtalo de nuevo.",
    "Type a UPC to add a product…": "Escribe un UPC para añadir un producto…",
    "UPC": "UPC",
    "Update credentials": "Actualizar las credenciales",
    "Written by your own system through the Inventory API, which can write it again.": "Escrita por tu propio sistema a través de la API de inventario, que puede volver a escribirla.",
    "{count} item": ["{count} artículo", "{count} artículos"],
    "{imported} rows imported, {failed} failed.": "{imported} filas importadas, {failed} fallidas.",
    "{upc} is already in your inventory: change it in its own row.": "{upc} ya está en tu inventario: cámbialo en su propia fila.",
    "Saved {upc} without your last change: change it in its own row.": "Se guardó {upc} sin tu último cambio: cámbialo en su propia fila.",
    "{upc} is already typed in another new row.": "{upc} ya está escrito en otra fila nueva.",
    "Delete {count} inventory row?": ["¿Eliminar {count} fila del inventario?", "¿Eliminar {count} filas del inventario?"],
    "{count} row deleted": ["{count} fila eliminada", "{count} filas eliminadas"],
    "{deleted} of {count} rows deleted. Try the rest again.": "{deleted} de {count} filas eliminadas. Vuelve a intentarlo con el resto.",
    "The row could not be deleted. Try again.": ["No se pudo eliminar la fila. Vuelve a intentarlo.", "No se pudo eliminar ninguna de las {count} filas. Vuelve a intentarlo."],
    "Delete {count} row": ["Eliminar {count} fila", "Eliminar {count} filas"],
};
