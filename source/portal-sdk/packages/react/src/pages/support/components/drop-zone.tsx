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

import { Paperclip } from 'lucide-react';
import type { ReactNode } from 'react';

import { useDropZone } from '../hooks/use-drop-zone';
import { t } from '../../../i18n/index';

type DropZoneProps = { className: string; isEnabled?: boolean; onFiles: (files: File[]) => void; children: ReactNode };

/**
 * A pane that takes files dropped on it, with a panel saying where they go.
 *
 * @param props.className The pane's classes.
 * @param props.isEnabled Whether the pane takes files; without it a drag says nothing and a drop is ignored.
 * @param props.onFiles Takes the files dropped.
 * @param props.children The pane's content.
 * @returns The pane.
 */
export function DropZone({ className, isEnabled = true, onFiles, children }: DropZoneProps) {
    const dropZone = useDropZone(onFiles);

    return (
        <div className={`${className} ffl-has-dropzone`} {...(isEnabled ? dropZone.handlers : {})}>
            {children}
            {isEnabled && dropZone.isOver && (
                <div className="ffl-dropzone" role="status">
                    <div>
                        <span className="ffl-dropzone__icon">
                            <Paperclip />
                        </span>
                        <strong>{t('Drop files to attach')}</strong>
                        <span>{t('Pictures, videos, PDFs, text, CSV, JSON or ZIP. Up to 50 MB a file.')}</span>
                    </div>
                </div>
            )}
        </div>
    );
}
