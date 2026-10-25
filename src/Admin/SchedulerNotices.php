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
use Fflmonkey\Feed\Sync\SchedulerHealth;
use Fflmonkey\Feed\Admin\Views\NoticeViews;
use Fflmonkey\Feed\Sync\Heartbeat\Heartbeat;
use Fflmonkey\Feed\Admin\Scheduler\Sightings;
use Fflmonkey\Feed\Admin\Scheduler\OverdueAction;
use Fflmonkey\Feed\Sync\InitialSync\SyncStateStore;
use Fflmonkey\Feed\Admin\Scheduler\SchedulerNoticeCopy;

/**
 * The warning on the Dashboard, Plugins and the plugin's own pages that nothing is running this plugin's background work.
 */
final class SchedulerNotices {

    public const OPTION_SIGHTINGS = Sightings::OPTION;

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Null reads `DISABLE_WP_CRON`; a test cannot undefine a constant.
     *
     * @readonly
     *
     * @var bool|null
     */
    private $wpCronDisabled;

    /**
     * Takes the store's settings and, for a test, whether WP-Cron is off.
     *
     * @param Settings|null $settings The store's settings.
     * @param bool|null $wpCronDisabled Whether `DISABLE_WP_CRON` is set, or null to read the constant.
     */
    public function __construct(?Settings $settings = null, ?bool $wpCronDisabled = null) {

        $this->settings       = $settings ?? new Settings();
        $this->wpCronDisabled = $wpCronDisabled;
    }

    /**
     * Hooks the notices into the screens notices show on.
     *
     * @return void
     */
    public function register(): void {

        add_action('current_screen', [$this, 'attach']);
    }

    /**
     * Hooks the notices into `admin_notices` when the screen is one notices show on.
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
     * Prints a notice for each runner that is stuck, once the store can call the backend.
     *
     * @return void
     */
    public function render(): void {

        if (!current_user_can('manage_woocommerce') || !$this->settings->canCallBackend()) {
            return;
        }

        $health = $this->check(time());

        if ($health['heartbeat']->stuck) {
            NoticeViews::error(
                SchedulerNoticeCopy::heartbeatHeadline(),
                SchedulerNoticeCopy::heartbeat(
                    $health['heartbeat']->overdueFor,
                    (new SyncStateStore())->load()->hasStarted(),
                    $this->isWpCronDisabled()
                )
            );
        }

        if ($health['queue']->stuck) {
            NoticeViews::error(
                SchedulerNoticeCopy::queueHeadline(),
                SchedulerNoticeCopy::queue($health['queue']->overdueFor)
            );
        }
    }

    /**
     * Assesses both runners and keeps the sightings for the next request.
     *
     * @param int $now The current time.
     *
     * @return array{heartbeat: SchedulerHealth, queue: SchedulerHealth} Each runner's health.
     */
    public function check(int $now): array {

        $stored = Sightings::stored();

        $due                    = wp_next_scheduled(Heartbeat::HOOK);
        [$actionId, $actionDue] = OverdueAction::oldest($now);

        $health = [
            'heartbeat' => SchedulerHealth::heartbeat(
                $now,
                is_int($due) ? $due : null,
                $this->isWpCronDisabled(),
                Sightings::one($stored['heartbeat'] ?? null)
            ),
            'queue' => SchedulerHealth::queue(
                $now,
                $actionId,
                $actionDue,
                Sightings::one($stored['queue'] ?? null)
            ),
        ];

        Sightings::keep($stored, ['heartbeat' => $health['heartbeat']->sighting, 'queue' => $health['queue']->sighting]);

        return $health;
    }

    /**
     * Whether WP-Cron is switched off on this site.
     *
     * @return bool
     */
    private function isWpCronDisabled(): bool {

        return $this->wpCronDisabled ?? (defined('DISABLE_WP_CRON') && DISABLE_WP_CRON);
    }
}
