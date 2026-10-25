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

import { ChevronLeft, ChevronRight, Download, File as FileIcon, FileText, Paperclip, Trash2, X, ZoomIn, ZoomOut } from 'lucide-react';

import { useTextPreview } from '../hooks/use-text-preview';
import { useViewer } from '../hooks/use-viewer';
import { useZoom } from '../hooks/use-zoom';
import { fileSize, initials } from '../lib/format';
import type { ViewerItem } from '../lib/viewer-item';
import { cancelSoftly } from '../../../shared/dialog-motion';
import { t } from '../../../i18n/index';

type ViewerProps = {
    items: ViewerItem[];
    openIndex: number | null;
    onClose: () => void;
    onRemove?: (index: number) => void;
};

/**
 * Files full screen in a native modal dialog, with arrows, a strip of the others, a download, and zoom for a picture.
 *
 * @param props.items The files it can show.
 * @param props.openIndex Which file to open, or null for closed.
 * @param props.onClose Closes it.
 * @param props.onRemove Takes a file out of the message, by position; absent for files already sent.
 * @returns The dialog.
 */
export function Viewer({ items, openIndex, onClose, onRemove }: ViewerProps) {
    const viewer = useViewer(openIndex, items.length);
    const item = items[viewer.shown];
    const zoom = useZoom(viewer.isOpen ? (item?.key ?? null) : null, item?.kind === 'picture');

    return (
        <dialog ref={viewer.dialog} className="ffl-viewer" aria-label={item?.name ?? ''} onClose={onClose} onCancel={cancelSoftly(onClose)} {...viewer.handlers} onKeyDown={zoom.withKeys(viewer.handlers.onKeyDown)}>
            {viewer.isShown && item && (
                <>
                    <div className="ffl-viewer__head">
                        <span className="ffl-viewer__av" aria-hidden="true">
                            {item.sender === null ? <Paperclip /> : initials(item.sender)}
                        </span>
                        <div className="ffl-viewer__who">
                            <strong>{item.sender ?? t('Not sent yet')}</strong>
                            <span>{item.sender === null ? t('Attached to your message') : item.sentAt}</span>
                        </div>
                        {items.length > 1 && (
                            <span className="ffl-viewer__count">
                                {viewer.shown + 1} / {items.length}
                            </span>
                        )}
                        {item.kind === 'picture' && <ZoomControls zoom={zoom} />}
                        {onRemove && (
                            <button
                                type="button"
                                className="ffl-viewer__remove"
                                onClick={() => {
                                    onClose();
                                    onRemove(viewer.shown);
                                }}
                            >
                                <Trash2 />
                                {t('Remove from message')}
                            </button>
                        )}
                        {item.download && (
                            <a className="ffl-viewer__btn" href={item.download} download={item.name} aria-label={t('Download {name}', { name: item.name })}>
                                <Download />
                            </a>
                        )}
                        <button type="button" className="ffl-viewer__btn" aria-label={t('Close')} onClick={onClose}>
                            <X />
                        </button>
                    </div>

                    <div className="ffl-viewer__body">
                        <div ref={zoom.stage} className={zoom.stageClassName}>
                            <Stage key={item.key} item={item} zoom={zoom} />
                        </div>
                        {items.length > 1 && (
                            <>
                                <button type="button" className="ffl-viewer__nav ffl-viewer__nav--prev" aria-label={t('Previous')} onClick={() => viewer.step(-1)}>
                                    <ChevronLeft />
                                </button>
                                <button type="button" className="ffl-viewer__nav ffl-viewer__nav--next" aria-label={t('Next')} onClick={() => viewer.step(1)}>
                                    <ChevronRight />
                                </button>
                            </>
                        )}
                    </div>

                    <p className="ffl-viewer__caption">
                        {item.name} · {fileSize(item.size)}
                    </p>

                    {items.length > 1 && (
                        <div className="ffl-viewer__strip" role="group" aria-label={t('Files')}>
                            {items.map((other, position) => (
                                <button
                                    key={other.key}
                                    type="button"
                                    className={position === viewer.shown ? 'ffl-viewer__thumb is-current' : 'ffl-viewer__thumb'}
                                    aria-label={t('Show {name}', { name: other.name })}
                                    aria-current={position === viewer.shown ? 'true' : undefined}
                                    onClick={() => viewer.show(position)}
                                >
                                    <Thumb item={other} />
                                </button>
                            ))}
                        </div>
                    )}
                </>
            )}
        </dialog>
    );
}

/**
 * Zoom out, the zoom now, and zoom in, for a picture.
 *
 * @param props.zoom The picture's zoom.
 * @returns The controls.
 */
function ZoomControls({ zoom }: { zoom: ReturnType<typeof useZoom> }) {
    return (
        <div className="ffl-viewer__zoom" role="group" aria-label={t('Zoom')}>
            <button type="button" className="ffl-viewer__btn" aria-label={t('Zoom out')} disabled={!zoom.canZoomOut} onClick={zoom.zoomOut}>
                <ZoomOut />
            </button>
            <output className="ffl-viewer__level" aria-live="polite">
                {zoom.percent}%
            </output>
            <button type="button" className="ffl-viewer__btn" aria-label={t('Zoom in')} disabled={!zoom.canZoomIn} onClick={zoom.zoomIn}>
                <ZoomIn />
            </button>
        </div>
    );
}

/**
 * The file itself: a picture that zooms, a video, or for a file not sent yet a PDF or text read from the merchant's own disk.
 *
 * @param props.item The file.
 * @param props.zoom The picture's zoom.
 * @returns The stage, or a card saying there is no preview.
 */
function Stage({ item, zoom }: { item: ViewerItem; zoom: ReturnType<typeof useZoom> }) {
    const isLocal = item.sender === null;

    if (item.kind === 'picture') {
        return (
            <img
                ref={zoom.picture}
                src={item.source}
                alt={item.name}
                draggable={false}
                className={zoom.pictureClassName}
                style={{ transform: zoom.transform }}
                {...zoom.pictureHandlers}
            />
        );
    }
    if (item.kind === 'video') return <video src={item.source} controls autoPlay playsInline aria-label={item.name} />;
    if (isLocal && item.kind === 'pdf') return <iframe className="ffl-viewer__doc" src={item.source} title={item.name} />;
    if (isLocal && item.kind === 'text') return <TextStage item={item} />;

    return (
        <div className="ffl-viewer__card">
            <FileIcon />
            <strong>{item.name}</strong>
            <span>{t('No preview for this kind of file.')}</span>
        </div>
    );
}

/**
 * The start of a local text file.
 *
 * @param props.item The file.
 * @returns The text, or "Loading…" until it is read.
 */
function TextStage({ item }: { item: ViewerItem }) {
    const text = useTextPreview(item.source);

    return (
        <pre className="ffl-viewer__text" aria-label={item.name}>
            {text ?? t('Loading…')}
        </pre>
    );
}

/**
 * A file in the strip: the picture, the video's first frame, or an icon.
 *
 * @param props.item The file.
 * @returns The thumbnail.
 */
function Thumb({ item }: { item: ViewerItem }) {
    if (item.kind === 'picture') return <img src={item.source} alt="" />;

    if (item.kind === 'video') {
        return (
            <>
                <video src={`${item.source}#t=0.1`} muted playsInline preload="metadata" />
                <span className="ffl-play" aria-hidden="true" />
            </>
        );
    }

    return item.kind === 'pdf' || item.kind === 'text' ? <FileText /> : <FileIcon />;
}
