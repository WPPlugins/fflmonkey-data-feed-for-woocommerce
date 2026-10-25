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

namespace Fflmonkey\Feed\Cli;

use WP_CLI;
use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Sync\InitialSync\ReconciliationResult;

/**
 * `wp fflmonkey-feed reconcile`: drafts the products the last completed catalog walk did not see. Reports unless `--apply` is given.
 */
final class ReconcileCommand {

    /**
     * Registers the command, under WP-CLI only.
     *
     * @return void
     */
    public static function register(): void {

        if (!defined('WP_CLI') || !constant('WP_CLI')) {
            return;
        }

        WP_CLI::add_command('fflmonkey-feed reconcile', [self::class, 'run'], [
            'shortdesc' => 'Draft products the last completed catalog walk did not see.',
            'synopsis'  => self::synopsis(),
            'longdesc'  => self::longDescription(),
        ]);
    }

    /**
     * The command's entry point.
     *
     * @param list<string> $args Positional arguments; none are taken.
     * @param array<string,string> $assoc The flags and options given.
     *
     * @return void
     */
    public static function run(array $args, array $assoc): void {

        $apply = isset($assoc['apply']);
        $limit = isset($assoc['limit']) ? max(1, (int) $assoc['limit']) : null;

        $result = Plugin::instance()->reconciliation()->run($apply, $limit);

        if (!$result->ran) {
            WP_CLI::error($result->summary());

            return;
        }

        self::report($result);
    }

    /**
     * Prints what the pass found: the walk's numbers, every drafted id, and the outcome.
     *
     * @param ReconciliationResult $result The pass.
     *
     * @return void
     */
    private static function report(ReconciliationResult $result): void {

        WP_CLI::log(sprintf(
            'Walk %s saw %s products; the backend reports ~%s.',
            (string) $result->runId,
            number_format($result->seen),
            number_format($result->expectedTotal)
        ));

        if ($result->drafted === 0) {
            WP_CLI::success('Nothing has departed the catalog unnoticed.');

            return;
        }

        WP_CLI::log(implode(', ', $result->draftedIds));

        if ($result->failed > 0) {
            WP_CLI::warning(sprintf('%d product(s) could not be drafted; see the WooCommerce log.', $result->failed));
        }

        if ($result->dryRun) {
            WP_CLI::success(sprintf(
                'Would draft %d product(s). Re-run with --apply to do it.',
                $result->drafted
            ));

            return;
        }

        WP_CLI::success(sprintf('Drafted %d product(s).', $result->drafted));
    }

    /**
     * The flags and options WP-CLI documents and validates.
     *
     * @return list<array<string,mixed>> The synopsis.
     */
    private static function synopsis(): array {

        return [
            [
                'type'        => 'flag',
                'name'        => 'apply',
                'description' => 'Actually draft. Without it, nothing is written.',
                'optional'    => true,
            ],
            [
                'type'        => 'flag',
                'name'        => 'cheap',
                'description' => 'Reconcile via ?ids= batches (~22 requests for a 10k store) instead of requiring a completed walk.',
                'optional'    => true,
            ],
            [
                'type'        => 'assoc',
                'name'        => 'limit',
                'description' => 'Stop after this many products.',
                'optional'    => true,
            ],
        ];
    }

    /**
     * The help text. Lines joined rather than a nowdoc, which Plugin Check refuses.
     *
     * @return string The description.
     */
    private static function longDescription(): string {

        return implode("\n", [
            '## DESCRIPTION',
            '',
            'A product leaves a merchant\'s catalog through a',
            '`merchant_price.recomputed` event carrying `is_visible: false`. If',
            'that one event is lost, nothing announces the departure again: a',
            'recompute only re-announces projections that CHANGE. A re-walk does',
            'not help either, because the walk fetches visible rows only.',
            '',
            'This command performs the one operation that can find such a',
            'product: everything local, minus everything the last COMPLETED walk',
            'saw. What is left over is drafted. Nothing is ever trashed.',
            '',
            'It refuses, loudly and with the numbers, unless the last walk',
            'completed, recorded what it saw, saw more than nothing, and saw a',
            'count consistent with what the backend reports today.',
            '',
            '## EXAMPLES',
            '',
            '# What would change. Writes nothing.',
            '$ wp fflmonkey-feed reconcile',
            '',
            '# Do it.',
            '$ wp fflmonkey-feed reconcile --apply',
            '',
            '# A cautious first pass.',
            '$ wp fflmonkey-feed reconcile --apply --limit=25',
        ]);
    }
}
