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
 * The order's sourcing box: loads it over admin-ajax, opens one item's distributors at a time, prices another distributor or the cheapest way again, and reloads it on Refresh.
 */
(function () {
    var settings = window.fflmonkeyFeedSourcing;

    if (!settings || !window.FormData || !window.fetch) {
        return;
    }

    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    loadAll();

    /**
     * Loads every box on the page with the cheapest way.
     *
     * @returns {void}
     */
    function loadAll() {
        var panels = document.querySelectorAll('[data-fflmonkey-sourcing]');

        for (var index = 0; index < panels.length; index++) {
            load(panels[index], {});
        }
    }

    /**
     * Opens or closes an item, goes back to the cheapest way, or quotes again.
     *
     * @param {MouseEvent} event The click.
     * @returns {void}
     */
    function onClick(event) {
        var target = event.target && event.target.closest ? event.target : null;
        var panel = target ? target.closest('[data-fflmonkey-sourcing]') : null;

        if (!panel) {
            return;
        }

        var toggle = target.closest('[data-fflmonkey-sourcing-toggle]');

        if (toggle) {
            event.preventDefault();
            openLine(panel, toggle.getAttribute('aria-expanded') === 'true' ? '' : toggle.getAttribute('data-fflmonkey-sourcing-toggle'));

            return;
        }

        if (target.closest('[data-fflmonkey-sourcing-cheapest]')) {
            event.preventDefault();
            load(panel, {});

            return;
        }

        var refresh = target.closest('[data-fflmonkey-sourcing-refresh]');

        if (refresh) {
            event.preventDefault();
            showQuoting(refresh);
            load(panel, lastPins(panel));
        }
    }

    /**
     * Prices the order with the distributor just chosen for a line, every other line kept with its own.
     *
     * @param {Event} event The change.
     * @returns {void}
     */
    function onChange(event) {
        var input = event.target;
        var line = input && input.closest ? input.closest('[data-fflmonkey-sourcing-line]') : null;
        var panel = line ? line.closest('[data-fflmonkey-sourcing]') : null;

        if (!panel || input.type !== 'radio') {
            return;
        }

        load(panel, chosenPins(panel));
    }

    /**
     * Shows one item's distributors, or none.
     *
     * @param {HTMLElement} panel The box.
     * @param {string|null} key The line key to open, or empty to close them all.
     * @returns {void}
     */
    function openLine(panel, key) {
        var toggles = panel.querySelectorAll('[data-fflmonkey-sourcing-toggle]');

        for (var index = 0; index < toggles.length; index++) {
            var lineKey = toggles[index].getAttribute('data-fflmonkey-sourcing-toggle');
            var options = panel.querySelector('[data-fflmonkey-sourcing-line="' + cssEscape(lineKey) + '"]');
            var isOpen = lineKey === key;

            toggles[index].setAttribute('aria-expanded', isOpen ? 'true' : 'false');

            if (options) {
                options.hidden = !isOpen;
            }
        }

        panel.setAttribute('data-fflmonkey-sourcing-open', key || '');
    }

    /**
     * The distributor checked for each line that has a list.
     *
     * @param {HTMLElement} panel The box.
     * @returns {Object<string, string>} The distributor's slug, by line key.
     */
    function chosenPins(panel) {
        var pins = {};
        var lines = panel.querySelectorAll('[data-fflmonkey-sourcing-line]');

        for (var index = 0; index < lines.length; index++) {
            var checked = lines[index].querySelector('input[type="radio"]:checked');

            if (checked) {
                pins[lines[index].getAttribute('data-fflmonkey-sourcing-line')] = checked.value;
            }
        }

        return pins;
    }

    /**
     * The pins the box was last asked with, so Refresh and Try again keep the shop manager's choice.
     *
     * @param {HTMLElement} panel The box.
     * @returns {Object<string, string>} The distributor's slug, by line key.
     */
    function lastPins(panel) {
        try {
            return JSON.parse(panel.getAttribute('data-fflmonkey-sourcing-pins') || '{}') || {};
        } catch (error) {
            return {};
        }
    }

    /**
     * Asks admin-ajax for the box and swaps it in, keeping the open item and "How it ships" as they were.
     *
     * @param {HTMLElement} panel The box.
     * @param {Object<string, string>} pins The distributor's slug chosen for each line; empty for the cheapest way.
     * @returns {void}
     */
    function load(panel, pins) {
        var ships = panel.querySelector('[data-fflmonkey-sourcing-ships]');
        var view = { open: panel.getAttribute('data-fflmonkey-sourcing-open') || '', isShipsOpen: Boolean(ships && ships.open), total: totalText(panel) };

        panel.setAttribute('data-fflmonkey-sourcing-pins', JSON.stringify(pins));
        setBusy(panel, true);

        if (view.total === null) {
            showStatus(panel, settings.loadingText, false);
        }

        window.fetch(settings.ajaxUrl, { method: 'POST', credentials: 'same-origin', body: requestBody(panel, pins) })
            .then(function (response) {
                return response.json();
            })
            .then(function (answer) {
                if (answer && answer.success && answer.data && typeof answer.data.html === 'string') {
                    // Markup the server rendered from its templates, every value escaped there.
                    panel.innerHTML = answer.data.html;
                    restore(panel, view);

                    return;
                }

                showStatus(panel, (answer && answer.data && answer.data.message) || settings.failedText, true);
            })
            .catch(function () {
                showStatus(panel, settings.failedText, true);
            })
            .then(function () {
                setBusy(panel, false);
            });
    }

    /**
     * The form admin-ajax is posted.
     *
     * @param {HTMLElement} panel The box.
     * @param {Object<string, string>} pins The distributor's slug chosen for each line.
     * @returns {FormData} The form.
     */
    function requestBody(panel, pins) {
        var body = new FormData();

        body.append('action', settings.action);
        body.append('_ajax_nonce', settings.nonce);
        body.append('order_id', panel.getAttribute('data-order-id') || '');

        Object.keys(pins).forEach(function (key) {
            body.append('pins[' + key + ']', pins[key]);
        });

        return body;
    }

    /**
     * Opens again what was open, and flashes the total when it changed.
     *
     * @param {HTMLElement} panel The box, just swapped.
     * @param {{open: string, isShipsOpen: boolean, total: string|null}} view What was open and the total before.
     * @returns {void}
     */
    function restore(panel, view) {
        var ships = panel.querySelector('[data-fflmonkey-sourcing-ships]');
        var total = panel.querySelector('[data-fflmonkey-sourcing-total]');

        openLine(panel, view.open);

        if (ships) {
            ships.open = view.isShipsOpen;
        }

        if (total && view.total !== null && total.textContent !== view.total) {
            total.classList.add('flash');
        }
    }

    /**
     * The total the box shows now.
     *
     * @param {HTMLElement} panel The box.
     * @returns {string|null} The total's text, or null when the box has none.
     */
    function totalText(panel) {
        var total = panel.querySelector('[data-fflmonkey-sourcing-total]');

        return total ? total.textContent : null;
    }

    /**
     * Marks the box busy and stops a second choice while one is priced.
     *
     * @param {HTMLElement} panel The box.
     * @param {boolean} isBusy Whether a request is on its way.
     * @returns {void}
     */
    function setBusy(panel, isBusy) {
        var radios = panel.querySelectorAll('[data-fflmonkey-sourcing-line] input[type="radio"]');

        if (isBusy) {
            panel.setAttribute('aria-busy', 'true');
        } else {
            panel.removeAttribute('aria-busy');
        }

        for (var index = 0; index < radios.length; index++) {
            if (isBusy) {
                radios[index].setAttribute('data-fflmonkey-was-disabled', radios[index].disabled ? '1' : '');
                radios[index].disabled = true;
            } else if (radios[index].hasAttribute('data-fflmonkey-was-disabled')) {
                radios[index].disabled = radios[index].getAttribute('data-fflmonkey-was-disabled') === '1';
                radios[index].removeAttribute('data-fflmonkey-was-disabled');
            }
        }
    }

    /**
     * Says Refresh is quoting.
     *
     * @param {HTMLElement} button The Refresh or Try again button.
     * @returns {void}
     */
    function showQuoting(button) {
        if (!button.closest('.quote')) {
            return;
        }

        button.disabled = true;
        button.textContent = settings.quotingText || button.textContent;
    }

    /**
     * Replaces the box with one line of status, and Try again when it failed.
     *
     * @param {HTMLElement} panel The box.
     * @param {string} text What to say.
     * @param {boolean} withRetry Whether to offer Try again.
     * @returns {void}
     */
    function showStatus(panel, text, withRetry) {
        var paragraph = document.createElement('p');

        panel.innerHTML = '';
        paragraph.className = 'fflmonkey-sourcing__status';
        paragraph.textContent = text;
        panel.appendChild(paragraph);

        if (!withRetry) {
            return;
        }

        var holder = document.createElement('p');
        var button = document.createElement('button');

        button.type = 'button';
        button.className = 'button';
        button.setAttribute('data-fflmonkey-sourcing-refresh', '');
        button.textContent = settings.retryLabel;
        holder.appendChild(button);
        panel.appendChild(holder);
    }

    /**
     * A line key made safe inside an attribute selector.
     *
     * @param {string|null} value The key.
     * @returns {string} The escaped key.
     */
    function cssEscape(value) {
        var text = String(value || '');

        return window.CSS && window.CSS.escape ? window.CSS.escape(text) : text.replace(/["\\]/g, '\\$&');
    }
})();
