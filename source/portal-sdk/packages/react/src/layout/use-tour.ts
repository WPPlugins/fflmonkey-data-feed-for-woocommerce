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

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { useHost } from '../host/context';
import { useFirstRun } from '../pages/license/use-first-run';
import { PRODUCTS_STEP, tourPlacement, tourSteps, type TourPlacement, type TourStep } from './tour-steps';
import type { ShellView } from './use-wordpress-shell';

/** The screen a product's tour starts on by itself, the first time the store arrives there after setup. */
const ARRIVAL_PATHS: Record<string, string> = { data_feed: '/', ffl_checkout: '/ffl-checkout/transfers' };

/** A tour needs somewhere to go. */
const FEWEST_STEPS = 2;

/**
 * The tour: a small card that walks the tabs and ends on the platform's own products menu. A step whose target is not on the page is skipped.
 *
 * @param view What the shell draws.
 * @param hasTabs Whether the screens draw their own tab bar.
 * @returns The element the screens hang from, the step on show and where it sits, the way on, and a start for a host with no link of its own.
 */
export function useTour(view: ShellView, hasTabs: boolean) {
    const host = useHost();
    const { pathname } = useLocation();
    const { isTourDue, rememberTourSeen } = useFirstRun();
    const anchorRef = useRef<HTMLDivElement | null>(null);
    const hasArrived = useRef(false);
    const [run, setRun] = useState<{ steps: TourStep[]; index: number } | null>(null);
    const [placement, setPlacement] = useState<TourPlacement | null>(null);

    const product = view.kind === 'ready' ? view.license.product : null;
    const isOffered = view.kind === 'ready' && !view.isSettingUp && !view.isOwnWebsite && view.switchedOff === null && product !== null;
    const step = run?.steps[run.index] ?? null;
    const tourHost = host.tour;

    const findTarget = useCallback((key: string): Element | null => {
        const root = anchorRef.current?.getRootNode() as ParentNode | undefined;

        return root?.querySelector(`[data-ffl-tour="${key}"]`) ?? tourHost?.target(key) ?? null;
    }, [tourHost]);

    const start = useCallback(() => {
        const steps = tourSteps(product, host.platform).filter(each => isOnScreen(findTarget(each.key)));

        if (steps.length < FEWEST_STEPS) return;

        setRun({ steps, index: 0 });

        if (isTourDue) rememberTourSeen();
    }, [product, host.platform, findTarget, isTourDue, rememberTourSeen]);

    useEffect(() => {
        if (!isOffered || hasArrived.current) return;

        const isAsked = tourHost?.takeRequest?.() === true;
        const hasArrivedAfterSetup = isTourDue && pathname.replace(/\/+$/, '') === (ARRIVAL_PATHS[product ?? ''] ?? '').replace(/\/+$/, '');

        if (!isAsked && !hasArrivedAfterSetup) return;

        hasArrived.current = true;
        start();
    }, [isOffered, isTourDue, pathname, product, tourHost, start]);

    useEffect(() => {
        const link = tourHost?.startLink?.();

        if (!link || !isOffered) return;

        const onClick = (event: Event) => {
            event.preventDefault();
            start();
        };

        link.hidden = false;
        link.addEventListener('click', onClick);

        return () => link.removeEventListener('click', onClick);
    }, [tourHost, isOffered, start]);

    useLayoutEffect(() => {
        if (!step) {
            setPlacement(null);

            return;
        }

        const target = findTarget(step.key);

        if (!target) return;

        const measure = () => setPlacement(tourPlacement(target.getBoundingClientRect(), step.key === PRODUCTS_STEP, window.innerWidth));

        target.scrollIntoView?.({ block: 'nearest' });
        measure();
        window.addEventListener('resize', measure);
        window.addEventListener('scroll', measure, true);

        const watcher = typeof ResizeObserver === 'undefined' || !anchorRef.current ? null : new ResizeObserver(measure);
        if (anchorRef.current) watcher?.observe(anchorRef.current);

        return () => {
            window.removeEventListener('resize', measure);
            window.removeEventListener('scroll', measure, true);
            watcher?.disconnect();
        };
    }, [step, findTarget]);

    const end = useCallback(() => setRun(null), []);

    useEffect(() => {
        if (!step) return;

        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') end();
        };

        document.addEventListener('keydown', onKey);

        return () => document.removeEventListener('keydown', onKey);
    }, [step, end]);

    return {
        anchorRef,
        step,
        placement,
        number: (run?.index ?? 0) + 1,
        total: run?.steps.length ?? 0,
        isLast: run !== null && run.index === run.steps.length - 1,
        next: () => setRun(current => (current === null || current.index >= current.steps.length - 1 ? null : { ...current, index: current.index + 1 })),
        end,
        /** Draws "Take the tour" at the end of the tabs, on a host with no link of its own to start it from. */
        startFromTabs: isOffered && hasTabs && product === 'data_feed' && !tourHost?.startLink ? start : undefined,
    };
}

export type TourState = ReturnType<typeof useTour>;

/**
 * Whether a target can be pointed at: there, and with a size, which a hidden menu has not.
 *
 * @param target The target, or null.
 * @returns True when it can.
 */
function isOnScreen(target: Element | null): boolean {
    if (!target) return false;

    const { width, height } = target.getBoundingClientRect();

    return width > 0 && height > 0;
}
