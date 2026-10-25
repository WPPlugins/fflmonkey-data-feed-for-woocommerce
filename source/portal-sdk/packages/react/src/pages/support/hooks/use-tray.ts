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

import { useState } from 'react';

import { previewKind } from '../lib/attachments';
import type { DraftFile } from '../lib/draft';
import type { ViewerItem } from '../lib/viewer-item';
import { useObjectUrls } from './use-object-urls';

/**
 * The files waiting in a message, as viewer items drawn from the merchant's own disk.
 *
 * @param files The draft's files.
 * @returns The items, which one is open in the viewer, and how to open and close it.
 */
export function useTray(files: DraftFile[]) {
    const objectUrls = useObjectUrls(files.map(draftFile => draftFile.file));
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const items: ViewerItem[] = files.map((draftFile, position) => ({
        key: draftFile.key,
        name: draftFile.file.name,
        size: draftFile.file.size,
        kind: previewKind(draftFile.file.type, draftFile.file.name),
        source: objectUrls[position] ?? '',
        sender: null,
        sentAt: '',
        download: null,
    }));

    return { items, openIndex, openViewer: setOpenIndex, closeViewer: () => setOpenIndex(null) };
}
