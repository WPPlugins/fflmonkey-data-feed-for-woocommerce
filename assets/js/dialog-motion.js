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

/* The admin's native dialogs fading in and out, as the merchant screens' do: the backdrop fades and the window rises into place over 200 ms, and leaves over 150 ms. At once where the browser cannot animate or less motion is asked for. */
(function () {
  'use strict';

  var OPEN_MS = 200;
  var CLOSE_MS = 150;
  var WINDOW_HIDDEN = { opacity: 0, transform: 'translateY(12px) scale(0.98)' };
  var WINDOW_SHOWN = { opacity: 1, transform: 'none' };
  var BACKDROP_HIDDEN = { opacity: 0 };
  var BACKDROP_SHOWN = { opacity: 1 };

  /** The dialogs fading out, with their animations. */
  var fading = new WeakMap();

  /** The dialogs whose Escape already fades them out. */
  var escapeFades = new WeakSet();

  /**
   * Whether a dialog can fade: the browser has the Web Animations API and the person has not asked for less motion.
   *
   * @param {HTMLDialogElement} dialog The dialog.
   * @returns {boolean} True when it may fade.
   */
  function canAnimate(dialog) {
    if (typeof dialog.animate !== 'function') {
      return false;
    }

    return !(typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /**
   * Plays keyframes on a dialog or its backdrop.
   *
   * @param {HTMLDialogElement} dialog The dialog.
   * @param {Keyframe[]} keyframes From and to.
   * @param {KeyframeAnimationOptions} timing The duration, the easing and how the end holds.
   * @param {string|null} pseudoElement '::backdrop' for the backdrop, null for the window.
   * @returns {Animation|null} The animation, or null where none could start.
   */
  function play(dialog, keyframes, timing, pseudoElement) {
    try {
      return dialog.animate(keyframes, pseudoElement ? Object.assign({ pseudoElement: pseudoElement }, timing) : timing);
    } catch (error) {
      return null;
    }
  }

  /**
   * Turns a dialog's Escape into the same fade as its other ways out, once per dialog.
   *
   * @param {HTMLDialogElement} dialog The dialog.
   * @returns {void}
   */
  function fadeOnEscape(dialog) {
    if (escapeFades.has(dialog)) {
      return;
    }

    escapeFades.add(dialog);
    dialog.addEventListener('cancel', function (event) {
      if (event.defaultPrevented) {
        return;
      }

      event.preventDefault();
      close(dialog);
    });
  }

  /**
   * Opens a dialog as a modal and fades it in; one fading out stays open instead.
   *
   * @param {HTMLDialogElement} dialog The dialog.
   * @returns {void}
   */
  function show(dialog) {
    var fade = fading.get(dialog);

    if (fade) {
      fading.delete(dialog);
      dialog.style.removeProperty('pointer-events');
      fade.forEach(function (animation) {
        animation.cancel();
      });
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    fadeOnEscape(dialog);

    if (!canAnimate(dialog)) {
      return;
    }

    var timing = { duration: OPEN_MS, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' };

    play(dialog, [BACKDROP_HIDDEN, BACKDROP_SHOWN], timing, '::backdrop');
    play(dialog, [WINDOW_HIDDEN, WINDOW_SHOWN], timing, null);
  }

  /**
   * Fades a dialog out, taking no clicks, and closes it once the fade ends: at once where it cannot fade. Its close event comes after the fade.
   *
   * @param {HTMLDialogElement|null} dialog The dialog.
   * @returns {void}
   */
  function close(dialog) {
    if (!dialog || !dialog.open || fading.has(dialog)) {
      return;
    }

    if (!canAnimate(dialog)) {
      dialog.close();

      return;
    }

    var timing = { duration: CLOSE_MS, easing: 'ease-in', fill: 'forwards' };
    var animations = [
      play(dialog, [BACKDROP_SHOWN, BACKDROP_HIDDEN], timing, '::backdrop'),
      play(dialog, [WINDOW_SHOWN, WINDOW_HIDDEN], timing, null),
    ].filter(Boolean);

    fading.set(dialog, animations);
    dialog.style.pointerEvents = 'none';

    Promise.all(animations.map(function (animation) {
      return animation.finished.catch(function () {
        return undefined;
      });
    })).then(function () {
      if (fading.get(dialog) !== animations) {
        return;
      }

      fading.delete(dialog);
      dialog.style.removeProperty('pointer-events');

      if (dialog.open) {
        dialog.close();
      }

      animations.forEach(function (animation) {
        animation.cancel();
      });
    });
  }

  window.fflmonkeyFeedDialogs = { show: show, close: close };
}());
