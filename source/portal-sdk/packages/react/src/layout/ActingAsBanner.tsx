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

import { t } from '../i18n/index';
import type { ActingAs } from '../pages/license/api';
import { useActingAsBanner } from './use-acting-as-banner';

type ActingAsBannerProps = {
    actingAs: ActingAs;
    /** The store's name, for the sentence. */
    store: string;
};

/** On every screen while an FFL Monkey operator is acting as this store: whose session it is, until when, and a Stop button. */
export function ActingAsBanner({ actingAs, store }: ActingAsBannerProps) {
    const banner = useActingAsBanner(actingAs);

    return (
        <div className="notice notice-warning ffl-acting-as" role="status">
            <p>
                <strong>
                    {actingAs.read_only ? t('You are viewing {store}', { store }) : t('You are acting as {store}', { store })}
                </strong>{' '}
                {t('as {operator}.', { operator: actingAs.operator_name || actingAs.operator_email })}{' '}
                {actingAs.read_only
                    ? t('Read only: nothing here can be changed from this session.')
                    : t('Every change applies to their store.')}
                {banner.endsAt && ` ${t('Ends at {time}.', { time: banner.endsAt })}`}{' '}
                <button type="button" className="button button-small" onClick={banner.stop} disabled={banner.isStopping}>
                    {banner.isStopping ? t('Stopping…') : t('Stop and go back to the console')}
                </button>
            </p>
        </div>
    );
}
