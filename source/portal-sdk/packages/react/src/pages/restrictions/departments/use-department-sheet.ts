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

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import type { Department, DepartmentKind } from '../api';
import { useBackdropDismiss } from '../../../lib/backdrop';
import { keepTabInside } from '../../../lib/dom';
import { isSameOff, isSubKindSold, kindState, withDepartment, withKind, withSubKind, type Off, type SellState } from './departments-model';
import { sheetSections, type SheetSection } from './department-sheet-model';

/** How long the sheet takes to slide out, matching `departments.css`. */
export const SLIDE_OUT_MS = 340;

/** A department's side sheet as the switches hold it. */
export type DepartmentSheet = ReturnType<typeof useDepartmentSheet>;

/**
 * A department's side sheet: which department it is open on, its own copy of the switches, the search, and Save.
 *
 * @param pageOff What the page has turned off, copied when the sheet opens.
 * @param saveWith Saves a set of switches, resolving true once the server holds it.
 * @returns The sheet's state and its handlers.
 */
export function useDepartmentSheet(pageOff: Off, saveWith: (off: Off) => Promise<boolean>) {
    const [department, setDepartment] = useState<Department | null>(null);
    const [query, setQuery] = useState('');
    const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
    const choices = useSheetChoices(department, pageOff);
    const panelRef = useRef<HTMLElement>(null);
    const opener = useRef<HTMLElement | null>(null);
    const slide = useSlideOut(() => {
        setDepartment(null);
        opener.current?.focus();
        opener.current = null;
    });
    const save = useSheetSave(choices, saveWith, slide.close);
    const backdrop = useBackdropDismiss(slide.close);
    const titleId = useId();

    return {
        department,
        query,
        ...choices,
        ...save,
        isClosing: slide.isClosing,
        titleId,
        sections: department === null ? [] : sheetSections(department, query, expanded),
        backdrop,
        panelRef,
        /** Opens the sheet on a department; focus goes back to `from` once it closes. */
        open: (next: Department, from: HTMLElement | null) => {
            opener.current = from;
            slide.cancel();
            choices.reset();
            setDepartment(next);
            setQuery('');
            setExpanded(new Set());
        },
        close: slide.close,
        setQuery,
        showAll: (key: string) => setExpanded(new Set(expanded).add(key)),
        onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
            if (event.key === 'Escape' && !event.defaultPrevented) slide.close();
            keepTabInside(event, panelRef.current);
        },
    };
}

/**
 * The sheet's own copy of the switches, taken from the page's when it opens, and the boxes that change it.
 *
 * @param department The department the sheet is open on, or null.
 * @param pageOff What the page has turned off.
 * @returns The copy, whether it changed since it was taken, and its handlers.
 */
function useSheetChoices(department: Department | null, pageOff: Off) {
    const [opened, setOpened] = useState<Off>(pageOff);
    const [off, setOff] = useState<Off>(pageOff);

    return {
        off,
        hasChanged: !isSameOff(off, opened),
        reset: () => {
            setOpened(pageOff);
            setOff(pageOff);
        },
        /** Whether a row's kind or sub-kind is sold on the copy: a kind may be partly sold. */
        rowState: (section: SheetSection, row: DepartmentKind): SellState => {
            if (department === null) return 'off';
            if (section.kind === null) return kindState(department, row, off);

            return isSubKindSold(department, section.kind, row, off) ? 'on' : 'off';
        },
        /** Ticks a row's kind, or sub-kind, on the copy. */
        setRow: (section: SheetSection, row: DepartmentKind, isOn: boolean) => {
            if (department === null) return;
            setOff(section.kind === null ? withKind(off, department, row, isOn) : withSubKind(off, department, section.kind, row, isOn));
        },
        turnAllOn: () => department && setOff(withDepartment(off, department, true)),
    };
}

/**
 * Save: the sheet's copy sent to the server, then the sheet closed; nothing sent when nothing changed.
 *
 * @param choices The sheet's copy of the switches.
 * @param saveWith Saves a set of switches, resolving true once the server holds it.
 * @param close Slides the sheet out.
 * @returns The save and whether it is in flight.
 */
function useSheetSave(choices: { off: Off; hasChanged: boolean }, saveWith: (off: Off) => Promise<boolean>, close: () => void) {
    const [isSaving, setIsSaving] = useState(false);

    return {
        isSaving,
        save: async () => {
            if (!choices.hasChanged) return close();
            setIsSaving(true);
            const isSaved = await saveWith(choices.off);
            setIsSaving(false);
            if (isSaved) close();
        },
    };
}

/**
 * The sheet sliding out: the closing state for the animation, then the sheet gone.
 *
 * @param onGone Called once the slide has run.
 * @returns Whether it is sliding out, the close that starts it, and a cancel for a sheet opened again meanwhile.
 */
function useSlideOut(onGone: () => void) {
    const [isClosing, setIsClosing] = useState(false);
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    return {
        isClosing,
        close: () => {
            if (isClosing) return;
            setIsClosing(true);
            timer.current = window.setTimeout(() => {
                setIsClosing(false);
                onGone();
            }, prefersReducedMotion() ? 0 : SLIDE_OUT_MS);
        },
        cancel: () => {
            window.clearTimeout(timer.current);
            setIsClosing(false);
        },
    };
}

/**
 * Whether the merchant asked their system for less motion, so the sheet goes at once.
 *
 * @returns True when `prefers-reduced-motion: reduce` matches.
 */
function prefersReducedMotion(): boolean {
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
