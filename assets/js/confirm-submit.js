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

  var SVG = 'http://www.w3.org/2000/svg';

  /* Line icons by name, as their paths. */
  var ICON_PATHS = {
    alert: ['m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3', 'M12 9v4', 'M12 17h.01'],
    close: ['M18 6 6 18', 'm6 6 12 12']
  };

  /**
   * A line icon, hidden from screen readers.
   *
   * @param {string} name The icon's name in ICON_PATHS.
   * @returns {SVGSVGElement} The icon.
   */
  function icon(name) {
    var svg = document.createElementNS(SVG, 'svg');

    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    ICON_PATHS[name].forEach(function (pathData) {
      var path = document.createElementNS(SVG, 'path');

      path.setAttribute('d', pathData);
      svg.appendChild(path);
    });

    return svg;
  }

  /**
   * The window's frame: the close cross, the tone icon beside the title and text, and the answers in a band at the foot.
   *
   * @param {HTMLDialogElement} dialog The window.
   * @param {string} toneIcon The tone icon's name.
   * @param {HTMLElement} title The title.
   * @param {HTMLElement} text The text.
   * @param {HTMLElement} actions The answers.
   * @param {string} closeLabel What the close cross does, in words, shown on hover. The cross is left out of the keyboard order and screen readers: Keep does the same.
   * @returns {void}
   */
  function frame(dialog, toneIcon, title, text, actions, closeLabel) {
    var close = element('button', 'ffl-confirm__close', null);
    var top = element('div', 'ffl-confirm__top', null);
    var tone = element('span', 'ffl-confirm__tone', null);
    var words = element('div', 'ffl-confirm__words', null);

    close.type = 'button';
    close.tabIndex = -1;
    close.title = closeLabel;
    close.setAttribute('aria-hidden', 'true');
    close.appendChild(icon('close'));
    close.addEventListener('click', function () {
      dialogs().close(dialog);
    });
    tone.setAttribute('aria-hidden', 'true');
    tone.appendChild(icon(toneIcon));
    words.append(title, text);
    top.append(tone, words);
    // The cross goes last, so the window opens with focus on the first answer, never on the cross.
    dialog.append(top, actions, close);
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
      dialogs().close(dialog);
    });
    go.addEventListener('click', function () {
      dialogs().close(dialog);
      post(form);
    });
    dialog.addEventListener('close', function () {
      dialog.remove();
    });
    actions.append(keep, go);
    frame(dialog, 'alert', title, text, actions, keep.textContent);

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
    dialogs().show(dialog);
  }, true);
}());
