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

/**
 * The FFL Monkey box on a product's edit screen: switches its tabs, and loads its Distributors tab and its log over admin-ajax.
 */
(function () {
    var settings = window.fflmonkeyFeedProductBox;

    /** Each panel the server renders: its holder, the setting naming its action, and its retry, status and Show older. */
    var PANELS = [
        { holder: '[data-fflmonkey-product-sources]', name: 'sources', retry: '[data-fflmonkey-sources-retry]', status: '[data-fflmonkey-sources-status]' },
        { holder: '[data-fflmonkey-product-history]', name: 'history', retry: '[data-fflmonkey-history-retry]', status: '[data-fflmonkey-history-status]', older: '[data-fflmonkey-history-older]' }
    ];

    document.addEventListener('click', function (event) {
        var target = event.target && event.target.closest ? event.target : null;
        var tab = target ? target.closest('[data-fflmonkey-tab]') : null;

        if (tab && tab.closest('[data-fflmonkey-product-box]')) {
            event.preventDefault();
            showTab(tab);

            return;
        }

        PANELS.forEach(function (panel) {
            var retry = target ? target.closest(panel.retry) : null;
            var older = target && panel.older ? target.closest(panel.older) : null;
            var holder = (retry || older) ? (retry || older).closest(panel.holder) : null;

            if (!holder) {
                return;
            }

            event.preventDefault();

            if (older) {
                older.setAttribute('data-label', older.textContent);
                older.disabled = true;
                older.textContent = panelSettings(panel).loadingText || older.textContent;
            }

            load(panel, holder, older ? pagesOf(holder) + 1 : Math.max(pagesOf(holder), 1));
        });
    });

    loadPending();

    /**
     * Opens one tab's panel and closes the others in the same box.
     *
     * @param {HTMLElement} tab The tab's link.
     * @returns {void}
     */
    function showTab(tab) {
        var box = tab.closest('[data-fflmonkey-product-box]');
        var name = tab.getAttribute('data-fflmonkey-tab');
        var tabs = box.querySelectorAll('[data-fflmonkey-tab]');
        var panels = box.querySelectorAll('[data-fflmonkey-panel]');
        var index;

        for (index = 0; index < tabs.length; index++) {
            var isOpen = tabs[index] === tab;

            tabs[index].setAttribute('aria-selected', isOpen ? 'true' : 'false');
            tabs[index].parentNode.classList.toggle('active', isOpen);
        }

        for (index = 0; index < panels.length; index++) {
            panels[index].hidden = panels[index].getAttribute('data-fflmonkey-panel') !== name;
        }
    }

    /**
     * Loads every panel still showing what the store had at page load.
     *
     * @returns {void}
     */
    function loadPending() {
        PANELS.forEach(function (panel) {
            var holders = document.querySelectorAll(panel.holder + '[data-pending]');

            for (var index = 0; index < holders.length; index++) {
                load(panel, holders[index], 1);
            }
        });
    }

    /**
     * How many pages a panel shows.
     *
     * @param {HTMLElement} holder The panel.
     * @returns {number} The pages, 0 when it shows none yet.
     */
    function pagesOf(holder) {
        return parseInt(holder.getAttribute('data-pages') || '0', 10) || 0;
    }

    /**
     * A panel's own settings: its action, nonce and words.
     *
     * @param {Object} panel The panel's description.
     * @returns {Object} The settings, empty when the page gave none.
     */
    function panelSettings(panel) {
        return (settings && settings[panel.name]) || {};
    }

    /**
     * Asks for a panel and swaps in the markup the server rendered; on failure keeps what it shows and says why.
     *
     * @param {Object} panel The panel's description.
     * @param {HTMLElement} holder The panel.
     * @param {number} pages How many pages to ask for.
     * @returns {void}
     */
    function load(panel, holder, pages) {
        var own = panelSettings(panel);

        if (!settings || !own.action || !window.FormData || !window.fetch) {
            return;
        }

        var body = new FormData();

        body.append('action', own.action);
        body.append('_ajax_nonce', own.nonce);
        body.append('post_id', holder.getAttribute('data-post-id') || '');
        body.append('pages', String(pages));
        holder.setAttribute('aria-busy', 'true');

        window.fetch(settings.ajaxUrl, { method: 'POST', credentials: 'same-origin', body: body })
            .then(function (response) {
                return response.json();
            })
            .then(function (answer) {
                if (answer && answer.success && answer.data && typeof answer.data.html === 'string') {
                    // Markup the server rendered from its templates, every value escaped there.
                    holder.outerHTML = answer.data.html;

                    return;
                }

                showFailure(panel, holder, (answer && answer.data && answer.data.message) || own.failedText);
            })
            .catch(function () {
                showFailure(panel, holder, own.failedText);
            });
    }

    /**
     * Says the backend did not answer, keeps what the panel shows, and offers to ask again or show older once more.
     *
     * @param {Object} panel The panel's description.
     * @param {HTMLElement} holder The panel.
     * @param {string} text What to say.
     * @returns {void}
     */
    function showFailure(panel, holder, text) {
        var status = holder.querySelector(panel.status);
        var retry = holder.querySelector(panel.retry);
        var older = panel.older ? holder.querySelector(panel.older) : null;

        holder.removeAttribute('aria-busy');

        if (status) {
            status.textContent = text;
            status.hidden = false;
        }

        if (retry) {
            retry.hidden = false;
        }

        if (older) {
            older.disabled = false;
            older.textContent = older.getAttribute('data-label') || older.textContent;
        }
    }
})();
