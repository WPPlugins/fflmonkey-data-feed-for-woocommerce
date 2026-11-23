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

use Fflmonkey\Feed\Admin\Updates\UpdateWarning;
use Fflmonkey\Feed\Admin\Updates\AutoUpdatePrompt;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The plugin's update dialogs, printed closed for the page's script to open.
 */
final class UpdateDialogViews {

    /** The dialog title's id, which the dialog is labelled by. */
    public const TITLE_ID = 'fflmonkey-feed-update-dialog-title';

    /**
     * The automatic updates question, with the box ticked.
     *
     * @param string $postUrl Where the form posts.
     * @param string $action The admin-post action, also the nonce's.
     *
     * @return void
     */
    public static function question(string $postUrl, string $action): void {

        self::open($postUrl, $action, __('Keep Data Feed up to date?', 'fflmonkey-data-feed-for-woocommerce'));
        ?><div class="confirm-dialog-body confirm-dialog-lines"><p><?php esc_html_e('New releases bring fixes and keep your website working with WordPress and WooCommerce.', 'fflmonkey-data-feed-for-woocommerce'); ?></p></div>
                        <label class="confirm-dialog-check"><input type="checkbox" name="<?php echo esc_attr(AutoUpdatePrompt::FIELD); ?>" value="1" checked><span><strong><?php esc_html_e('Keep Data Feed up to date automatically', 'fflmonkey-data-feed-for-woocommerce'); ?></strong> <?php esc_html_e('(recommended)', 'fflmonkey-data-feed-for-woocommerce'); ?><small><?php esc_html_e('New releases install by themselves. You can turn this off on the Plugins page.', 'fflmonkey-data-feed-for-woocommerce'); ?></small></span></label>
        <?php
        self::actions();
        ?><button type="submit" class="button-primary" autofocus><?php esc_html_e('Continue', 'fflmonkey-data-feed-for-woocommerce'); ?></button><?php
        self::close();
    }

    /**
     * The out-of-date warning: what is installed, why to update, What's new, Later and Update now.
     *
     * @param array{installed: string, offered: string, is_automatic: bool, days: int, age: string, update_url: string, details_url: string, post_url: string, action: string} $warning The warning's facts and addresses.
     *
     * @return void
     */
    public static function warning(array $warning): void {

        /* translators: %s: the newer version, such as 0.19.0. */
        self::open($warning['post_url'], $warning['action'], sprintf(__('Data Feed %s is available', 'fflmonkey-data-feed-for-woocommerce'), $warning['offered']));
        ?><div class="confirm-dialog-body confirm-dialog-lines"><?php self::warningLines($warning); ?><p><a href="<?php echo esc_url($warning['details_url']); ?>" class="thickbox open-plugin-details-modal" data-fflmonkey-whats-new><?php
        /* translators: %s: the newer version, such as 0.19.0. */
        echo esc_html(sprintf(__('What\'s new in %s', 'fflmonkey-data-feed-for-woocommerce'), $warning['offered']));
        ?></a></p></div>
        <?php
        self::actions();
        ?><button type="submit" class="button"><?php esc_html_e('Later', 'fflmonkey-data-feed-for-woocommerce'); ?></button><a href="<?php echo esc_url($warning['update_url']); ?>" class="button-primary" autofocus><?php esc_html_e('Update now', 'fflmonkey-data-feed-for-woocommerce'); ?></a><?php
        self::close();
    }

    /**
     * The warning's sentences: update to stay current, or, when WordPress should have updated it by itself, since when and whom to ask.
     *
     * @param array{installed: string, is_automatic: bool, days: int, age: string} $warning The warning's facts.
     *
     * @return void
     */
    private static function warningLines(array $warning): void {

        if (!$warning['is_automatic']) {
            ?><p><?php
            /* translators: %s: the installed version, such as 0.17.0. */
            echo esc_html(sprintf(__('You have %s. Update to keep your website on the latest fixes and avoid problems.', 'fflmonkey-data-feed-for-woocommerce'), $warning['installed']));
            ?></p><?php

            return;
        }

        ?><p><?php echo esc_html(self::notInstalled($warning)); ?></p><p><?php esc_html_e('If this keeps happening, ask your host whether automatic updates are blocked.', 'fflmonkey-data-feed-for-woocommerce'); ?></p><?php
    }

    /**
     * How long the release has been available here, and that WordPress has not installed it by itself.
     *
     * @param array{installed: string, days: int, age: string} $warning The warning's facts.
     *
     * @return string The sentence.
     */
    private static function notInstalled(array $warning): string {

        if ($warning['age'] === UpdateWarning::ONE_DAY) {
            /* translators: %s: the installed version, such as 0.17.0. */
            return sprintf(__('It has been available for a day, but WordPress has not installed it by itself: you still have %s. Update now to keep your website on the latest fixes.', 'fflmonkey-data-feed-for-woocommerce'), $warning['installed']);
        }

        /* translators: 1: the number of days the release has been available to this website, 2: the installed version, such as 0.17.0. */
        return sprintf(_n('It has been available for %1$d day, but WordPress has not installed it by itself: you still have %2$s. Update now to keep your website on the latest fixes.', 'It has been available for %1$d days, but WordPress has not installed it by itself: you still have %2$s. Update now to keep your website on the latest fixes.', $warning['days'], 'fflmonkey-data-feed-for-woocommerce'), $warning['days'], $warning['installed']);
    }

    /**
     * Opens the dialog: its form, the close button, the mark and the title.
     *
     * @param string $postUrl Where the form posts.
     * @param string $action The admin-post action, also the nonce's.
     * @param string $title The title.
     *
     * @return void
     */
    private static function open(string $postUrl, string $action, string $title): void {

        ?>
        <div class="wrap ffl-dialog-scope">
            <dialog class="confirm-dialog" aria-labelledby="<?php echo esc_attr(self::TITLE_ID); ?>" data-fflmonkey-update-dialog>
                <form class="confirm-dialog-inner" method="post" action="<?php echo esc_url($postUrl); ?>">
                    <input type="hidden" name="action" value="<?php echo esc_attr($action); ?>">
                    <?php wp_nonce_field($action); ?>
                    <button type="button" class="confirm-dialog-close" aria-label="<?php esc_attr_e('Close', 'fflmonkey-data-feed-for-woocommerce'); ?>" data-fflmonkey-update-close><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
                    <div class="confirm-dialog-top">
                        <img class="confirm-dialog-monkey" src="<?php echo esc_url(plugins_url('assets/brand/fflmonkey-mark-84.png', PLUGIN_FILE)); ?>" width="42" height="42" alt="">
                        <div class="confirm-dialog-text">
                            <h2 id="<?php echo esc_attr(self::TITLE_ID); ?>" class="confirm-dialog-title"><?php echo esc_html($title); ?></h2>
                            <?php
    }

    /**
     * Closes the text and opens the row of buttons.
     *
     * @return void
     */
    private static function actions(): void {

        ?>
                        </div>
                    </div>
                    <div class="confirm-dialog-actions"><?php
    }

    /**
     * Closes the row of buttons, the form and the dialog.
     *
     * @return void
     */
    private static function close(): void {

        ?></div>
                </form>
            </dialog>
        </div>
        <?php
    }
}
