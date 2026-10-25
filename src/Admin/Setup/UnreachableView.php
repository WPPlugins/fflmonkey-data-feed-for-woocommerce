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

use Fflmonkey\Feed\Support\ErrorReference;

/**
 * The store our servers cannot reach: a copy of the backend's connect view.
 */
final class UnreachableView {

    /**
     * The store we cannot reach (`unreachable.blade.php`): Try again runs the check again, Skip for now connects without it.
     *
     * @param array<string,mixed> $screen What the screen shows, as SetupScreen builds it from the setup API's answers.
     *
     * @return void
     */
    public static function unreachable(array $screen): void {

        $probe = (array) $screen['probe'];
        $ips   = array_values(array_filter((array) $screen['outbound_ips'], 'is_string'));
        $url   = (string) ($probe['url'] ?? '');

        ConnectView::open(['brand_right' => (string) $screen['email']]);
        ?>
    <div class="card">
        <div class="card__head">
            <h1><?php esc_html_e('We cannot reach your store', 'fflmonkey-data-feed-for-woocommerce'); ?></h1>
            <p><?php esc_html_e('Nothing has been set up yet. Fix this and press the button again.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        </div>
        <div class="card__body">
            <div class="store">
                <span><?php esc_html_e('Tried', 'fflmonkey-data-feed-for-woocommerce'); ?></span>
                <code><?php echo esc_html($url); ?></code>
            </div>

            <div class="notice notice-error inline">
                <p><strong><?php echo esc_html(is_string($probe['detail'] ?? null) && $probe['detail'] !== '' ? $probe['detail'] : __('The store did not answer.', 'fflmonkey-data-feed-for-woocommerce')); ?></strong></p>
                <p class="muted">
                    <?php
                    /* translators: %s: how long the check waited, in milliseconds. */
                    printf(esc_html__('No response after %s ms.', 'fflmonkey-data-feed-for-woocommerce'), (int) ($probe['ms'] ?? 0));
        ?>
                </p>
                <?php if ((string) ($screen['reference'] ?? '') !== '') : ?>
                    <p class="muted"><?php echo esc_html(ErrorReference::appendTo('', (string) $screen['reference'])); ?></p>
                <?php endif; ?>
            </div>

            <p class="muted" style="margin:0 0 6px">
                <?php esc_html_e('Our servers send your catalogue TO your store, so this has to work before a licence is worth issuing. Common causes, most likely first:', 'fflmonkey-data-feed-for-woocommerce'); ?>
            </p>

            <?php self::reasons($ips); ?>

            <div class="actions">
                <a class="button button-primary"
                   href="<?php echo esc_url(ConnectView::action('create', ['check' => '1'])); ?>">
                    <?php esc_html_e('Try again', 'fflmonkey-data-feed-for-woocommerce'); ?>
                </a>
                <a class="link-quiet"
                   href="<?php echo esc_url(ConnectView::action('create', ['check' => '0'])); ?>">
                    <?php esc_html_e('Skip for now', 'fflmonkey-data-feed-for-woocommerce'); ?>
                </a>
            </div>
        </div>
        <div class="card__foot">
            <?php
            /* translators: %s: this page's address. */
            printf(esc_html__("Still stuck? Send your host this page's address (%s) and ask whether inbound POST requests to it are permitted.", 'fflmonkey-data-feed-for-woocommerce'), '<code>' . esc_html($url) . '</code>');
        ?>
        </div>
    </div>
        <?php
        ConnectView::close();
    }

    /**
     * The likely causes, most likely first, with the addresses we connect from.
     *
     * @param list<string> $ips The backend's outbound addresses.
     *
     * @return void
     */
    private static function reasons(array $ips): void {

        ?>
            <ol class="reasons">
                <li>
                    <b><?php esc_html_e('The store is not reachable from the public internet.', 'fflmonkey-data-feed-for-woocommerce'); ?></b>
                    <?php esc_html_e('A local address, a staging box on a VPN, or a site behind a password wall cannot receive anything from us.', 'fflmonkey-data-feed-for-woocommerce'); ?>
                </li>
                <li>
                    <b><?php esc_html_e('A firewall or security plugin is blocking us.', 'fflmonkey-data-feed-for-woocommerce'); ?></b>
                    <?php
        /* translators: %s: the REST API's path. */
        printf(esc_html__('Wordfence, Cloudflare and most managed hosts block unknown POST requests to %s by default.', 'fflmonkey-data-feed-for-woocommerce'), '<code>/wp-json/</code>');
        ?>
                </li>
                <li>
                    <b><?php esc_html_e('The REST API is disabled or permalinks are off.', 'fflmonkey-data-feed-for-woocommerce'); ?></b>
                    <?php
        printf(
            /* translators: 1: the REST API's path, 2: "from WordPress", emphasised. */
            esc_html__('Some hardening plugins switch off %1$s entirely. Opening the address above in a browser should return an error %2$s; a blank page or a 404 from the web server means the route is not registered.', 'fflmonkey-data-feed-for-woocommerce'),
            '<code>/wp-json/</code>',
            '<em>' . esc_html__('from WordPress', 'fflmonkey-data-feed-for-woocommerce') . '</em>'
        );
        ?>
                </li>
                <?php if ($ips !== []) : ?>
                    <li>
                        <b><?php esc_html_e('Allow our address.', 'fflmonkey-data-feed-for-woocommerce'); ?></b>
                        <?php esc_html_e('We connect from', 'fflmonkey-data-feed-for-woocommerce'); ?>
                        <?php foreach ($ips as $position => $ip) : ?><code><?php echo esc_html($ip); ?></code><?php echo $position < count($ips) - 1 ? ', ' : ''; ?> <?php endforeach; ?>.
                        <?php esc_html_e('Add it to any IP allow-list your host or firewall uses.', 'fflmonkey-data-feed-for-woocommerce'); ?>
                    </li>
                <?php endif; ?>
            </ol>
        <?php
    }
}
