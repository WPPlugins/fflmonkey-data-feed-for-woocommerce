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
 * The Data Feed page's connection forms, submitted over AJAX so the page does not reload.
 */
(function () {
    var settings = window.fflmonkeyFeedActions;

    if (!settings || !window.FormData || !window.fetch) {
        return;
    }

    var CONFIRM_FIELD_ID = 'ffl-teardown-confirm';
    var CONFIRMATION = 'REMOVE';

    window.fflmonkeyGateTeardown = gateTeardown;

    // On the document, not the forms: the teardown form moves into a dialog, and a
    // successful action replaces the whole panel, nodes and listeners together.
    document.addEventListener('input', function (event) {
        if (event.target && event.target.id === CONFIRM_FIELD_ID) {
            gateTeardown();
        }
    });

    document.addEventListener('submit', function (event) {
        var form = event.target;

        if (!isConnectionForm(form)) {
            return;
        }

        event.preventDefault();
        submitForm(form);
    });

    function isConnectionForm(form) {
        if (!form || form.nodeName !== 'FORM') {
            return false;
        }

        var action = form.querySelector('input[name="action"]');

        return !!action && action.value === settings.actionName;
    }

    function groupKeyOf(form) {
        var group = form.closest('[data-ffl-actions]');

        return group && group.getAttribute('data-ffl-group');
    }

    // The nearest place a message belongs: the open dialog, the pressed form's own
    // group (found by its key, which survives the panel being replaced), the page.
    function noticeHost(form, groupKey) {
        var openDialog = document.querySelector('dialog[open]');

        if (openDialog) {
            return openDialog.querySelector('[data-ffl-notice]');
        }

        var group = (form && form.closest('[data-ffl-actions]'))
            || (groupKey && document.querySelector('[data-ffl-actions][data-ffl-group="' + groupKey + '"]'));

        return (group && group.querySelector('[data-ffl-notice]'))
            || document.getElementById(settings.noticeId);
    }

    function showNotice(host, text, kind) {
        if (!host) {
            return;
        }

        host.innerHTML = '';

        if (!text) {
            return;
        }

        var box = document.createElement('div');
        box.className = 'notice notice-' + kind + ' is-dismissible';

        var paragraph = document.createElement('p');
        paragraph.textContent = text;
        box.appendChild(paragraph);

        host.appendChild(box);
        announce(text);
    }

    function announce(text) {
        if (window.wp && wp.a11y && typeof wp.a11y.speak === 'function') {
            wp.a11y.speak(text);
        }
    }

    function setBusy(form, isBusy) {
        var buttons = form.querySelectorAll('button, input[type="submit"]');

        for (var index = 0; index < buttons.length; index++) {
            setButtonBusy(buttons[index], isBusy);
        }

        showSpinner(form, isBusy);
    }

    function setButtonBusy(button, isBusy) {
        // The teardown's gate owns its own submit button.
        if (!isBusy && button.getAttribute('data-ffl-gated') === '1') {
            button.disabled = true;
        } else {
            button.disabled = isBusy;
        }

        if (button.type !== 'submit') {
            return;
        }

        if (isBusy) {
            if (button.getAttribute('data-ffl-label') === null) {
                button.setAttribute('data-ffl-label', button.textContent);
            }

            button.textContent = settings.busyLabel;

            return;
        }

        if (button.getAttribute('data-ffl-label') !== null) {
            button.textContent = button.getAttribute('data-ffl-label');
            button.removeAttribute('data-ffl-label');
        }
    }

    function showSpinner(form, isBusy) {
        var spinner = form.querySelector('.spinner');

        if (!spinner && isBusy) {
            spinner = document.createElement('span');
            spinner.className = 'spinner';
            spinner.style.float = 'none';
            spinner.style.verticalAlign = 'middle';
            form.appendChild(spinner);
        }

        if (spinner) {
            spinner.classList.toggle('is-active', !!isBusy);
        }
    }

    function readAnswer(response) {
        if (!response.ok) {
            throw new Error(String(response.status));
        }

        return response.json();
    }

    function submitForm(form) {
        setBusy(form, true);

        // Captured while the form is still attached: a successful action replaces the panel it lives in.
        var groupKey = groupKeyOf(form);

        showNotice(noticeHost(form, groupKey), '', 'info');

        window.fetch(settings.ajaxUrl, {
            method: 'POST',
            body: new window.FormData(form),
            credentials: 'same-origin'
        }).then(readAnswer).then(function (json) {
            applyOutcome(form, groupKey, json);
        }).catch(function () {
            // The form stays as it was, submittable again; it is never resubmitted by itself.
            showNotice(noticeHost(form, groupKey), settings.failedMessage, 'error');
            setBusy(form, false);
        });
    }

    function applyOutcome(form, groupKey, json) {
        if (!json || !json.success || !json.data) {
            throw new Error('unexpected response');
        }

        var data = json.data;

        showNotice(noticeHost(form, groupKey), data.notice || '', data.kind || 'info');

        if (data.reload) {
            window.location.reload();

            return;
        }

        // Nothing happened and a dialog is open: keep the dialog and its message.
        if (data.applied === false && document.querySelector('dialog[open]')) {
            setBusy(form, false);
            gateTeardown();

            return;
        }

        if (!data.panel) {
            setBusy(form, false);

            return;
        }

        replacePanel(data, groupKey);
    }

    function replacePanel(data, groupKey) {
        var panel = document.getElementById(settings.panelId);

        if (!panel) {
            return;
        }

        panel.outerHTML = data.panel;

        // The fresh markup carries the same group key, so the notice lands in the new box.
        showNotice(noticeHost(null, groupKey), data.notice || '', data.kind || 'info');

        if (typeof window.fflmonkeyTeardownEnhance === 'function') {
            window.fflmonkeyTeardownEnhance();
        }

        gateTeardown();
    }

    // Mutes the destructive button until the box holds the word the server accepts,
    // compared the way the server compares it.
    function gateTeardown() {
        var field = document.getElementById(CONFIRM_FIELD_ID);

        if (!field || !field.form) {
            return;
        }

        var submit = field.form.querySelector('button[type="submit"]');

        if (!submit) {
            return;
        }

        submit.setAttribute('data-ffl-gated', '1');
        submit.disabled = field.value.trim().toUpperCase() !== CONFIRMATION;

        if (submit.disabled) {
            explainGate(submit);

            return;
        }

        clearGate(submit);
    }

    function explainGate(submit) {
        if (settings.gatedHint) {
            submit.setAttribute('title', settings.gatedHint);
        }

        submit.setAttribute('aria-describedby', 'ffl-teardown-confirm-label');
    }

    function clearGate(submit) {
        submit.removeAttribute('title');
        submit.removeAttribute('aria-describedby');
        submit.removeAttribute('data-ffl-gated');
    }
})();
