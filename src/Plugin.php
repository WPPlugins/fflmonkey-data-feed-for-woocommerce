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

namespace Fflmonkey\Feed;

use Fflmonkey\Feed\Sync\Queue;
use Fflmonkey\Feed\Boot\SyncHooks;
use Fflmonkey\Feed\Install\Schema;
use Fflmonkey\Feed\Boot\AdminHooks;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Sync\PhotoRestore;
use Fflmonkey\Feed\Sync\Supersession;
use Fflmonkey\Feed\Connect\Connection;
use Fflmonkey\Feed\Health\HealthHooks;
use Fflmonkey\Feed\Sync\InStoreRefile;
use Fflmonkey\Feed\Boot\StorefrontHooks;
use Fflmonkey\Feed\Http\InboxController;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Sync\MissingProducts;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\ProductMapper;
use Fflmonkey\Feed\Catalog\ProductWriter;
use Fflmonkey\Feed\Http\HealthController;
use Fflmonkey\Feed\Catalog\CategoryRefile;
use Fflmonkey\Feed\Catalog\FastLaneWriter;
use Fflmonkey\Feed\Catalog\ProductLocator;
use Fflmonkey\Feed\Events\ProcessedEvents;
use Fflmonkey\Feed\Catalog\AttributeRefile;
use Fflmonkey\Feed\Sync\Heartbeat\Heartbeat;
use Fflmonkey\Feed\Sync\LicenseEventHandler;
use Fflmonkey\Feed\Sync\LicenseReactivation;
use Fflmonkey\Feed\Sync\ProductEventHandler;
use Fflmonkey\Feed\Admin\Updates\UpdateOffer;
use Fflmonkey\Feed\Sync\Catchup\ReplayEvents;
use Fflmonkey\Feed\Connect\DeactivationNotice;
use Fflmonkey\Feed\Sync\RecoverOrphanedEvents;
use Fflmonkey\Feed\Catalog\ImageLock\SafetyNet;
use Fflmonkey\Feed\Sync\InitialSync\WalkLedger;
use Fflmonkey\Feed\Catalog\CancellationTeardown;
use Fflmonkey\Feed\Catalog\CategoryNameResolver;
use Fflmonkey\Feed\Catalog\CategorySynchronizer;
use Fflmonkey\Feed\Sync\InitialSync\InitialSync;
use Fflmonkey\Feed\Boot\WooCommerceMissingNotice;
use Fflmonkey\Feed\Catalog\StoreCategoryReporter;
use Fflmonkey\Feed\Catalog\Writing\ProductImages;
use Fflmonkey\Feed\Sync\MerchantPriceEventHandler;
use Fflmonkey\Feed\Sync\InitialSync\Reconciliation;
use Fflmonkey\Feed\Sync\InitialSync\SyncStateStore;
use Fflmonkey\Feed\Http\CatalogVisibilityController;
use Fflmonkey\Feed\Catalog\ImageLock\ImageLockRunner;
use Fflmonkey\Feed\Sync\InitialSync\IdReconciliation;
use Fflmonkey\Feed\Catalog\Visibility\VisibilityRunner;

/**
 * The composition root: the plugin's object graph, wired by hand, and its boot.
 */
final class Plugin {

    /** @var self|null */
    private static $instance;

    /** @var Settings|null */
    private $settings;

    /** @var ProcessedEvents|null */
    private $processedEvents;

    /** @var Supersession|null */
    private $supersession;

    /** @var Queue|null */
    private $queue;

    /** @var BackendClient|null */
    private $backendClient;

    /** @var SyncStateStore|null */
    private $syncStateStore;

    /** @var WalkLedger|null */
    private $walkLedger;

    /** @var bool */
    private $hasBooted = false;

    /**
     * The one plugin instance.
     *
     * @return self
     */
    public static function instance(): self {

        return self::$instance = self::$instance ?? new self();
    }

    /**
     * Drops the instance so the next call builds a fresh graph. A test seam.
     *
     * @return void
     */
    public static function reset(): void {

        self::$instance = null;
    }

    /**
     * Hooks the plugin into WordPress, once. Without WooCommerce it registers only a notice.
     *
     * @return void
     */
    public function boot(): void {

        if ($this->hasBooted) {
            return;
        }

        $this->hasBooted = true;

        if (!class_exists('WooCommerce')) {
            WooCommerceMissingNotice::register();

            return;
        }

        $admin      = new AdminHooks($this);
        $storefront = new StorefrontHooks($this);

        Schema::maybeUpgrade();
        HealthHooks::register();

        $storefront->registerProductHooks();
        $storefront->registerRestRoutes();

        (new SyncHooks($this))->register();
        UpdateOffer::register();

        if (is_admin()) {
            $admin->registerScreens();
            $admin->registerNotices();
        }

        $storefront->registerDuplicationGuard();

        if (is_admin()) {
            $admin->registerSales();
            $admin->registerCatalogue();
            $admin->registerProductLinks();
            $admin->registerSettings();
        }
    }

