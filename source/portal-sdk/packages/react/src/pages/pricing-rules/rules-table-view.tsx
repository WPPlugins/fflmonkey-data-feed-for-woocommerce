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

import { ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';

import { RecordLink } from '../../shared/record-link';
import { RulesTableHead } from './rules-table-head';
import type { PricingRule } from './api';
import { priceWords } from './price-shape';
import type { ScopeOptions } from './product-scope';
import { RuleAxes } from './rule-axes';
import type { RuleDrag } from './use-rule-drag';
import { t } from '../../i18n/index';

type RulesTableViewProps = {
    ordered: PricingRule[];
    isReordering: boolean;
    options: ScopeOptions;
    drag: RuleDrag;
    onMove: (from: number, to: number) => void;
    onToggle: (rule: PricingRule) => void;
    onDelete: (id: number) => void;
};

/**
 * The rules in their order: a draggable row each, marked with its rule's id, with its order arrows, name, price, switch and actions.
 *
 * @param props The rules, the drag state, and the handlers for each control.
 * @returns The table.
 */
export function RulesTableView({ ordered, isReordering, options, drag, onMove, onToggle, onDelete }: RulesTableViewProps) {
    return (
        <table className="table">
            <RulesTableHead />
            <tbody>
                {ordered.length === 0 ? (
                    <tr>
                        <td colSpan={5} className="text-center" style={{ padding: 40 }}>
                            <p style={{ color: 'var(--ffl-dim)' }}>{t('No pricing rules configured yet.')}</p>
                            <p style={{ marginTop: 10 }}>
                                <Link className="button" to="/data-feed/pricing-rules/new">
                                    {t('Create your first rule')}
                                </Link>
                            </p>
                        </td>
                    </tr>
                ) : (
                    ordered.map((rule, index) => (
                        <tr
                            key={rule.id}
                            data-record-id={rule.id}
                            draggable={!isReordering}
                            onDragStart={() => drag.startDrag(index)}
                            onDragOver={event => drag.dragOverRow(event, index)}
                            onDragEnd={drag.endDrag}
                            onDrop={event => drag.drop(event, index)}
                            className={
                                (drag.dragOver === index && drag.dragFrom !== null && drag.dragFrom !== index
                                    ? 'pr-drop-target '
                                    : '') +
                                (drag.dragFrom === index ? 'pr-dragging ' : '') +
                                (rule.disabled ? 'pr-paused' : '')
                            }
                        >
                            <td className="pr-order-cell">
                                <span className="pr-drag-handle" aria-hidden="true">
                                    ⠿
                                </span>
                                <span className="pr-order-num">{index + 1}</span>
                                <span className="pr-order-arrows">
                                    <button
                                        type="button"
                                        className="pr-arrow"
                                        aria-label={t('Move {name} up', { name: rule.name })}
                                        disabled={index === 0 || isReordering}
                                        onClick={() => onMove(index, index - 1)}
                                    >
                                        <ChevronUp aria-hidden="true" />
                                    </button>
                                    <button
                                        type="button"
                                        className="pr-arrow"
                                        aria-label={t('Move {name} down', { name: rule.name })}
                                        disabled={index === ordered.length - 1 || isReordering}
                                        onClick={() => onMove(index, index + 1)}
                                    >
                                        <ChevronDown aria-hidden="true" />
                                    </button>
                                </span>
                            </td>
                            <td>
                                <strong>{rule.name}</strong>
                                <RuleAxes rule={rule} options={options} />
                            </td>
                            <td>{priceWords(rule)}</td>
                            <td>
                                <button
                                    type="button"
                                    role="switch"
                                    className="pr-switch"
                                    aria-checked={!rule.disabled}
                                    aria-label={t('{name} on', { name: rule.name })}
                                    onClick={() => onToggle(rule)}
                                />
                            </td>
                            <td>
                                <div className="pr-row-actions">
                                    <Link
                                        className="button-secondary"
                                        to={`/data-feed/product-feed?pricing_rules=${rule.id}`}
                                    >
                                        {t('Products')}
                                    </Link>
                                    <RecordLink
                                        className="button-secondary"
                                        to={`/data-feed/pricing-rules/${rule.id}`}
                                        recordId={rule.id}
                                    >
                                        {t('Edit')}
                                    </RecordLink>
                                    <button
                                        type="button"
                                        className="button-danger"
                                        onClick={() => onDelete(rule.id)}
                                    >
                                        {t('Delete')}
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))
                )}
            </tbody>
        </table>
    );
}
