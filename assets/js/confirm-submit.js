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

/* Asks before a form carrying data-ffl-confirm-title posts, in a window with the form's own words: Keep, and the action. A
   form the merchant screens hold in one of their slots is asked about by the screens instead. */
(function () {
  'use strict';

  var TITLE = 'data-ffl-confirm-title';

  /**
   * Makes an element with a class and, when given, its text.
   *
   * @param {string} tag The element's tag.
   * @param {string} className Its class.
   * @param {string|null} text Its text.
   * @returns {HTMLElement} The element.
   */
  function element(tag, className, text) {
    var node = document.createElement(tag);

    node.className = className;

    if (text) {
      node.textContent = text;
    }

    return node;
  }

  /**
   * Posts the form the merchant agreed to, marked so the next submit goes through.
   *
   * @param {HTMLFormElement} form The form.
   * @returns {void}
   */
  function post(form) {
    form.setAttribute('data-ffl-confirmed', '1');

    if (typeof form.requestSubmit === 'function') {
      form.requestSubmit();

      return;
    }

    form.removeAttribute('data-ffl-confirmed');
    form.submit();
  }

  /**
   * The window for one form: its title, what the action stops, Keep (in focus) and the action.
   *
   * @param {HTMLFormElement} form The form.
   * @returns {HTMLDialogElement} The window.
   */
  function windowFor(form) {
    var dialog = element('dialog', 'ffl-confirm', null);
    var title = element('h2', 'ffl-confirm__title', form.getAttribute(TITLE));
    var text = element('p', 'ffl-confirm__text', form.getAttribute('data-ffl-confirm-text'));
    var actions = element('div', 'ffl-confirm__actions', null);
    var keep = element('button', 'button ffl-confirm__keep', form.getAttribute('data-ffl-confirm-keep'));
    var go = element('button', 'button ffl-confirm__go', form.getAttribute('data-ffl-confirm-go'));

    title.id = 'ffl-confirm-title';
    dialog.setAttribute('aria-labelledby', title.id);
    keep.type = 'button';
    go.type = 'button';
    keep.addEventListener('click', function () {
      dialog.close();
    });
    go.addEventListener('click', function () {
      dialog.close();
      post(form);
    });
    dialog.addEventListener('close', function () {
      dialog.remove();
    });
    actions.append(keep, go);
    dialog.append(title, text, actions);

    return dialog;
  }

  document.addEventListener('submit', function (event) {
    var form = event.target;

    if (!form || form.nodeName !== 'FORM' || !form.hasAttribute(TITLE) || form.closest('ffl-portal')) {
      return;
    }

    if (form.getAttribute('data-ffl-confirmed') === '1') {
      form.removeAttribute('data-ffl-confirmed');

      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();

    var dialog = windowFor(form);

    document.body.appendChild(dialog);
    dialog.showModal();
  }, true);
}());
