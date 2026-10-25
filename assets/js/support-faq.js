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
 * @author    FFL Monkey <support@fflmonkey.com>
 * @copyright 2026 FFL Monkey
 * @license   https://www.gnu.org/licenses/gpl-2.0.html GPL-2.0-or-later
 * @link      https://fflmonkey.com
 */

/* The Support page's answers: Read the answers shows them and opens the first, Back to top returns to the cards. */
(function () {
    'use strict';

    /**
     * How a scroll moves: smooth, unless the merchant asked for less motion.
     *
     * @returns {ScrollBehavior} The behaviour.
     */
    function scrollBehavior() {
        var prefersLessMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        return prefersLessMotion ? 'auto' : 'smooth';
    }

    /**
     * Shows the answers, opens the first question, scrolls to it and focuses it.
     *
     * @param {HTMLElement} answers The answers' section.
     * @returns {void}
     */
    function openAnswers(answers) {
        var first = answers.querySelector('details');

        answers.hidden = false;

        if (first) {
            first.open = true;
        }

        answers.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });

        if (first) {
            first.querySelector('summary').focus({ preventScroll: true });
        }
    }

    /**
     * Scrolls back to the top and returns focus to the button that opened the answers.
     *
     * @returns {void}
     */
    function backToTop() {
        var opener = document.querySelector('.ffl-support-faq-open');

        window.scrollTo({ top: 0, behavior: scrollBehavior() });

        if (opener) {
            opener.focus({ preventScroll: true });
        }
    }

    /**
     * Handles a click on Read the answers or Back to top.
     *
     * @param {MouseEvent} event The click.
     * @returns {void}
     */
    function onClick(event) {
        var answers = document.getElementById('ffl-support-faq');

        if (!answers || !(event.target instanceof Element)) {
            return;
        }

        if (event.target.closest('.ffl-support-faq-open')) {
            event.preventDefault();
            openAnswers(answers);

            return;
        }

        if (event.target.closest('.ffl-support-faq-top')) {
            event.preventDefault();
            backToTop();
        }
    }

    document.addEventListener('click', onClick);
})();
