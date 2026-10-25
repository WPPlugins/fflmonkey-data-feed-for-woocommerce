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

/* Spanish for the category-mappings strings, by their English. */
export const CATEGORY_MAPPINGS: Catalog = {
    "A full set": "Un juego completo",
    "Add FFL Monkey’s": "Añadir las de FFL Monkey",
    "Also a subcategory for each kind, like Rifles › Bolt-Action.": "También una subcategoría para cada tipo, como Rifles › Bolt-Action.",
    "Category name": "Nombre de la categoría",
    "Change my answers": "Cambiar mis respuestas",
    "Choose a category…": "Elige una categoría…",
    "Could not load the category tree. Reload the page to try again.": "No se pudo cargar el árbol de categorías. Vuelve a cargar la página para intentarlo de nuevo.",
    "Create category": "Crear categoría",
    "Create “{name}”": "Crear «{name}»",
    "Deciding where {count} product goes": ["Decidiendo dónde va {count} producto", "Decidiendo dónde van {count} productos"],
    "Everything goes into the closest of yours.": "Todo va a la más parecida de las tuyas.",
    "Finding the closest fit for the rest": "Buscando la opción más parecida para el resto",
    "for products none of yours fits": "para productos que no encajan en ninguna de las tuyas",
    "Generating your category proposal…": "Generando tu propuesta de categorías…",
    "Generating…": "Generando…",
    "Hide what is under {name}": "Ocultar lo que hay dentro de {name}",
    "how many levels of ours": "cuántos niveles de las nuestras",
    "How should your categories be set up?": "¿Cómo quieres organizar tus categorías?",
    "I have backed up my store myself.": "He hecho yo mismo una copia de seguridad de mi tienda.",
    "I understand these are removed when I save.": "Entiendo que esto se elimina cuando guardo.",
    "It is made with this name when you save.": "Se crea con este nombre cuando guardas.",
    "Keep mine": "Conservar las mías",
    "Keep them": "Conservarlos",
    "Loading categories…": "Cargando las categorías…",
    "Made in {platform} when you save. {name} goes into it.": "Se crea en {platform} cuando guardas. {name} va dentro.",
    "Matching the {count} department you sell": ["Emparejando el {count} departamento que vendes", "Emparejando los {count} departamentos que vendes"],
    "Menu depth": "Profundidad del menú",
    "Moved to the WordPress trash, where WordPress keeps them for 30 days. We don’t back them up: make your own backup first.": "Van a la papelera de WordPress, donde WordPress los guarda 30 días. No hacemos copia de seguridad: haz tu propia copia antes.",
    "Disabled: they stay in Magento, off your storefront, until you enable them. We don’t back them up: make your own backup first.": "Se desactivan: siguen en Magento, fuera de tu tienda, hasta que los actives. No hacemos copia de seguridad: haz tu propia copia antes.",
    "{count} of your products is disabled: it stays in Magento, off your storefront.": ["{count} de tus productos se desactiva: sigue en Magento, fuera de tu tienda.", "{count} de tus productos se desactivan: siguen en Magento, fuera de tu tienda."],
    "Your {count} category is deleted for good, unless it holds FFL Monkey’s categories. Magento has no trash for categories.": ["Tu {count} categoría se elimina para siempre, salvo que contenga categorías de FFL Monkey. Magento no tiene papelera para categorías.", "Tus {count} categorías se eliminan para siempre, salvo las que contengan categorías de FFL Monkey. Magento no tiene papelera para categorías."],
    "New": "Nueva",
    "New categories": "Categorías nuevas",
    "New category in your store": "Nueva categoría en tu tienda",
    "No category has that name.": "Ninguna categoría tiene ese nombre.",
    "One level": "Un nivel",
    "One mapping refers to a category that no longer exists: {slugs}. They are kept rather than deleted, and no longer do anything.": ["Una asignación apunta a una categoría que ya no existe: {slugs}. Se conserva en lugar de eliminarse, y ya no hace nada.", "{count} asignaciones apuntan a una categoría que ya no existe: {slugs}. Se conservan en lugar de eliminarse, y ya no hacen nada."],
    "Only for products none of yours suits.": "Solo para productos que no encajan en ninguna de las tuyas.",
    "Our AI is matching what you sell to your categories. You can change any of it before you save.": "Nuestra IA está emparejando lo que vendes con tus categorías. Puedes cambiar cualquier cosa antes de guardar.",
    "Our AI is not available right now, so this proposal matches names. Change any of it before you save.": "Nuestra IA no está disponible ahora mismo, así que esta propuesta empareja por nombre. Cambia lo que quieras antes de guardar.",
    "Parent category": "Categoría superior",
    "Preview my categories": "Ver mis categorías",
    "Products": "Productos",
    "Proposing new categories": "Proponiendo categorías nuevas",
    "Reading your {count} category": ["Leyendo tu {count} categoría", "Leyendo tus {count} categorías"],
    "Remove them": "Eliminarlos",
    "Rename new category": "Cambiar el nombre de la categoría nueva",
    "Rename {name}": "Cambiar el nombre de {name}",
    "Replace with FFL Monkey’s": "Sustituir por las de FFL Monkey",
    "Same as {name}": "Igual que {name}",
    "Save name": "Guardar nombre",
    "Show what is under {name}": "Mostrar lo que hay dentro de {name}",
    "They stay as they are.": "Se quedan como están.",
    "Three levels": "Tres niveles",
    "Top level": "Nivel superior",
    "Two levels": "Dos niveles",
    "We add our categories next to yours.": "Añadimos nuestras categorías junto a las tuyas.",
    "We don’t back up your store. Make your own backup before you save, with your host or a backup plugin.": "No hacemos copias de seguridad de tu tienda. Haz tu propia copia antes de guardar, con tu proveedor de alojamiento o un plugin de copias.",
    "We file our products into your categories.": "Colocamos nuestros productos en tus categorías.",
    "What we import": "Lo que importamos",
    "What you set up before is kept, and used once a distributor is on.": "Lo que configuraste antes se conserva y se usa en cuanto actives un distribuidor.",
    "When you save": "Cuando guardes",
    "Where each department you sell goes in your store. Change any of it, then save.": "Dónde va en tu tienda cada departamento que vendes. Cambia lo que quieras y guarda.",
    "Where each department you sell goes, with {count} new category. Change any of it, then save.": ["Dónde va cada departamento que vendes, con {count} categoría nueva. Cambia lo que quieras y guarda.", "Dónde va cada departamento que vendes, con {count} categorías nuevas. Cambia lo que quieras y guarda."],
    "Where nothing fits": "Donde nada encaje",
    "Where your products go": "Dónde van tus productos",
    "Where {name} goes": "Dónde va {name}",
    "Writing up the proposal": "Redactando la propuesta",
    "Your categories": "Tus categorías",
    "Your category proposal": "Tu propuesta de categorías",
    "Your changes could not be saved. Please try again.": "No se pudieron guardar tus cambios. Inténtalo de nuevo.",
    "Your own products": "Tus propios productos",
    "Your own products in them move to {name}.": "Tus propios productos que estén en ellas pasan a {name}.",
    "Your store has more categories than we can list, so some of them are missing from the list you choose from.": "Tu tienda tiene más categorías de las que podemos mostrar, así que faltan algunas en la lista para elegir.",
    "or": "o",
    "Your store has no categories of its own, so FFL Monkey’s categories are made as your products arrive.": "Tu tienda no tiene categorías propias, así que las categorías de FFL Monkey se crean a medida que llegan tus productos.",
    "Your store has not sent us its categories yet. Update the Data Feed plugin, then save again.": "Tu tienda todavía no nos ha enviado sus categorías. Actualiza el plugin Data Feed y vuelve a guardar.",
    "One of the categories you chose is no longer in your store. Reload this page to see your categories as they are now, then choose again.": "Una de las categorías que elegiste ya no está en tu tienda. Vuelve a cargar esta página para ver tus categorías como están ahora, y elige de nuevo.",
    "One of our categories changed while you were choosing. Reload this page and save again.": "Una de nuestras categorías cambió mientras elegías. Vuelve a cargar esta página y guarda de nuevo.",
    "Your {count} category is deleted for good. WordPress has no trash for categories.": ["Tu {count} categoría se elimina para siempre. WordPress no tiene papelera para categorías.", "Tus {count} categorías se eliminan para siempre. WordPress no tiene papelera para categorías."],
    "Yours are deleted for good. We don’t back them up: make your own backup first.": "Las tuyas se eliminan para siempre. No hacemos copia de seguridad: haz tu propia copia antes.",
    "your default category": "tu categoría predeterminada",
    "{name} has no category in your store yet. Its products go to {place} until you choose one.": ["{name} todavía no tiene categoría en tu tienda. Sus productos van a {place} hasta que elijas una.", "{count} departamentos todavía no tienen categoría en tu tienda: {names}. Sus productos van a {place} hasta que elijas dónde van."],
    "{count} category, like {example}.": ["{count} categoría, como {example}.", "{count} categorías, como {example}."],
    "{count} in your store today": ["{count} en tu tienda hoy", "{count} en tu tienda hoy"],
    "{count} of your products goes to the WordPress trash, where WordPress keeps it for 30 days.": ["{count} de tus productos va a la papelera de WordPress, donde WordPress lo guarda 30 días.", "{count} de tus productos van a la papelera de WordPress, donde WordPress los guarda 30 días."],
    "{count} you added yourself": ["{count} que añadiste tú", "{count} que añadiste tú"],
    "Find a category…": "Buscar una categoría…",
    "Find a category": "Buscar una categoría",
    "No department or kind matches “{query}”.": "Ningún departamento ni tipo coincide con «{query}».",
};
