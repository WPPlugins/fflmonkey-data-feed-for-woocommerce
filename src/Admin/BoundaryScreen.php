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

namespace Fflmonkey\Feed\Admin;

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Admin\Setup\LandedState;
use Fflmonkey\Feed\Admin\Views\BoundaryViews;
use Fflmonkey\Feed\Admin\Setup\ConnectStylesheet;

/**
 * The page when FFL Monkey refused this store, or could not be reached.
 */
final class BoundaryScreen {

    /**
     * Says why the licence was refused and what to do about it, and shows the local controls unless the refusal is a dead end.
     *
     * @param array<string, mixed> $portal What Connection::portal() answered, blocked.
     *
     * @return void
     */
    public function renderBlocked(array $portal): void {

        $state      = LandedState::forRefusal((string) ($portal['reason'] ?? ''));
        $namesStore = isset($portal['bound_domain']) && is_string($portal['bound_domain']) && $portal['bound_domain'] !== '';
        $code       = $portal['support_code'] ?? '';

        ConnectStylesheet::print();
        BoundaryViews::refusal([
            'state'      => $state,
            'title'      => self::title($state, $namesStore),
            'line'       => (string) ($portal['line'] ?? $portal['error'] ?? ''),
            'has_advice' => $namesStore,
            'code'       => is_string($code) ? $code : '',
            'page'       => self::page(),
        ]);

        if ($state === 'not_recognised') {
            return;
        }

        (new OfflineFallback())->render(Plugin::instance()->settings());
    }

    /**
     * Says FFL Monkey could not be reached, with the code the failure's report earned, and shows the local controls.
     *
     * @param array<string, mixed> $portal What Connection::portal() answered, unreachable.
     * @param Settings $settings This store's settings.
     *
     * @return void
     */
    public function renderUnreachable(array $portal, Settings $settings): void {

        $code = $portal['support_code'] ?? '';

        ConnectStylesheet::print();
        BoundaryViews::unreachable(
            ErrorReference::appendTo((string) ($portal['error'] ?? ''), (string) ($portal['reference'] ?? '')),
            self::page(),
            is_string($code) ? $code : ''
        );

        (new OfflineFallback())->render($settings);
    }

    /**
     * The card's title for a refusal.
     *
     * @param string $state The refusal's state, as LandedState::forRefusal() names it.
     * @param bool $namesStore Whether the refusal named the store the licence is connected to.
     *
     * @return string The title.
     */
    private static function title(string $state, bool $namesStore): string {

        switch ($state) {
            case 'other_store':
                return $namesStore
                    ? __('This licence belongs to another store', 'fflmonkey-data-feed-for-woocommerce')
                    : __('This store is not connected', 'fflmonkey-data-feed-for-woocommerce');
            case 'not_active':
                return __('This licence is not active', 'fflmonkey-data-feed-for-woocommerce');
            case 'other_product':
                return __('This licence is for FFL Checkout', 'fflmonkey-data-feed-for-woocommerce');
            default:
                return __('This licence was not recognised', 'fflmonkey-data-feed-for-woocommerce');
        }
    }

    /**
     * This page's address: Try again, and Set this store up again, which opens on setup once the key is gone.
     *
     * @return string The address.
     */
    private static function page(): string {

        return admin_url('admin.php?page=' . ConnectPage::SLUG);
    }
}
