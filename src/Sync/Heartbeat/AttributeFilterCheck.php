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
use Fflmonkey\Feed\Catalog\AttributeRefile;

/**
 * Hands the reply's filter list version to the attribute re-file.
 */
final class AttributeFilterCheck {

    /**
     * @readonly
     *
     * @var AttributeRefile|null
     */
    private $attributeRefile;

    /**
     * Takes the re-file, or null to leave the version unread.
     *
     * @param AttributeRefile|null $attributeRefile The re-file.
     */
    public function __construct(?AttributeRefile $attributeRefile) {

        $this->attributeRefile = $attributeRefile;
    }

    /**
     * Lets the re-file act on the version. Never throws.
     *
     * @param HeartbeatReply $reply The backend's answer.
     *
     * @return string|null What the re-file did (AttributeRefile::onHeartbeat()), `failed`, or null without a re-file.
     */
    public function run(HeartbeatReply $reply): ?string {

        if ($this->attributeRefile === null) {
            return null;
        }

        try {
            return $this->attributeRefile->onHeartbeat($reply->attributeFiltersVersion());
        } catch (Throwable $exception) {
            PluginLog::write('warning', 'Attribute filter check failed: ' . $exception->getMessage());

            return 'failed';
        }
    }
}
