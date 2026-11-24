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

import { isOffered } from '../settings/fastbound-plan-model';
import type { FastBoundBillingReady } from '../settings/use-fastbound-billing';
import { ConnectionSection } from './connection-section';
import { IntroductionView, OfferHeadingView } from './introduction-view';
import { PlanLineView } from './plan-line-view';
import { PlanOfferView } from './plan-offer-view';
import { endedLine } from './subscription-model';
import type { FastBoundState } from './use-fast-bound';
import type { IntroductionIdentifiers } from './use-fast-bound-page';
import type { ScreenLink } from './use-screen-link';

/**
 * The page when FastBound could not be read.
 *
 * @param props Why, in a sentence.
 * @returns The failure notice.
 */
export function FastBoundFailedView({ message }: { message: string }) {
    return (
        <div className="content-wrapper">
            <div className="notice notice-error">
                <p>{message}</p>
            </div>
        </div>
    );
}

type FastBoundPageViewProps = {
    fastBound: FastBoundState;
    subscription: FastBoundBillingReady;
    manageLink: ScreenLink;
    introductionIds: IntroductionIdentifiers;
};

/**
 * The loaded tab. Before subscribing and once it ended: what FastBound is, the plan card, a connection still saved, and
 * How it works, What you need and the questions. Subscribed: the plan in one quiet line, or the strip while a payment is
 * owed, then the connection or the steps to make one. The add-on's billing is in Data Feed's Settings.
 *
 * @param props The connection as the page holds it, the add-on's subscription, the link to Settings and the ids.
 * @returns The tab.
 */
export function FastBoundPageView({ fastBound, subscription, manageLink, introductionIds }: FastBoundPageViewProps) {
    if (isOffered(subscription.kind)) {
        return (
            <div className="content-wrapper account-page">
                <div className="account-part">
                    <OfferHeadingView />
                    {subscription.kind === 'ended' && (
                        <div className="notice notice-info">
                            <p>{endedLine()}</p>
                        </div>
                    )}
                    <PlanOfferView state={subscription} syncEveryMinutes={fastBound.syncEveryMinutes} />
                    <ConnectionSection fastBound={fastBound} subscription={subscription} />
                    <IntroductionView
                        docsUrl={fastBound.data?.docs_url ?? ''}
                        stepsTitleId={introductionIds.steps}
                        needsTitleId={introductionIds.needs}
                        questionsTitleId={introductionIds.questions}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="content-wrapper account-page">
            <div className="fb-connection">
                <PlanLineView state={subscription} manageLink={manageLink} />
                <ConnectionSection fastBound={fastBound} subscription={subscription} />
            </div>
        </div>
    );
}
