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

use Fflmonkey\Feed\Admin\ConnectPage;
use Fflmonkey\Feed\Admin\OfflineFallback;
use Fflmonkey\Feed\Admin\Fallback\Controls;
use Fflmonkey\Feed\Sync\InitialSync\SyncState;

/**
 * The fallback panel's markup: tiles, the facts tables, the control groups and the teardown dialog.
 */
final class FallbackViews {

    /**
     * Opens the panel the connection actions' script swaps. No whitespace around it: the script replaces this element by its markup.
     *
     * @return void
     */
    public static function open(): void {

        ?><div id="<?php echo esc_attr(OfflineFallback::PANEL_ID); ?>"><?php
    }

    /**
     * Closes the panel.
     *
     * @return void
     */
    public static function close(): void {

        ?></div><?php
    }

    /**
     * The row of tiles.
     *
     * @param list<array{label: string, value: string, note: string, warn: bool}> $tiles The tiles, in order.
     *
     * @return void
     */
    public static function tiles(array $tiles): void {

        ?>
        <div class="ffl-tiles">
            <?php foreach ($tiles as $tile) : ?>
                <div class="ffl-tile<?php echo $tile['warn'] ? ' ffl-tile--warn' : ''; ?>">
                    <div class="ffl-tile__label"><?php echo esc_html($tile['label']); ?></div>
                    <div class="ffl-tile__value"><?php echo esc_html($tile['value']); ?></div>
                    <div class="ffl-tile__note"><?php echo esc_html($tile['note']); ?></div>
                </div>
            <?php endforeach; ?>
        </div>
        <?php
    }

    /**
     * The warning that received updates are being retried, when any are.
     *
     * @param int $retrying How many updates have failed at least once.
     *
     * @return void
     */
    public static function retryingNotice(int $retrying): void {

        if ($retrying <= 0) {
            return;
        }

        ?>
        <div class="notice notice-warning inline"><p><?php
            printf(
                /* translators: %s: number of updates being retried. */
                esc_html__('%s received update(s) failed at least once and are being retried.', 'fflmonkey-data-feed-for-woocommerce'),
                esc_html(number_format($retrying))
            );
        ?></p></div>
        <?php
    }

