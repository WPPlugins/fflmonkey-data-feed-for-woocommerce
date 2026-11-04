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

import { useEffect, useRef } from 'react';

import { t } from '../i18n/index';
import type { TourState } from './use-tour';

/**
 * The tour's step: a ring around what it points at and a small card beside it, with Next and Skip.
 *
 * @param props The tour's state.
 * @returns The ring and the card, or nothing while no step shows.
 */
export function TourView({ tour }: { tour: TourState }) {
    const nextRef = useRef<HTMLButtonElement | null>(null);
    const { step, placement } = tour;

    useEffect(() => {
        if (step) nextRef.current?.focus({ preventScroll: true });
    }, [step]);

    if (!step || !placement) return null;

    return (
        <>
            <div className="tour-shade" style={placement.ring} aria-hidden="true" />
            <div className="tour-card" style={placement.card} role="dialog" aria-label={step.title}>
                <h4>{step.title}</h4>
                <p>{step.text}</p>
                <footer>
                    <span>{t('{current} of {total}', { current: tour.number, total: tour.total })}</span>
                    <button type="button" className="tour-card__skip" onClick={tour.end}>{t('Skip')}</button>
                    <button ref={nextRef} type="button" className="button button-primary" onClick={tour.next}>
                        {tour.isLast ? t('Done') : t('Next')}
                    </button>
                </footer>
            </div>
        </>
    );
}
