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

import { LoadingStatus, SkeletonBar } from '../../shared/skeleton';
import type { FastBoundConnection } from './fastbound';
import { listingLines, offeredLocations } from './fastbound-model';
import { ListingSectionView } from './listing-section-view';
import { ListingTablesView } from './listing-tables-view';
import type { AccountListsState } from './use-account-lists';
import { useListingSection } from './use-listing-section';
import { t } from '../../i18n/index';

type ListingSectionProps = {
    connection: FastBoundConnection;
    lists: AccountListsState;
    startCooldown: () => void;
};

/**
 * What is listed on the connected page: the account's acquire types and locations as switches with Save, a skeleton
 * while FastBound is asked for them, or why it could not be asked with what is listed now. Nothing while the stored
 * credentials are refused.
 *
 * @param props The connection, the account's lists, and the cooldown a save starts.
 * @returns The section, or nothing.
 */
export function ListingSection({ connection, lists, startCooldown }: ListingSectionProps) {
    const listing = useListingSection({ connection, lists, startCooldown });

    if (lists.status === 'off') return null;

    if (lists.status === 'loading') {
        return (
            <ListingSectionView titleId={listing.titleId}>
                <LoadingStatus label={t('Loading FastBound…')} />
                <div aria-hidden="true" style={{ display: 'grid', gap: 12, maxWidth: 520 }}>
                    <SkeletonBar width="90%" />
                    <SkeletonBar width="70%" />
                    <SkeletonBar width="80%" />
                </div>
            </ListingSectionView>
        );
    }

    if (lists.status === 'failed' || listing.found === null || listing.values === null) {
        return (
            <ListingSectionView titleId={listing.titleId}>
                <div className="notice notice-error">
                    <p>{lists.status === 'failed' ? lists.message : t('FastBound could not be checked. Try again.')}</p>
                </div>
                <ul className="description">
                    {listingLines(connection).map(line => (
                        <li key={line}>{line}</li>
                    ))}
                </ul>
            </ListingSectionView>
        );
    }

    return (
        <ListingSectionView titleId={listing.titleId}>
            {listing.problem && (
                <div className="notice notice-error" role="alert">
                    <p>{listing.problem}</p>
                </div>
            )}
            <ListingTablesView
                offeredAcquireTypes={listing.found.acquire_types}
                offeredLocations={offeredLocations(listing.found)}
                values={listing.values}
                usedSwitchId={listing.usedSwitchId}
                usedHintId={listing.usedHintId}
                onAcquireTypeToggle={listing.toggleAcquireType}
                onLocationToggle={listing.toggleLocation}
                onIncludeUsedChange={listing.setIncludeUsed}
            />
            <div className="fb-actions">
                <button type="button" className="button button-primary" disabled={!listing.isChanged || listing.isSaving} onClick={() => void listing.save()}>
                    {listing.isSaving ? t('Saving…') : t('Save')}
                </button>
            </div>
        </ListingSectionView>
    );
}
