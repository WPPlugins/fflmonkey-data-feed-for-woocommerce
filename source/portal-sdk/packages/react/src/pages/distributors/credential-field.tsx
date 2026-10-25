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

import type { CredentialFieldDto } from './api';
import { Icon } from './icon';
import { t } from '../../i18n/index';

/** The field's props. */
type CredentialFieldProps = {
    field: CredentialFieldDto;
    inputId: string;
    value: string;
    isMasked: boolean;
    onChange: (value: string) => void;
    onToggleReveal: () => void;
};

/**
 * One credential input with its label, its show and hide button for a secret, and its hint.
 *
 * @param props                The field's props.
 * @param props.field          The field the distributor declares.
 * @param props.inputId        The input's id, positional so autofill does not read it.
 * @param props.value          What was typed.
 * @param props.isMasked       Whether a secret is hidden.
 * @param props.onChange       Records a keystroke.
 * @param props.onToggleReveal Shows or hides a secret.
 * @returns The field.
 */
export function CredentialField({ field, inputId, value, isMasked, onChange, onToggleReveal }: CredentialFieldProps) {
    return (
        <div className="cred-field">
            <label htmlFor={inputId}>{field.label}</label>
            <div className="cred-input-wrap">
                <input
                    id={inputId}
                    type="text"
                    className={[
                        'credential-input',
                        isMasked ? 'credential-secret' : '',
                        field.secret ? 'has-reveal' : '',
                    ].filter(Boolean).join(' ')}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    data-1p-ignore=""
                    data-lpignore="true"
                    data-bwignore="true"
                    data-form-type="other"
                    value={value}
                    onChange={event => onChange(event.currentTarget.value)}
                    aria-describedby={field.hint ? `${inputId}-hint` : undefined}
                />
                {field.secret && (
                    <button
                        type="button"
                        className="cred-reveal"
                        onClick={onToggleReveal}
                        aria-label={`${isMasked ? t('Show') : t('Hide')} ${field.label}`}
                        aria-pressed={!isMasked}
                    >
                        <Icon name={isMasked ? 'eye' : 'eye-off'} />
                    </button>
                )}
            </div>
            {field.hint && (
                <p id={`${inputId}-hint`} className="cred-hint">
                    {field.hint}
                </p>
            )}
        </div>
    );
}
