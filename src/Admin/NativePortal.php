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

namespace Fflmonkey\Feed\Admin;

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Addons\AddonHooks;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Admin\Views\NoticeViews;
use Fflmonkey\Feed\Admin\Updates\UpdateDialogs;
use Fflmonkey\Feed\Admin\Views\NativePortalViews;
use Fflmonkey\Feed\Admin\Connection\BridgeActions;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The merchant's screens, `<ffl-portal>` from @fflmonkey/portal-sdk, run on this page from the plugin's own build.
 */
final class NativePortal {

    public const AJAX_TOKEN = 'fflmonkey_feed_portal_token';

    public const SCRIPT_HANDLE = 'fflmonkey-feed-portal';

    public const MOUNT_ID = 'ffl-portal-mount';

    /** Vite's manifest, relative to the plugin root; `npm run build` writes it. */
    public const MANIFEST = 'assets/dist/.vite/manifest.json';

    /** The entry's key in the manifest: its source, relative to assets/src. */
    private const ENTRY = 'portal.ts';

    /** Quotes, `&` and tags as \u escapes, so the attribute decodes to the JSON that was encoded whatever the values hold. */
    private const JSON_FLAGS = JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT;

    /**
     * Hooks the token refresh and the filter that makes the bundle's tag a module.
     *
     * @return void
     */
    public function register(): void {

        add_action('wp_ajax_' . self::AJAX_TOKEN, [$this, 'handleToken']);

        // A classic tag with type="module": the bundle imports its own chunks, which only a module can do.
        add_filter('script_loader_tag', static function (string $tag, string $handle): string {

            if ($handle !== self::SCRIPT_HANDLE || str_contains($tag, 'type="module"')) {
                return $tag;
            }

            return (string) preg_replace('/<script\b/', '<script type="module"', $tag, 1);
        }, 10, 2);
    }

    /**
     * The built entry, relative to the plugin root, from Vite's manifest. The file name carries a content hash.
     *
     * @return string|null The path, or null when there is no build or the build has no screens.
     */
    public static function script(): ?string {

        $manifest = plugin_dir_path(PLUGIN_FILE) . self::MANIFEST;

        if (!is_readable($manifest)) {
            return null;
        }

        $entries = json_decode((string) file_get_contents($manifest), true);
        $file    = is_array($entries) ? ($entries[self::ENTRY]['file'] ?? null) : null;

        if (!is_string($file) || $file === '' || str_contains($file, '..')) {
            return null;
        }

        $relative = 'assets/dist/' . $file;

        return is_readable(plugin_dir_path(PLUGIN_FILE) . $relative) ? $relative : null;
    }

    /**
     * Prints the mount point carrying everything the screens need, or a notice saying why there is none.
     *
     * @param array<string, mixed> $portal Connection::portal(), connected.
     * @param string $route The screen to open, from `ffl_tab`.
     * @param array{page?: string, chrome?: string, support?: array<string, mixed>} $page Another page running one screen: its URL, its chrome and its support facts.
     *
     * @return void
     */
    public function render(array $portal, string $route, array $page = []): void {

        $script = self::script();

        if ($script === null) {
            NoticeViews::inlineWarning(__('This copy of the plugin was installed without its built files, so its screens cannot load. Install the plugin from its release zip.', 'fflmonkey-data-feed-for-woocommerce'));

            return;
        }

        if (!is_array($portal['portal_token'] ?? null)) {
            NoticeViews::inlineWarning(__('FFL Monkey did not sign this page in. Reload it; if it keeps happening, contact support from the Support button above.', 'fflmonkey-data-feed-for-woocommerce'));

            return;
        }

        // From here, not admin_enqueue_scripts: only now is it known the screens run. No `?ver=`: the lazy chunks import this file by its bare URL.
        // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- the file name is hashed; a `?ver=` would run the bundle twice.
        wp_enqueue_script(self::SCRIPT_HANDLE, plugins_url($script, PLUGIN_FILE), [], null, true);

        if (!isset($page['page'])) {
            AddonHooks::announce($route, (new UpdateDialogs())->due());
        }

        NativePortalViews::mount(
            !isset($page['page']),
            self::MOUNT_ID,
            (string) wp_json_encode($this->config($portal, $route, $page), self::JSON_FLAGS)
        );
    }

