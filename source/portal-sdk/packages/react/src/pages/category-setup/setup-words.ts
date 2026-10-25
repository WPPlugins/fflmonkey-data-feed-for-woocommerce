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

import type { Proposal } from './proposal';
import { categoriesToMake } from './save-plan';
import type { SetupAnswers, StoreFacts } from './setup-answers';
import { soldTotal, type SoldDepartment } from './sold-tree';
import type { SetupStage } from './use-category-setup';
import { t, tn } from '../../i18n/index';

/** Where the setup is shown: a step of the first setup, or the Categories tab. */
export type SetupPlace = 'onboarding' | 'tab';

/**
 * The heading and the line under it for the stage.
 *
 * @param stage The stage.
 * @param proposal The proposal.
 * @param isFresh True when the proposal was just drafted from the answers, false when it is the store's saved categories.
 * @param isNothingOffered True when the store's distributors offer no department yet, so there is nothing to change.
 * @returns The title and the text.
 */
export function stageHead(stage: SetupStage, proposal: Proposal, isFresh: boolean, isNothingOffered: boolean): { title: string; text: string } {
    if (stage === 'form') return { title: t('How should your categories be set up?'), text: '' };
    if (stage === 'generating') return { title: t('Generating your category proposal…'), text: t('Our AI is matching what you sell to your categories. You can change any of it before you save.') };
    if (isNothingOffered) return { title: isFresh ? t('Your category proposal') : t('Your categories'), text: '' };
    if (!isFresh) return { title: t('Your categories'), text: t('Where each department you sell goes in your store. Change any of it, then save.') };

    const made = categoriesToMake(proposal).length;

    return {
        title: t('Your category proposal'),
        text: made === 0
            ? t('Where each department you sell goes in your store. Change any of it, then save.')
            : tn('Where each department you sell goes, with {count} new category. Change any of it, then save.', 'Where each department you sell goes, with {count} new categories. Change any of it, then save.', made, { count: made.toLocaleString('en-US') }),
    };
}

/**
 * What saving removes, in words, the line about backups first.
 *
 * @param answers The answers that count.
 * @param facts What the form knows about the store.
 * @param defaultName The store's default category, where products left in no category go.
 * @returns The lines, or none when nothing is removed.
 */
export function removalLines(answers: SetupAnswers, facts: StoreFacts, defaultName: string | null): string[] {
    const lines = [t('We don’t back up your store. Make your own backup before you save, with your host or a backup plugin.')];

    if (facts.platform === 'magento') return [...lines, ...magentoRemovalLines(answers, facts)];

    if (answers.products === 'remove') {
        const count = facts.ownProducts ?? 0;
        lines.push(tn('{count} of your products goes to the WordPress trash, where WordPress keeps it for 30 days.', '{count} of your products go to the WordPress trash, where WordPress keeps them for 30 days.', count, { count: count.toLocaleString('en-US') }));
    }
    if (answers.categories === 'replace') {
        const deleted = tn('Your {count} category is deleted for good. WordPress has no trash for categories.', 'Your {count} categories are deleted for good. WordPress has no trash for categories.', facts.ownCategories, { count: facts.ownCategories.toLocaleString('en-US') });
        lines.push(answers.products === 'keep' && defaultName !== null ? `${deleted} ${t('Your own products in them move to {name}.', { name: defaultName })}` : deleted);
    }

    return lines;
}

/**
 * What saving removes in a Magento store: its own products are disabled, not trashed, and a category that holds FFL Monkey's
 * stays, since Magento deletes a category's children with it.
 *
 * @param answers The answers that count.
 * @param facts What the form knows about the store.
 * @returns The lines after the one about backups.
 */
function magentoRemovalLines(answers: SetupAnswers, facts: StoreFacts): string[] {
    const lines: string[] = [];

    if (answers.products === 'remove') {
        const count = facts.ownProducts ?? 0;
        lines.push(tn('{count} of your products is disabled: it stays in Magento, off your storefront.', '{count} of your products are disabled: they stay in Magento, off your storefront.', count, { count: count.toLocaleString('en-US') }));
    }
    if (answers.categories === 'replace') {
        lines.push(tn('Your {count} category is deleted for good, unless it holds FFL Monkey’s categories. Magento has no trash for categories.', 'Your {count} categories are deleted for good, except any that hold FFL Monkey’s categories. Magento has no trash for categories.', facts.ownCategories, { count: facts.ownCategories.toLocaleString('en-US') }));
    }

    return lines;
}

/**
 * The page's one primary button.
 *
 * @param stage The stage.
 * @param place Where the setup is shown.
 * @param isSaving True while a save runs.
 * @param isOursOnly True when the answers save FFL Monkey's tree with no proposal to look at.
 * @returns Its label.
 */
export function primaryLabel(stage: SetupStage, place: SetupPlace, isSaving: boolean, isOursOnly: boolean): string {
    if (isSaving) return t('Saving…');
    if (stage === 'generating') return t('Generating…');
    if (stage === 'form' && !isOursOnly) return t('Preview my categories');

    return place === 'onboarding' ? t('Save and continue') : t('Save');
}

/**
 * The steps the generating screen ticks off while the AI drafts the proposal.
 *
 * @param facts What the form knows about the store.
 * @param sold What the store sells.
 * @param answers The answers that count.
 * @returns The steps, in order.
 */
export function generatingSteps(facts: StoreFacts, sold: readonly SoldDepartment[], answers: SetupAnswers): string[] {
    const products = soldTotal(sold);

    return [
        tn('Reading your {count} category', 'Reading your {count} categories', facts.ownCategories, { count: facts.ownCategories.toLocaleString('en-US') }),
        tn('Matching the {count} department you sell', 'Matching the {count} departments you sell', sold.length, { count: sold.length.toLocaleString('en-US') }),
        tn('Deciding where {count} product goes', 'Deciding where {count} products go', products, { count: products.toLocaleString('en-US') }),
        answers.more === 'none' ? t('Finding the closest fit for the rest') : t('Proposing new categories'),
        t('Writing up the proposal'),
    ];
}

/**
 * The line naming the departments with no place, and where their products go until they have one.
 *
 * @param departments The departments without a place.
 * @param defaultName The store's default category, or null when it is not known.
 * @returns The line, or null when every department has a place.
 */
export function unplacedLine(departments: readonly SoldDepartment[], defaultName: string | null): string | null {
    if (departments.length === 0) return null;

    return tn(
        '{name} has no category in your store yet. Its products go to {place} until you choose one.',
        '{count} departments have no category in your store yet: {names}. Their products go to {place} until you choose where they go.',
        departments.length,
        {
            name: departments[0].name,
            names: departments.map(department => department.name).join(', '),
            count: departments.length.toLocaleString('en-US'),
            place: defaultName ?? t('your default category'),
        },
    );
}
