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

import { CategoryModal } from './category-modal';
import { GeneratingView } from './generating-view';
import { PlacementSearchView } from './placement-search-view';
import { PlacementSkeletonView } from './placement-skeleton-view';
import { PlacementTableView } from './placement-table-view';
import { RemovalWarningView } from './removal-warning-view';
import { SetupFormView } from './setup-form-view';
import type { CategorySetup } from './use-category-setup';
import { t } from '../../i18n/index';

type CategorySetupBodyProps = {
    setup: CategorySetup;
    /** The store's platform, as a merchant writes it. */
    platform: string;
    /** The page draws "Change my answers" beside its description, so the proposal leaves it out. */
    hasBackInHead?: boolean;
};

/** The setup between its heading and its buttons: the form, the proposal being drafted, or the proposal; and the category modal. */
export function CategorySetupBody({ setup, platform, hasBackInHead = false }: CategorySetupBodyProps) {
    return (
        <div className="cs-body">
            {setup.stage === 'form' && <SetupFormView rows={setup.rows} answers={setup.answers} onAnswer={setup.setAnswer} />}
            {setup.stage === 'generating' && <GeneratingView steps={setup.steps} />}
            {setup.stage === 'proposal' && <ProposalView setup={setup} hasBackInHead={hasBackInHead} />}
            {setup.error && (
                <div className="notice notice-error" role="alert">
                    <p>{setup.error}</p>
                </div>
            )}
            {setup.modal && (
                <CategoryModal request={setup.modal} options={setup.options} platform={platform} onClose={setup.closeModal} onSubmit={setup.submitModal} />
            )}
        </div>
    );
}

/** The proposal: the way back to the answers unless the page draws it, what saving removes, the departments with no place, and the table to change, or why there is nothing to place. */
function ProposalView({ setup, hasBackInHead }: { setup: CategorySetup; hasBackInHead: boolean }) {
    return (
        <section className="cs-result">
            {!hasBackInHead && (
                <div className="cs-result__bar">
                    <ChangeAnswersButton onClick={setup.changeAnswers} />
                </div>
            )}
            {setup.note && <p className="cs-note">{setup.note}</p>}
            {setup.removals.length > 0 && <RemovalWarningView lines={setup.removals} confirmed={setup.confirmed} onConfirm={setup.setConfirmed} />}
            {setup.unplaced && (
                <div className="notice notice-warning cs-unplaced" role="status">
                    <p>{setup.unplaced}</p>
                </div>
            )}
            {setup.isLoading ? (
                <PlacementSkeletonView />
            ) : setup.isNothingOffered ? (
                <p className="cs-empty">{t('Nothing to choose yet: turn on a distributor first.')}</p>
            ) : (
                <>
                    <PlacementSearchView query={setup.search.query} hasNoMatch={setup.search.hasNoMatch} onSearch={setup.search.search} />
                    {!setup.search.hasNoMatch && (
                        <PlacementTableView
                            sold={setup.search.rows}
                            placements={setup.proposal.placements}
                            options={setup.options}
                            expanded={setup.expanded}
                            onRowClick={setup.openFromRow}
                            onToggle={setup.toggle}
                            onPick={setup.pick}
                            onCreate={setup.openCreate}
                            onRename={setup.openRename}
                        />
                    )}
                </>
            )}
        </section>
    );
}

/**
 * The way back from the proposal to the answers.
 *
 * @param props         The button's click.
 * @param props.onClick Goes back to the answers.
 * @returns The button.
 */
export function ChangeAnswersButton({ onClick }: { onClick: () => void }) {
    return (
        <button type="button" className="cs-link" onClick={onClick}>
            <span aria-hidden="true">←</span> {t('Change my answers')}
        </button>
    );
}
