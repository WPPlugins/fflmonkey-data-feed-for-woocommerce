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

use Fflmonkey\Feed\Admin\Support\InstallState;

/**
 * The Support page's common questions: the card that opens them and the answers, for the plugins installed.
 */
final class SupportAnswersViews {

    public const SECTION_ID = 'ffl-support-faq';

    /**
     * The card that opens the answers.
     *
     * @return void
     */
    public static function card(): void {

        ?>
        <div class="ffl-support-card">
            <span class="ffl-support-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.6M12 16.9v.1"/></svg></span>
            <h3><?php echo esc_html__('Common questions', 'fflmonkey-data-feed-for-woocommerce'); ?></h3>
            <p><?php echo esc_html__('Connecting, disconnecting and your subscription, answered.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
            <span class="ffl-support-spacer"></span>
            <a class="button ffl-support-faq-open" href="#<?php echo esc_attr(self::SECTION_ID); ?>" aria-controls="<?php echo esc_attr(self::SECTION_ID); ?>"><?php echo esc_html__('Read the answers', 'fflmonkey-data-feed-for-woocommerce'); ?></a>
        </div>
        <?php
    }

    /**
     * The answers, hidden until the card opens them.
     *
     * @param InstallState $state Which plugins are installed.
     * @param string $connectRows The menu rows to connect from, such as "Data Feed or Checkout".
     * @param string $billingUrl The FFL Monkey account's Billing page.
     * @param string $accountSupportUrl The FFL Monkey account's Support page.
     *
     * @return void
     */
    public static function section(InstallState $state, string $connectRows, string $billingUrl, string $accountSupportUrl): void {

        ?>
        <div class="ffl-section ffl-support-faq" id="<?php echo esc_attr(self::SECTION_ID); ?>" hidden>
            <div class="ffl-section__head"><h2><?php echo esc_html__('Common questions', 'fflmonkey-data-feed-for-woocommerce'); ?></h2></div>
            <div class="ffl-support-faq__list">
                <?php self::billingQuestions($billingUrl); ?>
                <?php if ($state->isInstalled(InstallState::DATA_FEED)) : ?>
                    <?php self::dataFeedQuestions(); ?>
                <?php endif; ?>
                <?php if ($state->isInstalled(InstallState::FFL_CHECKOUT)) : ?>
                    <?php self::checkoutQuestions(); ?>
                <?php endif; ?>
                <?php self::connectQuestions($state, $connectRows); ?>
                <?php self::contactQuestions($accountSupportUrl); ?>
            </div>
            <p class="ffl-support-top"><a class="ffl-support-faq-top" href="#"><?php echo esc_html__('Back to top', 'fflmonkey-data-feed-for-woocommerce'); ?></a></p>
        </div>
        <?php
    }

    /**
     * Whether disconnecting cancels the subscription, and where to cancel it.
     *
     * @param string $billingUrl The FFL Monkey account's Billing page.
     *
     * @return void
     */
    private static function billingQuestions(string $billingUrl): void {

        self::question(
            __('Does disconnecting cancel my subscription?', 'fflmonkey-data-feed-for-woocommerce'),
            __('No. Billing is separate from the connection: you keep being charged until you cancel the plan in your FFL Monkey account.', 'fflmonkey-data-feed-for-woocommerce')
        );
        self::questionWithLink(
            __('Where do I cancel my subscription?', 'fflmonkey-data-feed-for-woocommerce'),
            /* translators: %s: a link whose words are "your FFL Monkey account". */
            __('In %s: open Billing, then the ⋯ menu on the product\'s line, and choose Cancel plan (End free trial while a trial runs).', 'fflmonkey-data-feed-for-woocommerce'),
            __('your FFL Monkey account', 'fflmonkey-data-feed-for-woocommerce'),
            $billingUrl
        );
    }

    /**
     * What disconnecting and cancelling Data Feed do.
     *
     * @return void
     */
    private static function dataFeedQuestions(): void {

        self::question(
            __('What does disconnecting Data Feed do?', 'fflmonkey-data-feed-for-woocommerce'),
            __('Data Feed forgets the licence, API token and webhook secret it connects with. Your products, categories and history stay exactly as they are; price and stock updates stop arriving until you connect again.', 'fflmonkey-data-feed-for-woocommerce')
        );
        self::question(
            __('What happens to my products if I cancel Data Feed?', 'fflmonkey-data-feed-for-woocommerce'),
            __('While Data Feed is connected, cancelling stops the catalog updates and sets the products Data Feed created to draft, with their images released; your own products are untouched, and subscribing again brings everything back. While it is not connected, cancelling changes nothing in your store: the products stay as they are, and their prices and stock are no longer updated.', 'fflmonkey-data-feed-for-woocommerce')
        );
    }

    /**
     * What disconnecting FFL Checkout does, and what buyers meet while it is not connected.
     *
     * @return void
     */
    private static function checkoutQuestions(): void {

        self::question(
            __('What does disconnecting FFL Checkout do?', 'fflmonkey-data-feed-for-woocommerce'),
            __('It clears the licence and API token from this store, signs you out of FFLMonkey.com and reopens setup. Orders already placed keep their dealer, the order screen keeps working, and nothing in your catalogue is touched.', 'fflmonkey-data-feed-for-woocommerce')
        );
        self::question(
            __('Can buyers order firearms while FFL Checkout isn\'t connected?', 'fflmonkey-data-feed-for-woocommerce'),
            __('No. Buyers can\'t choose a dealer, so an order with a firearm can\'t be placed: the checkout tells them the store cannot take those orders right now. Carts without a firearm check out as usual.', 'fflmonkey-data-feed-for-woocommerce')
        );
    }

    /**
     * How to connect, and whether each plugin connects on its own when both are installed.
     *
     * @param InstallState $state Which plugins are installed.
     * @param string $connectRows The menu rows to connect from.
     *
     * @return void
     */
    private static function connectQuestions(InstallState $state, string $connectRows): void {

        self::questionWithBold(
            __('How do I connect?', 'fflmonkey-data-feed-for-woocommerce'),
            /* translators: %s: the menu rows to connect from, such as "Data Feed or Checkout", in bold. */
            __('Press Connect above, or open %s under FFLMonkey.com in this menu. Then choose Create an account, or I already have an account.', 'fflmonkey-data-feed-for-woocommerce'),
            $connectRows
        );

        if (!$state->hasBothPlugins()) {
            return;
        }

        self::question(
            __('I use both plugins. Do I connect each one?', 'fflmonkey-data-feed-for-woocommerce'),
            __('Yes, each plugin connects on its own. Once Data Feed is connected, FFL Checkout recognises the store and skips the sign-in.', 'fflmonkey-data-feed-for-woocommerce')
        );
    }

    /**
     * Opening a ticket without connecting, what the email carries, and how soon we reply.
     *
     * @param string $accountSupportUrl The FFL Monkey account's Support page.
     *
     * @return void
     */
    private static function contactQuestions(string $accountSupportUrl): void {

        self::questionWithLink(
            __('Can I open a ticket without connecting?', 'fflmonkey-data-feed-for-woocommerce'),
            /* translators: %s: a link whose words are "your FFL Monkey account". */
            __('Yes. Sign in to %s and open Support there, once your email address is confirmed. Or email us.', 'fflmonkey-data-feed-for-woocommerce'),
            __('your FFL Monkey account', 'fflmonkey-data-feed-for-woocommerce'),
            $accountSupportUrl
        );
        self::question(
            __('What does the email tell you about my store?', 'fflmonkey-data-feed-for-woocommerce'),
            __('Its address and its WordPress and WooCommerce versions, filled in under your message. Nothing else is attached, and nothing is sent until you press Send.', 'fflmonkey-data-feed-for-woocommerce')
        );
        self::question(
            __('How soon do you reply?', 'fflmonkey-data-feed-for-woocommerce'),
            __('A person replies, usually within a working day.', 'fflmonkey-data-feed-for-woocommerce')
        );
    }

    /**
     * One question with a plain answer.
     *
     * @param string $summary The question.
     * @param string $answer The answer.
     *
     * @return void
     */
    private static function question(string $summary, string $answer): void {

        ?>
        <details class="ffl-support-question"><summary><?php echo esc_html($summary); ?></summary><div class="ffl-support-answer"><p><?php echo esc_html($answer); ?></p></div></details>
        <?php
    }

    /**
     * One question whose answer links to the FFL Monkey account, in a new tab.
     *
     * @param string $summary The question.
     * @param string $sentence The answer, with %s where the link goes.
     * @param string $linkText The link's words.
     * @param string $url The link's address.
     *
     * @return void
     */
    private static function questionWithLink(string $summary, string $sentence, string $linkText, string $url): void {

        list($before, $after) = self::around($sentence);

        ?>
        <details class="ffl-support-question"><summary><?php echo esc_html($summary); ?></summary><div class="ffl-support-answer"><p><?php echo esc_html($before); ?><a href="<?php echo esc_url($url); ?>" target="_blank" rel="noopener noreferrer"><?php echo esc_html($linkText); ?></a><?php echo esc_html($after); ?></p></div></details>
        <?php
    }

    /**
     * One question whose answer names something in bold.
     *
     * @param string $summary The question.
     * @param string $sentence The answer, with %s where the bold words go.
     * @param string $bold The bold words.
     *
     * @return void
     */
    private static function questionWithBold(string $summary, string $sentence, string $bold): void {

        list($before, $after) = self::around($sentence);

        ?>
        <details class="ffl-support-question"><summary><?php echo esc_html($summary); ?></summary><div class="ffl-support-answer"><p><?php echo esc_html($before); ?><b><?php echo esc_html($bold); ?></b><?php echo esc_html($after); ?></p></div></details>
        <?php
    }

    /**
     * A sentence's words before and after its one %s.
     *
     * @param string $sentence The translated sentence.
     *
     * @return array{0: string, 1: string} The words before, and the words after.
     */
    private static function around(string $sentence): array {

        $parts = explode('%s', $sentence, 2);

        return [$parts[0], $parts[1] ?? ''];
    }
}
