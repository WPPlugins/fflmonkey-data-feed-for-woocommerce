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

/** What a rule or restriction would do, as the two `/preview` endpoints answer it. Mirrors `RuleImpactPreview::toArray()`. */
export type RuleImpactPreview = {
    /** Products the draft's axes match, capped at `limits.max_count`. */
    scope_count: number;
    /** True when `scope_count` describes the draft's own match set rather than the whole catalogue. */
    narrowed: boolean;
    scope_capped: boolean;
    /** False when the draft carries a condition the count cannot see; the count is then an upper bound. */
    scope_exact: boolean;
    catalog_count: number;
    sampled: number;
    changed: number;
    timed_out: boolean;
    zero_match: boolean;
    samples: PreviewSample[];
    limits: { max_count: number; max_samples: number; timeout_seconds: number };
};

/** One side of a sample: what a product shows before or after the draft. */
export type PreviewOutcome = {
    price: string | null;
    visible: boolean;
    hidden_reason: string | null;
    sourced_from: string | null;
    applied_rule_id: number | null;
    /** The winning offer's own prices. Null for in-house stock, absent from older servers. */
    cost_price?: string | null;
    map_price?: string | null;
    msrp_price?: string | null;
};

/** One product the preview tried the draft on. */
export type PreviewSample = {
    product_id: number;
    title: string;
    upc: string | null;
    /** The product feed's thumbnail. Absent from older servers. */
    image_url?: string | null;
    before: PreviewOutcome;
    after: PreviewOutcome;
    changed: boolean;
};

/** Which headline the panel writes: `only_show` counts what it hides, the other two what they touch. */
export type PreviewMode = 'pricing' | 'exclude' | 'only_show';
