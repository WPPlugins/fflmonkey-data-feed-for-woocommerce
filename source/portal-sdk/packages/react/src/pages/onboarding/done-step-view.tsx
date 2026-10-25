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

import type { HomePayload, SetupStep } from '../home/api';
import { t, tn } from '../../i18n/index';

type DoneStepViewProps = {
    data: HomePayload | undefined;
    laterSteps: SetupStep[];
    isBusy: boolean;
    onFinish: () => void;
    onPickDistributors: () => void;
};

/**
 * The last screen's markup: loading, no distributor turned on, or the import under way.
 *
 * @param props Home's payload, the steps left for later, whether finishing is out, and the handlers.
 * @returns The card for the store's state.
 */
export function DoneStepView({ data, laterSteps, isBusy, onFinish, onPickDistributors }: DoneStepViewProps) {
    if (!data) {
        return <section className="ob-card ob-welcome" aria-busy="true" />;
    }

    if (data.feed.distributor_count === 0) {
        return (
            <section className="ob-card ob-welcome">
                <h2>{t('One thing left: choose your distributors.')}</h2>
                <p className="ob-lead">
                    {t('Nothing is imported until at least one distributor is turned on. It takes about a minute.')}
                </p>
                <button type="button" className="button button-primary ob-big" onClick={onPickDistributors}>
                    {t('Choose my distributors')} <span aria-hidden="true">→</span>
                </button>
                <p>
                    <button type="button" className="ob-skip" onClick={onFinish} disabled={isBusy}>
                        {t('Do it later from my dashboard')}
                    </button>
                </p>
            </section>
        );
    }

    return (
        <section className="ob-card ob-welcome">
            <span className="ob-tick" aria-hidden="true">✓</span>
            <h2>{t('That’s it. We started importing products.')}</h2>
            <p className="ob-lead">
                {data.feed.visible > 0
                    ? t('You can close this page, the import carries on in the background.')
                    : t('Your store imports its products by itself, starting as soon as they are priced. You can close this page, it carries on in the background.')}
            </p>

            <div className="ob-stats">
                {data.feed.visible > 0 && (
                    <div>
                        <b>{data.feed.visible.toLocaleString()}</b>
                        <span>{t('Products available to import')}</span>
                    </div>
                )}
                <div>
                    <b>{data.feed.distributor_count}</b>
                    <span>{tn('Distributor selected', 'Distributors selected', data.feed.distributor_count)}</span>
                </div>
            </div>

            {laterSteps.length > 0 && (
                <div className="notice notice-info inline ob-notice">
                    <p>
                        {t('Later, when you like: {steps}. Your home screen keeps a checklist.', {
                            steps: laterSteps.map(step => step.label.toLowerCase()).join(` ${t('and')} `),
                        })}
                    </p>
                </div>
            )}

            <button type="button" className="button button-primary ob-big" onClick={onFinish} disabled={isBusy}>
                {t('Go to my dashboard')} <span aria-hidden="true">→</span>
            </button>
        </section>
    );
}
