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

import { File as FileIcon, RotateCcw, X } from 'lucide-react';

import { useTray } from '../hooks/use-tray';
import { extension } from '../lib/attachments';
import type { DraftFile } from '../lib/draft';
import { fileSize, tileModifier } from '../lib/format';
import { RING_LENGTH, RING_RADIUS, ringOffset, wholePercent } from '../lib/progress-ring';
import type { ViewerItem } from '../lib/viewer-item';
import { Viewer } from './viewer';
import { t } from '../../../i18n/index';

type TrayProps = { files: DraftFile[]; onRemove: (fileKey: string) => void; onRetry: (fileKey: string) => void };

/**
 * The files waiting in a message, as tiles with their upload progress; a click previews one.
 *
 * @param props.files The draft's files.
 * @param props.onRemove Takes a file out, by key.
 * @param props.onRetry Uploads a file again, by key.
 * @returns The tiles and their viewer, or nothing when there are no files.
 */
export function Tray({ files, onRemove, onRetry }: TrayProps) {
    const tray = useTray(files);

    if (files.length === 0) return null;

    return (
        <>
            <ul className="ffl-attachments__list" aria-label={t('Files to send')}>
                {tray.items.map((item, position) => (
                    <TrayTile
                        key={item.key}
                        item={item}
                        file={files[position]}
                        onPreview={() => tray.openViewer(position)}
                        onRemove={() => onRemove(item.key)}
                        onRetry={() => onRetry(item.key)}
                    />
                ))}
            </ul>
            <Viewer items={tray.items} openIndex={tray.openIndex} onClose={tray.closeViewer} onRemove={position => onRemove(tray.items[position].key)} />
        </>
    );
}

type TrayTileProps = { item: ViewerItem; file: DraftFile; onPreview: () => void; onRemove: () => void; onRetry: () => void };

/**
 * One file in the tray: its preview, its progress or its failure, its name and size, and a remove button.
 *
 * @param props.item The file as the viewer shows it.
 * @param props.file The file as the draft holds it.
 * @param props.onPreview Opens the file in the viewer.
 * @param props.onRemove Takes the file out.
 * @param props.onRetry Uploads the file again.
 * @returns The tile.
 */
function TrayTile({ item, file, onPreview, onRemove, onRetry }: TrayTileProps) {
    const hasFailed = file.state === 'failed';

    return (
        <li className="ffl-attachment">
            <button type="button" className={`ffl-attachment__preview${tileModifier(item.kind)}`} aria-label={t('Preview {name}', { name: item.name })} data-tip={t('Preview {name}', { name: item.name })} data-tip-side="top" onClick={onPreview}>
                <Tile item={item} />
                {file.state === 'uploading' && <Progress fraction={file.progress} />}
            </button>
            {hasFailed && (
                <button type="button" className="ffl-attachment__retry" aria-label={t('Upload {name} again', { name: item.name })} data-tip={file.error ?? t('Upload failed')} data-tip-side="top" onClick={onRetry}>
                    <RotateCcw />
                    {t('Retry')}
                </button>
            )}
            <span className="ffl-attachment__name" title={item.name}>
                {item.name}
            </span>
            <span className={hasFailed ? 'ffl-attachment__size is-failed' : 'ffl-attachment__size'}>
                {hasFailed ? (file.error ?? t('Upload failed')) : fileSize(item.size)}
            </span>
            <button type="button" className="ffl-attachment__remove" aria-label={t('Remove {name}', { name: item.name })} onClick={onRemove}>
                <X />
            </button>
        </li>
    );
}

/**
 * A tile's preview: the picture, the video's first frame, or a file icon with the extension.
 *
 * @param props.item The file as the viewer shows it.
 * @returns The preview.
 */
function Tile({ item }: { item: ViewerItem }) {
    if (item.kind === 'picture' && item.source) return <img src={item.source} alt="" />;

    if (item.kind === 'video' && item.source) {
        return (
            <>
                <video src={`${item.source}#t=0.1`} muted playsInline preload="metadata" />
                <span className="ffl-play" aria-hidden="true" />
            </>
        );
    }

    return (
        <>
            <FileIcon className="ffl-attachment__doc" />
            <span className="ffl-attachment__ext">{extension(item.name)}</span>
        </>
    );
}

/**
 * An upload's progress as a ring over the tile.
 *
 * @param props.fraction The upload's progress, 0 to 1.
 * @returns The ring.
 */
function Progress({ fraction }: { fraction: number }) {
    const percent = wholePercent(fraction);

    return (
        <span className="ffl-attachment__progress" role="progressbar" aria-label={t('Uploading')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
            <svg viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="18" cy="18" r={RING_RADIUS} className="ffl-attachment__progress-track" />
                <circle cx="18" cy="18" r={RING_RADIUS} className="ffl-attachment__progress-bar" strokeDasharray={RING_LENGTH} strokeDashoffset={ringOffset(fraction)} />
            </svg>
            <span>{percent}%</span>
        </span>
    );
}
