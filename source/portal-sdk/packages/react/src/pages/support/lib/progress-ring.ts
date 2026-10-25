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

/** The upload ring's radius, in its 36-unit viewBox. */
export const RING_RADIUS = 15;

/** The ring's circumference: the dash that draws it whole. */
export const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/**
 * How much of the ring stays undrawn for an upload part of the way.
 *
 * @param fraction The upload's progress, 0 to 1.
 * @returns The dash offset.
 */
export function ringOffset(fraction: number): number {
    return RING_LENGTH * (1 - fraction);
}

/**
 * The progress as a whole percent.
 *
 * @param fraction The upload's progress, 0 to 1.
 * @returns 0 to 100.
 */
export function wholePercent(fraction: number): number {
    return Math.round(fraction * 100);
}
