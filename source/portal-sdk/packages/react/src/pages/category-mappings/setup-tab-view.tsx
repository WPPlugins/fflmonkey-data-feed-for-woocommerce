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

import type { MouseEvent } from 'react';

import { CategorySetupBody, ChangeAnswersButton } from '../category-setup/category-setup-body';
import type { CategorySetup } from '../category-setup/use-category-setup';
import type { CategoryMappingsResponse } from './api';
import type { SavedPlacementLine } from './nothing-offered-model';
import { NothingOfferedView } from './nothing-offered-view';
import { t, tn } from '../../i18n/index';

type SetupTabViewProps = {
    data: CategoryMappingsResponse;
    setup: CategorySetup;
    platform: string;
    head: { title: string; text: string };
    savedLines: readonly SavedPlacementLine[];
    distributorsLink: { href: string; onClick: (event: MouseEvent<HTMLAnchorElement>) => void };
};

/** The Categories tab: the stage's heading, what the store's categories cannot show, the setup, and one Save; with nothing offered, the saved placements to read instead. */
export function SetupTabView({ data, setup, platform, head, savedLines, distributorsLink }: SetupTabViewProps) {
    return (
        <div className="content-wrapper cm">
            <h2 className="cm-title">{head.title}</h2>
            <div className="cm-intro">
                {head.text && <p className="content-description">{head.text}</p>}
                {setup.stage === 'proposal' && !setup.isNothingOffered && <ChangeAnswersButton onClick={setup.changeAnswers} />}
            </div>

            {data.orphans.length > 0 && (
                <div className="notice notice-warning cm-orphans">
                    <p>
                        {tn(
                            'One mapping refers to a category that no longer exists: {slugs}. They are kept rather than deleted, and no longer do anything.',
                            '{count} mappings refer to a category that no longer exists: {slugs}. They are kept rather than deleted, and no longer do anything.',
                            data.orphans.length,
                            { slugs: data.orphans.map(orphan => orphan.canonical_slug).join(', ') },
                        )}
                    </p>
                </div>
            )}

            {data.store_categories_truncated && (
                <p className="cm-note">{t('Your store has more categories than we can list, so some of them are missing from the list you choose from.')}</p>
            )}

            {setup.isNothingOffered ? (
                <NothingOfferedView lines={savedLines} distributorsLink={distributorsLink} />
            ) : (
                <>
                    <CategorySetupBody setup={setup} platform={platform} hasBackInHead />

                    <div className="cm-foot">
                        <span className="cs-space" />
                        <button type="button" className="button button-primary cm-save" onClick={setup.primary} disabled={!setup.canPrimary}>
                            {setup.primaryLabel}
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
