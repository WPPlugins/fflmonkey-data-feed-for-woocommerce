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

import { Check } from 'lucide-react';
import type { MouseEvent } from 'react';

import { DistributorGateDrawingView } from './distributor-gate-drawing-view';
import { DistributorGateGhostView, type GhostShape } from './distributor-gate-ghost-view';
import type { GateStep } from './distributor-gate-words';
import { t } from '../i18n/index';

type DistributorGateViewProps = {
    title: string;
    sentence: string;
    steps: GateStep[];
    kept: string;
    shape: GhostShape;
    distributorsLink: { href: string; onClick: (event: MouseEvent<HTMLAnchorElement>) => void };
};

/**
 * A page that needs a distributor first: its title, the page faded behind, and a card with the way to Distributors.
 *
 * @param props                  The page's words and the link.
 * @param props.title            The page's title.
 * @param props.sentence         What the page does once a distributor is on.
 * @param props.steps            How the page works, in order.
 * @param props.kept             What saved work is kept, or an empty string.
 * @param props.shape            The shape of the faded page.
 * @param props.distributorsLink The way to Distributors.
 * @returns The gated page.
 */
export function DistributorGateView({ title, sentence, steps, kept, shape, distributorsLink }: DistributorGateViewProps) {
    return (
        <div className="content-wrapper">
            <div className="content-header">
                <h3>{title}</h3>
            </div>
            <div className="ffl-gate">
                <DistributorGateGhostView shape={shape} />
                <section className="ffl-gate__card" aria-label={t('Choose a distributor first')}>
                    <DistributorGateDrawingView />
                    <h4>{t('Choose a distributor first')}</h4>
                    <p>{sentence}</p>
                    <GateStepsView steps={steps} />
                    <a href={distributorsLink.href} className="ffl-gate__cta" onClick={distributorsLink.onClick}>
                        {t('Choose distributors')} <span aria-hidden="true">→</span>
                    </a>
                    {kept && (
                        <p className="ffl-gate__kept">
                            <Check aria-hidden="true" /> {kept}
                        </p>
                    )}
                </section>
            </div>
        </div>
    );
}

/**
 * The page's steps, numbered, the first one marked.
 *
 * @param props       The steps.
 * @param props.steps How the page works, in order.
 * @returns The list.
 */
function GateStepsView({ steps }: { steps: GateStep[] }) {
    return (
        <ol className="ffl-gate__steps" role="list">
            {steps.map((step, index) => (
                <li key={step.title}>
                    <span className="ffl-gate__number" aria-hidden="true">
                        {index + 1}
                    </span>
                    <div>
                        <b>{step.title}</b>
                        <span>{step.detail}</span>
                    </div>
                </li>
            ))}
        </ol>
    );
}
