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

import type { DistributorRow } from './api';
import { initialsOf } from './distributors-model';
import { useLogoFailure } from './use-logo-failure';

/**
 * A distributor's tile, name and description in the table.
 *
 * @param props             The cell's props.
 * @param props.distributor The distributor.
 * @returns The cell.
 */
export function DistributorCell({ distributor }: { distributor: DistributorRow }) {
    return (
        <div className="dist-cell">
            <DistributorTile name={distributor.name} logoUrl={distributor.logo_url} />
            <div className="dist-name">
                <strong>{distributor.name}</strong>
                {distributor.description && <small>{distributor.description}</small>}
            </div>
        </div>
    );
}

/** The tile's props. */
type DistributorTileProps = { name: string; logoUrl: string | null; size?: 'md' | 'lg' };

/**
 * A distributor's logo on a white tile, or its initials when there is no logo or it fails to load.
 *
 * @param props         The tile's props.
 * @param props.name    The distributor's name.
 * @param props.logoUrl The logo, or null.
 * @param props.size    md in the table, lg in the dialog.
 * @returns The tile.
 */
export function DistributorTile({ name, logoUrl, size = 'md' }: DistributorTileProps) {
    const logo = useLogoFailure();

    return (
        <span className={`dist-tile dist-tile-${size}`} aria-hidden="true">
            {logoUrl && !logo.hasFailed ? (
                <img src={logoUrl} alt="" onError={logo.markFailed} />
            ) : (
                <span className="dist-tile-initials">{initialsOf(name)}</span>
            )}
        </span>
    );
}
