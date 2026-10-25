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

namespace Fflmonkey\Feed\Admin\Fallback;

/**
 * Which buttons each group of the panel shows, from the store's facts.
 */
final class Controls {

    /**
     * Test connection and Send heartbeat, both disabled until the store can call the backend.
     *
     * @param array<string, mixed> $facts The store's facts.
     *
     * @return list<array{do: string, label: string, primary: bool, disabled: bool}> The buttons.
     */
    public static function store(array $facts): array {

        $cannotCall = !$facts['can_call_backend'];

        return [
            self::button('test', __('Test connection', 'fflmonkey-data-feed-for-woocommerce'), false, $cannotCall),
            self::button('heartbeat', __('Send heartbeat', 'fflmonkey-data-feed-for-woocommerce'), false, $cannotCall),
        ];
    }

    /**
     * The first import's controls for its state: start, pause, nudge, resume and reset.
     *
     * @param array<string, mixed> $sync The import's facts.
     *
     * @return list<array{do: string, label: string, primary: bool, disabled: bool}> The buttons.
     */
    public static function import(array $sync): array {

        $buttons = [];

        if (!$sync['has_started'] || $sync['is_complete']) {
            $buttons[] = self::button('start', $sync['is_complete']
                ? __('Re-import everything', 'fflmonkey-data-feed-for-woocommerce')
                : __('Start first import', 'fflmonkey-data-feed-for-woocommerce'), true);
        }

        if ($sync['is_running']) {
            $buttons[] = self::button('pause', __('Pause', 'fflmonkey-data-feed-for-woocommerce'));
            $buttons[] = self::button('resume', __('Nudge (re-queue a page)', 'fflmonkey-data-feed-for-woocommerce'));
        }

        if ($sync['can_resume'] && !$sync['is_running']) {
            $buttons[] = self::button('resume', __('Resume', 'fflmonkey-data-feed-for-woocommerce'), true);
        }

        if ($sync['has_started']) {
            $buttons[] = self::button('reset', __('Clear import state', 'fflmonkey-data-feed-for-woocommerce'));
        }

        return $buttons;
    }

    /**
     * Reconnect, or set the store up when it never was.
     *
     * @param bool $isConnected Whether the store holds a licence key.
     *
     * @return list<array{do: string, label: string, primary: bool, disabled: bool}> The button.
     */
    public static function reconnect(bool $isConnected): array {

        return [
            self::button('reconnect', $isConnected
                ? __('Reconnect or switch store', 'fflmonkey-data-feed-for-woocommerce')
                : __('Set this store up', 'fflmonkey-data-feed-for-woocommerce')),
        ];
    }

    /**
     * Disconnect, disabled when there is nothing to disconnect, with the words of the window that asks before it posts.
     *
     * @param bool $isConnected Whether the store holds a licence key.
     *
     * @return list<array{do: string, label: string, primary: bool, disabled: bool, confirm?: array{title: string, text: string, keep: string, go: string}}> The button.
     */
    public static function disconnect(bool $isConnected): array {

        $button            = self::button('disconnect', __('Disconnect this store', 'fflmonkey-data-feed-for-woocommerce'), false, !$isConnected);
        $button['confirm'] = [
            'title' => __('Disconnect this store?', 'fflmonkey-data-feed-for-woocommerce'),
            'text'  => __('Forgets the licence, API token and webhook secret. Your products, categories and history stay untouched: updates simply stop arriving.', 'fflmonkey-data-feed-for-woocommerce')
                . ' ' . __('This does not cancel your subscription.', 'fflmonkey-data-feed-for-woocommerce'),
            'keep' => __('Keep connected', 'fflmonkey-data-feed-for-woocommerce'),
            'go'   => __('Disconnect', 'fflmonkey-data-feed-for-woocommerce'),
        ];

        return [$button];
    }

    /**
     * One button.
     *
     * @param string $action The action it posts.
     * @param string $label Its label.
     * @param bool $primary Whether it is the primary button.
     * @param bool $disabled Whether it is disabled.
     *
     * @return array{do: string, label: string, primary: bool, disabled: bool}
     */
    private static function button(string $action, string $label, bool $primary = false, bool $disabled = false): array {

        return ['do' => $action, 'label' => $label, 'primary' => $primary, 'disabled' => $disabled];
    }
}
