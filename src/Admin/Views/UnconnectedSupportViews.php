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

use Fflmonkey\Feed\Admin\SupportPage;
use Fflmonkey\Feed\Admin\Support\InstallState;

/**
 * The Support page of a store that cannot open tickets: email us now, connect and then open one, or read the answers.
 */
final class UnconnectedSupportViews {

    /**
     * Prints the screen.
     *
     * @param string $mailto The `mailto:` link, with the store's facts in its body.
     * @param array<int, array{name: string, url: string}> $connectLinks Each plugin to connect: its name and its setup page.
     * @param array{state: InstallState, rows: string, billing: string, support: string} $answers What the answers need: which
     *                                                                                            plugins are installed, the menu rows to connect from, and the FFL Monkey account's Billing and Support pages.
     *
     * @return void
     */
    public static function screen(string $mailto, array $connectLinks, array $answers): void {

        ?>
        <section class="ffl-support-unconnected">
            <h2 class="ffl-support-title"><?php echo esc_html__('How would you like to reach us?', 'fflmonkey-data-feed-for-woocommerce'); ?></h2>
            <div class="ffl-support-grid">
                <?php self::emailCard($mailto); ?>
                <?php self::connectCard($connectLinks); ?>
                <?php SupportAnswersViews::card(); ?>
            </div>
            <?php SupportAnswersViews::section($answers['state'], $answers['rows'], $answers['billing'], $answers['support']); ?>
        </section>
        <?php
    }

    /**
     * The card that opens the merchant's email app.
     *
     * @param string $mailto The `mailto:` link.
     *
     * @return void
     */
    private static function emailCard(string $mailto): void {

        ?>
        <div class="ffl-support-card">
            <span class="ffl-support-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="3" y="5" width="18" height="14"/><path d="m3.5 6 8.5 7 8.5-7"/></svg></span>
            <h3><?php echo esc_html__('Email us now', 'fflmonkey-data-feed-for-woocommerce'); ?></h3>
            <p><?php
                echo esc_html(sprintf(
                    /* translators: %s: the support email address. */
                    __('Write to %s. A person replies, usually within a working day.', 'fflmonkey-data-feed-for-woocommerce'),
                    SupportPage::SUPPORT_EMAIL
                ));
        ?></p>
            <p class="ffl-support-fine"><?php echo esc_html__('Your store\'s address and its WordPress and WooCommerce versions are filled in for you.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
            <span class="ffl-support-spacer"></span>
            <a class="button button-primary" href="<?php echo esc_attr($mailto); ?>"><?php
                echo esc_html(sprintf(
                    /* translators: %s: the support email address. */
                    __('Email %s', 'fflmonkey-data-feed-for-woocommerce'),
                    SupportPage::SUPPORT_EMAIL
                ));
        ?></a>
        </div>
        <?php
    }

    /**
     * The card with the three steps to a ticket and a Connect button for each plugin to connect.
     *
     * @param array<int, array{name: string, url: string}> $connectLinks Each plugin to connect: its name and its setup page.
     *
     * @return void
     */
    private static function connectCard(array $connectLinks): void {

        ?>
        <div class="ffl-support-card">
            <span class="ffl-support-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/></svg></span>
            <h3><?php echo esc_html__('Connect, then open a ticket', 'fflmonkey-data-feed-for-woocommerce'); ?></h3>
            <ol class="ffl-support-steps">
                <li><span><?php echo esc_html(self::firstStep(array_column($connectLinks, 'name'))); ?></span></li>
                <li><span><?php echo esc_html__('Open a ticket on this page, with screenshots or a screen recording.', 'fflmonkey-data-feed-for-woocommerce'); ?></span></li>
                <li><span><?php echo esc_html__('Our reply comes by email, and shows here in the same thread.', 'fflmonkey-data-feed-for-woocommerce'); ?></span></li>
            </ol>
            <span class="ffl-support-spacer"></span>
            <div class="ffl-support-buttons<?php echo count($connectLinks) > 1 ? ' ffl-support-buttons--pair' : ''; ?>">
                <?php foreach ($connectLinks as $link) : ?>
                    <a class="button button-primary" href="<?php echo esc_url($link['url']); ?>"><?php
                        echo esc_html(sprintf(
                            /* translators: %s: a product's name, such as Data Feed. */
                            __('Connect %s', 'fflmonkey-data-feed-for-woocommerce'),
                            $link['name']
                        ));
                    ?></a>
                <?php endforeach; ?>
            </div>
        </div>
        <?php
    }

    /**
     * The first step, naming the plugin to connect, or both.
     *
     * @param array<int, string> $names The names of the plugins to connect.
     *
     * @return string The step.
     */
    private static function firstStep(array $names): string {

        if (count($names) > 1) {
            return sprintf(
                /* translators: 1: a product's name, such as Data Feed. 2: another product's name, such as FFL Checkout. */
                __('Connect %1$s or %2$s: create an account or sign in.', 'fflmonkey-data-feed-for-woocommerce'),
                $names[0],
                $names[1]
            );
        }

        return sprintf(
            /* translators: %s: a product's name, such as Data Feed. */
            __('Connect %s: create an account or sign in.', 'fflmonkey-data-feed-for-woocommerce'),
            (string) ($names[0] ?? '')
        );
    }
}
