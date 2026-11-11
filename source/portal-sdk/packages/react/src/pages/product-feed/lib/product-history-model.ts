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

import { dateLocale, msg, t } from '../../../i18n/index';
import { roundingWords } from '../../../lib/price-rounding';
import type {
    CatalogChange,
    HiddenReason,
    HistoryEntry,
    HistorySetting,
    HistorySource,
    OfferState,
    StoreChangeReason,
    StoreState,
} from '../api';

/** One line of the log as the page shows it. */
export type HistoryLine = { key: string; when: string; what: string; why: string | null };

const REASONS: Record<StoreChangeReason, string | null> = {
    default_margin: msg('You changed your markup.'),
    price_rounding: msg('You changed your price rounding.'),
    map_floor: msg('You changed your MAP floor setting.'),
    keep_out_of_stock: msg('You changed whether products nobody has in stock stay in your store.'),
    drop_ship_only: msg('You changed whether you sell only what a distributor will drop-ship.'),
    settings: msg('You changed your settings.'),
    pricing_rules: msg('You changed your pricing rules.'),
    exclusions: msg('You changed your exclusions.'),
    distributors: msg('You changed your distributors.'),
    licence_activated: msg('Your licence was activated.'),
    in_house_inventory: msg('Your in-house inventory changed.'),
    distributor_feed: msg("A distributor's cost or stock changed."),
    distributor_listed: msg('A distributor started carrying it.'),
    distributor_dropped: msg('A distributor stopped carrying it.'),
    picture_arrived: msg('Its picture arrived.'),
    picture_lost: msg('It lost its picture.'),
    updates_resumed: msg('Your updates were resumed.'),
    other: null,
};

/** Why a product is out of the store as the log words it: the backend's reasons, and one the log reads off the cause. */
type HiddenWords = HiddenReason | 'not_drop_shippable';

const WHY_HIDDEN: Record<HiddenWords, string> = {
    no_offers: msg('none of your distributors had it in stock'),
    not_drop_shippable: msg('no distributor will drop-ship it'),
    restricted: msg('your exclusions held it back'),
    no_price: msg('a distributor sent it with no price'),
    not_published: msg('it was retired from the catalog'),
    no_image: msg('it had no picture yet'),
};

const VALUE_CHANGES: Record<string, string> = {
    category: msg('moved it to {value}'),
    manufacturer: msg('set its manufacturer to {value}'),
    product_class: msg('set its product class to {value}'),
    model_number: msg('set the MPN to {value}'),
    condition: msg('set its condition to {value}'),
};

const FIELDS: Record<string, string> = {
    title: msg('title'),
    description: msg('description'),
    category: msg('category'),
    manufacturer: msg('manufacturer'),
    product_class: msg('product class'),
    model_number: msg('MPN'),
    condition: msg('condition'),
};

const OFFER_FIELDS: { key: keyof OfferState; label: string }[] = [
    { key: 'cost', label: msg('cost') },
    { key: 'map', label: msg('MAP') },
    { key: 'msrp', label: msg('MSRP') },
    { key: 'stock', label: msg('stock') },
];

/**
 * The log's lines, newest first, in the merchant's words.
 *
 * @param entries The history's entries, newest first; anything that is not an entry is skipped.
 * @returns One line per entry.
 */
export function historyLines(entries: unknown): HistoryLine[] {
    if (!Array.isArray(entries)) return [];

    return entries.filter(isEntry).map((entry, index) => ({
        key: `${entry.kind}-${entry.at}-${index}`,
        when: whenOf(entry.at),
        what: whatOf(entry),
        why: entry.kind === 'store' ? reasonOf(entry.reason, entry.setting ?? null) : null,
    }));
}

/**
 * When an entry happened, as a date and a time of day.
 *
 * @param isoTimestamp The entry's time.
 * @returns The date and time, or an empty string for an unreadable time.
 */
