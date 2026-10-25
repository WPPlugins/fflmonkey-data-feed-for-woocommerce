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

/* Spanish for the restrictions strings, by their English. */
export const RESTRICTIONS: Catalog = {
    "+ Add exclusion": "+ Añadir exclusión",
    "+ and another condition": "+ y otra condición",
    "A list of UPCs or SKUs": "Una lista de UPC o SKU",
    "Advanced exclusions": "Exclusiones avanzadas",
    "Also kept: {conditions}": "También se conserva: {conditions}",
    "Could not save that. Try again in a moment.": "No se pudo guardar. Inténtalo de nuevo en un momento.",
    "Keep products nobody has in stock, marked Out of stock": "Mantener los productos que nadie tiene en stock, marcados como Agotado",
    "Out of stock everywhere": "Agotado en todas partes",
    "Choose what your store sells in it.": "Elige lo que tu tienda vende en él.",
    "Kinds": "Tipos",
    "No kind matches “{query}”.": "Ningún tipo coincide con “{query}”.",
    "Search kinds": "Buscar tipos",
    "Show {count} more": "Mostrar {count} más",
    "Products nobody has in stock now leave your store until a distributor has some.": "Los productos que nadie tiene en stock ahora salen de tu tienda hasta que un distribuidor tenga existencias.",
    "Products nobody has in stock now stay in your store, marked Out of stock.": "Los productos que nadie tiene en stock ahora se quedan en tu tienda, marcados como Agotado.",
    "at every distributor": "en todos los distribuidores",
    "Brands": "Marcas",
    "Change exclusion": "Cambiar exclusión",
    "Choose brands…": "Elige marcas…",
    "Choose categories…": "Elige categorías…",
    "Choose kinds…": "Elige tipos…",
    "Cost to you": "Tu costo",
    "Could not delete that exclusion.": "No se pudo eliminar esa exclusión.",
    "Could not load your departments.": "No se pudieron cargar tus departamentos.",
    "Could not load your exclusions: {error}": "No se pudieron cargar tus exclusiones: {error}",
    "Could not look those codes up.": "No se pudieron buscar esos códigos.",
    "Could not save this exclusion.": "No se pudo guardar esta exclusión.",
    "Could not save what you sell, please try again": "No se pudo guardar lo que vendes, inténtalo de nuevo",
    "Counting…": "Contando…",
    "Delete “{name}”?": "¿Eliminar «{name}»?",
    "Deleted “{name}”. Your store is being updated.": "«{name}» eliminada. Tu tienda se está actualizando.",
    "Deleting…": "Eliminando…",
    "Distributor SKUs": "SKU de distribuidor",
    "Everything. Your store gets nothing.": "Todo. Tu tienda no recibe nada.",
    "Excludes": "Excluye",
    "Exclusion #{id}": "Exclusión n.º {id}",
    "Exclusion": "Exclusión",
    "Hide the kinds of {name}": "Ocultar los tipos de {name}",
    "How": "Cómo",
    "is": "es",
    "is at least": "es como mínimo",
    "is at most": "es como máximo",
    "is between": "está entre",
    "is less than": "es menor que",
    "Kind of product": "Tipo de producto",
    "Leave out products where": "Dejar fuera los productos cuando",
    "Leaves out {count} product": ["Deja fuera {count} producto", "Deja fuera {count} productos"],
    "Looking up {count} code…": ["Buscando {count} código…", "Buscando {count} códigos…"],
    "Low stock": "Pocas existencias",
    "Matching products": "Productos que cumplen",
    "New exclusion": "Nueva exclusión",
    "No advanced exclusions. Everything the departments above leave on comes in.": "No hay exclusiones avanzadas. Llega todo lo que los departamentos de arriba dejan activado.",
    "None of these codes names a product your distributors carry.": "Ninguno de estos códigos corresponde a un producto de tus distribuidores.",
    "Not found, left off: {codes}": "No encontrados, se quedan fuera: {codes}",
    "Not sold": "No se vende",
    "Nothing pasted yet.": "Todavía no has pegado nada.",
    "Nothing to choose yet: turn on a distributor first.": "Aún no hay nada que elegir: activa primero un distribuidor.",
    "Off": "Desactivada",
    "Older rule": "Regla antigua",
    "Only shows products matching it. Everything else is held back.": "Solo muestra los productos que coinciden. Todo lo demás se retiene.",
    "Only shows products where {conditions}. Everything else is held back.": "Solo muestra los productos donde {conditions}. Todo lo demás se retiene.",
    "Paste UPCs or distributor SKUs. One per line, or separated by commas. A spreadsheet column works too.": "Pega UPC o SKU de distribuidor. Uno por línea, o separados por comas. También sirve una columna de una hoja de cálculo.",
    "Pasted list, {products}": "Lista pegada, {products}",
    "Product types": "Tipos de producto",
    "Products it excludes will go back to your store, unless another exclusion also matches them.": "Los productos que excluye volverán a tu tienda, salvo que otra exclusión también coincida con ellos.",
    "Products it was holding back will start going to your store.": "Los productos que retenía empezarán a ir a tu tienda.",
    "Remove this condition": "Quitar esta condición",
    "Rules for what the departments cannot say: a brand, low stock in one category, a cost, a list of codes. A product that matches any rule stays out.": "Reglas para lo que los departamentos no pueden expresar: una marca, poco stock en una categoría, un costo, una lista de códigos. Un producto que cumple cualquier regla queda fuera.",
    "Save exclusion": "Guardar exclusión",
    "Sell {name}": "Vender {name}",
    "Show the kinds of {name}": "Mostrar los tipos de {name}",
    "Search: {search}": "Búsqueda: {search}",
    "That file could not be read.": "No se pudo leer ese archivo.",
    "Turn all off": "Desactivar todo",
    "Turn all on": "Activar todo",
    "UPCs": "UPC",
    "UPCs or distributor SKUs": "UPC o SKU de distribuidor",
    "Upload a CSV": "Subir un CSV",
    "What do you sell?": "¿Qué vendes?",
    "brand is {names}": "la marca es {names}",
    "category is {names}": "la categoría es {names}",
    "costing {amount}": "con costo de {amount}",
    "costs you {amount}": "te cuesta {amount}",
    "fewer than {count} in stock": "menos de {count} en existencias",
    "kind is {names}": "el tipo es {names}",
    "only from {distributors}": "solo de {distributors}",
    "under {count} in stock": "menos de {count} en existencias",
    "What to check": "Qué comprobar",
    "What to leave out": "Qué dejar fuera",
    "{amount} or less": "{amount} o menos",
    "{amount} or more": "{amount} o más",
    "{codes} and {count} more": "{codes} y {count} más",
    "{count} SKU": ["{count} SKU", "{count} SKU"],
    "{count} distributor SKU": ["{count} SKU de distribuidor", "{count} SKU de distribuidor"],
    "{count} product by UPC": ["{count} producto por UPC", "{count} productos por UPC"],
    "{count} product shown": ["{count} producto mostrado", "{count} productos mostrados"],
    "{count} products go to your store": "{count} productos van a tu tienda",
    "{count} advanced exclusion": ["{count} exclusión avanzada", "{count} exclusiones avanzadas"],
    ", {count} on": [", {count} activada", ", {count} activadas"],
    "No advanced exclusions yet": "Aún no hay exclusiones avanzadas",
    "{count} of {total} products go to your store": "{count} de {total} productos van a tu tienda",
    "Everything your distributors have in stock goes to your store, except what you turn off.": "Todo lo que tus distribuidores tienen en existencia llega a tu tienda, excepto lo que desactives.",
    "{found} of {count} found a product": "{found} de {count} encontraron un producto",
    "{from} to {to}": "de {from} a {to}",
    "{names} or {count} more": "{names} o {count} más",
    "{sold} of {count} product": ["{sold} de {count} producto", "{sold} de {count} productos"],
    "“{name}” is on. Your store is being updated.": "«{name}» está activada. Tu tienda se está actualizando.",
    "“{name}” is off. Your store is being updated.": "«{name}» está desactivada. Tu tienda se está actualizando.",
    "Could not switch that exclusion.": "No se pudo cambiar esa exclusión.",
    "Loading departments…": "Cargando departamentos…",
    "Loading exclusions…": "Cargando exclusiones…",
};
