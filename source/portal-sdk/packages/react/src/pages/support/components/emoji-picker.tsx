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

import { Search } from 'lucide-react';
import { memo } from 'react';

import { useEmojiPicker } from '../hooks/use-emoji-picker';
import { emojiGroupIcon, emojiGroupLabel } from '../lib/emoji-groups';
import type { EmojiGroup, EmojiSection } from '../lib/emoji-search';
import { t } from '../../../i18n/index';

type EmojiPickerProps = { position: { top: number; left: number }; onPick: (emoji: string) => void; onClose: (shouldRestoreFocus: boolean) => void };

/**
 * Every emoji, by group, with a search: the full list behind the reaction bar's "+".
 *
 * @param props.position Where the panel sits in the conversation pane, in pixels.
 * @param props.onPick Called with the emoji chosen.
 * @param props.onClose Called when it closes without a choice; true when focus should go back to what opened it.
 * @returns The panel.
 */
export function EmojiPicker({ position, onPick, onClose }: EmojiPickerProps) {
    const picker = useEmojiPicker(onPick, onClose);

    return (
        <div
            ref={picker.panel}
            className="ffl-emoji-picker"
            role="dialog"
            aria-label={t('Choose a reaction')}
            tabIndex={-1}
            style={{ top: position.top, left: position.left }}
            onKeyDown={picker.onKeyDown}
            onBlur={picker.onBlur}
        >
            <label className="ffl-emoji-picker__search">
                <Search className="ffl-icon" aria-hidden="true" />
                <input
                    ref={picker.search}
                    type="text"
                    role="combobox"
                    aria-expanded="true"
                    aria-autocomplete="list"
                    aria-controls={picker.listId}
                    aria-activedescendant={picker.activeEntry ? picker.optionId(picker.activeIndex) : undefined}
                    aria-label={t('Search emoji')}
                    placeholder={t('Search emoji')}
                    autoComplete="off"
                    spellCheck={false}
                    value={picker.query}
                    onChange={event => picker.setQuery(event.target.value)}
                />
            </label>
            {picker.groups && picker.query === '' && <GroupTabs groups={picker.groups} current={picker.sectionInView} onJump={picker.jumpTo} />}
            <div ref={picker.list} id={picker.listId} className="ffl-emoji-picker__list" role="listbox" aria-label={t('Emoji')} onScroll={picker.onListScroll}>
                {picker.hasFailed && <p className="ffl-emoji-picker__note">{t('The emoji could not be loaded. Close this and try again.')}</p>}
                {!picker.hasFailed && !picker.groups && <p className="ffl-emoji-picker__note">{t('Loading emoji…')}</p>}
                {picker.groups && picker.sections[0]?.emoji.length === 0 && <p className="ffl-emoji-picker__note">{t('No emoji found.')}</p>}
                {picker.sections.map((section, sectionIndex) => {
                    const start = picker.sectionStart(sectionIndex);
                    const isActiveHere = picker.activeIndex >= start && picker.activeIndex < start + section.emoji.length;

                    return (
                        <Section
                            key={section.id}
                            section={section}
                            start={start}
                            activeIndex={isActiveHere ? picker.activeIndex : -1}
                            optionId={picker.optionId}
                            onHighlight={picker.highlight}
                            onPick={picker.pick}
                        />
                    );
                })}
            </div>
            <div className="ffl-emoji-picker__foot" aria-hidden="true">
                {picker.activeEntry && (
                    <>
                        <span className="ffl-emoji-picker__preview">{picker.activeEntry[0]}</span>
                        <span className="ffl-emoji-picker__name">{picker.activeEntry[1]}</span>
                    </>
                )}
            </div>
        </div>
    );
}

type GroupTabsProps = { groups: EmojiGroup[]; current: string | null; onJump: (sectionId: string) => void };

/**
 * One button per group, each scrolling the list to it; the group in view is marked.
 *
 * @param props.groups The groups.
 * @param props.current The group in view.
 * @param props.onJump Scrolls to a group.
 * @returns The row of buttons.
 */
function GroupTabs({ groups, current, onJump }: GroupTabsProps) {
    return (
        <div className="ffl-emoji-picker__tabs">
            {groups.map(group => {
                const Icon = emojiGroupIcon(group.id);

                return (
                    <button
                        key={group.id}
                        type="button"
                        className="ffl-emoji-picker__tab"
                        aria-label={emojiGroupLabel(group.id)}
                        title={emojiGroupLabel(group.id)}
                        aria-current={group.id === current ? 'true' : undefined}
                        onClick={() => onJump(group.id)}
                    >
                        <Icon className="ffl-icon" aria-hidden="true" />
                    </button>
                );
            })}
        </div>
    );
}

type SectionProps = {
    section: EmojiSection;
    start: number;
    activeIndex: number;
    optionId: (index: number) => string;
    onHighlight: (index: number) => void;
    onPick: (index: number) => void;
};

/**
 * One group's heading and its emoji as options. Redrawn only when its highlight changes.
 *
 * @param props.section The group, or the search's matches.
 * @param props.start Its first emoji's index across every section.
 * @param props.activeIndex The highlighted emoji when it is in this section, else -1.
 * @param props.optionId An option's element id.
 * @param props.onHighlight Highlights an emoji.
 * @param props.onPick Chooses an emoji.
 * @returns The section.
 */
const Section = memo(function Section({ section, start, activeIndex, optionId, onHighlight, onPick }: SectionProps) {
    const headingId = `${optionId(start)}-heading`;

    return (
        <div className="ffl-emoji-picker__section" role="group" aria-labelledby={headingId}>
            <div className="ffl-emoji-picker__heading" id={headingId} data-section={section.id}>
                {emojiGroupLabel(section.id)}
            </div>
            <div className="ffl-emoji-picker__grid">
                {section.emoji.map(([emoji, name], position) => {
                    const index = start + position;

                    return (
                        <div
                            key={emoji}
                            id={optionId(index)}
                            role="option"
                            aria-selected={index === activeIndex}
                            aria-label={name}
                            className={index === activeIndex ? 'ffl-emoji-picker__option is-active' : 'ffl-emoji-picker__option'}
                            data-index={index}
                            onMouseDown={event => event.preventDefault()}
                            onMouseEnter={() => onHighlight(index)}
                            onClick={() => onPick(index)}
                        >
                            {emoji}
                        </div>
                    );
                })}
            </div>
        </div>
    );
});
