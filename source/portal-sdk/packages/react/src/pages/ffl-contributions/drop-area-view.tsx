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


import type { ChangeEvent, DragEvent } from 'react';

import { t } from '../../i18n/index';

type DropAreaViewProps = {
    isOver: boolean;
    handlers: {
        onDragEnter: (event: DragEvent) => void;
        onDragOver: (event: DragEvent) => void;
        onDragLeave: (event: DragEvent) => void;
        onDrop: (event: DragEvent) => void;
    };
    onChoose: (event: ChangeEvent<HTMLInputElement>) => void;
};

/**
 * Where licences and stamps go in: a drop area for files or a whole folder, with a button that opens the chooser.
 *
 * @param props.isOver True while files are dragged over it.
 * @param props.handlers Its drag handlers.
 * @param props.onChoose Takes the files chosen.
 * @returns The drop area.
 */
export function DropAreaView({ isOver, handlers, onChoose }: DropAreaViewProps) {
    return (
        <div className={isOver ? 'dl-drop is-over' : 'dl-drop'} {...handlers}>
            <span className="dl-drop-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
                    <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5" />
                    <path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
                </svg>
            </span>
            <p className="dl-drop-title">{t('Drop licence and SOT stamp files here, or a whole folder')}</p>
            <p className="dl-drop-or">
                <label className="transfers-btn dl-choose">
                    {t('Choose files')}
                    <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp" onChange={onChoose} />
                </label>
            </p>
            <p className="dl-drop-hint">{t('PDF, PNG, JPG or WEBP, one document per file, up to 10 MB each.')}</p>
        </div>
    );
}
