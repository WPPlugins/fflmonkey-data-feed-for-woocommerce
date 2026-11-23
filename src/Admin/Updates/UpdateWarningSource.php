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

use const Fflmonkey\Feed\VERSION;

/**
 * The out-of-date dialog for the current user, from what WordPress knows: none, or its facts and WordPress's own links.
 */
final class UpdateWarningSource {

    /**
     * @readonly
     *
     * @var AutoUpdateSetting
     */
    private $setting;

    /**
     * @readonly
     *
     * @var UpdateOffer
     */
    private $offer;

    /**
     * @param AutoUpdateSetting|null $setting WordPress's switch for the plugin, or null for this plugin's.
     * @param UpdateOffer|null $offer WordPress's offer of a newer release, or null for this plugin's.
     */
    public function __construct(?AutoUpdateSetting $setting = null, ?UpdateOffer $offer = null) {

        $this->setting = $setting ?? AutoUpdateSetting::forThisPlugin();
        $this->offer   = $offer ?? new UpdateOffer($this->setting->basename());
    }

    /**
     * The dialog's facts, or none.
     *
     * @param bool $isQuestionDue Whether the automatic updates question is due, which comes first.
     *
     * @return array<string, mixed> UpdateWarning's facts with `update_url` and `details_url`, or none.
     */
    public function warning(bool $isQuestionDue): array {

        $this->offer->observeStored();

        $warning = UpdateWarning::decide([
            'can_update_plugins' => current_user_can('update_plugins'),
            'is_question_due'    => $isQuestionDue,
            'installed'          => VERSION,
            'offered'            => $this->offer->offeredVersion(),
            'sighting'           => $this->offer->sighting(),
            'later_until'        => (new UpdateLater())->until(get_current_user_id()),
            'is_automatic'       => $this->setting->isAutomatic(),
        ], time());

        if ($warning === []) {
            return [];
        }

        return array_merge($warning, [
            'update_url'  => $this->updateUrl(),
            'details_url' => $this->detailsUrl(),
        ]);
    }

    /**
     * WordPress's own Update now for the plugin, as its Plugins page links it.
     *
     * @return string The nonced address.
     */
    private function updateUrl(): string {

        $basename = $this->setting->basename();

        return wp_nonce_url(self_admin_url('update.php?action=upgrade-plugin&plugin=') . $basename, 'upgrade-plugin_' . $basename);
    }

    /**
     * WordPress's own plugin details window, on the changelog.
     *
     * @return string The address.
     */
    private function detailsUrl(): string {

        return add_query_arg(
            ['TB_iframe' => 'true', 'width' => 600, 'height' => 800],
            self_admin_url('plugin-install.php?tab=plugin-information&plugin=' . $this->offer->slug() . '&section=changelog')
        );
    }
}
