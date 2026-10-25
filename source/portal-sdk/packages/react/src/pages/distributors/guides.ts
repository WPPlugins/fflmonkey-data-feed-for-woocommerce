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

import { msg } from '../../i18n/index';

/** Each distributor's account and credentials guide on fflmonkey.com, keyed by backend slug. */
export type DistributorGuide = { href: string; label: string };

const SITE = 'https://fflmonkey.com/distributors/';

// The website slug differs from the backend slug for RSR and Sports South.
const GUIDES: Record<string, { page: string; label: string }> = {
    lipseys: { page: 'lipseys', label: msg("How to get your Lipsey's dealer login and API access") },
    davidsons: { page: 'davidsons', label: msg("How to get your Davidson's dealer login") },
    chattanooga: {
        page: 'chattanooga',
        label: msg('How to open a Chattanooga Shooting Supplies dealer account and find your SID and token'),
    },
    sportssouth: { page: 'sports-south', label: msg('How to find your Sports South account number, username and password') },
    rsr: { page: 'rsr-group', label: msg('How to get RSR Group FTP access') },
    zanders: { page: 'zanders', label: msg('How to get Zanders FTP access') },
    kinseys: { page: 'kinseys', label: msg("How to get Kinsey's FTP access") },
    amchar: { page: 'amchar', label: msg('How to get your Amchar connection key') },
    orion: { page: 'orion', label: msg('How to get your Orion Wholesale connection key') },
};

export function distributorGuide(slug: string): DistributorGuide | null {
    const guide = GUIDES[slug];

    return guide ? { href: `${SITE}${guide.page}#credentials`, label: guide.label } : null;
}
