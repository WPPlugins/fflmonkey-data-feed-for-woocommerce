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

/**
 * Create your account: a copy of the backend's connect view, its script in `assets/js/connect.js`.
 */
final class RegisterView {

    /**
     * Create your account (`register.blade.php`); its script is in `assets/js/connect.js`.
     *
     * @param array<string,mixed> $screen What the screen shows, as SetupScreen builds it from the setup API's answers.
     *
     * @return void
     */
    public static function register(array $screen): void {

        $social = (array) ($screen['social'] ?? []);

        ConnectView::open(['wide' => $social !== []]);
        ?>
    <div class="card card--sections">
        <?php AccountCardViews::head(__('Create your account', 'fflmonkey-data-feed-for-woocommerce'), __('Have an account?', 'fflmonkey-data-feed-for-woocommerce'), __('Sign in', 'fflmonkey-data-feed-for-woocommerce'), ConnectView::page([SetupScreen::PARAM => 'login'])); ?>
        <div class="sections<?php echo $social === [] ? ' sections--single' : ''; ?>">
            <div class="section">
                <h2><?php esc_html_e('Your details', 'fflmonkey-data-feed-for-woocommerce'); ?></h2>
                <p class="section__about"><?php esc_html_e('Sign in later with this email and password.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>

                <?php self::errors((array) ($screen['form_errors'] ?? []), (string) $screen['error']); ?>

                <form method="post"
                      action="<?php echo esc_url(ConnectView::postUrl()); ?>"
                      data-register-form>
                    <?php ConnectView::fields('register'); ?>
                    <?php self::fields(self::filled($screen)); ?>
                    <button type="submit" class="button button-primary button-block"><?php esc_html_e('Create account', 'fflmonkey-data-feed-for-woocommerce'); ?></button>
                </form>
            </div>
            <?php if ($social !== []) : ?>
                <?php AccountCardViews::social($social, __('No password to remember.', 'fflmonkey-data-feed-for-woocommerce')); ?>
            <?php endif; ?>
        </div>
        <?php AccountCardViews::foot(__('Questions before you start?', 'fflmonkey-data-feed-for-woocommerce')); ?>
    </div>
        <?php
        ConnectView::close();
    }

    /**
     * What the fields start with: what was typed last time, else the WordPress user and the site's name.
     *
     * @param array<string,mixed> $screen What the screen shows.
     *
     * @return array{first_name:string, last_name:string, business_name:string, email:string, heard_from:string, heard_from_detail:string} The values.
     */
    private static function filled(array $screen): array {

        $old    = (array) ($screen['old'] ?? []);
        $person = (array) ($screen['person'] ?? []);

        return [
            'first_name'        => (string) ($old['first_name'] ?? ($person['first_name'] ?? '')),
            'last_name'         => (string) ($old['last_name'] ?? ($person['last_name'] ?? '')),
            'business_name'     => (string) ($old['business_name'] ?? $screen['website_name']),
            'email'             => (string) ($old['email'] ?? ($person['email'] ?? '')),
            'heard_from'        => (string) ($old['heard_from'] ?? ''),
            'heard_from_detail' => (string) ($old['heard_from_detail'] ?? ''),
        ];
    }

    /**
     * The refusal: each field's message from the last try, or one error.
     *
     * @param array<int,mixed> $formErrors The messages by field, as the setup API answered.
     * @param string $error A single error, or an empty string.
     *
     * @return void
     */
    private static function errors(array $formErrors, string $error): void {

        ?>
                <?php if ($formErrors !== []) : ?>
                    <div class="notice notice-error inline">
                        <p><?php esc_html_e('Please fix the following:', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
                        <ul>
                            <?php foreach ($formErrors as $message) : ?>
                                <li><?php echo esc_html((string) $message); ?></li>
                            <?php endforeach; ?>
                        </ul>
                    </div>
                <?php elseif ($error !== '') : ?>
                    <div class="notice notice-error inline"><p><?php echo esc_html($error); ?></p></div>
                <?php endif; ?>
        <?php
    }

    /**
     * The fields: first and last name, business name, email, password and its confirmation, and the terms box.
     *
     * @param array{first_name:string, last_name:string, business_name:string, email:string, heard_from:string, heard_from_detail:string} $values What each field starts with.
     *
     * @return void
     */
    private static function fields(array $values): void {

        ?>
                    <div class="field-pair">
                        <?php self::textField('first_name', __('First name', 'fflmonkey-data-feed-for-woocommerce'), 'given-name', $values['first_name']); ?>
                        <?php self::textField('last_name', __('Last name', 'fflmonkey-data-feed-for-woocommerce'), 'family-name', $values['last_name']); ?>
                    </div>
                    <?php self::textField('business_name', __('Business name', 'fflmonkey-data-feed-for-woocommerce'), 'organization', $values['business_name']); ?>
                    <div class="field">
                        <label for="email"><?php esc_html_e('Work email', 'fflmonkey-data-feed-for-woocommerce'); ?></label>
                        <input id="email" name="email" type="email" required autocomplete="email"
                               aria-describedby="email-error"
                               value="<?php echo esc_attr($values['email']); ?>">
                        <p class="field-error" id="email-error" hidden></p>
                    </div>
                    <?php self::passwords(); ?>
                    <?php self::heardFrom($values['heard_from'], $values['heard_from_detail']); ?>
                    <div class="field">
                        <label class="check">
                            <input id="terms" name="terms" type="checkbox" value="1" required
                                   aria-describedby="terms-error">
                            <span><?php self::termsSentence(); ?></span>
                        </label>
                        <p class="field-error" id="terms-error" hidden></p>
                    </div>
        <?php
    }

    /**
     * The optional "How did you find FFL Monkey?", with a box for the words shown only for Other.
     *
     * @param string $answer The answer chosen last time, or ''.
     * @param string $detail The words typed last time, or ''.
     *
     * @return void
     */
    private static function heardFrom(string $answer, string $detail): void {

        ?>
                    <div class="field">
                        <label for="heard_from"><?php esc_html_e('How did you find FFL Monkey?', 'fflmonkey-data-feed-for-woocommerce'); ?> <span class="optional"><?php esc_html_e('Optional', 'fflmonkey-data-feed-for-woocommerce'); ?></span></label>
                        <select id="heard_from" name="heard_from" data-ffl-heard-from>
                            <option value=""><?php esc_html_e('Choose one', 'fflmonkey-data-feed-for-woocommerce'); ?></option>
                            <?php foreach (HeardFromAnswers::labels() as $value => $label) : ?>
                                <option value="<?php echo esc_attr($value); ?>"<?php selected($answer, $value); ?>><?php echo esc_html($label); ?></option>
                            <?php endforeach; ?>
                        </select>
                        <div class="heard-from-other" data-ffl-heard-from-other<?php if ($answer !== 'other') : ?> hidden<?php endif; ?>>
                            <label for="heard_from_detail" class="screen-reader-text"><?php esc_html_e('Where did you find us?', 'fflmonkey-data-feed-for-woocommerce'); ?></label>
                            <input id="heard_from_detail" name="heard_from_detail" type="text" maxlength="120"
                                   placeholder="<?php esc_attr_e('Where? A Facebook group, a show, a magazine', 'fflmonkey-data-feed-for-woocommerce'); ?>"
                                   value="<?php echo esc_attr($detail); ?>">
                        </div>
                    </div>
        <?php
    }

    /**
     * One required text field with its error slot.
     *
     * @param string $name The field's name and id.
     * @param string $label Its label.
     * @param string $autocomplete Its autocomplete token.
     * @param string $value What it starts with.
     *
     * @return void
     */
    private static function textField(string $name, string $label, string $autocomplete, string $value): void {

        ?>
                        <div class="field">
                            <label for="<?php echo esc_attr($name); ?>"><?php echo esc_html($label); ?></label>
                            <input id="<?php echo esc_attr($name); ?>" name="<?php echo esc_attr($name); ?>" type="text" required
                                   autocomplete="<?php echo esc_attr($autocomplete); ?>"
                                   aria-describedby="<?php echo esc_attr($name); ?>-error"
                                   value="<?php echo esc_attr($value); ?>">
                            <p class="field-error" id="<?php echo esc_attr($name); ?>-error" hidden></p>
                        </div>
        <?php
    }

    /**
     * The password and its confirmation, each input alone in the wrapper its reveal button sits in.
     *
     * @return void
     */
    private static function passwords(): void {

        ?>
                    <div class="field">
                        <label for="password"><?php esc_html_e('Password', 'fflmonkey-data-feed-for-woocommerce'); ?></label>
                        <div class="password-input">
                            <input id="password" name="password" type="password" required
                                   autocomplete="new-password" minlength="8"
                                   aria-describedby="password-hint password-error">
                        </div>
                        <p class="hint" id="password-hint"><?php esc_html_e('At least 8 characters.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
                        <p class="field-error" id="password-error" hidden></p>
                    </div>
                    <div class="field">
                        <label for="password_confirmation"><?php esc_html_e('Confirm password', 'fflmonkey-data-feed-for-woocommerce'); ?></label>
                        <div class="password-input">
                            <input id="password_confirmation" name="password_confirmation" type="password"
                                   required autocomplete="new-password"
                                   aria-describedby="password_confirmation-error">
                        </div>
                        <p class="field-error" id="password_confirmation-error" hidden></p>
                    </div>
        <?php
    }

    /**
     * "I agree to the Terms of Sale and Services and the Privacy Policy.", each linked.
     *
     * @return void
     */
    private static function termsSentence(): void {

        printf(
            /* translators: 1: the Terms of Sale and Services, linked; 2: the Privacy Policy, linked. */
            esc_html__('I agree to the %1$s and the %2$s.', 'fflmonkey-data-feed-for-woocommerce'),
            '<a href="https://fflmonkey.com/legal/terms" target="_blank" rel="noopener">' . esc_html__('Terms of Sale and Services', 'fflmonkey-data-feed-for-woocommerce') . '</a>',
            '<a href="https://fflmonkey.com/legal/privacy" target="_blank" rel="noopener">' . esc_html__('Privacy Policy', 'fflmonkey-data-feed-for-woocommerce') . '</a>'
        );
    }
}
