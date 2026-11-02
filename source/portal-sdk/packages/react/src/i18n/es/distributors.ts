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

/* Spanish for the distributors strings, by their English. */
export const DISTRIBUTORS: Catalog = {
    "Checking your details with {name}": "Comprobando tus datos con {name}",
    "Connect the distributors you actually buy from below. Your catalogue builds itself from there.": "Conecta abajo los distribuidores a los que realmente les compras. Tu catálogo se forma solo a partir de ahí.",
    "Connected to {name}": "Conectado a {name}",
    "Connecting": "Conectando",
    "Could not connect.": "No se pudo conectar.",
    "Disconnect {name}": "Desconectar {name}",
    "Disconnect {name}?": "¿Desconectar {name}?",
    "Disconnecting…": "Desconectando…",
    "Failed to load distributors.": "No se pudieron cargar los distribuidores.",
    "Fill in every field for {name}.": "Rellena todos los campos de {name}.",
    "Hide": "Ocultar",
    "How to find your Sports South account number, username and password": "Cómo encontrar tu número de cuenta, usuario y contraseña de Sports South",
    "How to get Kinsey's FTP access": "Cómo obtener el acceso FTP de Kinsey's",
    "How to get RSR Group FTP access": "Cómo obtener el acceso FTP de RSR Group",
    "How to get Zanders FTP access": "Cómo obtener el acceso FTP de Zanders",
    "How to get your Amchar connection key": "Cómo obtener tu clave de conexión de Amchar",
    "How to get your Davidson's dealer login": "Cómo obtener tu acceso de comerciante de Davidson's",
    "How to get your Lipsey's dealer login and API access": "Cómo obtener tu acceso de comerciante y a la API de Lipsey's",
    "How to get your Orion Wholesale connection key": "Cómo obtener tu clave de conexión de Orion Wholesale",
    "How to open a Chattanooga Shooting Supplies dealer account and find your SID and token": "Cómo abrir una cuenta de comerciante de Chattanooga Shooting Supplies y encontrar tu SID y tu token",
    "Loading distributors…": "Cargando los distribuidores…",
    "Needs credentials": "Necesita credenciales",
    "No distributors are connected yet, so your store is receiving nothing.": "Todavía no hay distribuidores conectados, así que tu tienda no recibe nada.",
    "No distributors match “{search}”.": "Ningún distribuidor coincide con «{search}».",
    "Not connected": "Sin conectar",
    "Not verified": "Sin verificar",
    "Products only {name} carries are set to draft in your store, not deleted, and come back if you connect it again. The account details you saved for {name} are deleted.": "Los productos que solo ofrece {name} pasan a borrador en tu tienda, no se eliminan, y vuelven si lo conectas de nuevo. Los datos de cuenta que guardaste para {name} se eliminan.",
    "Replace the {name} login we hold for your store.": "Sustituye el acceso de {name} que guardamos para tu tienda.",
    "Saved for {name}": "Guardado para {name}",
    "Search distributors": "Buscar distribuidores",
    "Show": "Mostrar",
    "Sign in with your own {name} dealer account.": "Inicia sesión con tu propia cuenta de comerciante de {name}.",
    "Signing in to their system. This usually takes a few seconds.": "Iniciando sesión en su sistema. Suele llevar unos segundos.",
    "Still waiting for them to answer. This can take up to 15 seconds.": "Todavía esperando su respuesta. Puede llevar hasta 15 segundos.",
    "The distributors you buy from. Connect each one with your own account details; nothing syncs into your store until at least one is connected, and we source each product from whichever connected distributor is cheapest.": "Los distribuidores a los que les compras. Conecta cada uno con tus propios datos de cuenta; no se sincroniza nada en tu tienda hasta que al menos uno esté conectado, y obtenemos cada producto del distribuidor conectado que sea más barato.",
    "They accepted your login. Their products will start arriving in your store shortly.": "Aceptaron tu acceso. Sus productos empezarán a llegar a tu tienda en breve.",
    "Update": "Actualizar",
    "We cannot check this login automatically, so make sure it is right.": "No podemos comprobar este acceso automáticamente, así que asegúrate de que es correcto.",
    "We do not yet know which credentials {name} expects. Please contact support.": "Todavía no sabemos qué credenciales necesita {name}. Contacta con soporte.",
    "{name} connected. We cannot check {name} logins automatically, so make sure these details are right.": "{name} conectado. No podemos comprobar los accesos de {name} automáticamente, así que asegúrate de que estos datos son correctos.",
    "{name} connected.": "{name} conectado.",
    "{name} disconnected. No distributors are connected, so nothing will sync into your store.": "{name} desconectado. No hay ningún distribuidor conectado, así que no se sincronizará nada en tu tienda.",
    "{name} disconnected.": "{name} desconectado.",
    "Choose a distributor first": "Primero elige un distribuidor",
    "Your categories come from what your distributors carry. Once one is on, this page works in three steps.": "Tus categorías salen de lo que llevan tus distribuidores. En cuanto haya uno activo, esta página funciona en tres pasos.",
    "The places you chose before are kept, and used once a distributor is on.": "Los lugares que elegiste antes se conservan y se usan en cuanto haya un distribuidor activo.",
    "Pricing rules set the price of what your distributors carry. Once one is on, this page works in three steps.": "Las reglas de precios fijan el precio de lo que llevan tus distribuidores. En cuanto haya uno activo, esta página funciona en tres pasos.",
    "Your store-wide pricing and your {count} rule are kept, and used once a distributor is on.": ["Tu precio general y tu {count} regla se conservan y se usan en cuanto haya un distribuidor activo.", "Tu precio general y tus {count} reglas se conservan y se usan en cuanto haya un distribuidor activo."],
    "Exclusions decide which of your distributors' products reach your store. Once one is on, this page works in three steps.": "Las exclusiones deciden qué productos de tus distribuidores llegan a tu tienda. En cuanto haya uno activo, esta página funciona en tres pasos.",
    "Your {count} advanced exclusion is kept, and used once a distributor is on.": ["Tu {count} exclusión avanzada se conserva y se usa en cuanto haya un distribuidor activo.", "Tus {count} exclusiones avanzadas se conservan y se usan en cuanto haya un distribuidor activo."],
    "Your product feed lists what your distributors carry, at your prices. Once one is on, it fills by itself.": "Tu feed de productos muestra lo que llevan tus distribuidores, a tus precios. En cuanto haya uno activo, se llena solo.",
    "Choose a distributor.": "Elige un distribuidor.",
    "The departments it carries are listed here.": "Aquí se listan los departamentos que lleva.",
    "Choose how your categories are laid out.": "Elige cómo se organizan tus categorías.",
    "Keep your own, add ours beside them, or replace yours with ours, and how many levels deep.": "Conserva las tuyas, añade las nuestras junto a ellas o sustituye las tuyas por las nuestras, y con cuántos niveles.",
    "Check where each department goes, then Save.": "Revisa dónde va cada departamento y pulsa Guardar.",
    "Its products are filed there in your store, and you can change any place later.": "Sus productos se colocan ahí en tu tienda, y puedes cambiar cualquier lugar más tarde.",
    "Your prices start from what it charges you, its MSRP or its MAP.": "Tus precios parten de lo que te cobra, de su MSRP o de su MAP.",
    "Set your default margin.": "Fija tu margen por defecto.",
    "Products no rule names sell at your cost plus this margin.": "Los productos que ninguna regla nombra se venden a tu costo más este margen.",
    "Add rules for the exceptions.": "Añade reglas para las excepciones.",
    "A category, a brand or a cost band at its own price. The first rule from the top that fits prices it.": "Una categoría, una marca o un tramo de costo a su propio precio. Le pone precio la primera regla, de arriba abajo, que encaja.",
    "Everything it has in stock comes to your store.": "Todo lo que tiene en existencia llega a tu tienda.",
    "Turn off the departments you do not sell.": "Desactiva los departamentos que no vendes.",
    "Each department your distributors carry gets a switch here.": "Cada departamento que llevan tus distribuidores tiene aquí su interruptor.",
    "Leave out the rest by rule.": "Deja fuera el resto con reglas.",
    "One brand, low stock, a cost, or a list of UPCs or SKUs.": "Una marca, pocas existencias, un costo o una lista de UPC o SKU.",
    "Its products appear here after its first sync.": "Sus productos aparecen aquí después de su primera sincronización.",
    "See each product at your price.": "Ve cada producto a tu precio.",
    "With your cost, its stock, and whether it is in your store.": "Con tu costo, sus existencias y si está en tu tienda.",
    "Open one to see why.": "Abre uno para ver por qué.",
    "Where it comes from, which rule priced it, and what changed.": "De dónde viene, qué regla le puso precio y qué cambió.",
};
