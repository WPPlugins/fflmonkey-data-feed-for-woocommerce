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

import { Fragment } from 'react';

import { DepartmentIcon } from '../../shared/department-icon';
import type { PlaceOption } from './place-options';
import type { Target } from './proposal';
import type { SoldCategory, SoldDepartment } from './sold-tree';
import { TreeSelect } from './tree-select';
import { t } from '../../i18n/index';

type PlacementTableViewProps = {
    sold: readonly SoldDepartment[];
    placements: Readonly<Record<string, Target>>;
    options: readonly PlaceOption[];
    expanded: ReadonlySet<string>;
    onRowClick: (slug: string, target: EventTarget) => void;
    onToggle: (slug: string) => void;
    onPick: (slug: string, target: Target | null) => void;
    onCreate: (name: string, slug: string, rowName: string) => void;
    onRename: (target: Target) => void;
};

/** Where each department and kind the store sells goes: our category on the left, the store's on the right, in a picker. */
export function PlacementTableView(props: PlacementTableViewProps) {
    return (
        <div className="cs-table" role="table" aria-label={t('Where your products go')}>
            <PlacementTableHead />
            {props.sold.map(department => (
                <Fragment key={department.slug}>
                    <PlacementRow {...props} category={department} department={department} />
                    {props.expanded.has(department.slug) &&
                        department.kinds.map(kind => <PlacementRow key={kind.slug} {...props} category={kind} department={department} />)}
                </Fragment>
            ))}
        </div>
    );
}

/** The table's header row: what we import on the left, where it goes in the store on the right. */
export function PlacementTableHead() {
    return (
        <div className="cs-tr cs-tr--head" role="row">
            <span />
            <span role="columnheader">{t('What we import')}</span>
            <span />
            <span role="columnheader">{t('In your store')}</span>
        </div>
    );
}

type PlacementRowProps = PlacementTableViewProps & { category: SoldCategory; department: SoldDepartment };

/** One row: an arrow for a department with kinds, the name and count, and the picker. A kind left empty follows its department. */
function PlacementRow({ category, department, placements, options, expanded, onRowClick, onToggle, onPick, onCreate, onRename }: PlacementRowProps) {
    const isKind = category !== department;
    const canOpen = !isKind && department.kinds.length > 0;
    const isOpen = expanded.has(department.slug);

    return (
        <div
            className={['cs-tr', isKind ? 'is-kind' : '', canOpen ? 'is-openable' : ''].filter(Boolean).join(' ')}
            role="row"
            onClick={canOpen ? event => onRowClick(department.slug, event.target) : undefined}
        >
            {canOpen ? (
                <button
                    type="button"
                    className="cs-caret"
                    aria-expanded={isOpen}
                    aria-label={isOpen ? t('Hide the kinds of {name}', { name: department.name }) : t('Show the kinds of {name}', { name: department.name })}
                    onClick={() => onToggle(department.slug)}
                >
                    ›
                </button>
            ) : (
                <span />
            )}
            <span className="cs-what" role="cell">
                {!isKind && <DepartmentIcon slug={department.slug} className="cs-ico" />}
                <span>
                    {category.name} <span className="cs-count">{category.count.toLocaleString('en-US')}</span>
                </span>
            </span>
            <span className="cs-to" aria-hidden="true">
                →
            </span>
            <span role="cell">
                <label className="cs-sr" htmlFor={`cs-place-${category.slug}`}>
                    {t('Where {name} goes', { name: category.name })}
                </label>
                <TreeSelect
                    inputId={`cs-place-${category.slug}`}
                    value={placements[category.slug] ?? null}
                    options={options}
                    placeholder={isKind ? t('Same as {name}', { name: department.name }) : t('Choose a category…')}
                    isWarning={!isKind}
                    isClearable={isKind}
                    onChange={target => onPick(category.slug, target)}
                    onCreate={name => onCreate(name, category.slug, category.name)}
                    onRename={onRename}
                />
            </span>
        </div>
    );
}
