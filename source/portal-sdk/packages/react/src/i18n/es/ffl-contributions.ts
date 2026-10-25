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

/* Spanish for the ffl-contributions strings, by their English. */
export const FFL_CONTRIBUTIONS: Catalog = {
    "A matched licence is on file with your store: at checkout, buyers see \"FFL on file\" on that dealer. Licences buyers upload at checkout stay on their orders.": "Una licencia que coincide queda en archivo con tu tienda: al finalizar la compra, los compradores ven \"FFL on file\" en ese comerciante. Las licencias que suben los compradores al finalizar la compra se quedan en sus pedidos.",
    "All": "Todas",
    "ATF's record has another name: {name}.": "El registro de la ATF tiene otro nombre: {name}.",
    "ATF's record of this dealer's licence is not current.": "El registro de la ATF de la licencia de este comerciante no está vigente.",
    "ATF's record has another ZIP: {zip}.": "El registro de la ATF tiene otro código postal: {zip}.",
    "Being checked": "En revisión",
    "Being checked by FFL Monkey": "En revisión por FFL Monkey",
    "Could not read": "No se pudo leer",
    "Could not read {parts} clearly.": "No se pudo leer con claridad {parts}.",
    "Dealer": "Comerciante",
    "Dealer licences": "Licencias de comerciantes FFL",
    "Document": "Documento",
    "Drop licence and SOT stamp files here, or a whole folder": "Suelta aquí los archivos de licencias y sellos SOT, o una carpeta entera",
    "Expired {date}": "Venció el {date}",
    "Expires": "Vence",
    "Failed to load contributions.": "No se pudieron cargar las licencias subidas.",
    "FFL licence": "Licencia FFL",
    "FFL Monkey could not be reached.": "No se pudo contactar con FFL Monkey.",
    "FFL Monkey could not take it.": "FFL Monkey no pudo recibirlo.",
    "Licence number": "Número de licencia",
    "Licences and SOT stamps of dealers you have worked with, as many as you have. FFL Monkey reads each one and matches it to ATF's list of licensees.": "Licencias y sellos SOT de los comerciantes con los que has trabajado, todos los que tengas. FFL Monkey lee cada uno y lo compara con la lista de licenciatarios de la ATF.",
    "Loading contributions…": "Cargando las licencias subidas…",
    "Location": "Ubicación",
    "No dealer licences uploaded yet. Drop the licences and SOT stamps you have collected above.": "Todavía no se ha subido ninguna licencia de comerciante. Suelta arriba las licencias y los sellos SOT que hayas reunido.",
    "No documents here.": "No hay documentos aquí.",
    "Not sent": "No enviado",
    "On file": "En archivo",
    "Only PDF, PNG, JPG and WEBP files are read.": "Solo se leen archivos PDF, PNG, JPG y WEBP.",
    "Only PDF, PNG, JPG and WEBP files up to 10 MB are read.": "Solo se leen archivos PDF, PNG, JPG y WEBP de hasta 10 MB.",
    "Part of it could not be read clearly.": "Una parte no se pudo leer con claridad.",
    "PDF, PNG, JPG or WEBP, one document per file, up to 10 MB each.": "PDF, PNG, JPG o WEBP, un documento por archivo, hasta 10 MB cada uno.",
    "Reading and checking against ATF's list": "Leyendo y comprobando con la lista de la ATF",
    "Reading {count} file: {read} read.": ["Leyendo {count} archivo: {read} leído.", "Leyendo {count} archivos: {read} leídos."],
    "Refused by FFL Monkey": "Rechazado por FFL Monkey",
    "Search dealer licences": "Buscar licencias de comerciantes",
    "Search dealer, number or city": "Buscar comerciante, número o ciudad",
    "Sending {count} file: {sent} sent.": ["Enviando {count} archivo: {sent} enviado.", "Enviando {count} archivos: {sent} enviados."],
    "Skipped": "Omitido",
    "SOT stamp": "Sello SOT",
    "Status": "Estado",
    "the address": "la dirección",
    "the expiry date": "la fecha de vencimiento",
    "the licence number": "el número de licencia",
    "The stamp is for the tax year ending June 30, {year}; the year in force ends June 30, {current}.": "El sello es del año fiscal que termina el 30 de junio de {year}; el año vigente termina el 30 de junio de {current}.",
    "The licence number is not on ATF's list.": "El número de licencia no está en la lista de la ATF.",
    "the name": "el nombre",
    "The reading failed. Send it again.": "La lectura falló. Vuelve a enviarlo.",
    "the SOT class": "la clase SOT",
    "the tax year": "el año fiscal",
    "This file is not a licence or an SOT stamp.": "Este archivo no es una licencia ni un sello SOT.",
    "Today's reading limit was reached, so it is read tomorrow.": "Se alcanzó el límite de lecturas de hoy, así que se lee mañana.",
    "Uploaded": "Subido",
    "Waiting to be read": "En espera de lectura",
    "Waiting to send": "En espera de envío",
    "You sent this file before, on {date}.": "Ya enviaste este archivo el {date}.",
    "Your store has sent the most files FFL Monkey reads in a day. Send the rest tomorrow.": "Tu tienda ya envió el máximo de archivos que FFL Monkey lee en un día. Envía el resto mañana.",
    "{count} being checked by FFL Monkey": "en revisión por FFL Monkey: {count}",
    "{count} could not be read": "sin poder leerse: {count}",
    "{count} file read": ["{count} archivo leído", "{count} archivos leídos"],
    "{count} on file": "en archivo: {count}",
    "{count} refused": "rechazados: {count}",
    "{count} was not sent.": ["{count} no se envió.", "{count} no se enviaron."],
    "{count} was sent before, so it was skipped.": ["{count} ya se había enviado, así que se omitió.", "{count} ya se habían enviado, así que se omitieron."],
};
