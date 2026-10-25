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


/** The kinds of file FFL Monkey reads. */
const READABLE = /\.(pdf|png|jpe?g|webp)$/i;

/**
 * Whether a file is one FFL Monkey reads: a PDF or an image.
 *
 * @param file The file.
 * @returns True for a PDF, PNG, JPG or WEBP.
 */
export function isReadable(file: File): boolean {
    return READABLE.test(file.name);
}

/**
 * Whether a file is a system's own, such as `.DS_Store` or `Thumbs.db`, which a dropped folder carries and nobody meant to send.
 *
 * @param file The file.
 * @returns True for a hidden or system file.
 */
export function isSystemFile(file: File): boolean {
    return file.name.startsWith('.') || /^(thumbs\.db|desktop\.ini)$/i.test(file.name);
}

/**
 * Every file of a drop, the files inside a dropped folder and its subfolders included.
 *
 * @param transfer The drop's data.
 * @returns The files.
 */
export async function droppedFiles(transfer: DataTransfer): Promise<File[]> {
    const entries = Array.from(transfer.items ?? [])
        .map(item => (typeof item.webkitGetAsEntry === 'function' ? item.webkitGetAsEntry() : null))
        .filter((entry): entry is FileSystemEntry => entry !== null);

    if (entries.length === 0) return Array.from(transfer.files ?? []);

    const files = await Promise.all(entries.map(filesOf));

    return files.flat();
}

/**
 * The files under one dropped entry: the file itself, or everything in a folder.
 *
 * @param entry The entry.
 * @returns Its files.
 */
async function filesOf(entry: FileSystemEntry): Promise<File[]> {
    if (entry.isFile) {
        return [await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject))];
    }
    if (!entry.isDirectory) return [];

    const children = await readAll((entry as FileSystemDirectoryEntry).createReader());
    const files = await Promise.all(children.map(filesOf));

    return files.flat();
}

/**
 * Every entry in a folder; a reader hands them over in pages until it hands over none.
 *
 * @param reader The folder's reader.
 * @returns The entries.
 */
async function readAll(reader: FileSystemDirectoryReader): Promise<FileSystemEntry[]> {
    const all: FileSystemEntry[] = [];
    for (;;) {
        const page = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
        if (page.length === 0) return all;
        all.push(...page);
    }
}
