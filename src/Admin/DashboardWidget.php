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
use Fflmonkey\Feed\Reports\SalesReport;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Admin\Dashboard\NoteLink;
use Fflmonkey\Feed\Sync\Heartbeat\Heartbeat;
use Fflmonkey\Feed\Admin\Dashboard\Sparkline;
use Fflmonkey\Feed\Admin\Dashboard\WidgetStyles;
use Fflmonkey\Feed\Admin\Dashboard\AttentionList;
use Fflmonkey\Feed\Admin\Dashboard\DailyActivity;
use Fflmonkey\Feed\Admin\Dashboard\ProductCounts;
use Fflmonkey\Feed\Admin\Dashboard\UpdatedLately;
use Fflmonkey\Feed\Admin\Views\DashboardWidgetViews;
use Fflmonkey\Feed\Admin\Dashboard\AttentionSeverity;

/**
 * The FFLMonkey box on the WordPress Dashboard: setting up, needs attention, or all good, read from WordPress only.
 */
final class DashboardWidget {

    public const ID = 'fflmonkey_data_feed';

    private const ACTIVITY_DAYS = 14;
    private const SALES_DAYS    = 7;

    /**
     * Hooks the widget and its stylesheet into the Dashboard.
     *
     * @return void
     */
    public function register(): void {

        add_action('wp_dashboard_setup', [$this, 'add']);
        add_action('admin_enqueue_scripts', [$this, 'styles']);
    }

    /**
     * Adds the widget for a user who may manage the store.
     *
     * @return void
     */
    public function add(): void {

        if (!current_user_can('manage_woocommerce')) {
            return;
        }

        wp_add_dashboard_widget(self::ID, __('FFLMonkey Data Feed', 'fflmonkey-data-feed-for-woocommerce'), [$this, 'render']);
    }

    /**
     * Prints the widget's stylesheet on the Dashboard only.
     *
     * @param string $hook The admin page hook WordPress is loading.
     *
     * @return void
     */
    public function styles(string $hook): void {

        if ($hook !== 'index.php') {
            return;
        }

        WidgetStyles::enqueue();
    }

    /**
     * Draws the widget for the store's state.
     *
     * @return void
     */
    public function render(): void {

        $settings = Plugin::instance()->settings();
        $home     = admin_url('admin.php?page=' . ConnectPage::SLUG);

        if (!$settings->isConnected()) {
            DashboardWidgetViews::setup(
                __('Connect your store to start importing products.', 'fflmonkey-data-feed-for-woocommerce'),
                __('Connect your store', 'fflmonkey-data-feed-for-woocommerce'),
                $home
            );

            return;
        }

        $counts = ProductCounts::read();

        if ($counts['published'] === 0 && !Plugin::instance()->initialSync()->state()->hasStarted()) {
            DashboardWidgetViews::setup(
                __('Connected. Choose your distributors and set your markup, and products start arriving.', 'fflmonkey-data-feed-for-woocommerce'),
                __('Continue setup', 'fflmonkey-data-feed-for-woocommerce'),
                $home
            );

            return;
        }

        $this->renderConnected($counts, $home);
    }

    /**
     * The widget for a connected store with products: attention or status, the numbers, the sparkline, the sales, the notes, the foot.
     *
     * @param array{published: int, draft: int} $counts The product counts.
     * @param string $home The plugin's page.
     *
     * @return void
     */
    private function renderConnected(array $counts, string $home): void {

        $lastHeartbeat = get_option(Heartbeat::OPTION_LAST, null);
        $stop          = $this->stop();
        $items         = AttentionList::fromHeartbeat($lastHeartbeat, time(), $stop);
        $problems      = AttentionSeverity::problems($items);
        $activity      = DailyActivity::lastDays(self::ACTIVITY_DAYS);
        $sales         = function_exists('wc_get_orders') ? SalesReport::lastDays(self::SALES_DAYS) : null;

        DashboardWidgetViews::open();

        if ($problems !== []) {
            DashboardWidgetViews::attention($problems, $home);
        } else {
            DashboardWidgetViews::syncingNormally();
        }

        DashboardWidgetViews::numbers($this->numbers($counts, $activity['today'], UpdatedLately::fromHeartbeat($lastHeartbeat), $stop !== null));
        DashboardWidgetViews::sparkline(Sparkline::paths($activity['daily']));

        if ($sales !== null) {
            DashboardWidgetViews::sales(wc_price($sales['total'], ['decimals' => 0]), (int) $sales['orders']);
        }

        DashboardWidgetViews::notes($this->notes(AttentionSeverity::information($items), $home));
        DashboardWidgetViews::foot(
            $home,
            $problems !== [] ? __('Fix these', 'fflmonkey-data-feed-for-woocommerce') : __('Open FFLMonkey', 'fflmonkey-data-feed-for-woocommerce'),
            admin_url('edit.php?post_type=product')
        );
        DashboardWidgetViews::close();
    }

    /**
     * The stopped state the licence is in.
     *
     * @return string|null `suspended` or `canceled`, or null while it is not stopped.
     */
    private function stop(): ?string {

        $licenseState = new LicenseState();

        return $licenseState->isStopped() ? (string) ($licenseState->current()['state'] ?? '') : null;
    }

    /**
     * The numbers: the store's products, the products updated in 24 hours when the backend said, today's updates, the drafts.
     *
     * @param array{published: int, draft: int} $counts The product counts.
     * @param int $updatesToday Updates applied today.
     * @param int|null $updatedLately Products the backend says changed in 24 hours, or null when it did not say.
     * @param bool $isStopped Whether the licence is stopped, so the drafts include the hidden products.
     *
     * @return list<array{value: string, label: string}> Each number, formatted, with its label.
     */
    private function numbers(array $counts, int $updatesToday, ?int $updatedLately, bool $isStopped): array {

        $numbers = [['value' => number_format_i18n($counts['published']), 'label' => __('products in your store', 'fflmonkey-data-feed-for-woocommerce')]];

        if ($updatedLately !== null) {
            $numbers[] = ['value' => number_format_i18n($updatedLately), 'label' => __('products updated, last 24 hours', 'fflmonkey-data-feed-for-woocommerce')];
        }

        $numbers[] = ['value' => number_format_i18n($updatesToday), 'label' => __('updates applied today', 'fflmonkey-data-feed-for-woocommerce')];
        $numbers[] = [
            'value' => number_format_i18n($counts['draft']),
            'label' => $isStopped ? __('drafted, including the hidden ones', 'fflmonkey-data-feed-for-woocommerce') : __('out of stock, drafted', 'fflmonkey-data-feed-for-woocommerce'),
        ];

        return $numbers;
    }

    /**
     * The information items as lines: the backend's title and its link.
     *
     * @param list<array<string, mixed>> $information The items that need no fixing.
     * @param string $home The plugin's page.
     *
     * @return list<array{text: string, label: string, url: string}> Each line's text, its link's label and address.
     */
    private function notes(array $information, string $home): array {

        $notes = [];

        foreach ($information as $item) {
            $notes[] = [
                'text'  => (string) ($item['title'] ?? ''),
                'label' => is_array($item['cta'] ?? null) ? (string) ($item['cta']['label'] ?? '') : '',
                'url'   => NoteLink::url($item['cta'] ?? null, $home),
            ];
        }

        return $notes;
    }
}
