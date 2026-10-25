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

import { useEffect, useRef, useState, type DragEvent } from 'react';

/**
 * Whether a drag carries files, as opposed to text or a link.
 *
 * @param event The drag event.
 * @returns True when files are being dragged.
 */
function carriesFiles(event: { dataTransfer: DataTransfer | null }): boolean {
    return Array.from(event.dataTransfer?.types ?? []).includes('Files');
}

/**
 * Files dragged over a pane; a depth count because dragleave fires at every child.
 *
 * @param onFiles Takes the files dropped.
 * @returns Whether files are over the pane, and the drag handlers to spread on it.
 */
export function useDropZone(onFiles: (files: File[]) => void) {
    const [isOver, setIsOver] = useState(false);
    const dragDepth = useRef(0);

    // A file let go anywhere else on the page is ignored, not opened by the browser.
    useEffect(() => {
        const swallow = (event: globalThis.DragEvent) => {
            if (carriesFiles(event)) event.preventDefault();
        };
        window.addEventListener('dragover', swallow);
        window.addEventListener('drop', swallow);

        return () => {
            window.removeEventListener('dragover', swallow);
            window.removeEventListener('drop', swallow);
        };
    }, []);

    return {
        isOver,
        handlers: {
            onDragEnter: (event: DragEvent) => {
                if (!carriesFiles(event)) return;
                event.preventDefault();
                dragDepth.current += 1;
                setIsOver(true);
            },
            onDragOver: (event: DragEvent) => {
                if (!carriesFiles(event)) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = 'copy';
            },
            onDragLeave: (event: DragEvent) => {
                if (!carriesFiles(event)) return;
                dragDepth.current = Math.max(0, dragDepth.current - 1);
                if (dragDepth.current === 0) setIsOver(false);
            },
            onDrop: (event: DragEvent) => {
                if (!carriesFiles(event)) return;
                event.preventDefault();
                dragDepth.current = 0;
                setIsOver(false);
                onFiles(Array.from(event.dataTransfer.files));
            },
        },
    };
}
