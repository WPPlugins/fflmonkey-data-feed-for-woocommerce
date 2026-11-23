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

use Fflmonkey\Feed\Admin\Updates\AutoUpdatePrompt;

/**
 * The door's two ways in: the automatic updates answer applied, then the register or sign-in screen.
 */
final class Door {

    /** The setup step the door's form posts. */
    public const STEP = 'door';

    /** The field naming the way in: `register` or `login`. */
    public const WAY_FIELD = 'way';

    /** The automatic updates box. */
    public const AUTO_UPDATES_FIELD = AutoUpdatePrompt::FIELD;

    /** The screens the door leads to. */
    public const WAYS = ['register', 'login'];

    /**
     * Applies the box, then names the screen the merchant chose.
     *
     * @param SetupRequest $request What the door posted.
     *
     * @return string Where to send the merchant.
     */
    public function enter(SetupRequest $request): string {

        (new AutoUpdatePrompt())->answer($request->wantsAutoUpdates());

        if (!in_array($request->way(), self::WAYS, true)) {
            return ConnectView::page();
        }

        return ConnectView::page([SetupScreen::PARAM => $request->way()]);
    }
}
