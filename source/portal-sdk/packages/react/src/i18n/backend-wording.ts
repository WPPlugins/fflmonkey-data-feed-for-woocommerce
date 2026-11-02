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

import { msg, t } from './index';

/* The backend's sentences with no part that varies. */
const FIXED: readonly string[] = [
    msg("1 product has stopped updating."),
    msg("None of your distributors are active"),
    msg("Nothing is updating. Your store still shows the last prices we sent."),
    msg("Updates are paused"),
    msg("Your store keeps what it has. Nothing new arrives until you resume."),
    msg("Your site's scheduled tasks stopped"),
    msg("1 product is priced above MSRP"),
    msg("Your markup takes them past the manufacturer's price."),
    msg("Your first import stopped"),
    msg("1 product"),
    msg("We stopped sending updates"),
    msg("Your site is refusing our updates"),
    msg("Your site answers our updates with a web page"),
    msg("1 update since yesterday reached a page on your site instead of the plugin. A security, cache or maintenance plugin is answering in our plugin's place. Check that it lets our updates through, or reconnect the plugin."),
    msg("1 update since yesterday reached a page on your site instead of the extension. Reconnect the extension so we have its current address."),
    msg("1 update did not reach your store"),
    msg("Those products may show an old price or stock level."),
    msg("your default category"),
    msg("Update login"),
    msg("Connect a distributor"),
    msg("Resume updates"),
    msg("How to fix"),
    msg("See the products"),
    msg("Add your login"),
    msg("Open Settings"),
    msg("Check your connection"),
    msg("Choose categories"),
    msg("FFL Monkey's rules."),
    msg("FFL Monkey's rules, not yet verified."),
];

/* The backend's sentences with the parts that vary as placeholders. */
const TEMPLATES: readonly string[] = [
    msg("Your {name} login stopped working"),
    msg("{count} products have stopped updating."),
    msg("{name} refused the login saved for your store."),
    msg("We have not heard from your store for {count} days. WP-Cron not running is the usual cause."),
    msg("We have not heard from your store for {count} hours. WP-Cron not running is the usual cause."),
    msg("We have not heard from your store for {count} days. Magento's cron not running is the usual cause."),
    msg("We have not heard from your store for {count} hours. Magento's cron not running is the usual cause."),
    msg("{count} products are priced above MSRP"),
    msg("{name} needs your login"),
    msg("You chose {name}, but your login for it is not saved."),
    msg("It stopped at {progress}. Settings says why and how to restart it."),
    msg("{imported} of about {total} products"),
    msg("{count} products"),
    msg("We stopped sending updates after {attempts} failed attempts in a row. Check that your site is online and that no security, cache or maintenance plugin blocks our updates, then reconnect the plugin to resume."),
    msg("We stopped sending updates after {attempts} failed attempts in a row. Check that your site is online and that no security or cache module blocks our updates, then reconnect the extension to resume."),
    msg("1 update was refused with {status} since yesterday. A security plugin is the usual cause."),
    msg("{count} updates were refused with {status} since yesterday. A security plugin is the usual cause."),
    msg("{count} updates since yesterday reached a page on your site instead of the plugin. A security, cache or maintenance plugin is answering in our plugin's place. Check that it lets our updates through, or reconnect the plugin."),
    msg("{count} updates since yesterday reached a page on your site instead of the extension. Reconnect the extension so we have its current address."),
    msg("{count} updates did not reach your store"),
    msg("{name} has no category in your store"),
    msg("{count} departments have no category in your store"),
    msg("Its 1 product is in {where}, until you choose where it goes."),
    msg("Its {count} products are in {where}, until you choose where they go."),
    msg("{names}: 1 product is in {where}, until you choose where it goes."),
    msg("{names}: {count} products are in {where}, until you choose where they go."),
    msg("{name}, your default category"),
    msg("Prohibited in {where}"),
    msg("Needs review in {where}"),
    msg("Prohibited in {where}, needs review in {other}"),
    msg("Prohibited in {where} (unverified)"),
    msg("Needs review in {where} (unverified)"),
    msg("Prohibited in {where}, needs review in {other} (unverified)"),
    msg("{count} states"),
];

type Matcher = { template: string; pattern: RegExp; names: string[] };

/**
 * Turns a template into what recognises its sentence.
 *
 * @param template The sentence, with `{name}` placeholders.
 * @returns The matcher.
 */
function matcherOf(template: string): Matcher {
    const names: string[] = [];
    const source = template
        .split(/(\{[a-z]+\})/)
        .map(piece => {
            const name = /^\{([a-z]+)\}$/.exec(piece)?.[1];
            if (name === undefined) return piece.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            names.push(name);

            return '(.+?)';
        })
        .join('');

    return { template, pattern: new RegExp(`^${source}$`), names };
}

/* Longest first, so a sentence is never taken for a shorter one that starts the same. */
const MATCHERS: readonly Matcher[] = [...TEMPLATES].sort((first, second) => second.length - first.length).map(matcherOf);

/**
 * A sentence the backend sent in English, in the screens' language.
 *
 * Attention items and compliance lines arrive as finished English. A sentence
 * this list does not know stays as it came.
 *
 * @param english The backend's sentence.
 * @returns The sentence in the screens' language.
 */
export function backendWording(english: string): string {
    if (FIXED.includes(english)) return t(english);

    for (const { template, pattern, names } of MATCHERS) {
        const match = pattern.exec(english);
        if (match === null) continue;

        const values = Object.fromEntries(names.map((name, index) => [name, backendWording(match[index + 1])]));

        return t(template, values);
    }

    return english;
}