export function whenOf(isoTimestamp: string): string {
    const date = new Date(isoTimestamp);
    if (Number.isNaN(date.getTime())) return '';

    return new Intl.DateTimeFormat(dateLocale(), {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);
}

/**
 * The sentence that says why the store's price was worked out again, with the setting's new value where it was kept.
 *
 * @param reason The reason the backend names.
 * @param setting The setting the recompute ran for and its value, or null where none was kept.
 * @returns The sentence, or null when there is none to give.
 */
export function reasonOf(reason: StoreChangeReason, setting: HistorySetting | null = null): string | null {
    const withValue = setting === null ? null : settingSentence(setting);
    if (withValue !== null) return withValue;

    const sentence = REASONS[reason] ?? null;

    return sentence === null ? null : t(sentence);
}

/**
 * What the merchant set a price setting to, as a sentence.
 *
 * @param setting The setting and its value.
 * @returns The sentence, or null for a setting the log does not word.
 */
function settingSentence(setting: HistorySetting): string | null {
    switch (setting.key) {
        case 'keep_out_of_stock':
            return setting.value === true
                ? t('You chose to keep products nobody has in stock.')
                : t('You chose to take products nobody has in stock out of your store.');
        case 'drop_ship_only':
            return setting.value === true
                ? t('You chose to sell only what a distributor will drop-ship.')
                : t('You chose to sell products whether or not a distributor will drop-ship them.');
        case 'enforce_map_floor':
            return setting.value === false ? t('You turned your MAP floor off.') : t('You turned your MAP floor on.');
        case 'default_margin':
            return typeof setting.value === 'string' && setting.value !== ''
                ? t('You changed your markup to {margin}%.', { margin: setting.value })
                : t('You removed your markup.');
        case 'price_rounding':
            return t('You changed your price rounding: {rounding}.', { rounding: roundingWords(setting.value) });
        default:
            return null;
    }
}

/**
 * What happened, for any kind of entry.
 *
 * @param entry The entry.
 * @returns The sentence.
 */
function whatOf(entry: HistoryEntry): string {
    switch (entry.kind) {
        case 'store':
            return storeWhat(entry, entry.previous, hiddenWordsOf(entry.why_hidden ?? null, entry.reason));
        case 'distributor':
            return distributorWhat(entry.distributor.name, entry, entry.previous);
        case 'catalog_edit':
            return catalogWhat(entry.fields, entry.changes ?? []);
        case 'added':
        default:
            return t('Added to the FFL Monkey catalog.');
    }
}

/**
 * Why a store line's product is out of the store, in the log's words: no offers reads as "no distributor will
 * drop-ship it" when the merchant's choice to sell only drop-ship took it out.
 *
 * @param whyHidden Why the backend says it is out of the store, where that was kept.
 * @param reason Why the store's price was worked out again.
 * @returns The words' key, or null when none was kept.
 */
export function hiddenWordsOf(whyHidden: HiddenReason | null, reason: StoreChangeReason): HiddenWords | null {
    return whyHidden === 'no_offers' && reason === 'drop_ship_only' ? 'not_drop_shippable' : whyHidden;
}

/**
 * What changed in the store: in or out of it first, then the price, the source, the stock.
 *
 * @param now The state after the change.
 * @param before The state before it, or null when the history holds none.
 * @param whyHidden Why it is out of the store, where that was kept.
 * @returns The sentence.
 */
export function storeWhat(now: StoreState, before: StoreState | null, whyHidden: HiddenWords | null = null): string {
    const price = money(now.price);
    const source = sourceName(now.source);

    if (!now.in_store) {
        const isLeaving = before !== null && before.in_store;
        const why = whyHidden === null ? null : WHY_HIDDEN[whyHidden] ?? null;
        if (why === null) return isLeaving ? t('Taken out of your store.') : t('Not in your store.');

        return isLeaving ? t('Taken out of your store: {why}.', { why: t(why) }) : t('Not in your store: {why}.', { why: t(why) });
    }

    if (before === null || !before.in_store) {
        const isBack = before !== null;
        if (source === null) return isBack ? t('Back in your store at {price}.', { price }) : t('In your store at {price}.', { price });

        return oneFullStop(isBack
            ? t('Back in your store at {price}, from {source}.', { price, source })
            : t('In your store at {price}, from {source}.', { price, source }));
    }

    if (now.price !== before.price) {
        return t('Your price went from {from} to {to}.', { from: money(before.price), to: price });
    }

    if (source !== null && source !== sourceName(before.source)) {
        return t('Now from {source}, at {price}.', { source, price });
    }

    if (now.stock !== before.stock) {
        return t('Stock in your store went from {from} to {to}.', { from: String(before.stock), to: String(now.stock) });
    }

    return t('Your price was worked out again: {price}.', { price });
}

/**
 * What FFL Monkey changed: the fields it rewrote, then each value it set that a line can say.
 *
 * @param fields Every field the write changed.
 * @param changes The new values the backend sends, none from an older backend.
 * @returns The sentence.
 */
export function catalogWhat(fields: string[], changes: CatalogChange[]): string {
    const said = changes.filter(change => change.value !== null && VALUE_CHANGES[change.field] !== undefined);

    if (said.length === 0) return t('FFL Monkey changed its {fields}.', { fields: listOf(inFieldOrder(fields).map(fieldName)) });

    const saidFields = new Set(said.map(change => change.field));
    const rewritten = inFieldOrder(fields.filter(field => !saidFields.has(field)));
    const parts = [
        ...(rewritten.length > 0 ? [t('rewrote its {fields}', { fields: listOf(rewritten.map(fieldName)) })] : []),
        ...inFieldOrder([...saidFields]).map(field => {
            const change = said.find(item => item.field === field) as CatalogChange;

            return t(VALUE_CHANGES[field], { value: change.value ?? '' });
        }),
    ];

    return t('FFL Monkey {changes}.', { changes: listOf(parts) });
}

/**
 * What a distributor sent: its first offer, or what moved since its last one.
 *
 * @param distributor The distributor's name.
 * @param now What it sent.
 * @param before What it sent before, or null for its first offer.
 * @returns The sentence.
 */
export function distributorWhat(distributor: string, now: OfferState, before: OfferState | null): string {
    if (before === null) {
        const facts = [
            ...(now.cost !== null ? [t('cost {amount}', { amount: money(now.cost) })] : []),
            ...(now.map !== null ? [t('MAP {amount}', { amount: money(now.map) })] : []),
            ...(now.msrp !== null ? [t('MSRP {amount}', { amount: money(now.msrp) })] : []),
            now.stock > 0 ? t('{count} in stock', { count: String(now.stock) }) : t('no stock'),
        ];

        return t('{distributor} started carrying it: {facts}.', { distributor, facts: facts.join(', ') });
    }

    const changes = OFFER_FIELDS.filter(({ key }) => now[key] !== before[key]).map(({ key, label }) =>
        t('{field} went from {from} to {to}', { field: t(label), from: offerValue(key, before[key]), to: offerValue(key, now[key]) }),
    );

    if (changes.length === 0) return t('{distributor} sent its offer again.', { distributor });

    return t('{distributor} {changes}.', { distributor, changes: listOf(changes) });
}

/**
 * A field's value as the log says it: money with its sign, stock as a number, nothing as "none".
 *
 * @param key The field.
 * @param value Its value.
 * @returns The words.
 */
function offerValue(key: keyof OfferState, value: string | number | null): string {
    if (value === null) return t('none');

    return key === 'stock' ? String(value) : money(String(value));
}

/**
 * A sentence ending in a name that ends in a full stop ("Lipsey's Inc."), with one full stop, not two.
 *
 * @param sentence The sentence.
 * @returns The sentence with a single full stop at its end.
 */
function oneFullStop(sentence: string): string {
    return sentence.replace(/\.\.$/, '.');
}

/**
 * A price with its dollar sign, or "none".
 *
 * @param value The price, as a decimal string.
 * @returns The words.
 */
function money(value: string | null): string {
    return value === null ? t('none') : `$${value}`;
}

/**
 * Who a store's price came from.
 *
 * @param source The source, or null.
 * @returns The distributor's name, "your own stock", or null for none.
 */
function sourceName(source: HistorySource | null): string | null {
    if (source === null) return null;

    return source.kind === 'in_house' ? t('your own stock') : (source.name ?? source.slug);
}

/**
 * A field of the product, as the merchant calls it.
 *
 * @param field The backend's field name.
 * @returns The word.
 */
function fieldName(field: string): string {
    const known = FIELDS[field];

    return known ? t(known) : field.replace(/_/g, ' ');
}

/**
 * The fields in the order a product page shows them, then any others by name.
 *
 * @param fields The backend's field names.
 * @returns The same names, ordered.
 */
function inFieldOrder(fields: string[]): string[] {
    const order = Object.keys(FIELDS);
    const rank = (field: string) => (order.includes(field) ? order.indexOf(field) : order.length);

    return [...fields].sort((left, right) => rank(left) - rank(right) || left.localeCompare(right));
}

/**
 * Several items as one phrase: "a, b and c".
 *
 * @param items The items.
 * @returns The phrase.
 */
function listOf(items: string[]): string {
    return new Intl.ListFormat(dateLocale(), { type: 'conjunction' }).format(items);
}

/**
 * Whether a value is a history entry the log knows how to say.
 *
 * @param value The value.
 * @returns Whether it has a known kind and a time.
 */
function isEntry(value: unknown): value is HistoryEntry {
    if (typeof value !== 'object' || value === null) return false;
    const { kind, at } = value as { kind?: unknown; at?: unknown };

    return typeof at === 'string' && (kind === 'store' || kind === 'distributor' || kind === 'catalog_edit' || kind === 'added');
}
