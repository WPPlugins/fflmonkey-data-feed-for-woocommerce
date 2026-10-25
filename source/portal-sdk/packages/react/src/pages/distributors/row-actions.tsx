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

import { Icon } from './icon';
import { t } from '../../i18n/index';

/** The actions' props. */
type RowActionsProps = {
    name: string;
    isSelected: boolean;
    hasAccount: boolean;
    isBusy: boolean;
    onConnect: () => void;
    onDisconnect: () => void;
};

/**
 * A row's controls: Connect or Update, and Disconnect once selected.
 *
 * @param props              The actions' props.
 * @param props.name         The distributor's name, for the accessible labels.
 * @param props.isSelected   Whether the licence has the distributor selected.
 * @param props.hasAccount   Whether a login is stored.
 * @param props.isBusy       Whether a disconnect is running.
 * @param props.onConnect    Opens the credentials dialog.
 * @param props.onDisconnect Asks to disconnect.
 * @returns The buttons.
 */
export function RowActions({ name, isSelected, hasAccount, isBusy, onConnect, onDisconnect }: RowActionsProps) {
    const isUpdating = isSelected && hasAccount;

    return (
        <div className="dist-actions">
            <button
                type="button"
                className={isUpdating ? 'dist-btn' : 'dist-btn dist-btn-connect'}
                onClick={onConnect}
                disabled={isBusy}
                aria-label={`${isUpdating ? t('Update') : t('Connect')} ${name}`}
            >
                <Icon name={isUpdating ? 'edit' : 'plug'} />
                {isUpdating ? t('Update') : t('Connect')}
            </button>
            {isSelected && (
                <button
                    type="button"
                    className="dist-btn dist-btn-danger"
                    onClick={onDisconnect}
                    disabled={isBusy}
                    aria-label={t('Disconnect {name}', { name })}
                >
                    {isBusy ? <span className="dist-spinner" aria-hidden="true" /> : <Icon name="power" />}
                    {isBusy ? t('Disconnecting…') : t('Disconnect')}
                </button>
            )}
        </div>
    );
}