    /**
     * The plugin was switched off: unschedules its work and, for a connected store, asks FFL Monkey to hold its updates. Nothing is deleted.
     *
     * @return void
     */
    public static function deactivate(): void {

        if (function_exists('as_unschedule_all_actions')) {
            as_unschedule_all_actions('', [], Queue::GROUP);
        }

        Heartbeat::unschedule();

        self::instance()->deactivationNotice()->send();
    }

    /**
     * This store's settings.
     *
     * @return Settings
     */
    public function settings(): Settings {

        return $this->settings = $this->settings ?? new Settings();
    }

    /**
     * The onboarding handshake. Not memoised: a claim rewrites the licence key mid-request and the next call must see it.
     *
     * @return Connection
     */
    public function connection(): Connection {

        return new Connection($this->settings());
    }

    /**
     * Asks FFL Monkey to hold a connected store's updates while the plugin is off.
     *
     * @return DeactivationNotice
     */
    public function deactivationNotice(): DeactivationNotice {

        return new DeactivationNotice($this->settings());
    }

    /**
     * The idempotency ledger.
     *
     * @return ProcessedEvents
     */
    public function processedEvents(): ProcessedEvents {

        return $this->processedEvents = $this->processedEvents ?? new ProcessedEvents();
    }

    /**
     * The per-product high-water mark.
     *
     * @return Supersession
     */
    public function supersession(): Supersession {

        return $this->supersession = $this->supersession ?? new Supersession();
    }

    /**
     * The Action Scheduler wrapper.
     *
     * @return Queue
     */
    public function queue(): Queue {

        return $this->queue = $this->queue ?? new Queue();
    }

    /**
     * The REST receiver.
     *
     * @return InboxController
     */
    public function inboxController(): InboxController {

        return new InboxController(
            $this->settings(),
            $this->processedEvents(),
            $this->supersession(),
            $this->queue()
        );
    }

    /**
     * The slow lane.
     *
     * @return ProductEventHandler
     */
    public function productEventHandler(): ProductEventHandler {

        return new ProductEventHandler(
            $this->backendClient(),
            new ProductMapper(),
            $this->productWriter(),
            $this->processedEvents(),
            $this->supersession()
        );
    }

    /**
     * The fast lane, with the slow lane's collaborators for the store that turns the fast lane off, and the first walk.
     *
     * @return MerchantPriceEventHandler
     */
    public function merchantPriceEventHandler(): MerchantPriceEventHandler {

        return new MerchantPriceEventHandler(
            new FastLaneWriter(),
            $this->processedEvents(),
            $this->supersession(),
            $this->settings(),
            $this->backendClient(),
            new ProductMapper(),
            $this->productWriter(),
            null,
            $this->initialSync()
        );
    }

    /**
     * Puts back the photos a product lost, apart from its price.
     *
     * @return PhotoRestore
     */
    public function photoRestore(): PhotoRestore {

        return new PhotoRestore(
            $this->backendClient(),
            new ProductMapper(),
            new ProductLocator(),
            new ProductImages()
        );
    }

    /**
     * Files products under or out of In store after the shop's own stock crossed zero.
     *
     * @return InStoreRefile
     */
    public function inStoreRefile(): InStoreRefile {

        return new InStoreRefile(
            $this->backendClient(),
            new ProductMapper(),
            new ProductLocator(),
            $this->productWriter(),
            $this->supersession()
        );
    }

    /**
     * Products a price event made visible that this store does not have.
     *
     * @return MissingProducts
     */
    public function missingProducts(): MissingProducts {

        return new MissingProducts(
            $this->backendClient(),
            new ProductMapper(),
            $this->productWriter(),
            $this->supersession(),
            new SyncStateStore()
        );
    }

    /**
     * The catalog read API client.
     *
     * @return BackendClient
     */
    public function backendClient(): BackendClient {

        return $this->backendClient = $this->backendClient ?? new BackendClient($this->settings());
    }

    /**
     * Licence lifecycle events.
     *
     * @return LicenseEventHandler
     */
    public function licenseEventHandler(): LicenseEventHandler {

        return new LicenseEventHandler(new LicenseState(), $this->processedEvents());
    }

    /**
     * The teardown that drafts the catalogue when the licence is canceled, or on request.
     *
     * @return CancellationTeardown
     */
    public function cancellationTeardown(): CancellationTeardown {

        return new CancellationTeardown();
    }

