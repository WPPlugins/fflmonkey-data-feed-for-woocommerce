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

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Admin\DialogMotion;
use Fflmonkey\Feed\Admin\Views\UpdateDialogViews;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The one update dialog the Data Feed page opens, if any: the automatic updates question first, else the out-of-date warning.
 */
final class UpdateDialogs {

    /** The dialog's stylesheet and script. */
    public const HANDLE = 'fflmonkey-feed-update-dialog';

    /** The automatic updates question. */
    public const QUESTION = 'question';

    /** The out-of-date warning. */
    public const WARNING = 'warning';

    /** No dialog. */
    public const NONE = '';

    private const STYLESHEET = 'assets/css/update-dialog.css';
    private const SCRIPT     = 'assets/js/update-dialog.js';

    /**
     * Hooks the dialogs' form handlers into admin-post.
     *
     * @return void
     */
    public function register(): void {

        (new AutoUpdateDialogAction())->register();
        (new UpdateLaterAction())->register();
    }

    /**
     * Which dialog the page opens: the question only once connected, since the door asks before; the warning on any screen.
     *
     * @return string QUESTION, WARNING or NONE.
     */
    public function due(): string {

        return $this->choose()['kind'];
    }

    /**
     * Enqueues the dialog's stylesheet and script when a dialog is due and the files ship, and WordPress's details window for the warning.
     *
     * @return void
     */
    public function enqueue(): void {

        $kind = $this->due();

        if ($kind === self::NONE) {
            return;
        }

        $directory = plugin_dir_path(PLUGIN_FILE);

        if (!is_readable($directory . self::STYLESHEET) || !is_readable($directory . self::SCRIPT)) {
            return;
        }

        if ($kind === self::WARNING) {
            add_thickbox();
            wp_enqueue_script('plugin-install');
        }

        wp_enqueue_style(self::HANDLE, plugins_url(self::STYLESHEET, PLUGIN_FILE), [], (string) filemtime($directory . self::STYLESHEET));
        wp_enqueue_script(self::HANDLE, plugins_url(self::SCRIPT, PLUGIN_FILE), DialogMotion::dependency(), (string) filemtime($directory . self::SCRIPT), true);
    }

    /**
     * Prints the due dialog, closed, for the script to open.
     *
     * @return void
     */
    public function render(): void {

        $choice = $this->choose();

        if ($choice['kind'] === self::QUESTION) {
            UpdateDialogViews::question(admin_url('admin-post.php'), AutoUpdateDialogAction::ACTION);

            return;
        }

        if ($choice['kind'] === self::WARNING) {
            UpdateDialogViews::warning(array_merge($choice['warning'], [
                'post_url' => admin_url('admin-post.php'),
                'action'   => UpdateLaterAction::ACTION,
            ]));
        }
    }

    /**
     * The due dialog, never both: the question when it is due on a connected website, else the warning when it is.
     *
     * @return array{kind: string, warning: array<string, mixed>} The dialog, and the warning's facts.
     */
    private function choose(): array {

        $isQuestionDue = Plugin::instance()->settings()->isConnected() && (new AutoUpdatePrompt())->isDue();
        $warning       = (new UpdateWarningSource())->warning($isQuestionDue);

        if ($isQuestionDue) {
            return ['kind' => self::QUESTION, 'warning' => []];
        }

        return ['kind' => $warning === [] ? self::NONE : self::WARNING, 'warning' => $warning];
    }
}
