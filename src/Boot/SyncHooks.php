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

namespace Fflmonkey\Feed\Boot;

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Sync\Queue;
use Fflmonkey\Feed\Cli\ImagesCommand;
use Fflmonkey\Feed\Sync\PhotoRestore;
use Fflmonkey\Feed\Sync\InStoreRefile;
use Fflmonkey\Feed\Cli\ReconcileCommand;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Sync\BackgroundChain;
use Fflmonkey\Feed\Sync\MissingProducts;
use Fflmonkey\Feed\Catalog\CategoryRefile;
use Fflmonkey\Feed\Catalog\AttributeRefile;
use Fflmonkey\Feed\Sync\Heartbeat\Heartbeat;
use Fflmonkey\Feed\Catalog\CancellationTeardown;
use Fflmonkey\Feed\Sync\InitialSync\InitialSync;
use Fflmonkey\Feed\Catalog\StoreCategoryReporter;
use Fflmonkey\Feed\Catalog\ImageLock\ImageLockQueue;
use Fflmonkey\Feed\Catalog\Attributes\FilterListStore;
use Fflmonkey\Feed\Catalog\Visibility\VisibilityQueue;
use Fflmonkey\Feed\Catalog\Attributes\GlobalAttributes;
use Fflmonkey\Feed\Catalog\Visibility\VisibilityRunner;

/**
 * The background work: the walk, the heartbeat, the queued events, the licence lifecycle and the categories.
 */
final class SyncHooks {

    /**
     * @readonly
     *
     * @var Plugin
     */
    private $plugin;

    /**
     * Takes the graph the hooks resolve their services from.
     *
     * @param Plugin $plugin The composition root.
     */
    public function __construct(Plugin $plugin) {

        $this->plugin = $plugin;
    }

    /**
     * Registers every background hook. On every request: Action Scheduler runs them from WP-Cron, its async runner and WP-CLI alike.
     *
     * @return void
     */
    public function register(): void {

        $this->registerWalkAndHeartbeat();
        $this->registerQueuedEvents();
        $this->registerLicenceLifecycle();
        $this->registerCategories();
    }

    /**
     * The walk's page action, the hourly heartbeat, the background chain after a WP-Cron run, and the CLI reconcile command.
     *
     * @return void
     */
    private function registerWalkAndHeartbeat(): void {

        $plugin = $this->plugin;

        add_action(InitialSync::HOOK, static function () use ($plugin): void {

            $plugin->initialSync()->runPage();
        });

        add_action(Heartbeat::HOOK, static function () use ($plugin): void {

            $plugin->heartbeat()->send();
            $plugin->imageLockRunner()->nudge();
            $plugin->catalogVisibility()->nudge();
        });

        add_action(ImageLockQueue::HOOK, static function () use ($plugin): void {

            $plugin->imageLockRunner()->run(20);
        });

        Heartbeat::schedule();

        add_action('action_scheduler_after_process_queue', static function (): void {

            (new BackgroundChain(new Queue()))->continueAfterCronRun();
        });

        // CLI only, and not scheduled: it is the one operation that can un-list a merchant's products.
        ReconcileCommand::register();
        ImagesCommand::register();
    }

    /**
     * The slow lane, the fast lane, and the products a price event made visible that this store lacks.
     *
     * @return void
     */
    private function registerQueuedEvents(): void {

        $plugin = $this->plugin;

        add_action(
            Queue::HOOK_PRODUCT_EVENT,
            static function ($eventId, $event = []) use ($plugin): void {

                $plugin->productEventHandler()->handle(
                    is_string($eventId) ? $eventId : '',
                    is_array($event) ? $event : []
                );
            },
            10,
            2
        );

        add_action(
            Queue::HOOK_PRICE_EVENT,
            static function ($eventId, $event = []) use ($plugin): void {

                $plugin->merchantPriceEventHandler()->handle(
                    is_string($eventId) ? $eventId : '',
                    is_array($event) ? $event : []
                );
            },
            10,
            2
        );

        add_action(
            PhotoRestore::HOOK,
            static function ($productIds, $attempt = 1) use ($plugin): void {

                $plugin->photoRestore()->handle(
                    is_array($productIds) ? array_map('intval', $productIds) : [],
                    is_numeric($attempt) ? (int) $attempt : 1
                );
            },
            10,
            2
        );

        add_action(
            InStoreRefile::HOOK,
            static function ($productIds, $attempt = 1) use ($plugin): void {

                $plugin->inStoreRefile()->handle(
                    is_array($productIds) ? array_map('intval', $productIds) : [],
                    is_numeric($attempt) ? (int) $attempt : 1
                );
            },
            10,
            2
        );

        add_action(
            MissingProducts::HOOK,
            static function ($productIds, $cursor = '') use ($plugin): void {

                $plugin->missingProducts()->handle(
                    is_array($productIds) ? array_map('intval', $productIds) : [],
                    is_scalar($cursor) ? (string) $cursor : ''
                );
            },
            10,
            2
        );
    }

    /**
     * Licence events, both directions of the entitlement transition, the cancellation teardown's batches and the catalog visibility's runs.
     *
     * @return void
     */
    private function registerLicenceLifecycle(): void {

        $plugin = $this->plugin;

        add_action(
            Queue::HOOK_LICENSE_EVENT,
            static function ($eventId, $event = []) use ($plugin): void {

                $plugin->licenseEventHandler()->handle(
                    is_string($eventId) ? $eventId : '',
                    is_array($event) ? $event : []
                );
            },
            10,
            2
        );

        add_action(LicenseState::ACTION_CHANGED, static function ($state, $previous = null) use ($plugin): void {

            $plugin->imageLockRunner()->nudge();
            $plugin->catalogVisibility()->onLicenceChange(is_string($state) ? $state : '', is_string($previous) ? $previous : null);

            if ($state === LicenseState::STATE_CANCELED) {
                $plugin->cancellationTeardown()->beginIfCanceled();

                return;
            }

            if ($state === LicenseState::STATE_ACTIVE) {
                ($plugin->licenseReactivation())(is_string($previous) ? $previous : null);
            }
        }, 10, 2);

        add_action(CancellationTeardown::HOOK, static function () use ($plugin): void {

            $plugin->cancellationTeardown()->runBatch();
        });

        add_action(VisibilityQueue::HOOK, static function () use ($plugin): void {

            $plugin->catalogVisibility()->run(VisibilityRunner::SCHEDULER_SECONDS);
        });
    }

    /**
     * The category re-file's batches, the store's category report, and the term hooks that schedule it.
     *
     * @return void
     */
    private function registerCategories(): void {

        $plugin = $this->plugin;

        add_action(CategoryRefile::HOOK, static function () use ($plugin): void {

            $plugin->categoryRefile()->runBatch();
        });

        add_action(AttributeRefile::HOOK, static function () use ($plugin): void {

            $plugin->attributeRefile()->runBatch();
        });

        // Each action reads the filter list and the store's attributes afresh.
        add_action('action_scheduler_before_execute', static function (): void {

            FilterListStore::flush();
            GlobalAttributes::flush();
        });

        add_action(StoreCategoryReporter::HOOK, static function () use ($plugin): void {

            $plugin->storeCategoryReporter()->reportIfChanged();
        });

        StoreCategoryReporter::registerTermHooks();
    }
}
