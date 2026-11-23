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

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Connect\SetupSession;
use Fflmonkey\Feed\Support\ErrorReference;

/**
 * The connect screens' admin-post handler, one `do` per step, and the payment poll.
 */
final class SetupActions {

    /** Stripe Checkout's own host: the only place a checkout redirect may go. */
    public const STRIPE_HOST = Checkout::STRIPE_HOST;

    /** @var SignIn */
    private $signIn;

    /** @var Landing */
    private $landing;

    /** @var Checkout */
    private $checkout;

    public function __construct() {

        $this->landing  = new Landing();
        $this->signIn   = new SignIn($this->landing);
        $this->checkout = new Checkout();
    }

    /**
     * Run the step a screen posted or linked to, then redirect to the screen that follows.
     *
     * @return void Redirects and exits.
     */
    public function handle(): void {

        $this->guard();

        $request = SetupRequest::verified();

        if ($request->route() === 'social') {
            $this->redirectToProvider((new SocialStart())->address($request));
        }

        $this->redirect($this->run($request));
    }

    /**
     * Answer the plan screen's payment poll.
     *
     * @return void Sends JSON and exits.
     */
    public function poll(): void {

        (new PaymentPoll())->answer();
    }

    /**
     * Answer the account screens' poll while a "Continue with" window is open.
     *
     * @return void Sends JSON and exits.
     */
    public function socialPoll(): void {

        (new SocialPoll())->answer();
    }

    /**
     * The step `do` names, run.
     *
     * @param SetupRequest $request What was posted.
     *
     * @return string Where to send the merchant.
     */
    private function run(SetupRequest $request): string {

        switch ($request->route()) {
            case 'register':
                return $this->signIn->register($request);
            case 'login':
                return $this->signIn->login($request);
            case 'logout':
                return $this->signIn->logout();
            case 'create':
                return $this->landing->create($request->shouldCheckReachability());
            case 'finish':
                return $this->landing->activate(self::licenseIdInHand());
            case 'plan':
                return self::goToPlan($request->licenseId());
            case 'checkout':
                return $this->checkout->open($request);
            case Door::STEP:
                return (new Door())->enter($request);
        }

        return ConnectView::page();
    }

    /**
     * The licence the plan screen holds, for its continue form.
     *
     * @return string The licence id, '' when no plan step is in hand.
     */
    private static function licenseIdInHand(): string {

        return (string) (SetupSession::forCurrentUser()->step()['license_id'] ?? '');
    }

    /**
     * Move to the plan screen for a licence.
     *
     * @param string $licenseId The licence to pick a plan for.
     *
     * @return string Where to send the merchant.
     */
    private static function goToPlan(string $licenseId): string {

        SetupSession::forCurrentUser()->goTo('plan', ['license_id' => $licenseId]);

        return ConnectView::page();
    }

    /**
     * Refuse anyone who cannot manage the shop.
     *
     * @return void Dies when refused.
     */
    private function guard(): void {

        if (!current_user_can('manage_woocommerce')) {
            wp_die(esc_html__('Insufficient permissions.', 'fflmonkey-data-feed-for-woocommerce'));
        }
    }

    /**
     * Send the browser on. Typed `void` because the plugin's PHP floor predates `never`.
     *
     * @param string $url Where to.
     *
     * @return never
     */
    private function redirect(string $url): void {

        wp_safe_redirect($url);
        exit;
    }

    /**
     * Send the "Continue with" window to the provider's start on the backend, or back to the form when it cannot start.
     *
     * @param string $url The start address SocialStart checked is on this plugin's backend, or ''.
     *
     * @return never
     */
    private function redirectToProvider(string $url): void {

        if ($url === '') {
            SetupFlash::error(ErrorReference::appendTo(
                __('That sign-in could not start. Try again, or use your email.', 'fflmonkey-data-feed-for-woocommerce'),
                PluginLog::write('warning', 'A "Continue with" sign-in could not start: the provider is not on offer or no connect session could be opened.')
            ));
            $this->redirect(ConnectView::page([SetupScreen::PARAM => 'register']));
        }

        // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- the backend's own origin, checked in SocialStart.
        wp_redirect($url);
        exit;
    }
}
