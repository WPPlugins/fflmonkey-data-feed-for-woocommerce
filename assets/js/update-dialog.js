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

/* Opens the plugin's update dialog, which PHP printed closed, once the page is ready; its x closes it until the next visit. What's new
   opens WordPress's details window, which a modal dialog would cover, so the dialog steps aside and comes back when that window closes. */
(function () {
  'use strict';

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

  /**
   * Runs a callback once the document has loaded.
   *
   * @param {function(): void} callback What to run.
   * @returns {void}
   */
  function whenDocumentIsReady(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);

      return;
    }

    callback();
  }

  /**
   * Lets What's new open WordPress's details window over the page: the dialog closes, and opens again once the window closes.
   *
   * @param {HTMLDialogElement} dialog The dialog.
   * @returns {void}
   */
  function stepAsideForDetails(dialog) {
    var whatsNew = dialog.querySelector('[data-fflmonkey-whats-new]');

    if (!whatsNew || !window.jQuery) {
      return;
    }

    var isAwaitingDetails = false;

    whatsNew.addEventListener('click', function () {
      isAwaitingDetails = true;
      dialog.close();
    });

    window.jQuery(document.body).on('thickbox:removed', function () {
      if (!isAwaitingDetails) {
        return;
      }

      isAwaitingDetails = false;
      dialogs().show(dialog);
    });
  }

  /**
   * Opens the dialog and wires its x and its What's new.
   *
   * @returns {void}
   */
  function open() {
    var dialog = document.querySelector('[data-fflmonkey-update-dialog]');

    if (!dialog || typeof dialog.showModal !== 'function') {
      return;
    }

    var closeButton = dialog.querySelector('[data-fflmonkey-update-close]');

    if (closeButton) {
      closeButton.addEventListener('click', function () {
        dialogs().close(dialog);
      });
    }

    stepAsideForDetails(dialog);
    dialogs().show(dialog);
  }

  whenDocumentIsReady(open);
}());
