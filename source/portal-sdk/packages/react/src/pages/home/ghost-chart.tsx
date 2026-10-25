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

import { t } from '../../i18n/index';

const LINE =
    'M0,100 L32,88 L63,94 L95,80 L126,86 L158,68 L189,74 L221,62 L253,70 L284,56 L316,48 L347,60 L379,42 L411,34 L442,46 L474,30 L505,36 L537,22 L568,28 L600,14';

/** A faded example chart with a message over it, labelled "Example" so nobody reads it as data. */
export function GhostChart({ title, body }: { title: string; body: string }) {
    return (
        <div className="hd-ghost">
            <svg viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true">
                {[40.5, 80.5, 120.5].map(y => (
                    <line key={y} x1={0} x2={600} y1={y} y2={y} className="hd-grid" vectorEffect="non-scaling-stroke" />
                ))}
                <path d={`${LINE} L600,160 L0,160 Z`} fill="#2a78d6" fillOpacity={0.06} />
                <path d={LINE} fill="none" stroke="#b7d3f6" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="hd-ghost__tag">{t('Example')}</span>
            <div className="hd-ghost__msg">
                <b>{title}</b>
                <span>{body}</span>
            </div>
        </div>
    );
}
