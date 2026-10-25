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

import { useCallback, useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';

import { isGridKey, moveInGrid } from '../lib/emoji-grid';
import { pickerSections } from '../lib/emoji-search';
import { useEmojiData } from './use-emoji-data';

/**
 * The emoji picker: its search, the highlighted emoji the keyboard moves, the section in view, and closing on Escape or a press outside.
 *
 * @param onPick Called with the emoji chosen.
 * @param onClose Called when the picker should close without a choice; true when focus should go back to what opened it.
 * @returns The sections to draw, the search, the highlight, the element refs, and the handlers.
 */
export function useEmojiPicker(onPick: (emoji: string) => void, onClose: (shouldRestoreFocus: boolean) => void) {
    const { groups, hasFailed } = useEmojiData();
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const [sectionInView, setSectionInView] = useState<string | null>(null);
    const panel = useRef<HTMLDivElement>(null);
    const search = useRef<HTMLInputElement>(null);
    const list = useRef<HTMLDivElement>(null);
    const idPrefix = useId();

    const sections = groups ? pickerSections(groups, query) : [];
    const sectionSizes = sections.map(section => section.emoji.length);
    const entries = sections.flatMap(section => section.emoji);
    const activeEntry = entries[activeIndex] ?? null;
    const latest = useRef({ entries, onPick });
    latest.current = { entries, onPick };

    useEffect(() => {
        search.current?.focus();
    }, []);

    useEffect(() => {
        const closeOutside = (event: Event) => {
            if (panel.current && !event.composedPath().includes(panel.current)) onClose(false);
        };
        document.addEventListener('pointerdown', closeOutside, true);

        return () => document.removeEventListener('pointerdown', closeOutside, true);
    }, [onClose]);

    useEffect(() => {
        const option = list.current?.querySelector(`[data-index="${activeIndex}"]`);
        if (option && typeof option.scrollIntoView === 'function') option.scrollIntoView({ block: 'nearest' });
    }, [activeIndex]);

    // Stable, so a section the highlight did not touch is not drawn again.
    const pick = useCallback((index: number) => {
        const entry = latest.current.entries[index];
        if (entry) latest.current.onPick(entry[0]);
    }, []);
    const optionId = useCallback((index: number) => `${idPrefix}-emoji-${index}`, [idPrefix]);

    return {
        groups,
        hasFailed,
        query,
        sections,
        activeIndex,
        activeEntry,
        sectionInView: sectionInView ?? sections[0]?.id ?? null,
        panel,
        search,
        list,
        optionId,
        listId: `${idPrefix}-emoji-list`,
        sectionStart: (sectionIndex: number) => sectionSizes.slice(0, sectionIndex).reduce((sum, size) => sum + size, 0),
        setQuery: (text: string) => {
            setQuery(text);
            setActiveIndex(0);
            if (list.current) list.current.scrollTop = 0;
        },
        highlight: setActiveIndex,
        pick,
        jumpTo: (sectionId: string) => {
            const sectionIndex = sections.findIndex(section => section.id === sectionId);
            if (sectionIndex === -1) return;
            setActiveIndex(sectionSizes.slice(0, sectionIndex).reduce((sum, size) => sum + size, 0));
            setSectionInView(sectionId);
            const heading = list.current?.querySelector<HTMLElement>(`[data-section="${sectionId}"]`);
            if (heading && list.current) list.current.scrollTop = heading.offsetTop;
            search.current?.focus();
        },
        onListScroll: () => {
            const container = list.current;
            if (!container) return;
            const headings = Array.from(container.querySelectorAll<HTMLElement>('[data-section]'));
            const current = headings.filter(heading => heading.offsetTop <= container.scrollTop + 4).pop() ?? headings[0];
            if (current) setSectionInView(current.dataset.section ?? null);
        },
        onBlur: (event: FocusEvent) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onClose(false);
        },
        onKeyDown: (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                onClose(true);
                return;
            }
            if (event.target !== search.current && event.target !== panel.current) return;
            if (event.key === 'Enter') {
                event.preventDefault();
                pick(activeIndex);
                return;
            }
            if (!isGridKey(event.key) || entries.length === 0) return;
            event.preventDefault();
            setActiveIndex(moveInGrid(sectionSizes, activeIndex, event.key));
        },
    };
}
