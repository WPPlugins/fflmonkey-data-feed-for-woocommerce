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

import { t } from '../../../i18n/index';
import type { ProductImage } from '../api';
import { useImageLightbox } from '../hooks/use-image-lightbox';

type ImageLightboxProps = {
    images: readonly ProductImage[];
    /** Which photograph is showing. Controlled, so the strip stays in step. */
    index: number;
    onIndex: (next: number) => void;
    onClose: () => void;
    /** The product's name, for the accessible label and the alt fallback. */
    title: string;
};

/**
 * The product's photographs at full size, in a native dialog over the page. Above one image it adds
 * arrows, a thumbnail strip and a counter. Every way out (the button, Escape, the backdrop) ends in `onClose`.
 *
 * @param props The photographs, which one is showing, the move and close callbacks, and the product's title.
 * @returns The dialog's markup, or null when the index names no photograph.
 */
export function ImageLightbox({ images, index, onIndex, onClose, title }: ImageLightboxProps) {
    const count = images.length;
    const lightbox = useImageLightbox(count, index, onIndex);
    const currentImage = images[index];

    if (!currentImage) return null;

    return (
        <dialog
            className="pf-lightbox"
            ref={lightbox.dialogRef}
            onClose={onClose}
            onCancel={lightbox.escape}
            {...lightbox.backdropHandlers}
            aria-label={t('{title}, image {number} of {count}', { title, number: index + 1, count })}
        >
            <div className="pf-lightbox-panel">
                <div className="pf-lightbox-bar">
                    <span className="pf-lightbox-count">
                        {count > 1 ? `${index + 1} / ${count}` : ''}
                    </span>
                    <button
                        type="button"
                        className="pf-lightbox-close"
                        onClick={lightbox.close}
                        aria-label={t('Close image preview')}
                    >
                        ×
                    </button>
                </div>

                <div className="pf-lightbox-stage">
                    {count > 1 && (
                        <button
                            type="button"
                            className="pf-lightbox-nav is-prev"
                            onClick={() => lightbox.stepBy(-1)}
                            aria-label={t('Previous image')}
                        >
                            ‹
                        </button>
                    )}

                    <img
                        src={currentImage.url}
                        alt={currentImage.alt ?? title}
                        width={currentImage.width ?? undefined}
                        height={currentImage.height ?? undefined}
                    />

                    {count > 1 && (
                        <button
                            type="button"
                            className="pf-lightbox-nav is-next"
                            onClick={() => lightbox.stepBy(1)}
                            aria-label={t('Next image')}
                        >
                            ›
                        </button>
                    )}
                </div>

                {count > 1 && (
                    <div className="pf-lightbox-strip">
                        {images.map((image, position) => (
                            <button
                                key={image.id}
                                type="button"
                                className={`pf-lightbox-thumb${position === index ? ' is-current' : ''}`}
                                onClick={() => onIndex(position)}
                                aria-label={t('Show image {number}', { number: position + 1 })}
                                aria-current={position === index}
                            >
                                <img src={image.thumb_url} alt="" />
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </dialog>
    );
}
