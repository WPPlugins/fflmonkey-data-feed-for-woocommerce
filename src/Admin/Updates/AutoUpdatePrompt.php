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
 * The automatic updates question for the current user: whether it is due, and the answer applied.
 */
final class AutoUpdatePrompt {

    /** The box's field, on the door and in the dialog. */
    public const FIELD = 'auto_updates';

    /**
     * @readonly
     *
     * @var AutoUpdateSetting
     */
    private $setting;

    /**
     * @readonly
     *
     * @var AutoUpdateAnswer
     */
    private $answer;

    /**
     * @param AutoUpdateSetting|null $setting WordPress's switch for the plugin, or null for this plugin's.
     * @param AutoUpdateAnswer|null $answer The recorded answer, or null for the stored one.
     */
    public function __construct(?AutoUpdateSetting $setting = null, ?AutoUpdateAnswer $answer = null) {

        $this->setting = $setting ?? AutoUpdateSetting::forThisPlugin();
        $this->answer  = $answer ?? new AutoUpdateAnswer();
    }

    /**
     * Whether to show the ticked box. A plugin already updating itself is recorded as answered.
     *
     * @return bool True when the question is due.
     */
    public function isDue(): bool {

        $decision = AutoUpdateQuestion::decide(
            $this->answer->hasAnswered(),
            $this->setting->isOn(),
            current_user_can('update_plugins'),
            $this->setting->isAllowed()
        );

        if ($decision === AutoUpdateQuestion::ALREADY_ON) {
            $this->answer->record(AutoUpdateAnswer::ALREADY_ON);
        }

        return $decision === AutoUpdateQuestion::ASK;
    }

    /**
     * Applies the merchant's answer when the question is due: ticked switches automatic updates on. Either way it is recorded.
     *
     * @param bool $isTicked Whether the box was ticked.
     *
     * @return void
     */
    public function answer(bool $isTicked): void {

        if (!$this->isDue()) {
            return;
        }

        if ($isTicked) {
            $this->setting->switchOn();
        }

        $this->answer->record($isTicked ? AutoUpdateAnswer::TURNED_ON : AutoUpdateAnswer::LEFT_OFF);
    }
}
