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
 * Folds the Data Feed page's teardown form into a modal, when the browser can show one.
 */
(function () {
    // Re-run by the actions script after it replaces the panel.
    window.fflmonkeyTeardownEnhance = enhance;

    whenDocumentIsReady(enhance);

    /**
     * How a dialog opens and closes: with the fade (dialog-motion.js), or at once where that is not on the page.
     *
     * @returns {{show: function(HTMLDialogElement): void, close: function(HTMLDialogElement): void}} The two.
     */
    function dialogs() {
        return window.fflmonkeyFeedDialogs || {
            show: function (dialog) {
                dialog.showModal();
            },
            close: function (dialog) {
                dialog.close();
            },
        };
    }

    function whenDocumentIsReady(callback) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', callback);

            return;
        }

        callback();
    }

    // Every early return leaves the inline form working and the trigger and dialog hidden.
    function enhance() {
        var parts = findParts();

        if (!parts || typeof parts.dialog.showModal !== 'function') {
            return;
        }

        // Already enhanced: a second run must not move the form twice or bind twice.
        if (parts.dialog.contains(parts.form)) {
            return;
        }

        moveFormIntoDialog(parts);
        bindDialog(parts);
        gateTeardown();
    }

    function findParts() {
        var parts = {
            dialog: document.getElementById('ffl-teardown-dialog'),
            form: document.getElementById('ffl-teardown-form'),
            inline: document.getElementById('ffl-teardown-inline'),
            openWrapper: document.getElementById('ffl-teardown-open-wrap'),
            openButton: document.getElementById('ffl-teardown-open'),
            cancelButton: document.getElementById('ffl-teardown-cancel')
        };

        for (var name in parts) {
            if (Object.prototype.hasOwnProperty.call(parts, name) && !parts[name]) {
                return null;
            }
        }

        return parts;
    }

    function moveFormIntoDialog(parts) {
        parts.dialog.hidden = false;

        var body = parts.dialog.querySelector('.ffl-teardown-body') || parts.dialog;
        body.appendChild(parts.form);

        parts.inline.hidden = true;
        parts.openWrapper.hidden = false;
        parts.cancelButton.hidden = false;
    }

    function bindDialog(parts) {
        parts.openButton.addEventListener('click', function () {
            openDialog(parts.dialog);
        });

        parts.cancelButton.addEventListener('click', function () {
            dialogs().close(parts.dialog);
        });

        closeOnBackdropClick(parts.dialog);

        // Covers Escape, and an engine that does not restore focus on close.
        parts.dialog.addEventListener('close', function () {
            parts.openButton.focus();
        });
    }

    function openDialog(dialog) {
        dialogs().show(dialog);

        var noticeSlot = dialog.querySelector('[data-ffl-notice]');

        if (noticeSlot) {
            noticeSlot.innerHTML = '';
        }

        var confirmField = document.getElementById('ffl-teardown-confirm');

        if (confirmField) {
            confirmField.value = '';
            confirmField.focus();
        }

        gateTeardown();
    }

    // A click on the backdrop closes the dialog, as Cancel does, only when the press
    // started there too: a drag out of the confirm field must not throw the word away.
    function closeOnBackdropClick(dialog) {
        var pressedOnBackdrop = false;

        dialog.addEventListener('mousedown', function (event) {
            pressedOnBackdrop = event.target === dialog;
        });

        dialog.addEventListener('click', function (event) {
            var isOutside = pressedOnBackdrop && event.target === dialog;
            pressedOnBackdrop = false;

            if (isOutside) {
                dialogs().close(dialog);
            }
        });
    }

    function gateTeardown() {
        if (typeof window.fflmonkeyGateTeardown === 'function') {
            window.fflmonkeyGateTeardown();
        }
    }
})();
