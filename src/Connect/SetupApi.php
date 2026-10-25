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

namespace Fflmonkey\Feed\Connect;

/**
 * The setup API (`/api/v1/plugin/connect/*`), server to server, every call carrying the connect token and this install's nonce.
 */
final class SetupApi {

    /** Seconds allowed for a call that waits on the backend's reachability probe of this store. */
    private const SLOW_TIMEOUT_SECONDS = 25;

    /**
     * @readonly
     *
     * @var Connection
     */
    private $connection;

    /**
     * @readonly
     *
     * @var string
     */
    private $token;

    /**
     * Pairs the API with the session every call speaks for.
     *
     * @param Connection $connection The backend connection the calls go through.
     * @param string $token The connect token of this administrator's setup session.
     */
    public function __construct(Connection $connection, string $token) {

        $this->connection = $connection;
        $this->token      = $token;
    }

    /**
     * Where the session stands: who is signed in, their licences, this store.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} What {@see Connection::post()} answers.
     */
    public function session(): array {

        return $this->call('/session');
    }

    /**
     * Create an account and sign it in.
     *
     * @param string $name The merchant's name.
     * @param string $email The account's email.
     * @param string $password The password, as typed.
     * @param string $passwordConfirmation The password typed again.
     * @param string $businessName The business the account trades as, or '' to leave it out.
     * @param string $heardFrom The answer to "How did you find FFL Monkey?", or '' to leave it out.
     * @param string $heardFromDetail The words typed beside Other, or '' to leave them out.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} What {@see Connection::post()} answers.
     */
    public function register(string $name, string $email, string $password, string $passwordConfirmation, string $businessName = '', string $heardFrom = '', string $heardFromDetail = ''): array {

        $payload = [
            'name'                  => $name,
            'email'                 => $email,
            'password'              => $password,
            'password_confirmation' => $passwordConfirmation,
        ];

        if ($businessName !== '') {
            $payload['business_name'] = $businessName;
        }

        if ($heardFrom !== '') {
            $payload['heard_from'] = $heardFrom;
        }

        if ($heardFrom === 'other' && $heardFromDetail !== '') {
            $payload['heard_from_detail'] = $heardFromDetail;
        }

        return $this->call('/register', $payload);
    }

    /**
     * Sign an account in.
     *
     * @param string $email The account's email.
     * @param string $password The password, as typed.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} What {@see Connection::post()} answers.
     */
    public function login(string $email, string $password): array {

        return $this->call('/login', ['email' => $email, 'password' => $password]);
    }

    /**
     * Sign the session out.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} What {@see Connection::post()} answers.
     */
    public function logout(): array {

        return $this->call('/logout');
    }

    /**
     * Create a licence for this store and try to connect it.
     *
     * @param bool $checkReachable Whether the backend should first check it can reach this store; false only from the "we cannot reach your store" screen.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} What {@see Connection::post()} answers.
     */
    public function createLicense(bool $checkReachable = true): array {

        return $this->call('/licenses', ['check_reachable' => $checkReachable], self::SLOW_TIMEOUT_SECONDS);
    }

    /**
     * Connect a licence to this store.
     *
     * @param string $licenseId The licence to activate.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} What {@see Connection::post()} answers.
     */
    public function activate(string $licenseId): array {

        return $this->call('/licenses/' . rawurlencode($licenseId) . '/activate', [], self::SLOW_TIMEOUT_SECONDS);
    }

    /**
     * The plans a licence can buy, with the trial and the guarantee.
     *
     * @param string $licenseId The licence to price.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} What {@see Connection::post()} answers.
     */
    public function plan(string $licenseId): array {

        return $this->call('/licenses/' . rawurlencode($licenseId) . '/plan');
    }

    /**
     * Open Stripe Checkout for a plan.
     *
     * @param string $licenseId The licence being paid for.
     * @param string $planSlug The plan chosen.
     * @param string $successUrl Where Stripe sends the tab after paying; '' for FFL Monkey's own page.
     * @param string $cancelUrl Where Stripe sends the tab after cancelling; '' for FFL Monkey's own page.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} What {@see Connection::post()} answers.
     */
    public function checkout(string $licenseId, string $planSlug, string $successUrl = '', string $cancelUrl = ''): array {

        $payload = ['plan' => $planSlug];

        if ($successUrl !== '') {
            $payload['success_url'] = $successUrl;
        }

        if ($cancelUrl !== '') {
            $payload['cancel_url'] = $cancelUrl;
        }

        return $this->call('/licenses/' . rawurlencode($licenseId) . '/checkout', $payload, self::SLOW_TIMEOUT_SECONDS);
    }

    /**
     * Whether a licence's payment has gone through.
     *
     * @param string $licenseId The licence being paid for.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} What {@see Connection::post()} answers.
     */
    public function paymentStatus(string $licenseId): array {

        return $this->call('/licenses/' . rawurlencode($licenseId) . '/payment-status');
    }

    /**
     * POST to a setup endpoint with the token and the install nonce added.
     *
     * @param string $path The endpoint under `/plugin/connect`, with its leading slash.
     * @param array<string,mixed> $payload The body before the token and the nonce.
     * @param int|null $timeoutSeconds Seconds to wait, or null for the connection's default.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} What {@see Connection::post()} answers.
     */
    private function call(string $path, array $payload = [], ?int $timeoutSeconds = null): array {

        $payload = array_merge($payload, [
            'connect_token' => $this->token,
            'install_nonce' => $this->connection->installNonce(),
        ]);

        if ($timeoutSeconds === null) {
            return $this->connection->post('/plugin/connect' . $path, $payload);
        }

        return $this->connection->post('/plugin/connect' . $path, $payload, $timeoutSeconds);
    }
}
