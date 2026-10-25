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

/**
 * The answers to "How did you find FFL Monkey?" on the register form, as the backend stores them.
 */
final class HeardFromAnswers {

    /** Each answer's value, in the order the form offers them. */
    public const VALUES = [
        'google',
        'wordpress_directory',
        'facebook',
        'instagram',
        'youtube',
        'shop_or_friend',
        'distributor',
        'ai_assistant',
        'other',
    ];

    /**
     * Each answer's label, by value.
     *
     * @return array<string,string> The labels.
     */
    public static function labels(): array {

        return [
            'google'              => __('Google search', 'fflmonkey-data-feed-for-woocommerce'),
            'wordpress_directory' => __('WordPress plugin directory', 'fflmonkey-data-feed-for-woocommerce'),
            'facebook'            => __('Facebook', 'fflmonkey-data-feed-for-woocommerce'),
            'instagram'           => __('Instagram', 'fflmonkey-data-feed-for-woocommerce'),
            'youtube'             => __('YouTube', 'fflmonkey-data-feed-for-woocommerce'),
            'shop_or_friend'      => __('Another shop or a friend', 'fflmonkey-data-feed-for-woocommerce'),
            'distributor'         => __('A distributor', 'fflmonkey-data-feed-for-woocommerce'),
            'ai_assistant'        => __('An AI assistant, like ChatGPT', 'fflmonkey-data-feed-for-woocommerce'),
            'other'               => __('Other', 'fflmonkey-data-feed-for-woocommerce'),
        ];
    }

    /**
     * An answer as sent, or '' for none or one not on the list.
     *
     * @param string $value The submitted value.
     *
     * @return string The value, or ''.
     */
    public static function narrow(string $value): string {

        return in_array($value, self::VALUES, true) ? $value : '';
    }
}
