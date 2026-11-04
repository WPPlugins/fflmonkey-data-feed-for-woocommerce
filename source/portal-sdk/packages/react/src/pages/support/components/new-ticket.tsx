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

import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

import type { SupportProduct } from '../api';
import { useNewTicket } from '../hooks/use-new-ticket';
import type { Drafts } from '../lib/draft';
import { ACCEPT } from '../lib/files';
import { productLabel } from '../lib/format';
import { DropZone } from './drop-zone';
import { ScreenLink } from './screen-link';
import { Tray } from './tray';
import { t } from '../../../i18n/index';

type NewTicketProps = { base: string; products: SupportProduct[]; drafts: Drafts };

/**
 * The new-ticket form; answers go to the signed-in person's email, which it names.
 *
 * @param props.base The Support screen's own path.
 * @param props.products The products the store holds a licence for.
 * @param props.drafts The screen's drafts.
 * @returns The pane.
 */
export function NewTicket({ base, products, drafts }: NewTicketProps) {
    const form = useNewTicket(base, products, drafts);

    return (
        <DropZone className="ffl-conv__in ffl-conv__in--new" onFiles={form.dropFiles}>
            <header className="ffl-conv__head">
                <ScreenLink to={base} className="ffl-conv__back" label={t('All tickets')}>
                    <ArrowLeft className="ffl-icon" />
                </ScreenLink>
                <div className="ffl-conv__title">
                    <h2>{t('New ticket')}</h2>
                    <div className="ffl-conv__sub">{t('We usually reply the same business day.')}</div>
                </div>
            </header>

            <form
                className="ffl-newticket"
                onSubmit={event => {
                    event.preventDefault();
                    void form.submit();
                }}
            >
                {form.error && (
                    <div className="notice notice-error inline" role="alert">
                        <p>{form.error}</p>
                    </div>
                )}

                <table className="ffl-rows">
                    <tbody>
                        {products.length > 1 && (
                            <FormRow id="ffl-ticket-product" label={t('About')} hint={t('Which product this is about, so it reaches the right licence.')}>
                                <select id="ffl-ticket-product" value={form.product} onChange={event => form.setProduct(event.target.value as SupportProduct)}>
                                    {products.map(product => (
                                        <option key={product} value={product}>
                                            {productLabel(product)}
                                        </option>
                                    ))}
                                </select>
                            </FormRow>
                        )}
                        {/* One product: the ticket goes to the licence this screen is signed in with, the first the store lists; named so the merchant sees it. */}
                        {products.length === 1 && (
                            <tr>
                                <th scope="row">{t('About')}</th>
                                <td className="ffl-newticket__about">{productLabel(products[0])}</td>
                                <td className="ffl-hint">{t('The product whose licence this ticket is filed under.')}</td>
                            </tr>
                        )}
                        <FormRow id="ffl-ticket-subject" label={t('Subject')} hint={t('A few words. It is how you will find the ticket again.')}>
                            <input
                                id="ffl-ticket-subject"
                                type="text"
                                maxLength={200}
                                required
                                value={form.subject}
                                placeholder={t('Prices stopped updating')}
                                onChange={event => form.setSubject(event.target.value)}
                            />
                        </FormRow>
                        <FormRow id="ffl-ticket-message" label={t('What is going on?')} hint={t('What were you trying to do, and what happened instead? Product names or SKUs help.')}>
                            <textarea
                                id="ffl-ticket-message"
                                rows={8}
                                minLength={10}
                                maxLength={5000}
                                required
                                value={form.draft.text}
                                onChange={event => form.setMessage(event.target.value)}
                                onPaste={form.onPaste}
                            />
                        </FormRow>
                        <FormRow
                            id="ffl-ticket-files"
                            label={t('Attachments')}
                            hint={t('Screenshots, screen recordings, PDFs or logs: choose them, drop them here or paste them. Up to five files, 50 MB each.')}
                        >
                            <button id="ffl-ticket-files" type="button" className="button" onClick={() => form.filePicker.current?.click()}>
                                {t('Choose files')}
                            </button>
                            <input
                                ref={form.filePicker}
                                type="file"
                                multiple
                                accept={ACCEPT}
                                hidden
                                tabIndex={-1}
                                aria-label={t('Choose files to attach')}
                                onChange={event => {
                                    form.attach(event.target.files);
                                    event.target.value = '';
                                }}
                            />
                            {form.refusedFile && (
                                <p ref={form.refusal} className="ffl-attachments__note" role="alert">
                                    {form.refusedFile}
                                </p>
                            )}
                            <Tray files={form.draft.files} onRemove={form.removeFile} onRetry={form.retryFile} />
                        </FormRow>
                    </tbody>
                </table>

                <p className="ffl-form-actions">
                    <ScreenLink to={base} className="button">
                        {t('Cancel')}
                    </ScreenLink>
                    <button type="submit" className="button button-primary" disabled={form.isSending || form.isUploading}>
                        {form.isUploading ? t('Uploading…') : t('Send ticket')}
                    </button>
                </p>
            </form>
        </DropZone>
    );
}

type FormRowProps = { id: string; label: string; hint: string; children: ReactNode };

/**
 * One row of the form: its label, its field, and a hint beside it.
 *
 * @param props.id The field's id, which the label points at.
 * @param props.label The label.
 * @param props.hint What to put in the field.
 * @param props.children The field.
 * @returns The row.
 */
function FormRow({ id, label, hint, children }: FormRowProps) {
    return (
        <tr>
            <th scope="row">
                <label htmlFor={id}>{label}</label>
            </th>
            <td>{children}</td>
            <td className="ffl-hint">{hint}</td>
        </tr>
    );
}
