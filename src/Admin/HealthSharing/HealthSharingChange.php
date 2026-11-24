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

namespace Fflmonkey\Feed\Admin\HealthSharing;

/**
 * What a request to turn the website health report on or off comes to: a refusal, or the option's value to save.
 */
final class HealthSharingChange {

    /** The option's value for on. */
    public const ON = 'yes';

    /** The option's value for off: a string, since WordPress does not save `false` for an option that does not exist yet. */
    public const OFF = 'no';

    public const REFUSED_NONCE = 'invalid_nonce';

    public const REFUSED_CAPABILITY = 'not_allowed';

    public const REFUSED_PINNED = 'set_in_wp_config';

    public const REFUSED_VALUE = 'invalid_value';

    /** Each refusal's HTTP status. */
    private const STATUSES = [
        self::REFUSED_NONCE      => 403,
        self::REFUSED_CAPABILITY => 403,
        self::REFUSED_PINNED     => 409,
        self::REFUSED_VALUE      => 422,
    ];

    /**
     * @readonly
     *
     * @var string
     */
    private $refusal;

    /**
     * @readonly
     *
     * @var string
     */
    private $stored;

    /**
     * Takes the outcome.
     *
     * @param string $refusal The refusal's code, or '' when the change is allowed.
     * @param string $stored The option's value to save, or '' when refused.
     */
    private function __construct(string $refusal, string $stored) {

        $this->refusal = $refusal;
        $this->stored  = $stored;
    }

    /**
     * Decides a request: the nonce first, then the capability, then wp-config.php, then the value asked for.
     *
     * @param bool $hasValidNonce Whether the request carried this action's nonce.
     * @param bool $canManage Whether the person may manage WooCommerce.
     * @param bool $isPinned Whether `FFLMONKEY_FEED_SHARE_HEALTH` sets the switch.
     * @param string $requested The posted `share`: `yes` or `no`.
     *
     * @return self The refusal, or the value to save.
     */
    public static function decide(bool $hasValidNonce, bool $canManage, bool $isPinned, string $requested): self {

        if (!$hasValidNonce) {
            return new self(self::REFUSED_NONCE, '');
        }

        if (!$canManage) {
            return new self(self::REFUSED_CAPABILITY, '');
        }

        if ($isPinned) {
            return new self(self::REFUSED_PINNED, '');
        }

        if ($requested !== self::ON && $requested !== self::OFF) {
            return new self(self::REFUSED_VALUE, '');
        }

        return new self('', $requested);
    }

    /**
     * Whether the change is refused.
     *
     * @return bool
     */
    public function isRefused(): bool {

        return $this->refusal !== '';
    }

    /**
     * The refusal's code.
     *
     * @return string One of the REFUSED_ codes, or '' when the change is allowed.
     */
    public function refusal(): string {

        return $this->refusal;
    }

    /**
     * The HTTP status to answer with.
     *
     * @return int 200 when allowed, else the refusal's status.
     */
    public function status(): int {

        return self::STATUSES[$this->refusal] ?? 200;
    }

    /**
     * The option's value to save.
     *
     * @return string ON or OFF, or '' when refused.
     */
    public function stored(): string {

        return $this->stored;
    }
}
