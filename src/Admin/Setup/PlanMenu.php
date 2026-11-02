<?php

/**
 * Data Feed by FFL Monkey.
 *
 * Fills a WooCommerce store with its distributors' catalogs at the shop's own
 * prices and keeps price, stock and availability current.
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
 * @package   Fflmonkey\Feed
 * @author    FFL Monkey <support@fflmonkey.com>
 * @copyright 2026 FFL Monkey
 * @license   https://www.gnu.org/licenses/gpl-2.0.html GPL-2.0-or-later
 * @link      https://fflmonkey.com
 */

declare(strict_types=1);

namespace Fflmonkey\Feed\Admin\Setup;

/**
 * The plans the backend offers, in the order the plan screen draws them, with the facts the cards compare.
 */
final class PlanMenu {

    /**
     * The plan that starts chosen: the one named when it is on the menu, else the first.
     *
     * @param array<string,mixed> $menu The plans, from fromPlans().
     * @param string $slug The plan to start on, or '' for the menu's own order.
     *
     * @return array<string,mixed> The plan.
     */
    public static function chosen(array $menu, string $slug): array {

        foreach ($menu['ordered'] as $plan) {
            if ($slug !== '' && $plan['slug'] === $slug) {
                return $plan;
            }
        }

        return $menu['ordered'][0];
    }

    /**
     * Reads the backend's plans into the screen's menu.
     *
     * @param array<int,mixed> $plans The plans in the backend's answer.
     *
     * @return array{ordered: list<array<string,mixed>>, monthly: array<string,mixed>|null, anchor: int, best: array<string,mixed>|null, best_slug: string|null, trial: array{days:int, ends:string, on_every_plan:bool}} The plans, recommended first; the monthly plan; the highest yearly cost; the plan saving most and its slug when it saves anything; the free trial the plans that carry one start with.
     */
    public static function fromPlans(array $plans): array {

        $all     = self::readable($plans);
        $monthly = null;
        $anchor  = 0;
        $best    = null;

        foreach ($all as $candidate) {
            if ($monthly === null && $candidate['interval'] === 'month') {
                $monthly = $candidate;
            }

            $anchor = max($anchor, $candidate['annualised_cents']);

            if ($best === null || $candidate['annual_saving_cents'] > $best['annual_saving_cents']) {
                $best = $candidate;
            }
        }

        $bestSlug = ($best !== null && $best['annual_saving_cents'] > 0) ? $best['slug'] : null;

        return [
            'ordered'   => self::recommendedFirst($all, $bestSlug),
            'monthly'   => $monthly,
            'anchor'    => $anchor,
            'best'      => $best,
            'best_slug' => $bestSlug,
            'trial'     => self::trial($all),
        ];
    }

    /**
     * The free trial on offer: its length and end from the plans that carry one, and whether every plan does.
     *
     * @param list<array<string,mixed>> $plans The readable plans.
     *
     * @return array{days:int, ends:string, on_every_plan:bool} The trial, 0 days when no plan carries one.
     */
    private static function trial(array $plans): array {

        $trial = ['days' => 0, 'ends' => '', 'on_every_plan' => $plans !== []];

        foreach ($plans as $candidate) {
            if ($candidate['trial_days'] <= 0) {
                $trial['on_every_plan'] = false;

                continue;
            }

            if ($candidate['trial_days'] > $trial['days']) {
                $trial['days'] = $candidate['trial_days'];
                $trial['ends'] = $candidate['trial_ends'];
            }
        }

        return $trial;
    }

    /**
     * The recommended plan first, the rest in the backend's order, with no unstable sort.
     *
     * @param list<array<string,mixed>> $plans The readable plans.
     * @param string|null $bestSlug The recommended plan's slug, or null.
     *
     * @return list<array<string,mixed>> The plans in drawing order.
     */
    private static function recommendedFirst(array $plans, ?string $bestSlug): array {

        $ordered = [];

        foreach ([true, false] as $wantBest) {
            foreach ($plans as $candidate) {
                if (($candidate['slug'] === $bestSlug) === $wantBest) {
                    $ordered[] = $candidate;
                }
            }
        }

        return $ordered;
    }

    /**
     * The plans with a slug and a known interval, their amounts as integers.
     *
     * @param array<int,mixed> $plans The plans in the backend's answer.
     *
     * @return list<array{slug:string, interval:string, amount_cents:int, annualised_cents:int, annual_saving_cents:int, offered_days:int, trial_days:int, trial_ends:string}> The plans that can be bought, each with the free trial its checkout starts with.
     */
    private static function readable(array $plans): array {

        $readable = [];

        foreach ($plans as $plan) {
            if (!is_array($plan) || !is_string($plan['slug'] ?? null) || !in_array($plan['interval'] ?? null, ['month', 'year'], true)) {
                continue;
            }

            $readable[] = [
                'slug'                => $plan['slug'],
                'interval'            => $plan['interval'],
                'amount_cents'        => (int) ($plan['amount_cents'] ?? 0),
                'annualised_cents'    => (int) ($plan['annualised_cents'] ?? 0),
                'annual_saving_cents' => (int) ($plan['annual_saving_cents'] ?? 0),
                'trial_days'          => max(0, (int) ($plan['trial_days'] ?? 0)),
                'offered_days'        => max(0, (int) ($plan['offered_days'] ?? 0)),
                'trial_ends'          => is_string($plan['trial_ends'] ?? null) ? $plan['trial_ends'] : '',
            ];
        }

        return $readable;
    }
}
