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

use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Admin\ProductBoxes\History\HistoryPanel;
use Fflmonkey\Feed\Admin\ProductBoxes\History\HistoryWords;

/**
 * The product box's log: what happened to the product, newest first, with Show older and the way to its page in Data Feed.
 */
final class ProductHistoryViews {

    /**
     * The log, swapped whole when the backend answers.
     *
     * @param array<string,mixed> $state The state HistoryPanel built.
     *
     * @return void
     */
    public static function panel(array $state): void {

        $isPending = $state['status'] === HistoryPanel::STATUS_PENDING;

        ?>
        <div class="fflmonkey-product-history" data-fflmonkey-product-history data-post-id="<?php echo (int) $state['post_id']; ?>" data-pages="<?php echo (int) $state['pages']; ?>"<?php echo $isPending ? ' data-pending' : ''; ?> aria-live="polite">
            <?php self::lines($state['lines']); ?>
            <?php self::status($state); ?>
            <?php self::foot($state); ?>
        </div>
        <?php
    }

    /**
     * The lines: when, then what happened and why.
     *
     * @param list<array{at: string, what: array<string,mixed>, why: array<string,mixed>|null}> $lines The lines HistoryLines built.
     *
     * @return void
     */
    private static function lines(array $lines): void {

        if ($lines === []) {
            return;
        }

        ?>
        <table class="fflmonkey-product-history__lines"><tbody>
            <?php foreach ($lines as $line) : ?>
                <?php $why = HistoryWords::why($line['why']); ?>
                <tr>
                    <td class="fflmonkey-product-history__when"><?php echo esc_html(HistoryWords::when($line['at'])); ?></td>
                    <td><?php echo esc_html(HistoryWords::what($line['what'])); ?><?php if ($why !== '') : ?> <span class="fflmonkey-product-history__why"><?php echo esc_html($why); ?></span><?php endif; ?></td>
                </tr>
            <?php endforeach; ?>
        </tbody></table>
        <?php
    }

    /**
     * The note in place of lines, or under them when the next page failed; held empty and hidden for the script when there is none.
     *
     * @param array<string,mixed> $state The state HistoryPanel built.
     *
     * @return void
     */
    private static function status(array $state): void {

        $text = self::statusText($state);

        ?>
        <p class="description fflmonkey-product-history__status" data-fflmonkey-history-status<?php echo $text === '' ? ' hidden' : ''; ?>><?php echo esc_html($text); ?></p>
        <?php
    }

    /**
     * The note's words, or '' when the lines say it all.
     *
     * @param array<string,mixed> $state The state HistoryPanel built.
     *
     * @return string The words.
     */
    private static function statusText(array $state): string {

        switch ($state['status']) {
            case HistoryPanel::STATUS_PENDING:
                return __('Loading the log…', 'fflmonkey-data-feed-for-woocommerce');
            case HistoryPanel::STATUS_OFFLINE:
                return __('Connect Data Feed to see this product\'s log.', 'fflmonkey-data-feed-for-woocommerce');
            case HistoryPanel::STATUS_NOT_CARRIED:
                return __('None of your distributors carries this product today, so it has no log here.', 'fflmonkey-data-feed-for-woocommerce');
            case HistoryPanel::STATUS_FAILED:
                return ErrorReference::appendTo($state['license_state'] === null
                    ? __('Could not load the log. FFL Monkey did not answer.', 'fflmonkey-data-feed-for-woocommerce')
                    : __('The log cannot be read while your Data Feed licence is not active.', 'fflmonkey-data-feed-for-woocommerce'), (string) $state['reference']);
            default:
                return $state['lines'] === [] ? __('Nothing is recorded for this product yet.', 'fflmonkey-data-feed-for-woocommerce') : '';
        }
    }

    /**
     * Under the log: Try again or Show older, and the way to the product's page in Data Feed.
     *
     * @param array<string,mixed> $state The state HistoryPanel built.
     *
     * @return void
     */
    private static function foot(array $state): void {

        $canRetry = $state['status'] !== HistoryPanel::STATUS_OFFLINE && $state['status'] !== HistoryPanel::STATUS_NOT_CARRIED;

        ?>
        <p class="fflmonkey-product-box__line">
            <?php if ($canRetry) : ?>
                <button type="button" class="button" data-fflmonkey-history-retry<?php echo $state['status'] === HistoryPanel::STATUS_FAILED ? '' : ' hidden'; ?>><?php echo esc_html__('Try again', 'fflmonkey-data-feed-for-woocommerce'); ?></button>
            <?php endif; ?>
            <?php if ($state['has_more']) : ?>
                <button type="button" class="button-link" data-fflmonkey-history-older><?php echo esc_html__('Show older', 'fflmonkey-data-feed-for-woocommerce'); ?></button>
            <?php endif; ?>
            <a href="<?php echo esc_url((string) $state['link']); ?>"><?php echo esc_html__('See the whole log in Data Feed', 'fflmonkey-data-feed-for-woocommerce'); ?></a>
        </p>
        <?php
    }
}
