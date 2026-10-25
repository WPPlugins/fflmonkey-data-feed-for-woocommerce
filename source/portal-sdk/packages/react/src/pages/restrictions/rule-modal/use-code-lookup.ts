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

import { useEffect, useState } from 'react';

import { useMatchRestrictionCodesMutation, type CodeMatchResult } from '../api';
import { MATCH_CHUNK, emptyMatchResult, resolveCodes, type Resolved } from '../paste-model';
import { useDebounced } from '../use-debounced';

type MatchCodes = ReturnType<typeof useMatchRestrictionCodesMutation>[0];

/** The last list looked up, and what it came to. */
type Lookup = { key: string; resolved: Resolved };

/**
 * The products a pasted list names, looked up once the typing stops, and again on demand at save.
 *
 * @param codes The codes as parsed from the box.
 * @returns What the current list came to (null until looked up), whether a lookup is running or failed, and the lookup itself.
 */
export function useCodeLookup(codes: string[]) {
    const [match] = useMatchRestrictionCodesMutation();
    const [lookup, setLookup] = useState<Lookup | null>(null);
    const [isLooking, setIsLooking] = useState(false);
    const [hasFailed, setHasFailed] = useState(false);
    const key = codes.join('\n');
    const settledKey = useDebounced(key, 500);

    const resolve = async (list: string[]): Promise<Resolved> => {
        const listKey = list.join('\n');
        if (lookup?.key === listKey) return lookup.resolved;

        const resolved = resolveCodes(list, await matchInChunks(list, match));
        setLookup({ key: listKey, resolved });

        return resolved;
    };

    useEffect(() => {
        if (settledKey === '') return;

        let isCurrent = true;
        setIsLooking(true);
        setHasFailed(false);
        resolve(settledKey.split('\n'))
            .catch(() => isCurrent && setHasFailed(true))
            .finally(() => isCurrent && setIsLooking(false));

        return () => {
            isCurrent = false;
        };
        // Looks up only when the settled list changes; `resolve` is rebuilt every render.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settledKey]);

    return {
        resolved: lookup?.key === key ? lookup.resolved : null,
        isLooking: isLooking || (key !== '' && key !== settledKey),
        hasFailed,
        resolve: () => resolve(codes),
    };
}

/**
 * Asks the server about every code, a chunk at a time, and merges the answers.
 *
 * @param codes The codes to look up.
 * @param match The match-codes call.
 * @returns One result covering every code.
 */
async function matchInChunks(codes: string[], match: MatchCodes): Promise<CodeMatchResult> {
    const merged = emptyMatchResult();

    for (let start = 0; start < codes.length; start += MATCH_CHUNK) {
        const slice = codes.slice(start, start + MATCH_CHUNK);
        const result = await match({ upcs: slice, skus: slice }).unwrap();
        Object.assign(merged.upcs.products, result.upcs.products);
        Object.assign(merged.skus.products, result.skus.products);
    }

    return merged;
}
