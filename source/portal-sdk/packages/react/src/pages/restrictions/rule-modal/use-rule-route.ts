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

import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import type { ProductRestriction } from '../api';
import { RESTRICTIONS_LIST_PATH } from '../paths';

/**
 * Which exclusion the address opens in the modal: a new one, a saved one by id, or none.
 *
 * @param rules The advanced exclusions, once loaded.
 * @param isCreating True on the address of a new exclusion.
 * @returns Whether the modal is open, the exclusion it changes, and the way back to the list.
 */
export function useRuleRoute(rules: ProductRestriction[] | undefined, isCreating: boolean) {
    const navigate = useNavigate();
    const { id } = useParams<{ id?: string }>();
    const editing = id === undefined ? null : (rules?.find(rule => String(rule.id) === id && rule.restriction_type === 'exclude') ?? null);
    const isUnknown = id !== undefined && rules !== undefined && editing === null;

    useEffect(() => {
        if (isUnknown) navigate(RESTRICTIONS_LIST_PATH, { replace: true });
    }, [isUnknown, navigate]);

    return {
        isOpen: isCreating || editing !== null,
        editing,
        close: () => navigate(RESTRICTIONS_LIST_PATH),
    };
}
