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

import type { ChangeEvent } from 'react';

import { ConditionLine } from './condition-line-view';
import type { Condition, ConditionOptions, FieldChoice, FieldId, RuleMode } from './rule-model';
import { msg, t } from '../../../i18n/index';

/** The two ways of saying which products: conditions, or a list of codes. */
const MODES: Array<{ id: RuleMode; label: string }> = [
    { id: 'match', label: msg('Matching products') },
    { id: 'list', label: msg('A list of UPCs or SKUs') },
];

type RuleModeTabsProps = {
    /** What the two tabs choose, for a screen reader. */
    label: string;
    mode: RuleMode;
    onMode: (mode: RuleMode) => void;
};

/**
 * The two tabs: "Matching products" and "A list of UPCs or SKUs".
 *
 * @param props What the tabs choose, the one chosen, and the handler.
 * @returns The tabs.
 */
export function RuleModeTabs({ label, mode, onMode }: RuleModeTabsProps) {
    return (
        <div className="rm-tabs" role="radiogroup" aria-label={label}>
            {MODES.map(choice => (
                <button key={choice.id} type="button" role="radio" aria-checked={mode === choice.id} onClick={() => onMode(choice.id)}>
                    {t(choice.label)}
                </button>
            ))}
        </div>
    );
}

type ConditionSentenceProps = {
    /** The words before the first condition: "Leave out products where". */
    lead: string;
    conditions: Condition[];
    /** The fields the sentence offers; an exclusion's by default. */
    fields?: readonly FieldChoice[];
    options: ConditionOptions;
    areOptionsLoading: boolean;
    canAdd: boolean;
    onField: (index: number, field: FieldId) => void;
    onChange: (index: number, next: Condition) => void;
    onRemove: (index: number) => void;
    onAdd: () => void;
};

/**
 * The conditions as a sentence: its lead, one line each, and the way to add another.
 *
 * @param props The lead, the conditions, the fields and names they pick from, and the handlers.
 * @returns The sentence.
 */
export function ConditionSentence({ lead, conditions, fields, options, areOptionsLoading, canAdd, onField, onChange, onRemove, onAdd }: ConditionSentenceProps) {
    return (
        <div className="rm-sentence">
            <p className="rm-sentence__lead">{lead}</p>
            <div className="rm-conds">
                {conditions.map((condition, index) => (
                    <ConditionLine
                        key={condition.field}
                        index={index}
                        conditions={conditions}
                        fields={fields}
                        options={options}
                        areOptionsLoading={areOptionsLoading}
                        onField={onField}
                        onChange={onChange}
                        onRemove={onRemove}
                    />
                ))}
            </div>
            {canAdd && (
                <button type="button" className="rm-link" onClick={onAdd}>
                    {t('+ and another condition')}
                </button>
            )}
        </div>
    );
}

type CodeListBoxProps = {
    codes: string;
    /** The codes that found nothing, in words, or ''. */
    missingWords: string;
    onCodes: (text: string) => void;
    onCsv: (event: ChangeEvent<HTMLInputElement>) => void;
};

/**
 * The pasted list: the box, what the codes found, and a CSV to add from.
 *
 * @param props The codes as typed, what found nothing, and the handlers.
 * @returns The list.
 */
export function CodeListBox({ codes, missingWords, onCodes, onCsv }: CodeListBoxProps) {
    return (
        <div className="rm-list">
            <textarea
                className="rm-codes"
                aria-label={t('UPCs or distributor SKUs')}
                placeholder={t('Paste UPCs or distributor SKUs. One per line, or separated by commas. A spreadsheet column works too.')}
                value={codes}
                onChange={event => onCodes(event.currentTarget.value)}
            />
            <div className="rm-codes-foot">
                <span>{missingWords}</span>
                <label className="rm-link rm-upload">
                    {t('Upload a CSV')}
                    <input type="file" accept=".csv,text/csv,text/plain" onChange={onCsv} />
                </label>
            </div>
        </div>
    );
}
