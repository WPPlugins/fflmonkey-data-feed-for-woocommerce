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

import type { Ref } from 'react';
import { Link } from 'react-router-dom';

import { ModalShell } from '../../shared/modal-shell';
import type { PricingRule } from './api';
import { StorePricingExample } from './store-pricing-example';
import { MarginField, RoundingField } from './store-pricing-fields-view';
import type { ExamplePrice, StoredPricing, StorePricingDraft } from './store-pricing-model';
import { t, tNodes } from '../../i18n/index';

type StorePricingViewProps = {
    draft: StorePricingDraft;
    marginInput: Ref<HTMLInputElement>;
    stored: StoredPricing;
    /** The stored settings in words, for the folded line. */
    facts: string[];
    /** The draft differs from what is saved, which the folded line says. */
    hasUnsavedChanges: boolean;
    /** Whether the modal with the fields is open. */
    isOpen: boolean;
    isSaving: boolean;
    changeButton: Ref<HTMLButtonElement>;
    dialogBody: Ref<HTMLDivElement>;
    example: ExamplePrice;
    everyProductRule: PricingRule | null;
    onOpen: () => void;
    onClose: () => void;
    onPatch: (patch: Partial<StorePricingDraft>) => void;
    onSave: () => void;
};

/**
 * The store-wide pricing card: one line with the settings in words and Change, which opens the setup's design in a modal.
 *
 * @param props The draft, what the server holds and in words, whether the modal is open, the example walk, a rule that leaves
 * the margin unused, the refs, and the handlers.
 * @returns The card, and the modal while it is open.
 */
export function StorePricingView(props: StorePricingViewProps) {
    const { facts, hasUnsavedChanges, isOpen, everyProductRule, changeButton, onOpen } = props;

    return (
        <>
            <section className="pr-store" aria-labelledby="pr-store-title">
                <div className="pr-store-head">
                    <h4 id="pr-store-title">{t('Store-wide pricing')}</h4>
                    <span className="pr-store-facts">{facts.join(' · ')}</span>
                    {!isOpen && hasUnsavedChanges && <span className="pr-store-unsaved">{t('Changes not saved')}</span>}
                    <button ref={changeButton} type="button" className="pr-store-change" aria-haspopup="dialog" onClick={onOpen}>
                        {t('Change')}
                    </button>
                </div>

                {!isOpen && everyProductRule && <EveryProductRuleNote rule={everyProductRule} />}
            </section>

            {isOpen && <StorePricingModal {...props} />}
        </>
    );
}

/**
 * The modal with the fields, and Cancel and Save under them.
 *
 * @param props The draft, what the server holds, the example walk, a rule that leaves the margin unused, the refs, and the
 * handlers.
 * @returns The modal.
 */
function StorePricingModal(props: StorePricingViewProps) {
    const { isSaving, onClose, onSave } = props;

    return (
        <ModalShell
            title={t('Store-wide pricing')}
            onClose={onClose}
            wide
            footer={
                <>
                    <span className="pr-store-space" />
                    <button type="button" className="button" onClick={onClose}>
                        {t('Cancel')}
                    </button>
                    <button type="button" className="button button-primary" onClick={onSave} disabled={isSaving}>
                        {isSaving ? t('Saving…') : t('Save')}
                    </button>
                </>
            }
        >
            <StorePricingBody {...props} />
        </ModalShell>
    );
}

/**
 * The fields in the setup's design: the margin presets, the price endings, the MAP floor and the example.
 *
 * @param props The draft, what the server holds, the example walk, a rule that leaves the margin unused, the modal body's ref,
 * and the change handler.
 * @returns The fields.
 */
function StorePricingBody({ draft, marginInput, stored, example, everyProductRule, dialogBody, onPatch }: StorePricingViewProps) {
    return (
        <div ref={dialogBody} className="pr-store-body">
            <div>
                <MarginField margin={draft.margin} marginInput={marginInput} onPatch={onPatch} />
                <p className="pr-note">
                    {t('For products no rule names.')}{' '}
                    <strong>
                        {t('Leave it empty and they are published at your wholesale cost, with no markup at all.')}
                    </strong>{' '}
                    <Link to="/data-feed/product-feed?pricing_rules=default">{t('See the products it prices')}</Link>
                </p>
                {everyProductRule && <EveryProductRuleNote rule={everyProductRule} />}
            </div>

            <RoundingField draft={draft} onPatch={onPatch} />

            <label className="pr-store-check">
                <input type="checkbox" checked={draft.floor} onChange={event => onPatch({ floor: event.currentTarget.checked })} />
                <span>
                    <strong>
                        {t('Never below MAP')}
                        {!stored.floorChosen && draft.floor === stored.floor && <small> {t('(default)')}</small>}
                    </strong>
                    <span>{t('A price that would land under the distributor’s minimum advertised price is raised to it.')}</span>
                </span>
            </label>

            <StorePricingExample example={example} />
        </div>
    );
}

/**
 * Says a rule below applies to every product, so the margin is not used.
 *
 * @param props The rule.
 * @returns The note, linking to the rule.
 */
function EveryProductRuleNote({ rule }: { rule: PricingRule }) {
    return (
        <p className="pr-note is-warning" role="note">
            {tNodes("A rule below applies to every product, so this margin isn't used: {rule}.", {
                rule: <Link to={`/data-feed/pricing-rules/${rule.id}`}>{rule.name}</Link>,
            })}
        </p>
    );
}
