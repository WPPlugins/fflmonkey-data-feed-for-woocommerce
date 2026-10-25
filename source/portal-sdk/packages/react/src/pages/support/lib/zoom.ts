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

/** A distance in pixels on each axis, from the stage's centre. */
export type Point = { x: number; y: number };

/** A width and a height in pixels. */
export type Size = { width: number; height: number };

/** The zooms the buttons step through; 1 fits the picture to the screen. */
export const ZOOM_LEVELS: readonly number[] = [1, 1.5, 2, 3, 4];

/** The zoom a click on a fitted picture goes to. */
export const CLICK_ZOOM = 2;

/** No offset: the picture centred. */
export const CENTRE: Point = { x: 0, y: 0 };

/**
 * The next zoom up or down from this one.
 *
 * @param scale The zoom now.
 * @param direction 1 to zoom in, -1 to zoom out.
 * @returns The next level, or the same one at either end.
 */
export function nextLevel(scale: number, direction: 1 | -1): number {
    const levels = direction === 1 ? ZOOM_LEVELS : [...ZOOM_LEVELS].reverse();
    const next = levels.find(level => (direction === 1 ? level > scale : level < scale));

    return next ?? scale;
}

/**
 * Where the picture moves so the spot under a point stays under it as the zoom changes.
 *
 * @param offset The picture's offset now.
 * @param from The zoom now.
 * @param to The new zoom.
 * @param point The point to keep still, from the stage's centre; the centre itself for the buttons.
 * @returns The new offset, before it is kept on screen.
 */
export function zoomedOffset(offset: Point, from: number, to: number, point: Point = CENTRE): Point {
    return {
        x: point.x - (to * (point.x - offset.x)) / from,
        y: point.y - (to * (point.y - offset.y)) / from,
    };
}

/**
 * An offset that keeps the zoomed picture covering the stage, with no empty edge pulled in.
 *
 * @param offset The offset wanted.
 * @param scale The zoom.
 * @param picture The picture's size when fitted.
 * @param stage The stage's size.
 * @returns The offset, held within reach of the picture's edges.
 */
export function clampOffset(offset: Point, scale: number, picture: Size, stage: Size): Point {
    const reachX = Math.max(0, (picture.width * scale - stage.width) / 2);
    const reachY = Math.max(0, (picture.height * scale - stage.height) / 2);

    return {
        x: Math.min(reachX, Math.max(-reachX, offset.x)),
        y: Math.min(reachY, Math.max(-reachY, offset.y)),
    };
}

/**
 * The zoom as a percentage, for the readout between the buttons.
 *
 * @param scale The zoom.
 * @returns The percentage, rounded.
 */
export function zoomPercent(scale: number): number {
    return Math.round(scale * 100);
}
