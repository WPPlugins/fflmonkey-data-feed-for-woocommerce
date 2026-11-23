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

namespace Fflmonkey\Feed\Admin\Updates;

/**
 * WordPress's own word on a newer release of this plugin, and when this website first saw it.
 */
final class UpdateOffer {

    /** The newest release offered and when it was first seen: `version` and `first_seen`. */
    public const OPTION = 'fflmonkey_feed_release_seen';

    /** WordPress's update data for plugins. */
    public const TRANSIENT = 'update_plugins';

    /**
     * @readonly
     *
     * @var string
     */
    private $basename;

    /**
     * @param string $basename The plugin's file, relative to the plugins folder.
     */
    public function __construct(string $basename) {

        $this->basename = $basename;
    }

    /**
     * The offer for this plugin.
     *
     * @return self The offer.
     */
    public static function forThisPlugin(): self {

        return new self(AutoUpdateSetting::forThisPlugin()->basename());
    }

    /**
     * Notes each newer release the moment WordPress's update check stores it.
     *
     * @return void
     */
    public static function register(): void {

        add_action('set_site_transient_' . self::TRANSIENT, static function ($updates): void {

            self::forThisPlugin()->observe($updates);
        });
    }

    /**
     * Records the release the update data offers, the first time it is seen.
     *
     * @param mixed $updates WordPress's update data for plugins.
     *
     * @return void
     */
    public function observe($updates): void {

        $sighting = $this->sighting();
        $observed = ReleaseSighting::observe($sighting, $this->versionIn($updates), time());

        if ($observed === $sighting) {
            return;
        }

        update_site_option(self::OPTION, $observed);
    }

    /**
     * Records the release WordPress's stored update data offers now.
     *
     * @return void
     */
    public function observeStored(): void {

        $this->observe(get_site_transient(self::TRANSIENT));
    }

    /**
     * The newer version WordPress offers for this plugin and can install here, as its Plugins page offers Update now.
     *
     * @return string The version, or '' when WordPress offers none, or one this website's PHP or WordPress cannot run.
     */
    public function offeredVersion(): string {

        $updates = get_site_transient(self::TRANSIENT);
        $entry   = $this->entryIn($updates);

        if ($entry === null || !self::isCompatible($entry)) {
            return '';
        }

        return $this->versionIn($updates);
    }

    /**
     * The plugin's slug in WordPress's plugin directory, for its details window.
     *
     * @return string The slug the update data names, else the plugin's folder.
     */
    public function slug(): string {

        $entry = $this->entryIn(get_site_transient(self::TRANSIENT));

        if (isset($entry->slug) && is_string($entry->slug) && $entry->slug !== '') {
            return $entry->slug;
        }

        return dirname($this->basename);
    }

    /**
     * The release this website saw, and when it first saw it.
     *
     * @return array{version: string, first_seen: int} The sighting, or '' and 0.
     */
    public function sighting(): array {

        return ReleaseSighting::read(get_site_option(self::OPTION, []));
    }

    /**
     * The version an update data offers for this plugin.
     *
     * @param mixed $updates WordPress's update data for plugins.
     *
     * @return string The version, or ''.
     */
    private function versionIn($updates): string {

        $entry = $this->entryIn($updates);

        return isset($entry->new_version) && is_string($entry->new_version) ? $entry->new_version : '';
    }

    /**
     * Whether this website's PHP and WordPress meet a release's requirements, as WordPress checks before offering it.
     *
     * @param object $entry The release's entry in the update data.
     *
     * @return bool True when it can be installed.
     */
    private static function isCompatible($entry): bool {

        $requiresPhp       = isset($entry->requires_php) && is_string($entry->requires_php) ? $entry->requires_php : '';
        $requiresWordPress = isset($entry->requires) && is_string($entry->requires) ? $entry->requires : '';

        return is_php_version_compatible($requiresPhp) && is_wp_version_compatible($requiresWordPress);
    }

    /**
     * This plugin's entry among an update data's newer releases.
     *
     * @param mixed $updates WordPress's update data for plugins.
     *
     * @return object|null The entry, or null when there is none.
     */
    private function entryIn($updates) {

        if (!is_object($updates) || !isset($updates->response) || !is_array($updates->response)) {
            return null;
        }

        $entry = $updates->response[$this->basename] ?? null;

        return is_object($entry) ? $entry : null;
    }
}
