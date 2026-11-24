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

namespace Fflmonkey\Feed\Health;

use ActionScheduler_Versions;

/**
 * The website's software and limits: the versions, PHP's memory and time limits, the object cache and multisite.
 */
final class SetupFacts {

    /** The longest version or limit kept. */
    public const VALUE_LENGTH = 32;

    /**
     * The `setup` part of the report.
     *
     * @return array<string,mixed> The facts.
     */
    public static function read(): array {

        return [
            'php'                => self::value(PHP_VERSION),
            'wordpress'          => self::value(get_bloginfo('version')),
            'woocommerce'        => self::value(defined('WC_VERSION') ? WC_VERSION : null),
            'action_scheduler'   => self::value(self::actionSchedulerVersion()),
            'memory_limit'       => self::value(ini_get('memory_limit')),
            'wp_memory_limit'    => self::value(defined('WP_MEMORY_LIMIT') ? WP_MEMORY_LIMIT : null),
            'max_execution_time' => (int) ini_get('max_execution_time'),
            'object_cache'       => wp_using_ext_object_cache(),
            'multisite'          => is_multisite(),
        ];
    }

    /**
     * A version or a limit as the report keeps it: its leading letters, digits, dots, plus and minus signs, at most 32. Pure.
     *
     * @param mixed $value The value.
     *
     * @return string|null The value, or null when there is none.
     */
    public static function value($value): ?string {

        if (!is_scalar($value) || preg_match('/^[A-Za-z0-9.+\-]+/', trim((string) $value), $matches) !== 1) {
            return null;
        }

        return substr($matches[0], 0, self::VALUE_LENGTH);
    }

    /**
     * The Action Scheduler version that runs.
     *
     * @return string|null The version, or null when it is not loaded.
     */
    private static function actionSchedulerVersion(): ?string {

        if (!class_exists(ActionScheduler_Versions::class) || !method_exists(ActionScheduler_Versions::class, 'instance')) {
            return null;
        }

        $version = ActionScheduler_Versions::instance()->latest_version();

        return is_string($version) ? $version : null;
    }
}
