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
import { ActionsMenu } from '../../shared/actions-menu';

import { FeedControlsView, FeedLineView } from './feed-card-view';
import type { StoreFact } from './store-card-model';
import { StoreHealthActionsView, StoreVerdictView } from './store-health-view';
import type { useStoreCard } from './use-store-card';

type StoreCardViewProps = ReturnType<typeof useStoreCard>;

/**
 * This store: its title with every button beside it (pausing and resuming always in sight, the rarer two under More
 * actions), then the verdict when the facts do not say it, the facts, and the import's line until it has finished.
 *
 * @param props The verdict's state and handlers, how much of it shows, the facts, the import's state and the menu.
 * @returns The section.
 */
export function StoreCardView({ health, verdictDisplay, facts, isImportLineShown, feed, menuItems }: StoreCardViewProps) {
    return (
        <section className="sp-store account-section" aria-labelledby="sp-store-title">
            <div className="account-section__head">
                <h2 id="sp-store-title" className="account-section__title">{t('This store')}</h2>
                <div className="sp-actions sp-store__actions">
                    <StoreHealthActionsView
                        health={health.health}
                        isPaused={health.isPaused}
                        isWorking={health.isWorking}
                        busyAction={health.busyAction}
                        primary={health.primary}
                        isPrimaryShown={health.isPrimaryShown}
                        isTestable={health.isTestable}
                        manageUrl={health.manageUrl}
                        onRun={health.run}
                        onPause={health.pauseUpdates}
                        onResume={health.resumeUpdates}
                    />
                    <FeedControlsView state={feed} />
                    <ActionsMenu items={menuItems} />
                </div>
            </div>
            <StoreVerdictView verdict={health.verdict} display={verdictDisplay} />
            {facts.length > 0 && <StoreFactsView facts={facts} />}
            {isImportLineShown && <FeedLineView state={feed} />}
        </section>
    );
}

/**
 * The facts in two columns, each a label and its value.
 *
 * @param props The facts.
 * @returns The list.
 */
function StoreFactsView({ facts }: { facts: StoreFact[] }) {
    return (
        <dl className="sp-facts">
            {facts.map(item => (
                <div key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>
                        <span className={item.tone === null ? undefined : `sp-facts__${item.tone}`}>{item.value}</span>
                        {item.after !== null && ` ${item.after}`}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
