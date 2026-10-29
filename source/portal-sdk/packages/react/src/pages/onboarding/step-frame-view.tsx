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

import type { StepNumber } from './onboarding-model';
import { t } from '../../i18n/index';

/**
 * A step's heading: its number, its title and one line under it.
 *
 * @param props The step's number, title and text.
 * @returns The header.
 */
export function StepHead({ step, title, text }: { step: StepNumber; title: string; text: string }) {
    return (
        <header className="ob-head">
            <span className="ob-head__n">
                {t('Step {number} of {total}', { number: step.number, total: step.of })}
            </span>
            <h2>{title}</h2>
            <p>{text}</p>
        </header>
    );
}

type StepFooterProps = {
    onBack: () => void;
    hint: string | null;
    skip: { label: string; onClick: () => void } | null;
    children: ReactNode;
};

/**
 * A step's footer: the hint, an optional skip, Back and the step's own button, together at the right.
 *
 * @param props What Back does, the hint, the skip, and the button.
 * @returns The footer.
 */
export function StepFooter({ onBack, hint, skip, children }: StepFooterProps) {
    return (
        <footer className="ob-foot">
            <span className="ob-foot__space" />
            {hint && <span className="ob-foot__hint">{hint}</span>}
            {skip && (
                <button type="button" className="ob-skip" onClick={skip.onClick}>
                    {skip.label}
                </button>
            )}
            <button type="button" className="button ob-back" onClick={onBack}>
                <span aria-hidden="true">←</span> {t('Back')}
            </button>
            {children}
        </footer>
    );
}
