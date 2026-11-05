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

namespace Fflmonkey\Feed\Admin\Views;

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Admin\ProductBoxes\SyncIdentity;
use Fflmonkey\Feed\Admin\ProductBoxes\RecentLogLines;

/**
 * FFL Monkey's panels in Product data on a synced product's edit screen: Distributors, details and log.
 */
final class ProductBoxViews {

    /**
     * The three panels WooCommerce's Product data tabs open.
     *
     * @param array<string,mixed> $sources The Distributors tab's state.
     * @param list<array{label: string, kind: string, value: string}> $identity The details tab's rows.
     * @param array<string,mixed> $history The log tab's history state.
     * @param list<string> $logLines The store's log lines about the product, oldest first.
     *
     * @return void
     */
    public static function panels(array $sources, array $identity, array $history, array $logLines): void {

        ?>
        <div id="fflmonkey-product-distributors" class="panel fflmonkey-product-box hidden">
            <?php ProductSourcesViews::panel($sources); ?>
        </div>
        <div id="fflmonkey-product-details" class="panel fflmonkey-product-box hidden">
            <?php self::identity($identity); ?>
        </div>
        <div id="fflmonkey-product-log" class="panel fflmonkey-product-box hidden">
            <?php self::log($history, $logLines); ?>
        </div>
        <?php
    }

    /**
     * The Log tab: the product's history, then the store's own log lines about it.
     *
     * @param array<string,mixed> $history The history's state.
     * @param list<string> $lines The store's log lines, oldest first.
     *
     * @return void
     */
    private static function log(array $history, array $lines): void {

        ProductHistoryViews::panel($history);

        ?>
        <p class="fflmonkey-product-box__sub"><?php echo esc_html__('This store\'s log', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php
        self::logs($lines);
    }

    /**
     * The identity table and the note that sync overwrites hand edits.
     *
     * @param list<array{label: string, kind: string, value: string}> $rows The identity rows.
     *
     * @return void
     */
    private static function identity(array $rows): void {

        ?>
        <table class="fflmonkey-product-box__facts"><tbody>
            <?php foreach ($rows as $row) : ?>
                <tr><th scope="row"><?php echo esc_html($row['label']); ?></th><td><?php self::value($row['kind'], $row['value']); ?></td></tr>
            <?php endforeach; ?>
        </tbody></table>
        <p class="description fflmonkey-product-box__note"><?php echo esc_html__('These fields are maintained by catalog sync. Editing them by hand will be overwritten the next time this product syncs.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php
    }

    /**
     * The recent log lines, or where to look when there are none.
     *
     * @param list<string> $lines The lines, oldest first.
     *
     * @return void
     */
    private static function logs(array $lines): void {

        if ($lines === []) {
            self::noLogs();

            return;
        }

        ?>
        <pre class="fflmonkey-product-box__log"><?php foreach ($lines as $line) : ?><?php echo esc_html($line) . "\n"; ?><?php endforeach; ?></pre>
        <p class="description fflmonkey-product-box__note"><?php
            echo esc_html(sprintf(
                /* translators: 1: number of lines shown, 2: log source name */
                __('The last %1$d matching entries from the newest "%2$s" log files. Older history: WooCommerce → Status → Logs.', 'fflmonkey-data-feed-for-woocommerce'),
                RecentLogLines::MAX_LINES,
                PluginLog::SOURCE
            ));
        ?></p>
        <?php
    }

    /**
     * The note shown when no recent line mentions the product.
     *
     * @return void
     */
    private static function noLogs(): void {

        ?>
        <p><?php echo esc_html__('No recent log entries mention this product.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <p class="description"><?php
            echo esc_html(sprintf(
                /* translators: %s: log source name */
                __('Full history: WooCommerce → Status → Logs, source "%s". If logging is routed to the database, entries appear there rather than here.', 'fflmonkey-data-feed-for-woocommerce'),
                PluginLog::SOURCE
            ));
        ?></p>
        <?php
    }

    /**
     * One identity value: plain text, a code, or a yes/no flag; "None" when absent.
     *
     * @param string $kind One of SyncIdentity's KIND_* values.
     * @param string $value The stored value.
     *
     * @return void
     */
    private static function value(string $kind, string $value): void {

        if ($kind === SyncIdentity::KIND_FLAG) {
            self::flag($value);

            return;
        }

        if ($value === '') {
            ?><em><?php esc_html_e('None', 'fflmonkey-data-feed-for-woocommerce'); ?></em><?php

            return;
        }

        if ($kind === SyncIdentity::KIND_CODE) {
            ?><code><?php echo esc_html($value); ?></code><?php

            return;
        }

        echo esc_html($value);
    }

    /**
     * A yes/no flag as stored, or "Not known".
     *
     * @param string $value `yes`, `no`, or anything else.
     *
     * @return void
     */
    private static function flag(string $value): void {

        if ($value === 'yes') {
            ?><strong><?php esc_html_e('yes', 'fflmonkey-data-feed-for-woocommerce'); ?></strong><?php

            return;
        }

        if ($value === 'no') {
            esc_html_e('no', 'fflmonkey-data-feed-for-woocommerce');

            return;
        }

        ?><em><?php esc_html_e('Not known', 'fflmonkey-data-feed-for-woocommerce'); ?></em><?php
    }
}
