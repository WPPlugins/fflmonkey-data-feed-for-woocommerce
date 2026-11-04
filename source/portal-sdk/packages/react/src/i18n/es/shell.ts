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

/* Spanish for the shell strings, by their English. */
export const SHELL: Catalog = {
    "After": "Después",
    "Ammo": "Munición",
    "An only-show rule that matches nothing contributes nothing to what stays visible.": "Una regla de solo mostrar que no coincide con nada no aporta nada a lo que sigue visible.",
    "Here is {count}:": ["Aquí tienes {count}:", "Aquí tienes {count}:"],
    "Hides {matched} of your {total} products.": "Oculta {matched} de tus {total} productos.",
    "It will save, it will be evaluated on every product, and it will never fire. Check its filters.": "Se guardará, se evaluará en cada producto y nunca se aplicará. Revisa sus filtros.",
    "Keeps {matched} of your {total} products visible. {hidden} would stop being published.": "Mantiene visibles {matched} de tus {total} productos. {hidden} dejarían de estar publicados.",
    "Next": "Siguiente",
    "No products to try this on: nothing in your catalogue matches it yet.": "No hay productos con los que probarlo: todavía no coincide nada de tu catálogo.",
    "no wholesale price": "sin precio mayorista",
    "nobody has stock": "nadie tiene existencias",
    "None": "Ninguno",
    "not enabled": "no activado",
    "Not in store": "No está en la tienda",
    "not in your catalogue": "no está en tu catálogo",
    "Nothing changes for any of the {sampled} products we tried.": "No cambia nada en ninguno de los {sampled} productos que probamos.",
    "Nothing to choose from yet": "Todavía no hay nada que elegir",
    "Now": "Ahora",
    "Prev": "Anterior",
    "Prices {matched} of your {total} products.": "Fija el precio de {matched} de tus {total} productos.",
    "Product": "Producto",
    "no picture yet": "aún sin foto",
    "retired": "retirado",
    "That count is an upper bound. This rule also filters on things checked per distributor offer (a wholesale cost band, a MAP requirement or a stock floor), so it will fire on some of those products and not others. The examples below run the real check.": "Ese recuento es un límite superior. Esta regla también filtra por datos que se comprueban en cada oferta de distribuidor (una franja de costo mayorista, un requisito de MAP o un mínimo de existencias), así que se aplicará a algunos de esos productos y a otros no. Los ejemplos de abajo hacen la comprobación real.",
    "This is too broad to count exactly: we stopped at {limit}. The examples below are still real.": "Es demasiado amplia para contarla con exactitud: nos detuvimos en {limit}. Los ejemplos de abajo siguen siendo reales.",
    "This matches nothing.": "No coincide con nada.",
    "We can't narrow this one down: it could apply to any of your {total} products.": "No podemos acotarla: podría aplicarse a cualquiera de tus {total} productos.",
    "We ran out of time after {seconds} seconds and sampled {sampled} products rather than the full pool.": "Se nos acabó el tiempo tras {seconds} segundos y probamos {sampled} productos en lugar de todos.",
    "Working out what this would do…": "Calculando qué haría…",
    "your own stock": "tus propias existencias",
    "your restrictions": "tus restricciones",
    "{changed} of the {sampled} products we tried change.": "{changed} de los {sampled} productos que probamos cambian.",
    "Take the tour": "Ver el recorrido",
    "Skip": "Omitir",
    "{current} of {total}": "{current} de {total}",
    "Your website at a glance: how the import is going, what still needs you, and your sales.": "Tu sitio web de un vistazo: cómo va la importación, lo que aún requiere tu atención y tus ventas.",
    "Everything your distributors offer, at your prices. Products go onto your website by themselves; you do not add them one by one.": "Todo lo que ofrecen tus distribuidores, a tus precios. Los productos entran solos en tu sitio web; no los añades uno por uno.",
    "Who you buy from. Your website only sells what the distributors you connect here have in stock.": "A quién le compras. Tu sitio web solo vende lo que los distribuidores que conectas aquí tienen en existencias.",
    "Your markup. Change it and the prices on your website follow by themselves.": "Tu recargo. Cámbialo y los precios de tu sitio web se ajustan solos.",
    "What you do not want to sell: a brand, a category or a single product.": "Lo que no quieres vender: una marca, una categoría o un solo producto.",
    "Where products go in your website’s menu.": "Dónde van los productos en el menú de tu sitio web.",
    "Each firearm order and its dealer: who answered, what shipped.": "Cada pedido de armas de fuego y su FFL: quién respondió y qué se envió.",
    "Your FFL": "Tu FFL",
    "Your own licence, and whether buyers can collect at your shop.": "Tu propia licencia, y si los compradores pueden recoger en tu tienda.",
    "Appearance": "Apariencia",
    "The words and the colour of the dealer picker at checkout.": "Los textos y el color del selector de FFL en el checkout.",
    "Dealer licences buyers uploaded at checkout, and what became of them.": "Las licencias FFL que los compradores subieron en el checkout, y qué pasó con ellas.",
    "Your subscription and your connection.": "Tu suscripción y tu conexión.",
    "Wording, colour and emails": "Textos, color y correos",
    "Your products live here": "Tus productos están aquí",
    "In WooCommerce’s normal Products list, like any other product. Orders arrive in WooCommerce as usual.": "En la lista normal de Productos de WooCommerce, como cualquier otro producto. Los pedidos llegan a WooCommerce como siempre.",
    "In Magento’s normal Catalog list, like any other product. Orders arrive in Magento as usual.": "En la lista normal de Catálogo de Magento, como cualquier otro producto. Los pedidos llegan a Magento como siempre.",
    "In BigCommerce’s normal Products list, like any other product. Orders arrive in BigCommerce as usual.": "En la lista normal de Productos de BigCommerce, como cualquier otro producto. Los pedidos llegan a BigCommerce como siempre.",
    "Mark your firearms here": "Marca aquí tus armas de fuego",
    "A product needs a dealer once it is marked. Tick Requires FFL transfer on each firearm’s product page, or use Data Feed, which marks them for you.": "Un producto necesita un FFL en cuanto está marcado. Marca Requires FFL transfer en la página de cada arma de fuego, o usa Data Feed, que las marca por ti.",
    "A product needs a dealer once it is marked. Turn on Ships to a licensed dealer (FFL) on each firearm’s product page, or use Data Feed, which marks them for you.": "Un producto necesita un FFL en cuanto está marcado. Activa Ships to a licensed dealer (FFL) en la página de cada arma de fuego, o usa Data Feed, que las marca por ti.",
    "A product needs a dealer once it is marked. Add the custom field FFL Required with the value Yes to each firearm, or use Data Feed, which marks them for you.": "Un producto necesita un FFL en cuanto está marcado. Añade a cada arma de fuego el campo personalizado FFL Required con el valor Yes, o usa Data Feed, que las marca por ti.",
};
