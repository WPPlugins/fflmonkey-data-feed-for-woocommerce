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
import { t } from '../../i18n/index';

/**
 * The rule page while the rules load: the form's two questions, its name and buttons on the left, the examples on the
 * right, each under its real title with grey bars where its fields will be.
 *
 * @returns The form's skeleton, and a status line for screen readers.
 */
export function RuleEditorSkeletonView() {
    return (
        <>
            <LoadingStatus label={t('Loading the rule…')} />
            <div className="pr-rule-form pr-editor-skeleton" aria-busy="true">
                <div className="pr-editor-main">
                    <section className="pr-q">
                        <h5 className="pr-q-title">{t('Which products?')}</h5>
                        <SkeletonBar width="80%" height={30} />
                    </section>
                    <section className="pr-q">
                        <h5 className="pr-q-title">{t('What should they sell at?')}</h5>
                        <SkeletonBar width="60%" height={30} />
                        <SkeletonBar width="40%" />
                    </section>
                    <div className="pr-name" aria-hidden="true">
                        <SkeletonBar width={90} />
                        <SkeletonBar width="100%" height={30} />
                    </div>
                    <div className="pr-actions" aria-hidden="true">
                        <SkeletonBar width={100} height={30} />
                        <SkeletonBar width={80} height={30} />
                    </div>
                </div>
                <section className="pr-q pr-editor-side">
                    <h5 className="pr-q-title">{t('Examples')}</h5>
                    <SkeletonBar width="100%" height={16} />
                    <SkeletonBar width="100%" height={16} />
                    <SkeletonBar width="100%" height={16} />
                    <SkeletonBar width="70%" />
                </section>
            </div>
        </>
    );
}
