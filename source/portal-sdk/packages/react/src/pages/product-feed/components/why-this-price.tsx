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

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { t, tNodes } from '../../../i18n/index';
import type { PriceExplanation } from '../api';
import { describeMarkup } from '../lib/describe-markup';
import { formatWhen, money } from '../lib/format';

/**
 * "Why does this cost what it costs": the merchant's own projection row, read back as a chain they can follow.
 * The source that won, the rule that fired (or what applied instead), the settings that moved the number,
 * and when it was decided. Every figure is stored; nothing is recomputed here.
 *
 * @param props The explanation, or null when nothing has priced the product yet.
 * @returns The panel's markup.
 */
export function WhyThisPrice({ pricing }: { pricing: PriceExplanation | null }) {
    if (pricing === null) {
        return (
            <div className="pf-why">
                <h3 className="pf-why-title">{t('Your price')}</h3>
                <p className="pf-why-empty">
                    {t(
                        "We haven't worked out a price for this product yet. That isn't the same as it being hidden: nothing has run for it. It'll be priced on the next catalogue refresh.",
                    )}
                </p>
            </div>
        );
    }

    return (
        <div className="pf-why">
            <div className="pf-why-head">
                <div>
                    <h3 className="pf-why-title">{t('Your price')}</h3>
                    <div className="pf-why-price">
                        {pricing.your_price !== null ? `$${pricing.your_price}` : t('None')}
                    </div>
                </div>
                <StorefrontBadge pricing={pricing} />
            </div>

            {!pricing.in_store && <HiddenExplainer pricing={pricing} />}

            <ol className="pf-why-chain">
                <SourceStep pricing={pricing} />
                <RuleStep pricing={pricing} />
                <AdjustmentsStep pricing={pricing} />
            </ol>

            {pricing.computed_at && (
                <p className="pf-why-stamp">
                    {t('Worked out {when}. Change a rule and this is recalculated in the background.', {
                        when: formatWhen(pricing.computed_at),
                    })}
                </p>
            )}
        </div>
    );
}

/** In the store, or not. */
function StorefrontBadge({ pricing }: { pricing: PriceExplanation }) {
    return pricing.in_store ? (
        <span className="pf-why-badge is-live">{t('In your store')}</span>
    ) : (
        <span className="pf-why-badge is-hidden">{t('Not in your store')}</span>
    );
}

/** One sentence per reason a product is missing, each with its own next action. */
function HiddenExplainer({ pricing }: { pricing: PriceExplanation }) {
    switch (pricing.why_hidden) {
        case 'restricted':
            return (
                <p className="pf-why-note is-actionable">
                    {tNodes(
                        "One of your own restrictions blocked every source for this product. That's yours to change: {link}.",
                        { link: <Link to="/data-feed/restrictions">{t('review your restrictions')}</Link> },
                    )}
                </p>
            );
        case 'no_price':
            return (
                <p className="pf-why-note">
                    {t(
                        "A distributor you've enabled is holding stock of this but sent no wholesale price for it, so nothing could be priced. That's a gap in their feed, worth raising with your account manager.",
                    )}
                </p>
            );
        case 'not_published':
            return (
                <p className="pf-why-note">
                    {t("We've retired this product from the catalogue. Nothing you or your distributors can do about this one.")}
                </p>
            );
        case 'no_image':
            return (
                <p className="pf-why-note">
                    {t('This product has no picture yet, so it stays off your website. It is added by itself when a picture arrives.')}
                </p>
            );
        case 'no_offers':
        default:
            return (
                <p className="pf-why-note">
                    {tNodes(
                        "None of your enabled distributors currently has this in stock. Nothing is holding it back: there's just nothing to source. {link} if you expect someone else to carry it.",
                        { link: <Link to="/data-feed/distributors">{t('Add a distributor')}</Link> },
                    )}
                </p>
            );
    }
}

