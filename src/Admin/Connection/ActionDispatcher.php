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

namespace Fflmonkey\Feed\Admin\Connection;

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Catalog\Teardown\CatalogueRemoval;

/**
 * Every connection action, and the notice each one produces.
 */
final class ActionDispatcher {

    /**
     * Runs one action and says what happened.
     *
     * @param string $action The action's name, from the form's `do` field.
     * @param string $confirmation What was typed to confirm a teardown.
     *
     * @return array{notice: string, kind: string, applied: bool} The notice, how to style it, and whether the action took effect.
     */
    public function dispatch(string $action, string $confirmation = ''): array {

        switch ($action) {
            case 'start':
                return $this->start();
            case 'pause':
                return $this->pause();
            case 'resume':
                return $this->resume();
            case 'reset':
                return $this->reset();
            case 'heartbeat':
                return $this->heartbeat();
            case 'test':
                return (new ConnectionTest())->run();
            case 'disconnect':
                return $this->disconnect();
            case 'reconnect':
                return $this->reconnect();
            case 'teardown':
                return (new TeardownRequest())->begin($confirmation);
            default:
                return ActionOutcome::applied('');
        }
    }

    /**
     * Starts the first import.
     *
     * @return array{notice: string, kind: string, applied: bool}
     */
    private function start(): array {

        Plugin::instance()->initialSync()->start();

        return ActionOutcome::applied(__('Import started. Products appear as pages are processed.', 'fflmonkey-data-feed-for-woocommerce'));
    }

    /**
     * Pauses the import after the page in flight.
     *
     * @return array{notice: string, kind: string, applied: bool}
     */
    private function pause(): array {

        Plugin::instance()->initialSync()->pause();

        return ActionOutcome::applied(__('Paused. The page in flight will finish; no further pages are queued.', 'fflmonkey-data-feed-for-woocommerce'));
    }

    /**
     * Resumes the import from its saved cursor, or starts it over after a removal, whose drafts include the pages already walked.
     *
     * @return array{notice: string, kind: string, applied: bool}
     */
    private function resume(): array {

        $sync = Plugin::instance()->initialSync();

        if ((new CatalogueRemoval())->isMarked()) {
            $sync->start();

            return ActionOutcome::applied(__('Import started. Products appear as pages are processed.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        $sync->resume();

        return ActionOutcome::applied(__('Resumed from the saved cursor.', 'fflmonkey-data-feed-for-woocommerce'));
    }

    /**
     * Clears the import's state, leaving imported products alone.
     *
     * @return array{notice: string, kind: string, applied: bool}
     */
    private function reset(): array {

        Plugin::instance()->initialSync()->reset();

        return ActionOutcome::applied(__('Import state cleared. Products already imported were left alone.', 'fflmonkey-data-feed-for-woocommerce'));
    }

    /**
     * Sends a heartbeat now and reports what came back.
     *
     * @return array{notice: string, kind: string, applied: bool}
     */
    private function heartbeat(): array {

        $result = Plugin::instance()->heartbeat()->send();

        if (!($result['ok'] ?? false)) {
            return ActionOutcome::failed(ErrorReference::appendTo(
                __('Heartbeat failed: ', 'fflmonkey-data-feed-for-woocommerce') . (string) ($result['error'] ?? 'unknown error'),
                (string) ($result['reference'] ?? '')
            ));
        }

        return ActionOutcome::applied(sprintf(
            /* translators: 1: number of events behind, 2: catalog total reported by the backend. */
            __('Heartbeat sent. %1$d update(s) behind; the backend reports %2$s products.', 'fflmonkey-data-feed-for-woocommerce'),
            (int) ($result['events_behind'] ?? 0),
            (string) ($result['catalog_total'] ?? '?')
        ));
    }

    /**
     * Forgets the store's credentials and leaves its products alone.
     *
     * @return array{notice: string, kind: string, applied: bool}
     */
    private function disconnect(): array {

        $plugin       = Plugin::instance();
        $wasConnected = $plugin->settings()->isConnected();

        $plugin->connection()->disconnect();

        if ($wasConnected) {
            return ActionOutcome::applied(__('Disconnected. Your products and history were left alone. Your subscription is not cancelled: it is billed separately, in your FFL Monkey account.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        return ActionOutcome::applied(__('Disconnected. Your products and sync history were left alone; reconnecting will not re-import them.', 'fflmonkey-data-feed-for-woocommerce'));
    }

    /**
     * Forgets the credentials so the page opens on setup again.
     *
     * @return array{notice: string, kind: string, applied: bool}
     */
    private function reconnect(): array {

        Plugin::instance()->connection()->disconnect();

        return ActionOutcome::applied(__('Credentials cleared. Press Connect to set this store up again; you can choose a different licence.', 'fflmonkey-data-feed-for-woocommerce'));
    }
}
