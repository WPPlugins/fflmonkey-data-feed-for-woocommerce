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

use Fflmonkey\Feed\Plugin;

/**
 * What the register and sign-in screens show besides the form: the sign-in providers, the person, the reset link.
 */
final class AccountScreenValues {

    /**
     * The providers the backend has switched on, each with this plugin's link that starts it.
     *
     * @param list<array{name:string, label:string, start_url:string}> $providers The landing facts' `social`.
     *
     * @return list<array{name:string, label:string, href:string}> One per provider, in the backend's order.
     */
    public static function social(array $providers): array {

        $links = [];

        foreach ($providers as $provider) {
            $links[] = [
                'name'  => $provider['name'],
                'label' => $provider['label'],
                'href'  => ConnectView::action('social', ['provider' => $provider['name']]),
            ];
        }

        return $links;
    }

    /**
     * The WordPress user signing up, to fill in the form.
     *
     * @return array{first_name:string, last_name:string, email:string} Their names and email, '' where unknown.
     */
    public static function person(): array {

        $user = wp_get_current_user();

        return [
            'first_name' => (string) $user->first_name,
            'last_name'  => (string) $user->last_name,
            'email'      => (string) $user->user_email,
        ];
    }

    /**
     * The backend's password reset page.
     *
     * @return string Its address.
     */
    public static function forgotUrl(): string {

        return Plugin::instance()->connection()->backendOrigin() . '/forgot-password';
    }
}