    /**
     * This store: the licence, the credentials present or absent, the inbox, and the two check buttons.
     *
     * @param array<string, mixed> $facts The store's facts.
     *
     * @return void
     */
    public static function storeSection(array $facts): void {

        self::sectionOpen(__('This store', 'fflmonkey-data-feed-for-woocommerce'));
        ?>
        <table class="ffl-facts"><tbody>
            <?php if ($facts['connected']) : ?>
                <tr><th><?php esc_html_e('Store', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><span class="ffl-ok"><?php esc_html_e('connected', 'fflmonkey-data-feed-for-woocommerce'); ?></span><?php if ($facts['store_name'] !== '') : ?> &middot; <?php echo esc_html($facts['store_name']); ?><?php endif; ?></td></tr>
                <?php if ($facts['license_status'] !== '' && $facts['license_status'] !== 'active') : ?>
                    <tr><th><?php esc_html_e('Licence status', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><strong class="ffl-bad"><?php echo esc_html($facts['license_status']); ?></strong></td></tr>
                <?php endif; ?>
                <?php if ($facts['domain'] !== '') : ?>
                    <tr><th><?php esc_html_e('Connected as', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><code><?php echo esc_html($facts['domain']); ?></code></td></tr>
                <?php endif; ?>
            <?php else : ?>
                <tr><th><?php esc_html_e('Store', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><em><?php esc_html_e('not connected', 'fflmonkey-data-feed-for-woocommerce'); ?></em></td></tr>
            <?php endif; ?>
            <tr><th><?php esc_html_e('Backend', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><?php if ($facts['backend'] !== '') : ?><code><?php echo esc_html($facts['backend']); ?></code><?php else : ?><em><?php esc_html_e('not set', 'fflmonkey-data-feed-for-woocommerce'); ?></em><?php endif; ?></td></tr>
            <tr><th><?php esc_html_e('Licence key', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><?php if ($facts['license_key_set']) : ?><span class="ffl-ok"><?php esc_html_e('set', 'fflmonkey-data-feed-for-woocommerce'); ?></span><?php if ($facts['license_key_pinned']) : ?> <em><?php esc_html_e('(pinned in wp-config.php)', 'fflmonkey-data-feed-for-woocommerce'); ?></em><?php endif; ?><?php else : ?><em><?php esc_html_e('not set', 'fflmonkey-data-feed-for-woocommerce'); ?></em><?php endif; ?></td></tr>
            <tr><th><?php esc_html_e('Licence', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><?php if ($facts['license_id'] !== '') : ?><code><?php echo esc_html($facts['license_id']); ?></code><?php else : ?><em><?php esc_html_e('not set', 'fflmonkey-data-feed-for-woocommerce'); ?></em><?php endif; ?></td></tr>
            <tr><th><?php esc_html_e('Webhook secret', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><?php if ($facts['webhook_secret_set']) : ?><span class="ffl-ok"><?php esc_html_e('set', 'fflmonkey-data-feed-for-woocommerce'); ?></span><?php else : ?><em><?php esc_html_e('not set, so deliveries will be refused', 'fflmonkey-data-feed-for-woocommerce'); ?></em><?php endif; ?></td></tr>
            <tr><th><?php esc_html_e('Inbox URL', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><code><?php echo esc_html($facts['inbox_url']); ?></code></td></tr>
        </tbody></table>
        <?php
        self::actionGroup('store', Controls::store($facts));

        if ($facts['license_key_pinned']) {
            ?>
            <div class="notice notice-info inline"><p><?php
            /* translators: 1: the constant's name, 2: the file it is defined in. */
            printf(esc_html__('The licence key is pinned by %1$s in %2$s, so it takes precedence over anything set here, and disconnecting cannot clear it. Remove the constant to manage this store from the admin instead.', 'fflmonkey-data-feed-for-woocommerce'), '<code>FFLMONKEY_LICENSE_KEY</code>', '<code>wp-config.php</code>');
            ?></p></div>
            <?php
        }

        self::sectionClose();
    }

    /**
     * The first import: its state, progress, last page and error, and its controls.
     *
     * @param array<string, mixed> $sync The import's facts.
     *
     * @return void
     */
    public static function importSection(array $sync): void {

        self::sectionOpen(__('First import', 'fflmonkey-data-feed-for-woocommerce'));
        ?>
        <table class="ffl-facts"><tbody>
            <tr><th><?php esc_html_e('Status', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><?php self::importStatus($sync['status']); ?></td></tr>
            <tr><th><?php esc_html_e('Imported', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><?php
            if ($sync['total'] > 0) {
                /* translators: 1: products imported so far, 2: roughly how many there are. */
                echo esc_html(sprintf(__('%1$s of ~%2$s', 'fflmonkey-data-feed-for-woocommerce'), number_format_i18n($sync['imported']), number_format_i18n($sync['total'])));
            } else {
                echo esc_html(number_format_i18n($sync['imported']));
            }
        ?></td></tr>
            <?php if ($sync['last_page_at'] !== null) : ?>
                <tr><th><?php esc_html_e('Last page', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><?php
            /* translators: %s: the date and time, in UTC. */
            echo esc_html(sprintf(__('%s UTC', 'fflmonkey-data-feed-for-woocommerce'), $sync['last_page_at']));
                ?></td></tr>
            <?php endif; ?>
            <?php if ($sync['last_error'] !== null) : ?>
                <tr><th><?php esc_html_e('Last error', 'fflmonkey-data-feed-for-woocommerce'); ?></th><td><span class="ffl-bad"><?php echo esc_html($sync['last_error']); ?></span></td></tr>
            <?php endif; ?>
        </tbody></table>
        <?php if ($sync['stalled']) : ?>
            <div class="notice notice-warning inline"><p><strong><?php esc_html_e('This import looks stalled.', 'fflmonkey-data-feed-for-woocommerce'); ?></strong> <?php esc_html_e('No page has completed in over 15 minutes, so Action Scheduler may not be running. Check WooCommerce &rarr; Status &rarr; Scheduled Actions, then press Resume.', 'fflmonkey-data-feed-for-woocommerce'); ?></p></div>
        <?php endif; ?>
        <?php
        self::actionGroup('sync', Controls::import($sync));
        self::sectionClose();
    }

    /**
     * Leaving: reconnect, disconnect, and the one destructive control.
     *
     * @param bool $isConnected Whether the store holds a licence key.
     *
     * @return void
     */
    public static function connectionSection(bool $isConnected): void {

        self::sectionOpen(__('Connection', 'fflmonkey-data-feed-for-woocommerce'), 'danger');
        ?>
        <h3><?php echo esc_html__('Reconnect or switch store', 'fflmonkey-data-feed-for-woocommerce'); ?></h3>
        <p class="description"><?php echo esc_html__('Clears this store\'s credentials and reopens setup, so you can connect it to a different licence or account. Your products stay exactly as they are.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php self::actionGroup('reconnect', Controls::reconnect($isConnected)); ?>
        <hr class="ffl-rule">
        <?php self::disconnectBlock($isConnected); ?>
        <hr class="ffl-rule">
        <h3><?php echo esc_html__('Remove synced products', 'fflmonkey-data-feed-for-woocommerce'); ?></h3>
        <p class="description"><?php echo esc_html__('Sets every product this plugin imported to draft and releases the images it hosted for them. Products you created yourself are never touched. Nothing is permanently deleted, and reconnecting then re-syncing publishes them again. This runs in the background and does not cancel your subscription either.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php
        self::teardownForm();
        self::teardownDialog();
        self::sectionClose();
    }

    /**
     * Disconnect on its own, in the Connection card, for a screen that draws no fallback panel.
     *
     * @param bool $isConnected Whether the store holds a licence key.
     *
     * @return void
     */
    public static function disconnectSection(bool $isConnected): void {

        self::sectionOpen(__('Connection', 'fflmonkey-data-feed-for-woocommerce'), 'danger');
        self::disconnectBlock($isConnected);
        self::sectionClose();
    }

    /**
     * Disconnect: what it forgets, that billing carries on, and its button.
     *
     * @param bool $isConnected Whether the store holds a licence key.
     *
     * @return void
     */
    private static function disconnectBlock(bool $isConnected): void {

        ?>
        <h3><?php echo esc_html__('Disconnect this store', 'fflmonkey-data-feed-for-woocommerce'); ?></h3>
        <p class="description"><?php echo esc_html__('Forgets the licence, API token and webhook secret. Your products, categories and history stay untouched: updates simply stop arriving.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <p class="description"><strong><?php echo esc_html__('This does not cancel your subscription.', 'fflmonkey-data-feed-for-woocommerce'); ?></strong> <?php echo esc_html__('Billing is separate from this connection, so cancel it from your account first or you will keep being charged.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php self::actionGroup('disconnect', Controls::disconnect($isConnected)); ?>
        <?php
    }

    /**
     * The import's status word, in the colour of its state.
     *
     * @param string $status The SyncState status.
     *
     * @return void
     */
    private static function importStatus(string $status): void {

        switch ($status) {
            case SyncState::RUNNING:
                ?><strong class="ffl-busy"><?php esc_html_e('running', 'fflmonkey-data-feed-for-woocommerce'); ?></strong><?php

                return;
            case SyncState::PAUSED:
                ?><strong class="ffl-warn"><?php esc_html_e('paused', 'fflmonkey-data-feed-for-woocommerce'); ?></strong><?php

                return;
            case SyncState::COMPLETE:
                ?><strong class="ffl-ok"><?php esc_html_e('complete', 'fflmonkey-data-feed-for-woocommerce'); ?></strong><?php

                return;
            default:
                ?><em><?php esc_html_e('not started', 'fflmonkey-data-feed-for-woocommerce'); ?></em><?php
        }
    }

    /**
     * A card with a raised head and a rule under it.
     *
     * @param string $title The card's heading.
     * @param string|null $tone `danger` for a red rule, null for the tan one.
     *
     * @return void
     */
    private static function sectionOpen(string $title, ?string $tone = null): void {

        ?>
        <div class="ffl-section<?php echo $tone === 'danger' ? ' ffl-section--danger' : ''; ?>"><div class="ffl-section__head"><h2><?php echo esc_html($title); ?></h2></div>
        <?php
    }

    /**
     * Closes a card.
     *
     * @return void
     */
    private static function sectionClose(): void {

        ?>
        </div>
        <?php
    }

    /**
     * A group of buttons with its own notice slot, found again by its key after the panel is swapped.
     *
     * @param string $group The group's stable key.
     * @param list<array{do: string, label: string, primary: bool, disabled: bool}> $buttons The buttons.
     *
     * @return void
     */
    private static function actionGroup(string $group, array $buttons): void {

        ?>
        <div data-ffl-actions data-ffl-group="<?php echo esc_attr($group); ?>"><p><?php
            foreach ($buttons as $button) {
                self::button($button);
            }
        ?></p><div data-ffl-notice></div></div>
        <?php
    }

    /**
     * One button, as its own form posting to the connection handler. No whitespace around it: the forms are inline-block.
     *
     * @param array{do: string, label: string, primary: bool, disabled: bool, confirm?: array{title: string, text: string, keep: string, go: string}} $button The button, and the words of the window that asks before it posts.
     *
     * @return void
     */
    private static function button(array $button): void {

        ?><form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" style="display:inline-block;margin-right:6px"<?php
        if (isset($button['confirm'])) {
            ?> data-ffl-confirm-title="<?php echo esc_attr($button['confirm']['title']); ?>" data-ffl-confirm-text="<?php echo esc_attr($button['confirm']['text']); ?>" data-ffl-confirm-keep="<?php echo esc_attr($button['confirm']['keep']); ?>" data-ffl-confirm-go="<?php echo esc_attr($button['confirm']['go']); ?>"<?php
        }
        ?>><?php
        wp_nonce_field(ConnectPage::ACTION_KEY);
        ?><input type="hidden" name="action" value="<?php echo esc_attr(ConnectPage::ACTION_KEY); ?>"><input type="hidden" name="do" value="<?php echo esc_attr($button['do']); ?>"><button type="submit" class="button <?php echo $button['primary'] ? 'button-primary' : ''; ?>"<?php echo $button['disabled'] ? ' disabled' : ''; ?>><?php echo esc_html($button['label']); ?></button></form><?php
    }

    /**
     * The teardown form, inline, which the browser moves into the dialog; and the button that opens it.
     *
     * @return void
     */
    private static function teardownForm(): void {

        ?>
        <div id="ffl-teardown-inline"><form id="ffl-teardown-form" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
            <?php wp_nonce_field(ConnectPage::ACTION_KEY); ?>
            <input type="hidden" name="action" value="<?php echo esc_attr(ConnectPage::ACTION_KEY); ?>">
            <input type="hidden" name="do" value="teardown">
            <div class="ffl-teardown-field">
                <label id="ffl-teardown-confirm-label" for="ffl-teardown-confirm"><?php echo esc_html__('Type REMOVE to confirm:', 'fflmonkey-data-feed-for-woocommerce'); ?></label><input type="text" id="ffl-teardown-confirm" name="confirm" placeholder="REMOVE" autocomplete="off" spellcheck="false">
            </div>
            <div class="ffl-teardown-actions">
                <button type="button" id="ffl-teardown-cancel" class="button button-link" hidden><?php echo esc_html__('Cancel', 'fflmonkey-data-feed-for-woocommerce'); ?></button>
                <button type="submit" class="button ffl-teardown-danger"><?php echo esc_html__('Remove synced products', 'fflmonkey-data-feed-for-woocommerce'); ?></button>
            </div>
        </form></div>
        <p id="ffl-teardown-open-wrap" hidden><button type="button" id="ffl-teardown-open" class="button"><?php echo esc_html__('Remove synced products…', 'fflmonkey-data-feed-for-woocommerce'); ?></button></p>
        <?php
    }

    /**
     * The dialog the teardown form is moved into, with the copy restated where the decision is taken.
     *
     * @return void
     */
    private static function teardownDialog(): void {

        ?>
        <dialog id="ffl-teardown-dialog" aria-labelledby="ffl-teardown-title" hidden>
            <div class="ffl-teardown-body">
                <h2 id="ffl-teardown-title"><?php echo esc_html__('Remove synced products', 'fflmonkey-data-feed-for-woocommerce'); ?></h2>
                <p class="ffl-teardown-copy"><?php echo esc_html__('Every product this plugin imported is set to draft and the images it hosted for them are released. Products you created yourself are never touched. Nothing is permanently deleted, and reconnecting then re-syncing publishes them again. This runs in the background, and it does not cancel your subscription.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
                <div data-ffl-notice></div>
            </div>
        </dialog>
        <?php
    }
}
