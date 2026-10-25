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

import { DistributorTile } from './distributor-cell';
import { headingVerb, type ConnectPhase } from './distributors-model';
import { Icon } from './icon';
import { t } from '../../i18n/index';

/** The header's props. */
type AccountFormHeaderProps = {
    name: string;
    logoUrl: string | null;
    isUpdating: boolean;
    phase: ConnectPhase;
    onCancel: () => void;
};

/**
 * The dialog's header: the distributor's tile, what is happening, one line of instruction and the close button.
 *
 * @param props            The header's props.
 * @param props.name       The distributor's name.
 * @param props.logoUrl    The distributor's logo, or null.
 * @param props.isUpdating Whether a login is already stored.
 * @param props.phase      Where the dialog is.
 * @param props.onCancel   Closes the dialog.
 * @returns The header.
 */
export function AccountFormHeader({ name, logoUrl, isUpdating, phase, onCancel }: AccountFormHeaderProps) {
    return (
        <header className="cred-head">
            <DistributorTile name={name} logoUrl={logoUrl} size="lg" />
            <div className="cred-head-text">
                <h4 id="credentials-dialog-title">
                    {headingVerb(phase, isUpdating)}{' '}
                    {name}
                </h4>
                <p>
                    {isUpdating
                        ? t('Replace the {name} login we hold for your store.', { name })
                        : t('Sign in with your own {name} dealer account.', { name })}
                </p>
            </div>
            <button type="button" className="cred-close" onClick={onCancel} aria-label={t('Close')}>
                <Icon name="close" />
            </button>
        </header>
    );
}
