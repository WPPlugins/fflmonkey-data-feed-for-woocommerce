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

namespace Fflmonkey\Feed\Admin\Scheduler;

/**
 * What the scheduler notices say, in words a merchant can hand to their host.
 */
final class SchedulerNoticeCopy {

    /**
     * The headline when the heartbeat has not run.
     *
     * @return string
     */
    public static function heartbeatHeadline(): string {

        return __('FFL Monkey: WordPress\'s scheduled tasks are not running.', 'fflmonkey-data-feed-for-woocommerce');
    }

    /**
     * The body when the heartbeat has not run: what that costs this store, then the likely cause and the fix.
     *
     * @param int $overdueFor Seconds since the heartbeat was due.
     * @param bool $hasStartedImport Whether the first import has started, which changes what the missed task costs.
     * @param bool $isWpCronDisabled Whether `DISABLE_WP_CRON` is set, which changes the cause.
     *
     * @return string Two sentences, with the cron URL in `<code>`.
     */
    public static function heartbeat(int $overdueFor, bool $hasStartedImport, bool $isWpCronDisabled): string {

        return self::heartbeatEffect($overdueFor, $hasStartedImport) . ' ' . self::heartbeatCause($isWpCronDisabled);
    }

    /**
     * The headline when an update is stuck in the queue.
     *
     * @return string
     */
    public static function queueHeadline(): string {

        return __('FFL Monkey: product updates are stuck in the queue.', 'fflmonkey-data-feed-for-woocommerce');
    }

    /**
     * The body when an update is stuck in the queue, with a link to the past-due actions.
     *
     * @param int $overdueFor Seconds since the oldest stuck action was due.
     *
     * @return string
     */
    public static function queue(int $overdueFor): string {

        return sprintf(
            /* translators: 1: how long, e.g. "2 hours". 2: URL of the Scheduled Actions screen. */
            __('An update has been waiting %1$s to run, so prices and stock in your store are falling behind. WooCommerce\'s Action Scheduler runs this queue and has stopped working through it. <a href="%2$s">See the past-due actions</a> under WooCommerce &rarr; Status &rarr; Scheduled Actions.', 'fflmonkey-data-feed-for-woocommerce'),
            esc_html(self::howLong($overdueFor)),
            esc_url(admin_url('admin.php?page=wc-status&tab=action-scheduler&status=past-due'))
        );
    }

    /**
     * What the missed heartbeat costs: a stalled catch-up, or an import that never started.
     *
     * @param int $overdueFor Seconds since the heartbeat was due.
     * @param bool $hasStartedImport Whether the first import has started.
     *
     * @return string
     */
    private static function heartbeatEffect(int $overdueFor, bool $hasStartedImport): string {

        $late = esc_html(self::howLong($overdueFor));

        if ($hasStartedImport) {
            return sprintf(
                /* translators: %s: how long, e.g. "4 hours". */
                __('The hourly task that catches up changes your store missed was due %s ago and has not run.', 'fflmonkey-data-feed-for-woocommerce'),
                $late
            );
        }

        return sprintf(
            /* translators: %s: how long, e.g. "4 hours". */
            __('Your products have not been imported: the import starts from an hourly task that was due %s ago and has not run.', 'fflmonkey-data-feed-for-woocommerce'),
            $late
        );
    }

    /**
     * The likely cause and the fix: a server cron job that nobody set up, or a blocked loopback request.
     *
     * @param bool $isWpCronDisabled Whether `DISABLE_WP_CRON` is set.
     *
     * @return string
     */
    private static function heartbeatCause(bool $isWpCronDisabled): string {

        $cronUrl = '<code>' . esc_html(site_url('wp-cron.php')) . '</code>';

        if ($isWpCronDisabled) {
            return sprintf(
                /* translators: %s: the wp-cron.php URL. */
                __('WP-Cron is turned off on this site (<code>DISABLE_WP_CRON</code> in wp-config.php), so a server cron job has to run it instead. Have one request %s every 5 minutes, or ask your host to set that up.', 'fflmonkey-data-feed-for-woocommerce'),
                $cronUrl
            );
        }

        return sprintf(
            /* translators: %s: the wp-cron.php URL. */
            __('WordPress runs these tasks by calling its own address when someone visits, and that call is not getting through. A security plugin, a firewall or password protection on the site is the usual cause. A server cron job that requests %s every 5 minutes works around it, and Tools &rarr; Site Health shows the same problem.', 'fflmonkey-data-feed-for-woocommerce'),
            $cronUrl
        );
    }

    /**
     * A duration in WordPress's words, never shorter than a minute.
     *
     * @param int $seconds The duration.
     *
     * @return string For example "2 hours".
     */
    private static function howLong(int $seconds): string {

        return human_time_diff(0, max(60, $seconds));
    }
}
