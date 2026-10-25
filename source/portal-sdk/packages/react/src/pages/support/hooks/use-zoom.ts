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

import { useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject, type TouchEvent } from 'react';

import { CENTRE, CLICK_ZOOM, clampOffset, nextLevel, zoomedOffset, zoomPercent, type Point, type Size } from '../lib/zoom';

/** Pointer travel, in pixels, past which a press on the picture is a drag rather than a click. */
const DRAG_THRESHOLD = 4;

/** A press on the picture: where it started, and the offset then. */
type Press = { startX: number; startY: number; from: Point; hasMoved: boolean };

/**
 * Zoom and pan for the viewer's picture: two buttons, a click to zoom in or back to fit, a drag to move it, and + - 0.
 *
 * @param fileKey The file shown; another file starts fitted.
 * @param isPicture Whether that file is a picture; nothing else zooms.
 * @returns The refs to put on the picture and its stage, the zoom, its controls, and the handlers.
 */
export function useZoom(fileKey: string | null, isPicture: boolean) {
    const picture = useRef<HTMLImageElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const press = useRef<Press | null>(null);
    const [scale, setScale] = useState(1);
    const [offset, setOffset] = useState<Point>(CENTRE);
    const [isDragging, setDragging] = useState(false);
    const [zoomedFor, setZoomedFor] = useState(fileKey);

    if (fileKey !== zoomedFor) {
        setZoomedFor(fileKey);
        setScale(1);
        setOffset(CENTRE);
    }

    const keep = (wanted: Point, nextScale: number): Point => clampOffset(wanted, nextScale, pictureSize(picture), stageSize(stage));

    const zoomTo = (nextScale: number, point: Point = CENTRE) => {
        if (!isPicture || nextScale === scale) return;
        setOffset(nextScale === 1 ? CENTRE : keep(zoomedOffset(offset, scale, nextScale, point), nextScale));
        setScale(nextScale);
    };

    const isZoomed = scale > 1;

    return {
        picture,
        stage,
        isZoomed,
        stageClassName: isZoomed ? 'ffl-viewer__stage is-zoomed' : 'ffl-viewer__stage',
        pictureClassName: isDragging ? 'is-zoomed is-dragging' : isZoomed ? 'is-zoomed' : undefined,
        percent: zoomPercent(scale),
        transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
        canZoomIn: nextLevel(scale, 1) !== scale,
        canZoomOut: isZoomed,
        zoomIn: () => zoomTo(nextLevel(scale, 1)),
        zoomOut: () => zoomTo(nextLevel(scale, -1)),
        pictureHandlers: {
            onPointerDown: (event: PointerEvent<HTMLImageElement>) => {
                press.current = { startX: event.clientX, startY: event.clientY, from: offset, hasMoved: false };
                event.currentTarget.setPointerCapture?.(event.pointerId);
            },
            onPointerMove: (event: PointerEvent<HTMLImageElement>) => {
                const current = press.current;
                if (!current) return;
                const moved = { x: event.clientX - current.startX, y: event.clientY - current.startY };
                if (Math.hypot(moved.x, moved.y) > DRAG_THRESHOLD) current.hasMoved = true;
                if (!isZoomed || !current.hasMoved) return;
                setDragging(true);
                setOffset(keep({ x: current.from.x + moved.x, y: current.from.y + moved.y }, scale));
            },
            onPointerUp: (event: PointerEvent<HTMLImageElement>) => {
                const current = press.current;
                press.current = null;
                setDragging(false);
                if (!current || current.hasMoved) return;
                zoomTo(isZoomed ? 1 : CLICK_ZOOM, pointOnStage(stage, event.clientX, event.clientY));
            },
            onPointerCancel: () => {
                press.current = null;
                setDragging(false);
            },
            onTouchStart: (event: TouchEvent) => {
                if (isZoomed) event.stopPropagation();
            },
            onTouchEnd: (event: TouchEvent) => {
                if (isZoomed) event.stopPropagation();
            },
        },
        withKeys: (next: (event: KeyboardEvent) => void) => (event: KeyboardEvent) => {
            const level = keyLevel(event.key, scale);
            if (!isPicture || level === null) return next(event);
            event.preventDefault();
            zoomTo(level);
        },
    };
}

/**
 * The zoom a key asks for: + and = in, - out, 0 back to fit.
 *
 * @param key The key pressed.
 * @param scale The zoom now.
 * @returns The zoom to go to, or null for a key that is not a zoom key.
 */
function keyLevel(key: string, scale: number): number | null {
    if (key === '+' || key === '=') return nextLevel(scale, 1);
    if (key === '-' || key === '_') return nextLevel(scale, -1);

    return key === '0' ? 1 : null;
}

/**
 * The picture's size when fitted: its layout size, which a transform does not change.
 *
 * @param picture The picture's ref.
 * @returns Its size, or none when it is not drawn.
 */
function pictureSize(picture: RefObject<HTMLImageElement | null>): Size {
    return { width: picture.current?.offsetWidth ?? 0, height: picture.current?.offsetHeight ?? 0 };
}

/**
 * The stage's size.
 *
 * @param stage The stage's ref.
 * @returns Its size, or none when it is not drawn.
 */
function stageSize(stage: RefObject<HTMLDivElement | null>): Size {
    return { width: stage.current?.clientWidth ?? 0, height: stage.current?.clientHeight ?? 0 };
}

/**
 * A point on the screen as a distance from the stage's centre.
 *
 * @param stage The stage's ref.
 * @param clientX The point's x on the screen.
 * @param clientY The point's y on the screen.
 * @returns The point, or the centre when the stage is not drawn.
 */
function pointOnStage(stage: RefObject<HTMLDivElement | null>, clientX: number, clientY: number): Point {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return CENTRE;

    return { x: clientX - (box.left + box.width / 2), y: clientY - (box.top + box.height / 2) };
}