    /**
     * The image lock: locks our photographs' addresses while the licence is stopped, and unlocks them once it is active.
     *
     * @return ImageLockRunner
     */
    public function imageLockRunner(): ImageLockRunner {

        return new ImageLockRunner(
            $this->backendClient(),
            new SafetyNet($this->backendClient(), new ProductMapper(), new ProductLocator(), new ProductImages()),
            $this->settings()
        );
    }

    /**
     * The catalog visibility: hides the plugin's products while the licence is stopped, and puts them back once it is active.
     *
     * @return VisibilityRunner
     */
    public function catalogVisibility(): VisibilityRunner {

        return new VisibilityRunner();
    }

    /**
     * The signed call that hides or restores the catalog inline, for FFL Monkey to call until it answers done.
     *
     * @return CatalogVisibilityController
     */
    public function catalogVisibilityController(): CatalogVisibilityController {

        return new CatalogVisibilityController($this->settings(), $this->catalogVisibility());
    }

    /**
     * The signed call that answers this website's health report.
     *
     * @return HealthController
     */
    public function healthController(): HealthController {

        return new HealthController($this->settings());
    }

    /**
     * What a store needs when its licence becomes active again.
     *
     * @return LicenseReactivation
     */
    public function licenseReactivation(): LicenseReactivation {

        return new LicenseReactivation($this->initialSync());
    }

    /**
     * The walk's state.
     *
     * @return SyncStateStore
     */
    public function syncStateStore(): SyncStateStore {

        return $this->syncStateStore = $this->syncStateStore ?? new SyncStateStore();
    }

    /**
     * The catch-up replay.
     *
     * @return ReplayEvents
     */
    public function replayEvents(): ReplayEvents {

        return new ReplayEvents($this->backendClient(), $this->processedEvents(), $this->queue());
    }

    /**
     * The catalog walk, with the connection so a walk that dies files a case.
     *
     * @return InitialSync
     */
    public function initialSync(): InitialSync {

        return new InitialSync(
            $this->backendClient(),
            new ProductMapper(),
            $this->productWriter(),
            $this->syncStateStore(),
            $this->replayEvents(),
            $this->walkLedger(),
            $this->connection()
        );
    }

    /**
     * What the walk saw. One instance, shared by the walk and the reconciliation.
     *
     * @return WalkLedger
     */
    public function walkLedger(): WalkLedger {

        return $this->walkLedger = $this->walkLedger ?? new WalkLedger();
    }

    /**
     * The id-level reconciliation.
     *
     * @return IdReconciliation
     */
    public function idReconciliation(): IdReconciliation {

        return new IdReconciliation($this->backendClient());
    }

    /**
     * The set difference a walk makes possible.
     *
     * @return Reconciliation
     */
    public function reconciliation(): Reconciliation {

        return new Reconciliation(
            $this->backendClient(),
            $this->syncStateStore(),
            $this->walkLedger()
        );
    }

    /**
     * The hourly check-in.
     *
     * @return Heartbeat
     */
    public function heartbeat(): Heartbeat {

        return new Heartbeat(
            $this->backendClient(),
            $this->syncStateStore(),
            $this->replayEvents(),
            $this->recoverOrphanedEvents(),
            $this->initialSync(),
            $this->storeCategoryReporter(),
            $this->categoryRefile(),
            $this->attributeRefile()
        );
    }

    /**
     * Tells the backend which categories this store has.
     *
     * @return StoreCategoryReporter
     */
    public function storeCategoryReporter(): StoreCategoryReporter {

        return new StoreCategoryReporter($this->backendClient(), $this->settings());
    }

    /**
     * Moves imported products to where their categories go now. The writer and the re-file share one resolver.
     *
     * @return CategoryRefile
     */
    public function categoryRefile(): CategoryRefile {

        $names = new CategoryNameResolver($this->backendClient());

        return new CategoryRefile(
            $this->backendClient(),
            $this->settings(),
            new ProductWriter(null, null, null, new CategorySynchronizer($names)),
            $names
        );
    }

    /**
     * Writes imported products' attributes again when the storefront filter list changes.
     *
     * @return AttributeRefile
     */
    public function attributeRefile(): AttributeRefile {

        return new AttributeRefile($this->backendClient(), $this->settings(), new ProductWriter());
    }

    /**
     * The sweep that finishes events whose worker died part-way through.
     *
     * @return RecoverOrphanedEvents
     */
    public function recoverOrphanedEvents(): RecoverOrphanedEvents {

        return new RecoverOrphanedEvents($this->queue());
    }

    /**
     * The slow lane's writer, building categories the way the walk does.
     *
     * @return ProductWriter
     */
    public function productWriter(): ProductWriter {

        return new ProductWriter(
            null,
            null,
            null,
            new CategorySynchronizer(new CategoryNameResolver($this->backendClient()))
        );
    }
}