/** The source that won, and what it charges wholesale. */
function SourceStep({ pricing }: { pricing: PriceExplanation }) {
    const { source } = pricing;

    if (source === null) {
        return (
            <Step label={t('Where it comes from')}>
                <span className="pf-why-muted">{t('No source could be used for this product.')}</span>
            </Step>
        );
    }

    return (
        <Step label={t('Where it comes from')}>
            <div className="pf-why-source">
                {source.logo_url && (
                    <img src={source.logo_url} alt="" className="pf-why-source-logo" />
                )}
                <strong>{source.name}</strong>
                {source.sku && <span className="pf-why-muted">({source.sku})</span>}
            </div>
            <div className="pf-why-detail">
                {source.kind === 'in_house' ? (
                    t('Your own stock, at the price you entered: {cost}.', { cost: money(source.cost_price) })
                ) : (
                    <>
                        {t('Costs you {cost} wholesale', { cost: money(source.cost_price) })}
                        {source.map_price && <> · MAP {money(source.map_price)}</>}
                        {source.msrp_price && <> · MSRP {money(source.msrp_price)}</>}.
                    </>
                )}
                {source.considered > 1 && (
                    <>
                        {' '}
                        {t('It was the cheapest of {count} sources you could have bought this from.', {
                            count: source.considered,
                        })}
                    </>
                )}
            </div>
        </Step>
    );
}

/** The rule that fired, linked to where it can be changed, or what applied when none did. */
function RuleStep({ pricing }: { pricing: PriceExplanation }) {
    if (!pricing.rules_apply) {
        return (
            <Step label={t('What set the markup')}>
                <span className="pf-why-muted">
                    {t(
                        'Nothing: you priced this one yourself. Pricing rules only apply to distributor stock; your own inventory keeps the price you entered for it.',
                    )}
                </span>
            </Step>
        );
    }

    if (pricing.rule !== null) {
        const { rule } = pricing;
        return (
            <Step label={t('What set the markup')}>
                <div>
                    <Link to="/data-feed/pricing-rules" className="pf-why-rule-link">
                        {rule.name}
                    </Link>
                </div>
                <div className="pf-why-detail">
                    {t('{markup}: the first of your rules that matched this product.', { markup: describeMarkup(rule) })}
                </div>
            </Step>
        );
    }

    if (pricing.default_margin !== null) {
        return (
            <Step label={t('What set the markup')}>
                <div>
                    <Link to="/data-feed/pricing-rules" className="pf-why-rule-link">
                        {t('Your markup')}
                    </Link>
                </div>
                <div className="pf-why-detail">
                    {t('No pricing rule matched this product, so your fallback of {margin}% over cost applied.', {
                        margin: pricing.default_margin,
                    })}
                </div>
            </Step>
        );
    }

    return (
        <Step label={t('What set the markup')}>
            <div className="pf-why-warn">{t('Nothing. This is being sold at your wholesale cost.')}</div>
            <div className="pf-why-detail">
                {tNodes(
                    'No pricing rule matched it and you have no markup set, so it publishes at what you paid: no markup at all. {link} unless you mean that.',
                    { link: <Link to="/data-feed/pricing-rules">{t('Set your markup')}</Link> },
                )}
            </div>
        </Step>
    );
}

/** The MAP floor and the rounding, reported as settings in force. */
function AdjustmentsStep({ pricing }: { pricing: PriceExplanation }) {
    const notes: ReactNode[] = [];

    if (pricing.map_floor && pricing.source?.map_price) {
        notes.push(
            t(
                'Your MAP floor is on, so this is never published below the {price} minimum advertised price in your distributor contract.',
                { price: money(pricing.source.map_price) },
            ),
        );
    }
    if (pricing.price_rounding) {
        notes.push(t('Rounded to your {step} price step.', { step: pricing.price_rounding }));
    }

    if (notes.length === 0) {
        return null;
    }

    return (
        <Step label={t('Then')}>
            {notes.map((note, position) => (
                <div key={position} className="pf-why-detail">
                    {note}
                </div>
            ))}
        </Step>
    );
}

/** One link of the chain: a label and its body. */
function Step({ label, children }: { label: string; children: ReactNode }) {
    return (
        <li className="pf-why-step">
            <div className="pf-why-step-label">{label}</div>
            <div className="pf-why-step-body">{children}</div>
        </li>
    );
}
