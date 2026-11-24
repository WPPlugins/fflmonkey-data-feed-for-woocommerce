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

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Admin\Views\NoticeViews;
use Fflmonkey\Feed\Catalog\CancellationTeardown;

/**
 * The licence banner on the Dashboard, Plugins and the plugin's own pages, from the state recorded locally; no network call. A store with no licence connected shows none.
 */
final class LicenseNotices {

    /**
     * @readonly
     *
     * @var LicenseState
     */
    private $state;

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Takes the recorded licence state and the store's settings, or reads them from the options.
     *
     * @param LicenseState|null $state The recorded state.
     * @param Settings|null $settings The store's settings.
     */
    public function __construct(?LicenseState $state = null, ?Settings $settings = null) {

        $this->state    = $state ?? new LicenseState();
        $this->settings = $settings ?? new Settings();
    }

    /**
     * Hooks the banner into the screens notices show on.
     *
     * @return void
     */
    public function register(): void {

        add_action('current_screen', [$this, 'attach']);
    }

    /**
     * Hooks the banner into `admin_notices` when the screen is one notices show on.
     *
     * @param mixed $screen The `WP_Screen` that `current_screen` passes.
     *
     * @return void
     */
    public function attach($screen): void {

        if (!NoticeScreens::isNoticeScreen($screen)) {
            return;
        }

        add_action('admin_notices', [$this, 'render']);
    }

    /**
     * Prints the banner for a suspended, pending or canceled licence, and nothing for an active one.
     *
     * @return void
     */
    public function render(): void {

        if (!current_user_can('manage_woocommerce') || !$this->settings->isConnected()) {
            return;
        }

        $current = $this->state->current();

        if ($current === null) {
            return;
        }

        [$headline, $body] = $this->copyFor($current['state']);

        NoticeViews::error($headline, $body);
    }

    /**
     * The headline and the body for a licence state.
     *
     * @param string $state One of the `LicenseState::STATE_*` values.
     *
     * @return array{0: string, 1: string} The headline, then the body.
     */
    private function copyFor(string $state): array {

        if ($state === LicenseState::STATE_CANCELED) {
            return $this->canceledCopy();
        }

        if ($state === LicenseState::STATE_PENDING) {
            return [
                __('FFL Monkey: this licence is not activated yet.', 'fflmonkey-data-feed-for-woocommerce'),
                __('Catalog sync is waiting for the licence to finish activation. Open the FFL Monkey page to complete setup.', 'fflmonkey-data-feed-for-woocommerce'),
            ];
        }

        return [
            __('FFL Monkey: this licence is suspended. Catalog sync is paused.', 'fflmonkey-data-feed-for-woocommerce'),
            __('FFL Monkey\'s products are hidden from your website until the subscription is paid. Your own products are untouched. This is usually a billing issue: once the subscription is settled, they come back and sync resumes on its own.', 'fflmonkey-data-feed-for-woocommerce'),
        ];
    }

    /**
     * The canceled licence's copy, which says whether the teardown has finished.
     *
     * @return array{0: string, 1: string} The headline, then the body.
     */
    private function canceledCopy(): array {

        $progress = get_option(CancellationTeardown::OPTION_PROGRESS, []);
        $isDone   = is_array($progress) && ($progress['done'] ?? false) === true;

        return [
            __('FFL Monkey: this licence has been canceled.', 'fflmonkey-data-feed-for-woocommerce'),
            $isDone
                ? __('Catalog products have been set to draft and catalog images removed. Your own products and media are untouched. Re-subscribing restores the catalog automatically.', 'fflmonkey-data-feed-for-woocommerce')
                : __('Catalog sync has stopped and catalog products are hidden from your website while their images are removed. Your own products and media are untouched. Re-subscribing restores the catalog automatically.', 'fflmonkey-data-feed-for-woocommerce'),
        ];
    }
}
