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

import { useCallback, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { draftOutcome, editDraft, isBlankDraft } from './draft-row-model';
import { blankDraft, draftFor, isFirstDraft, upcsTypedElsewhere, withFields, withoutDraft, withRowBefore, type Draft } from './draft-rows-model';
import type { NewRowFields } from './new-row-model';
import { t } from '../../i18n/index';

/**
 * The rows typed at the top of the grid, always starting on a clean one, and the changes made to them.
 *
 * @param beforeChange Called before every change, while the grid still shows the rows as they were.
 * @returns The rows to draw, the rows as last typed, the change, the typing, the checked edit and the removal.
 */
export function useDraftList(beforeChange: () => void) {
    const nextKey = useRef(2);
    const [drafts, setDrafts] = useState<Draft[]>(() => [blankDraft(1)]);
    const latest = useRef(drafts);

    const change = useCallback((next: (current: Draft[], newKey: number) => Draft[]) => {
        beforeChange();
        latest.current = next(latest.current, nextKey.current++);
        setDrafts(latest.current);
    }, [beforeChange]);

    return {
        rows: useMemo(() => drafts.map(draft => draft.row), [drafts]),
        latest,
        change,
        /** A key typed in a row: in the first one, a clean row appears above it. */
        typedIn: (key: number) => {
            if (isFirstDraft(latest.current, key)) change((current, newKey) => withRowBefore(current, key, newKey));
        },
        /** One cell of a row changed, refused and said why when it cannot stand; a row with something in it gets a clean one above it. */
        edit: (key: number, column: string, value: unknown, loadedUpcs: ReadonlySet<string>) => {
            const draft = draftFor(latest.current, key);
            if (!draft) return;

            const fields = checkedEdit(draft.fields, column, value, loadedUpcs, upcsTypedElsewhere(latest.current, key));
            change((current, newKey) => {
                const edited = withFields(current, key, fields);

                return isBlankDraft(fields) ? edited : withRowBefore(edited, key, newKey);
            });
        },
        remove: useCallback((key: number) => change((current, newKey) => withoutDraft(current, key, newKey)), [change]),
    };
}

/**
 * A new row with one cell changed; a UPC already stored or typed in another new row, or a price that cannot sell, is
 * refused and said why.
 *
 * @param draft The new row so far.
 * @param column The grid column the merchant edited.
 * @param value What they entered.
 * @param loadedUpcs The UPCs already stored.
 * @param typedUpcs The UPCs typed in the other new rows.
 * @returns The new row as it should now read.
 */
function checkedEdit(draft: NewRowFields, column: string, value: unknown, loadedUpcs: ReadonlySet<string>, typedUpcs: readonly string[]): NewRowFields {
    const next = editDraft(draft, column, value);
    const outcome = draftOutcome(next, new Set([...loadedUpcs, ...typedUpcs]));

    if (outcome.kind === 'duplicate') {
        toast.error(loadedUpcs.has(outcome.upc)
            ? t('{upc} is already in your inventory: change it in its own row.', { upc: outcome.upc })
            : t('{upc} is already typed in another new row.', { upc: outcome.upc }));

        return { ...next, upc: '' };
    }

    if (outcome.kind === 'not-a-price') {
        toast.error(t('Enter a price above $0.00, like 499.00.'));

        return { ...next, price: '' };
    }

    return next;
}
