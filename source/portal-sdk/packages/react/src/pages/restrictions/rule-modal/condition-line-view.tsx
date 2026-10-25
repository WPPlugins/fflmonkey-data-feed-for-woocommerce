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

import Select from 'react-select';

import { TriggerSetEditor, type TriggerOption } from '../../../components/trigger-set-editor';
import { COST_COMPARISONS, FIELDS, freeFields, type Condition, type ConditionOptions, type CostComparison, type FieldChoice, type FieldId } from './rule-model';
import { msg, t } from '../../../i18n/index';

type Choice<Value extends string> = { value: Value; label: string };

type ConditionLineProps = {
    index: number;
    conditions: Condition[];
    /** The fields the sentence offers; an exclusion's by default. */
    fields?: readonly FieldChoice[];
    options: ConditionOptions;
    areOptionsLoading: boolean;
    onField: (index: number, field: FieldId) => void;
    onChange: (index: number, next: Condition) => void;
    onRemove: (index: number) => void;
};

/** One condition of the sentence: "and" on its own line after the first, then what it checks, how, the value, and its remove button. */
export function ConditionLine({ index, conditions, fields = FIELDS, options, areOptionsLoading, onField, onChange, onRemove }: ConditionLineProps) {
    const condition = conditions[index];
    const choices = freeFields(conditions, index, fields).map(field => ({ value: field.id, label: t(field.label) }));

    return (
        <>
            {index > 0 && <span className="rm-cond__and">{t('and')}</span>}
            <div className="rm-cond">
                <SingleSelect<FieldId>
                    label={t('What to check')}
                    choices={choices}
                    value={condition.field}
                    onChange={field => onField(index, field)}
                />
                <ComparisonCell condition={condition} onChange={next => onChange(index, next)} />
                <div className="rm-cond__value">
                    <ValueCell index={index} condition={condition} options={options} isLoading={areOptionsLoading} onChange={next => onChange(index, next)} />
                </div>
                {conditions.length > 1 ? (
                    <button type="button" className="rm-cond__remove" aria-label={t('Remove this condition')} onClick={() => onRemove(index)}>
                        ×
                    </button>
                ) : (
                    <span />
                )}
            </div>
        </>
    );
}

/** How the condition compares: words for a pick or stock, a picker for cost. */
function ComparisonCell({ condition, onChange }: { condition: Condition; onChange: (next: Condition) => void }) {
    if (condition.field === 'stock') return <span className="rm-cond__op">{t('is less than')}</span>;
    if (condition.field !== 'cost') return <span className="rm-cond__op">{t('is')}</span>;

    return (
        <SingleSelect<CostComparison>
            label={t('How')}
            choices={COST_COMPARISONS.map(comparison => ({ value: comparison.id, label: t(comparison.label) }))}
            value={condition.comparison}
            onChange={comparison => onChange({ ...condition, comparison, upTo: '' })}
        />
    );
}

type ValueCellProps = {
    index: number;
    condition: Condition;
    options: ConditionOptions;
    isLoading: boolean;
    onChange: (next: Condition) => void;
};

/** The value: the names picked, the stock floor, or the cost. */
function ValueCell({ index, condition, options, isLoading, onChange }: ValueCellProps) {
    const inputId = `rm-value-${index}`;

    if (condition.field === 'stock') {
        return (
            <>
                <NumberInput label={t('Stock')} step="1" value={condition.amount} onChange={amount => onChange({ ...condition, amount })} />
                <span className="rm-cond__note">{t('at every distributor')}</span>
            </>
        );
    }

    if (condition.field === 'cost') {
        return (
            <>
                <MoneyInput label={t('Cost to you')} value={condition.amount} onChange={amount => onChange({ ...condition, amount })} />
                {condition.comparison === 'between' && (
                    <>
                        <span className="rm-cond__note">{t('and')}</span>
                        <MoneyInput label={t('Up to')} value={condition.upTo} onChange={upTo => onChange({ ...condition, upTo })} />
                    </>
                )}
            </>
        );
    }

    const pick = PICKS[condition.field];

    return (
        <div className="rm-cond__pick">
            <label className="ex-sr" htmlFor={inputId}>
                {t(pick.label)}
            </label>
            <TriggerSetEditor
                inputId={inputId}
                value={condition.values}
                onChange={values => onChange({ ...condition, values: values.map(value => (condition.field === 'distributor' ? String(value) : Number(value))) })}
                options={pick.options(options)}
                placeholder={t(pick.placeholder)}
                isLoading={isLoading}
            />
        </div>
    );
}

/** For each field that picks names: its label, its placeholder, and where its names come from. */
const PICKS: Record<'category' | 'brand' | 'distributor' | 'kind', { label: string; placeholder: string; options: (options: ConditionOptions) => TriggerOption[] }> = {
    category: { label: msg('Category'), placeholder: msg('Choose categories…'), options: options => options.categories },
    brand: { label: msg('Brand'), placeholder: msg('Choose brands…'), options: options => options.manufacturers },
    distributor: { label: msg('Distributor'), placeholder: msg('Choose distributors…'), options: options => options.distributors ?? [] },
    kind: { label: msg('Kind of product'), placeholder: msg('Choose kinds…'), options: options => options.productClasses },
};

type SingleSelectProps<Value extends string> = {
    label: string;
    choices: Array<Choice<Value>>;
    value: Value;
    onChange: (value: Value) => void;
};

/** A short picker with no search box, in the same style as the name pickers. */
function SingleSelect<Value extends string>({ label, choices, value, onChange }: SingleSelectProps<Value>) {
    return (
        <Select<Choice<Value>, false>
            aria-label={label}
            className="ts-rs rm-select"
            classNamePrefix="ts-rs"
            isSearchable={false}
            options={choices}
            value={choices.find(choice => choice.value === value) ?? null}
            onChange={choice => choice && onChange(choice.value)}
        />
    );
}

type NumberInputProps = { label: string; step: string; value: string; onChange: (value: string) => void };

/** A small number box. */
function NumberInput({ label, step, value, onChange }: NumberInputProps) {
    return (
        <input
            type="number"
            className="rm-number"
            min="0"
            step={step}
            aria-label={label}
            value={value}
            onChange={event => onChange(event.currentTarget.value)}
        />
    );
}

/** A number box for dollars, with the sign in front. */
function MoneyInput({ label, value, onChange }: Omit<NumberInputProps, 'step'>) {
    return (
        <span className="rm-money">
            <NumberInput label={label} step="0.01" value={value} onChange={onChange} />
        </span>
    );
}
