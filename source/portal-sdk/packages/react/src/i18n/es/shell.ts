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
};
