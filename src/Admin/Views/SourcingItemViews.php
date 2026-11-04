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

use Fflmonkey\Feed\Admin\Orders\Sourcing\PlanWords;
use Fflmonkey\Feed\Admin\Orders\Sourcing\OptionWords;

/**
 * The sourcing box's items: one line each with the distributor the plan buys it from, opening onto its distributors as a radio list.
 */
final class SourcingItemViews {

    /**
     * Every item.
     *
     * @param list<array<string,mixed>> $lines The line rows.
     *
     * @return void
     */
    public static function items(array $lines): void {

        ?>
        <ul class="f-list">
            <?php foreach ($lines as $line) : ?>
                <li><?php if ($line['is_choosable']) : ?><?php self::choosableRow($line); ?><?php self::options($line); ?><?php else : ?><?php self::fixedRow($line); ?><?php endif; ?></li>
            <?php endforeach; ?>
        </ul>
        <?php
    }

    /**
     * A line with several distributors: a button that opens them.
     *
     * @param array<string,mixed> $line The line row.
     *
     * @return void
     */
    private static function choosableRow(array $line): void {

        ?><button class="f-row" type="button" aria-expanded="false" aria-controls="<?php echo esc_attr(self::optionsId($line['key'])); ?>" data-fflmonkey-sourcing-toggle="<?php echo esc_attr($line['key']); ?>"><?php self::cells($line); ?><span class="chev" aria-hidden="true"></span></button><?php
    }

    /**
     * A line only one distributor carries.
     *
     * @param array<string,mixed> $line The line row.
     *
     * @return void
     */
    private static function fixedRow(array $line): void {

        ?><div class="f-row is-fixed"><?php self::cells($line); ?><span></span></div><?php
    }

    /**
     * The row's item, distributor and price.
     *
     * @param array<string,mixed> $line The line row.
     *
     * @return void
     */
    private static function cells(array $line): void {

        ?><span class="item"><?php SourcingMarkViews::thumb($line['image']); ?><span><span class="title"><?php echo esc_html($line['name']); ?></span><br><span class="muted small"><?php echo esc_html(PlanWords::lineFacts($line)); ?></span></span></span><?php self::from($line); ?><?php self::price($line); ?><?php
    }

    /**
     * The distributor the plan buys the line from, or why it buys none.
     *
     * @param array<string,mixed> $line The line row.
     *
     * @return void
     */
    private static function from(array $line): void {

        if ($line['chosen'] === null) {
            ?><span class="from"><span class="muted small"><?php echo esc_html(PlanWords::status($line['status'])); ?></span></span><?php

            return;
        }

        ?><span class="from"><?php SourcingMarkViews::logo($line['chosen']['logo'], $line['chosen']['name'], 'sm'); ?><span><span class="strong"><?php echo esc_html($line['chosen']['name']); ?></span><br><span class="muted small"><?php echo esc_html(PlanWords::others($line)); ?></span></span></span><?php
    }

    /**
     * What the line costs from that distributor, and how it ships.
     *
     * @param array<string,mixed> $line The line row.
     *
     * @return void
     */
    private static function price(array $line): void {

        if ($line['chosen'] === null) {
            ?><span class="num"></span><?php

            return;
        }

        ?><span class="num"><?php echo esc_html($line['chosen']['line_cost']); ?><br><span class="muted small"><?php echo esc_html(PlanWords::routeShort($line['chosen']['route'])); ?></span></span><?php
    }

    /**
     * The line's distributors as a radio list, closed until its row is opened.
     *
     * @param array<string,mixed> $line The line row.
     *
     * @return void
     */
    private static function options(array $line): void {

        ?><fieldset class="f-opts" id="<?php echo esc_attr(self::optionsId($line['key'])); ?>" data-fflmonkey-sourcing-line="<?php echo esc_attr($line['key']); ?>" hidden><legend class="screen-reader-text"><?php echo esc_html(PlanWords::legend($line['name'])); ?></legend><?php foreach ($line['options'] as $option) : ?><?php self::option($line, $option); ?><?php endforeach; ?></fieldset><?php
    }

    /**
     * One distributor in the list.
     *
     * @param array<string,mixed> $line The line row.
     * @param array<string,mixed> $option The option.
     *
     * @return void
     */
    private static function option(array $line, array $option): void {

        $isOff = $option['refusal'] !== '';
        $tone  = $option['is_current'] ? ' is-chosen' : ($option['is_down'] ? ' is-down' : '');

        ?><label class="f-opt<?php echo $isOff ? ' is-off' : ''; ?>"><input type="radio" name="<?php echo esc_attr('fflmonkey-sourcing-line-' . $line['key']); ?>" value="<?php echo esc_attr($option['slug']); ?>"<?php checked($option['is_current']); ?><?php disabled($isOff); ?>><?php SourcingMarkViews::logo($option['logo'], $option['name'], 'md'); ?><span><span class="name"><?php echo esc_html($option['name']); ?></span><br><span class="muted small"><?php echo esc_html(OptionWords::facts($option, $line['destination'])); ?></span></span><span class="num"><?php echo esc_html(OptionWords::unitPrice($option)); ?></span><span class="num diff<?php echo esc_attr($tone); ?>"><?php echo esc_html(OptionWords::effect($option)); ?></span></label><?php
    }

    /**
     * The id of a line's radio list.
     *
     * @param string $key The line's key.
     *
     * @return string The id.
     */
    private static function optionsId(string $key): string {

        return 'fflmonkey-sourcing-options-' . $key;
    }
}
