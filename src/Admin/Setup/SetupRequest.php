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

use Fflmonkey\Feed\Admin\ConnectSetup;

/**
 * What a connect screen posted or linked to, read once its nonce is verified.
 */
final class SetupRequest {

    /**
     * @readonly
     *
     * @var array<string, string>
     */
    private $fields;

    /**
     * Takes the fields, already read and sanitized.
     *
     * @param array<string, string> $fields Each field by its name.
     */
    private function __construct(array $fields) {

        $this->fields = $fields;
    }

    /**
     * Verifies the connect screens' nonce, then reads every field a screen posts or links with.
     *
     * @return self The request. Dies when the nonce is missing or wrong.
     */
    public static function verified(): self {

        check_admin_referer(ConnectSetup::ACTION);

        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- a password, sent as typed.
        $password = isset($_POST['password']) ? (string) wp_unslash($_POST['password']) : '';
        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- a password, sent as typed.
        $passwordConfirmation = isset($_POST['password_confirmation']) ? (string) wp_unslash($_POST['password_confirmation']) : '';

        return new self([
            'do'                    => isset($_REQUEST['do']) ? sanitize_key(wp_unslash($_REQUEST['do'])) : '',
            'license_id'            => isset($_REQUEST['license_id']) ? sanitize_text_field(wp_unslash($_REQUEST['license_id'])) : '',
            'check'                 => isset($_REQUEST['check']) ? sanitize_key(wp_unslash($_REQUEST['check'])) : '',
            'provider'              => isset($_REQUEST['provider']) ? sanitize_key(wp_unslash($_REQUEST['provider'])) : '',
            'plan'                  => isset($_POST['plan']) ? sanitize_key(wp_unslash($_POST['plan'])) : '',
            'first_name'            => isset($_POST['first_name']) ? sanitize_text_field(wp_unslash($_POST['first_name'])) : '',
            'last_name'             => isset($_POST['last_name']) ? sanitize_text_field(wp_unslash($_POST['last_name'])) : '',
            'business_name'         => isset($_POST['business_name']) ? sanitize_text_field(wp_unslash($_POST['business_name'])) : '',
            'terms'                 => isset($_POST['terms']) ? sanitize_text_field(wp_unslash($_POST['terms'])) : '',
            'heard_from'            => isset($_POST['heard_from']) ? HeardFromAnswers::narrow(sanitize_key(wp_unslash($_POST['heard_from']))) : '',
            'heard_from_detail'     => isset($_POST['heard_from_detail']) ? sanitize_text_field(wp_unslash($_POST['heard_from_detail'])) : '',
            'email'                 => isset($_POST['email']) ? sanitize_email(wp_unslash($_POST['email'])) : '',
            'password'              => $password,
            'password_confirmation' => $passwordConfirmation,
            'way'                   => isset($_POST[Door::WAY_FIELD]) ? sanitize_key(wp_unslash($_POST[Door::WAY_FIELD])) : '',
            'auto_updates'          => isset($_POST[Door::AUTO_UPDATES_FIELD]) ? sanitize_key(wp_unslash($_POST[Door::AUTO_UPDATES_FIELD])) : '',
        ]);
    }

    /**
     * The step asked for: the `do` field, or query parameter.
     *
     * @return string The sanitized key, '' when there is none.
     */
    public function route(): string {

        return $this->fields['do'];
    }

    /**
     * The licence a link or form names.
     *
     * @return string The licence id, '' when there is none.
     */
    public function licenseId(): string {

        return $this->fields['license_id'];
    }

    /**
     * Whether a create should first check the backend can reach this store: `check=0` says not to.
     *
     * @return bool True unless `check` is exactly `0`.
     */
    public function shouldCheckReachability(): bool {

        return $this->fields['check'] !== '0';
    }

    /**
     * The plan the plan screen's form chose.
     *
     * @return string The plan key, '' when there is none.
     */
    public function plan(): string {

        return $this->fields['plan'];
    }

    /**
     * The register form's full name, made from its first and last name.
     *
     * @return string "First Last", '' when neither was given.
     */
    public function name(): string {

        return trim($this->fields['first_name'] . ' ' . $this->fields['last_name']);
    }

    /**
     * The register form's first name.
     *
     * @return string The name as a text field, '' when there is none.
     */
    public function firstName(): string {

        return $this->fields['first_name'];
    }

    /**
     * The register form's last name.
     *
     * @return string The name as a text field, '' when there is none.
     */
    public function lastName(): string {

        return $this->fields['last_name'];
    }

    /**
     * The register form's business name.
     *
     * @return string The name as a text field, '' when there is none.
     */
    public function businessName(): string {

        return $this->fields['business_name'];
    }

    /**
     * The register form's answer to "How did you find FFL Monkey?".
     *
     * @return string One of {@see HeardFromAnswers::VALUES}, '' when there is none.
     */
    public function heardFrom(): string {

        return $this->fields['heard_from'];
    }

    /**
     * The words typed beside the answer Other.
     *
     * @return string The words as a text field, '' when there are none.
     */
    public function heardFromDetail(): string {

        return $this->fields['heard_from_detail'];
    }

    /**
     * Whether the register form's terms box was ticked.
     *
     * @return bool True when `terms` came as `1`.
     */
    public function acceptedTerms(): bool {

        return $this->fields['terms'] === '1';
    }

    /**
     * The sign-in provider a "Continue with" link names.
     *
     * @return string The provider's key, '' when there is none.
     */
    public function provider(): string {

        return $this->fields['provider'];
    }

    /**
     * The register or sign-in form's email.
     *
     * @return string The sanitized email, '' when there is none.
     */
    public function email(): string {

        return $this->fields['email'];
    }

    /**
     * The password, exactly as typed: sanitizing would change it.
     *
     * @return string The password, '' when there is none.
     */
    public function password(): string {

        return $this->fields['password'];
    }

    /**
     * The register form's repeated password, exactly as typed.
     *
     * @return string The confirmation, '' when there is none.
     */
    public function passwordConfirmation(): string {

        return $this->fields['password_confirmation'];
    }

    /**
     * The way in the door's form chose.
     *
     * @return string `register`, `login` or what else was posted, '' when there is none.
     */
    public function way(): string {

        return $this->fields['way'];
    }

    /**
     * Whether the door's automatic updates box was ticked.
     *
     * @return bool True when `auto_updates` came as `1`.
     */
    public function wantsAutoUpdates(): bool {

        return $this->fields['auto_updates'] === '1';
    }

    /**
     * Whether the caller asked for JSON, as the register screen's script does.
     *
     * @return bool True when the Accept header names `application/json`.
     */
    public function wantsJson(): bool {

        $accept = isset($_SERVER['HTTP_ACCEPT']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_ACCEPT'])) : '';

        return str_contains($accept, 'application/json');
    }
}
