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

import { ModalShell } from '../../../shared/modal-shell';
import { CodeListBox, ConditionSentence, RuleModeTabs } from './sentence-view';
import type { RuleModalState } from './use-rule-modal';
import { t } from '../../../i18n/index';

type RuleModalViewProps = {
    modal: RuleModalState;
    onClose: () => void;
};

/** An advanced exclusion in a modal: conditions written as a sentence, or a pasted list, then its name. */
export function RuleModalView({ modal, onClose }: RuleModalViewProps) {
    return (
        <ModalShell
            title={modal.isEditing ? t('Change exclusion') : t('New exclusion')}
            onClose={onClose}
            wide
            footer={<RuleModalFooter modal={modal} onClose={onClose} />}
        >
            <div className="rm-body">
                <RuleModeTabs label={t('What to leave out')} mode={modal.form.mode} onMode={modal.setMode} />

                {modal.form.mode === 'match' ? (
                    <ConditionSentence
                        lead={t('Leave out products where')}
                        conditions={modal.form.conditions}
                        options={modal.options}
                        areOptionsLoading={modal.areOptionsLoading}
                        canAdd={modal.canAddCondition}
                        onField={modal.setField}
                        onChange={modal.setCondition}
                        onRemove={modal.removeCondition}
                        onAdd={modal.addCondition}
                    />
                ) : (
                    <CodeListBox codes={modal.form.codes} missingWords={modal.missingWords} onCodes={modal.setCodes} onCsv={modal.chooseCsv} />
                )}

                {modal.stockHint && (
                    <div className="notice notice-info" role="status">
                        <p>{modal.stockHint}</p>
                    </div>
                )}

                <label className="rm-field">
                    <span>
                        {t('Name')} <small>{t('optional')}</small>
                    </span>
                    <input type="text" value={modal.form.name} placeholder={modal.suggestedName} onChange={event => modal.setName(event.currentTarget.value)} />
                </label>

                {modal.keptWords && <p className="rm-kept">{modal.keptWords}</p>}

                {modal.saveError && (
                    <div className="notice notice-error">
                        <p>{modal.saveError}</p>
                    </div>
                )}
            </div>
        </ModalShell>
    );
}

/** The count, Cancel and Save. */
function RuleModalFooter({ modal, onClose }: RuleModalViewProps) {
    return (
        <>
            <span className="rm-count" aria-live="polite">
                {modal.countWords}
            </span>
            <span className="rm-space" />
            <button type="button" className="button" onClick={onClose}>
                {t('Cancel')}
            </button>
            <button type="button" className="button-primary" disabled={!modal.canSave} onClick={modal.save}>
                {modal.isSaving ? t('Saving…') : t('Save exclusion')}
            </button>
        </>
    );
}
