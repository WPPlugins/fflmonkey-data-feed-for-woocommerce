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

namespace Fflmonkey\Feed\Sync\Heartbeat;

use Throwable;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\CategoryRefile;

/**
 * Hands the reply's category version to the re-file.
 */
final class CategoryVersionCheck {

    /**
     * @readonly
     *
     * @var CategoryRefile|null
     */
    private $categoryRefile;

    /**
     * Takes the re-file, or null to leave the version unread.
     *
     * @param CategoryRefile|null $categoryRefile The re-file.
     */
    public function __construct(?CategoryRefile $categoryRefile) {

        $this->categoryRefile = $categoryRefile;
    }

    /**
     * Lets the re-file act on the version. Never throws.
     *
     * @param HeartbeatReply $reply The backend's answer.
     *
     * @return string|null What the re-file did (CategoryRefile::onHeartbeat()), `failed`, or null without a re-file.
     */
    public function run(HeartbeatReply $reply): ?string {

        if ($this->categoryRefile === null) {
            return null;
        }

        try {
            return $this->categoryRefile->onHeartbeat($reply->categoryMappingVersion(), $reply->categoryMode());
        } catch (Throwable $exception) {
            PluginLog::write('warning', 'Category version check failed: ' . $exception->getMessage());

            return 'failed';
        }
    }
}