    /**
     * Everything the screens need from this page: the API, the token, this page's own calls, the website health switch, its messages, and on Data Feed's page the add-ons' tabs.
     *
     * @param array<string, mixed> $portal Connection::portal(), connected.
     * @param string $route The screen to open, from `ffl_tab`.
     * @param array{page?: string, chrome?: string, support?: array<string, mixed>} $page Another page running one screen: its URL, its chrome and its support facts.
     *
     * @return array<string, mixed> The config the mount element carries.
     */
    public function config(array $portal, string $route, array $page = []): array {

        $plugin = Plugin::instance();
        $token  = is_array($portal['portal_token'] ?? null) ? $portal['portal_token'] : [];

        return [
            'apiBase' => $plugin->connection()->backendOrigin(),
            'token'   => [
                'token'      => (string) ($token['token'] ?? ''),
                'expires_at' => (int) ($token['expires_at'] ?? 0),
            ],
            'ajax'   => admin_url('admin-ajax.php'),
            'nonces' => [
                'token'         => wp_create_nonce(self::AJAX_TOKEN),
                'connection'    => wp_create_nonce(ConnectPage::ACTION_KEY),
                'sales'         => wp_create_nonce(SalesBridge::AJAX_ACTION),
                'catalogue'     => wp_create_nonce(CatalogueBridge::AJAX_ACTION),
                'productEdit'   => wp_create_nonce(ProductEditLink::AJAX_ACTION),
                'readiness'     => wp_create_nonce(ReadinessBridge::AJAX_ACTION),
                'healthSharing' => wp_create_nonce(HealthSharingBridge::AJAX_ACTION),
            ],
            'actions' => [
                'token'         => self::AJAX_TOKEN,
                'connection'    => ConnectPage::ACTION_KEY,
                'sales'         => SalesBridge::AJAX_ACTION,
                'catalogue'     => CatalogueBridge::AJAX_ACTION,
                'productEdit'   => ProductEditLink::AJAX_ACTION,
                'readiness'     => ReadinessBridge::AJAX_ACTION,
                'healthSharing' => HealthSharingBridge::AJAX_ACTION,
            ],
            'facts'         => (new OfflineFallback())->facts($plugin->settings()),
            'healthSharing' => HealthSharingBridge::state($plugin->settings()),
            'can'           => BridgeActions::all(),
            'route'         => $route,
            'page'          => $page['page'] ?? admin_url('admin.php?page=' . ConnectPage::SLUG),
            'chrome'        => $page['chrome'] ?? 'tabs',
            'support'       => $page['support'] ?? null,
            'extraTabs'     => isset($page['page']) ? [] : AddonHooks::extraTabs(),
            'locale'        => determine_locale(),
            'messages'      => [
                'signInAgain'     => __('This store could not be signed in again. Reload the page.', 'fflmonkey-data-feed-for-woocommerce'),
                'noAnswer'        => __('The store did not answer. Reload this page and try again.', 'fflmonkey-data-feed-for-woocommerce'),
                'salesFailed'     => __('The sales report could not be built.', 'fflmonkey-data-feed-for-woocommerce'),
                'catalogueFailed' => __('Your store could not make that change. Reload the page and try again.', 'fflmonkey-data-feed-for-woocommerce'),
            ],
        ];
    }

    /**
     * Answers the next portal token by re-running the licence-key exchange, so every refresh re-checks the licence.
     *
     * @return void
     */
    public function handleToken(): void {

        check_ajax_referer(self::AJAX_TOKEN);

        if (!current_user_can('manage_woocommerce')) {
            wp_send_json_error(['message' => __('You are not allowed to manage this store.', 'fflmonkey-data-feed-for-woocommerce')], 403);
        }

        $portal = Plugin::instance()->connection()->portal();
        $token  = $portal['portal_token'] ?? null;

        if (($portal['outcome'] ?? '') !== 'connected' || !is_array($token)) {
            wp_send_json_error([
                'message' => ErrorReference::appendTo(
                    __('This store could not be signed in again. Reload the page.', 'fflmonkey-data-feed-for-woocommerce'),
                    self::refusalReference($portal)
                ),
                'outcome' => (string) ($portal['outcome'] ?? ''),
            ], 403);
        }

        wp_send_json_success(['token' => (string) $token['token'], 'expires_at' => (int) $token['expires_at']]);
    }

    /**
     * The reference to show for a refused token refresh: the exchange's own, which is empty on an answer a person can act on, else a new one.
     *
     * @param array<string, mixed> $portal What Connection::portal() answered.
     *
     * @return string The reference, or '' when none is shown.
     */
    private static function refusalReference(array $portal): string {

        if (array_key_exists('reference', $portal)) {
            return (string) $portal['reference'];
        }

        return PluginLog::write('warning', sprintf('Portal token refresh refused: no portal token came back (%s).', (string) ($portal['outcome'] ?? '')));
    }
}
