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

import { Truck } from 'lucide-react';
import type { MouseEvent } from 'react';

import { t } from '../../../i18n/index';

type DepartmentsWaitViewProps = {
    /** The way to Distributors. */
    distributorsLink: { href: string; onClick: (event: MouseEvent<HTMLAnchorElement>) => void };
};

/**
 * Where the departments go while the chosen distributors have no products here yet.
 *
 * @param props The way to Distributors.
 * @returns The box.
 */
export function DepartmentsWaitView({ distributorsLink }: DepartmentsWaitViewProps) {
    return (
        <div className="ex-wait">
            <span className="ex-icon-box" aria-hidden="true">
                <Truck />
            </span>
            <div className="ex-wait__words">
                <b>{t('No products from your distributors yet.')}</b>
                <p>{t('Their departments show here as soon as their catalog arrives.')}</p>
            </div>
            <a href={distributorsLink.href} className="button" onClick={distributorsLink.onClick}>
                {t('See Distributors')}
            </a>
        </div>
    );
}
