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

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The landed card (`portal/partials/landed-card-styles.blade.php`): the mascot in its ring in the state's colour, the title, then the body the caller prints.
 */
final class LandedCardView {

    /**
     * Opens the card: the ring, the title and the body's opening tag.
     *
     * @param string $tone The ring, as LandedState::tone() names it.
     * @param string $title The title.
     * @param string $id The card's id, or '' for none.
     * @param bool $isHidden Whether the card starts hidden, for a script to show.
     *
     * @return void
     */
    public static function open(string $tone, string $title, string $id = '', bool $isHidden = false): void {

        ?>
    <div class="card setup landed"<?php if ($id !== '') : ?> id="<?php echo esc_attr($id); ?>"<?php endif; ?> data-state="<?php echo esc_attr($tone); ?>"<?php if ($isHidden) : ?> hidden<?php endif; ?>>
        <?php self::mascot(); ?>
        <div class="card__head"><h1><?php echo esc_html($title); ?></h1></div>
        <div class="card__body">
        <?php
    }

    /**
     * Closes the body and the card.
     *
     * @return void
     */
    public static function close(): void {

        ?>
        </div>
    </div>
        <?php
    }

    /**
     * A muted line of small print, such as the reference or the code to quote.
     *
     * @param string $text The line, or '' to print nothing.
     *
     * @return void
     */
    public static function muted(string $text): void {

        if ($text === '') {
            return;
        }

        ?>
            <p class="muted"><?php echo esc_html($text); ?></p>
        <?php
    }

    /**
     * The mascot in its ring (`portal/connect/partials/mascot-ring.blade.php`); decorative, so hidden from screen readers.
     *
     * @return void
     */
    private static function mascot(): void {

        ?>
        <div class="setup__mascot" aria-hidden="true">
            <svg class="setup__ring" viewBox="0 0 104 104" focusable="false">
                <circle class="setup__ring-track" cx="52" cy="52" r="48"/>
                <circle class="setup__ring-arc" cx="52" cy="52" r="48"/>
            </svg>
            <img class="setup__monkey" src="<?php echo esc_url(plugins_url('assets/brand/fflmonkey-badge.svg', PLUGIN_FILE)); ?>" width="76" height="76" alt="">
            <span class="setup__badge"></span>
        </div>
        <?php
    }
}
