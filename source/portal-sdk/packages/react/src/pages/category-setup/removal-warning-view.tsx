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

import { t } from '../../i18n/index';

type RemovalWarningViewProps = {
    lines: string[];
    confirmed: { backup: boolean; remove: boolean };
    onConfirm: (key: 'backup' | 'remove', isChecked: boolean) => void;
};

/** What saving removes, and the two ticks Save waits for: the merchant's own backup, and that they understand. */
export function RemovalWarningView({ lines, confirmed, onConfirm }: RemovalWarningViewProps) {
    return (
        <div className="cs-danger" role="group" aria-label={t('When you save')}>
            <b>{t('When you save')}</b>
            <ul>
                {lines.map(line => (
                    <li key={line}>{line}</li>
                ))}
            </ul>
            <label className="cs-danger__confirm">
                <input type="checkbox" checked={confirmed.backup} onChange={event => onConfirm('backup', event.currentTarget.checked)} />
                {t('I have backed up my store myself.')}
            </label>
            <label className="cs-danger__confirm">
                <input type="checkbox" checked={confirmed.remove} onChange={event => onConfirm('remove', event.currentTarget.checked)} />
                {t('I understand these are removed when I save.')}
            </label>
        </div>
    );
}
