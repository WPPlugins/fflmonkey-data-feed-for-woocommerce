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

import { AnswerIcon } from './answer-icon';
import type { FormRow, SetupAnswers } from './setup-answers';
import { t } from '../../i18n/index';

type SetupFormViewProps = {
    rows: FormRow[];
    answers: SetupAnswers;
    onAnswer: (key: keyof SetupAnswers, value: string) => void;
};

/** The setup's choices on one short form, one row each, with what the picked answer does under it. */
export function SetupFormView({ rows, answers, onAnswer }: SetupFormViewProps) {
    if (rows.length === 0) {
        return <p className="cs-says">{t('Your store has no categories of its own, so FFL Monkey’s categories are made as your products arrive.')}</p>;
    }

    return (
        <section className="cs-form">
            {rows.map(row => (
                <FormRowView key={row.key} row={row} value={answers[row.key]} onAnswer={onAnswer} />
            ))}
        </section>
    );
}

/** One row: its label and hint, its choices as one segmented control (each with its icon), and the picked one's line. */
function FormRowView({ row, value, onAnswer }: { row: FormRow; value: string; onAnswer: SetupFormViewProps['onAnswer'] }) {
    const picked = row.choices.find(choice => choice.value === value) ?? row.choices[0];

    return (
        <div className="cs-row">
            <div className="cs-row__label">
                <b>{row.label}</b>
                <span>{row.hint}</span>
            </div>
            <div>
                <div className="cs-seg" role="radiogroup" aria-label={row.label}>
                    {row.choices.map(choice => (
                        <button
                            key={choice.value}
                            type="button"
                            role="radio"
                            aria-checked={choice.value === picked.value}
                            className={choice.isDanger ? 'is-danger' : undefined}
                            onClick={() => onAnswer(row.key, choice.value)}
                        >
                            <AnswerIcon row={row.key} value={choice.value} />
                            {choice.label}
                        </button>
                    ))}
                </div>
                <p className={picked.isDanger ? 'cs-says is-danger' : 'cs-says'}>{picked.says}</p>
            </div>
        </div>
    );
}
