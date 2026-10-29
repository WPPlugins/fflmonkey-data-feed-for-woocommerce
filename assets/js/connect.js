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
 * The create-account form: inline checks, the password reveal, and the post answered as JSON.
 */
(function () {
    'use strict';

    var form = document.querySelector('[data-register-form]');

    if (!form || !window.fetch) {
        return;
    }

    form.noValidate = true;

    var MINIMUM_PASSWORD_LENGTH = 8;
    var SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
    var messages = (window.fflmonkeyFeedConnect && window.fflmonkeyFeedConnect.messages) || {};

    var fields = {
        first_name: form.querySelector('#first_name'),
        last_name: form.querySelector('#last_name'),
        business_name: form.querySelector('#business_name'),
        email: form.querySelector('#email'),
        password: form.querySelector('#password'),
        password_confirmation: form.querySelector('#password_confirmation'),
        terms: form.querySelector('#terms')
    };
    var submitButton = form.querySelector('button[type=submit]');

    var rules = {
        first_name: function (value) {
            return textRule(value, 120, 'firstNameRequired', 'firstNameTooLong');
        },
        last_name: function (value) {
            return textRule(value, 120, 'lastNameRequired', 'lastNameTooLong');
        },
        business_name: function (value) {
            return textRule(value, 255, 'businessNameRequired', 'businessNameTooLong');
        },
        email: function (value) {
            if (value === '') {
                return text('emailRequired');
            }

            if (!/^[^\s@]+@[^\s@]+$/.test(value)) {
                return text('emailInvalid');
            }

            if (value.length > 255) {
                return text('emailTooLong');
            }

            return null;
        },
        password: function (value) {
            if (value === '') {
                return text('passwordRequired');
            }

            if (value.length < MINIMUM_PASSWORD_LENGTH) {
                return text('passwordTooShort').replace('%d', String(MINIMUM_PASSWORD_LENGTH));
            }

            return null;
        },
        password_confirmation: function (value) {
            if (value !== fields.password.value) {
                return text('passwordMismatch');
            }

            return null;
        },
        terms: function (value) {
            return value === '' ? text('termsRequired') : null;
        }
    };

    // A message in the store's language, by its key; the key itself when the page sent none.
    function text(key) {
        return messages[key] || key;
    }

    // A required text field held to a length.
    function textRule(value, maximumLength, requiredKey, tooLongKey) {
        if (value.trim() === '') {
            return text(requiredKey);
        }

        if (value.length > maximumLength) {
            return text(tooLongKey);
        }

        return null;
    }

    // A checkbox's value is fixed; what it says is whether it is ticked.
    function valueOf(input) {
        if (input.type === 'checkbox') {
            return input.checked ? '1' : '';
        }

        return input.value;
    }

    watchFields();
    addPasswordReveals();
    form.addEventListener('submit', onSubmit);

    function setError(name, message) {
        var input = fields[name];
        var slot = document.getElementById(name + '-error');

        if (!input || !slot) {
            return;
        }

        if (message) {
            slot.textContent = message;
            slot.hidden = false;
            input.setAttribute('aria-invalid', 'true');

            return;
        }

        slot.textContent = '';
        slot.hidden = true;
        input.removeAttribute('aria-invalid');
    }

    function validate(name) {
        var input = fields[name];

        if (!input) {
            return true;
        }

        var message = rules[name](valueOf(input));
        setError(name, message);

        return message === null;
    }

    function validateAll() {
        var isValid = true;

        for (var name in fields) {
            if (Object.prototype.hasOwnProperty.call(fields, name) && !validate(name)) {
                isValid = false;
            }
        }

        return isValid;
    }

    // A field is checked once it has been left, and on every keystroke after that.
    function watchFields() {
        Object.keys(fields).forEach(function (name) {
            var input = fields[name];

            if (!input) {
                return;
            }

            if (input.type === 'checkbox') {
                input.addEventListener('change', function () {
                    validate(name);
                });

                return;
            }

            var hasBeenTouched = false;

            input.addEventListener('blur', function () {
                hasBeenTouched = true;
                validate(name);
            });

            input.addEventListener('input', function () {
                if (hasBeenTouched) {
                    validate(name);
                }

                if (name === 'password' && fields.password_confirmation.value !== '') {
                    validate('password_confirmation');
                }
            });
        });
    }

    function svgElement(tagName, attributes) {
        var element = document.createElementNS(SVG_NAMESPACE, tagName);

        Object.keys(attributes).forEach(function (name) {
            element.setAttribute(name, attributes[name]);
        });

        return element;
    }

    function eyeIcon(isCrossedOut) {
        var icon = svgElement('svg', {
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '1.7',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            'aria-hidden': 'true',
            focusable: 'false'
        });

        var paths = isCrossedOut
            ? [
                'M9.9 5.6A9.8 9.8 0 0 1 12 5.4c6.6 0 10.2 6.6 10.2 6.6a18 18 0 0 1-2.5 3.5',
                'M6.3 6.4A17.6 17.6 0 0 0 1.8 12S5.4 18.6 12 18.6a9.7 9.7 0 0 0 4-.8',
                'M10 10a3 3 0 0 0 4.2 4.2',
                'M3 3l18 18'
            ]
            : ['M1.8 12S5.4 5.4 12 5.4 22.2 12 22.2 12 18.6 18.6 12 18.6 1.8 12 1.8 12Z'];

        paths.forEach(function (definition) {
            icon.appendChild(svgElement('path', { d: definition }));
        });

        if (!isCrossedOut) {
            icon.appendChild(svgElement('circle', { cx: '12', cy: '12', r: '3' }));
        }

        return icon;
    }

    function addPasswordReveals() {
        Array.prototype.forEach.call(form.querySelectorAll('.password-input'), addPasswordReveal);
    }

    function addPasswordReveal(wrapper) {
        var input = wrapper.querySelector('input');

        if (!input) {
            return;
        }

        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'reveal';
        button.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-controls', input.id);

        function paint(isShown) {
            button.setAttribute('aria-pressed', isShown ? 'true' : 'false');
            button.setAttribute('aria-label', text(isShown ? 'hidePassword' : 'showPassword'));
            button.innerHTML = '';
            button.appendChild(eyeIcon(isShown));
        }

        paint(false);

        button.addEventListener('click', function () {
            var isShowing = input.type === 'text';
            input.type = isShowing ? 'password' : 'text';
            paint(!isShowing);
        });

        wrapper.appendChild(button);
    }

    function clearServerErrors() {
        var summary = form.parentNode.querySelector('.notice-error');

        if (summary) {
            summary.remove();
        }
    }

    function fail(message) {
        setError('email', message);
    }

    function onSubmit(event) {
        event.preventDefault();

        if (!validateAll()) {
            var firstInvalid = form.querySelector('[aria-invalid="true"]');

            if (firstInvalid) {
                firstInvalid.focus();
            }

            return;
        }

        clearServerErrors();
        submitButton.disabled = true;

        // getAttribute, not form.action: a field named "action" shadows the form's own property.
        window.fetch(form.getAttribute('action'), {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            },
            body: new FormData(form)
        })
            .then(function (response) {
                return response.json().then(function (body) {
                    return { status: response.status, ok: response.ok, body: body };
                });
            })
            .then(onAnswer)
            .catch(function () {
                submitButton.disabled = false;
                fail(text('unreachable'));
            });
    }

    function onAnswer(result) {
        if (result.ok && result.body.redirect) {
            window.location.assign(result.body.redirect);

            return;
        }

        submitButton.disabled = false;

        if (result.status === 422 && result.body.errors) {
            showFieldErrors(result.body.errors);

            return;
        }

        fail(withReference(text('failed'), result.body));
    }

    // A message with the reference the failure was logged under, when the answer named one.
    function withReference(message, body) {
        var reference = body && typeof body.reference === 'string' ? body.reference : '';

        return reference === '' ? message : message + ' ' + text('reference').replace('%s', reference);
    }

    // The backend reports a mismatched confirmation under `password`; here it belongs to the confirmation field.
    function showFieldErrors(errors) {
        var firstInvalidField = null;

        // The backend checks the joined name; its message belongs under the first half.
        if (errors.name && !errors.first_name) {
            errors.first_name = errors.name;
        }

        Object.keys(fields).forEach(function (name) {
            var fieldErrors = errorsFor(name, errors);

            setError(name, fieldErrors ? fieldErrors[0] : null);

            if (fieldErrors && !firstInvalidField) {
                firstInvalidField = fields[name];
            }
        });

        if (firstInvalidField) {
            firstInvalidField.focus();
        }
    }

    function errorsFor(name, errors) {
        var fieldErrors = errors[name];

        if (name === 'password' && fieldErrors) {
            fieldErrors = fieldErrors.filter(function (message) {
                return message.indexOf('confirmation does not match') === -1;
            });

            if (fieldErrors.length === 0) {
                fieldErrors = null;
            }
        }

        if (name === 'password_confirmation' && !fieldErrors && errors.password) {
            fieldErrors = errors.password.filter(function (message) {
                return message.indexOf('confirmation does not match') !== -1;
            });

            if (fieldErrors.length === 0) {
                fieldErrors = null;
            }
        }

        return fieldErrors;
    }
}());

/**
 * The plan screen: choosing a plan updates its figures, the form opens the payment tab, and this page polls until the store is entitled.
 */
(function () {
    var settings = window.fflmonkeyFeedConnect;
    var picker = document.getElementById('ffl-picker');

    if (!picker || !settings) {
        return;
    }

    var POLL_EVERY_MILLISECONDS = 3000;
    var POLL_LIMIT_MILLISECONDS = 900000;
    var SLOW_POLL_EVERY_MILLISECONDS = 30000;

    var waiting = document.getElementById('ffl-waiting');
    var cancelledNotice = document.getElementById('ffl-cancelled');
    var failedNotice = document.getElementById('ffl-checkout-failed');
    var continueForm = document.getElementById('ffl-continue');
    var poll = null;

    Array.prototype.forEach.call(document.querySelectorAll('[data-ffl-plan]'), watchPlanForm);

    // A payment already on its way: the wait shows at once and asks from the start.
    if (waiting && !waiting.hidden) {
        startPolling();
    }

    document.addEventListener('visibilitychange', resumePolling);
    window.addEventListener('focus', resumePolling);

    function startPolling() {
        picker.hidden = true;
        waiting.hidden = false;
        setNoticeShown(cancelledNotice, false);
        setNoticeShown(failedNotice, false);

        if (poll === null) {
            poll = { deadline: Date.now() + POLL_LIMIT_MILLISECONDS, timer: null, isParked: false };
            scheduleCheck();
        }
    }

    /**
     * Stops the wait's questions.
     *
     * @returns {void}
     */
    function stopPolling() {
        if (poll === null) {
            return;
        }

        window.clearTimeout(poll.timer);
        poll = null;
    }

    /**
     * Asks again in a moment: every 3 s for the wait's first 15 minutes, every 30 s after that.
     *
     * @returns {void}
     */
    function scheduleCheck() {
        if (poll === null) {
            return;
        }

        var delay = Date.now() >= poll.deadline ? SLOW_POLL_EVERY_MILLISECONDS : POLL_EVERY_MILLISECONDS;

        poll.timer = window.setTimeout(checkWhileInView, delay);
    }

    /**
     * Asks, unless the page is hidden: then the wait parks until the page is looked at again.
     *
     * @returns {void}
     */
    function checkWhileInView() {
        poll.timer = null;

        if (document.visibilityState === 'hidden') {
            poll.isParked = true;

            return;
        }

        checkPayment();
    }

    /**
     * Asks at once when the page of a parked wait, or of one in its 30 s phase, is looked at again; past the first 15 minutes it starts a fresh 15 minutes of quick checks.
     *
     * @returns {void}
     */
    function resumePolling() {
        if (poll === null || document.visibilityState === 'hidden') {
            return;
        }

        var isSlow = Date.now() >= poll.deadline;

        if (!poll.isParked && !isSlow) {
            return;
        }

        if (isSlow) {
            poll.deadline = Date.now() + POLL_LIMIT_MILLISECONDS;
        }

        if (poll.isParked) {
            poll.isParked = false;
            checkPayment();

            return;
        }

        // A check on its way schedules the next one itself, 3 s on now.
        if (poll.timer === null) {
            return;
        }

        window.clearTimeout(poll.timer);
        poll.timer = null;
        checkPayment();
    }

    // The merchant pressed Back on Stripe's page: polling stops until a plan is picked again, whose checkout clears the cancel on the backend.
    // Back to the plans, with the notice that says why: the merchant left Stripe, or the checkout never started.
    function showPlansAgain(notice) {
        stopPolling();
        waiting.hidden = true;
        picker.hidden = false;
        setNoticeShown(notice, true);
        window.scrollTo(0, 0);
    }

    function setNoticeShown(notice, isShown) {
        if (notice) {
            notice.hidden = !isShown;
        }
    }

    function checkPayment() {
        var body = new FormData();
        body.append('action', settings.pollAction);
        body.append('_ajax_nonce', settings.nonce);

        window.fetch(settings.ajaxUrl, { method: 'POST', credentials: 'same-origin', headers: { 'Accept': 'application/json' }, body: body })
            .then(function (response) {
                return response.ok ? response.json() : null;
            })
            .then(onPaymentStatus)
            .catch(function () {
                scheduleCheck();
            });
    }

    function onPaymentStatus(status) {
        if (!status) {
            scheduleCheck();

            return;
        }

        if (status.expired) {
            stopPolling();
            window.location.reload();

            return;
        }

        if (status.entitled) {
            stopPolling();
            continueForm.submit();

            return;
        }

        // A backend older than `failed` or `cancelled` leaves it out, and the page keeps waiting.
        if (status.failed) {
            showPlansAgain(failedNotice);

            return;
        }

        if (status.cancelled) {
            showPlansAgain(cancelledNotice);

            return;
        }

        scheduleCheck();
    }

    function watchPlanForm(planForm) {
        planForm.addEventListener('submit', startPolling);

        Array.prototype.forEach.call(planForm.querySelectorAll('input[name="plan"]'), function (choice) {
            choice.addEventListener('change', function () {
                showChoice(planForm, choice);
            });
        });
    }

    // The chosen plan's figures, carried on its radio, replace the ones on show; the trial's lines show only for a plan with a trial.
    function showChoice(planForm, choice) {
        setText(planForm, '[data-ffl-first]', choice.getAttribute('data-first'));
        setText(planForm, '[data-ffl-due]', choice.getAttribute('data-due'));
        setText(planForm, '[data-ffl-button]', choice.getAttribute('data-button'));
        setText(planForm, '[data-ffl-fine]', choice.getAttribute('data-fine'));

        var hasTrial = choice.getAttribute('data-trial') === '1';
        Array.prototype.forEach.call(planForm.querySelectorAll('[data-ffl-trial]'), function (node) {
            node.hidden = !hasTrial;
        });
    }

    function setText(root, selector, text) {
        Array.prototype.forEach.call(root.querySelectorAll(selector), function (node) {
            node.textContent = text || '';
        });
    }
}());

/**
 * The account screens' "Continue with" buttons: the provider opens in a window of its own, and this page polls until the session is signed in.
 */
(function () {
    var settings = window.fflmonkeyFeedConnect;
    var root = document.querySelector('[data-ffl-social]');

    if (!root || !settings || !window.fetch) {
        return;
    }

    var POLL_EVERY_MILLISECONDS = 2500;
    var GIVE_UP_AFTER_MILLISECONDS = 15 * 60 * 1000;

    var waiting = root.querySelector('[data-ffl-social-waiting]');
    var startedAt = 0;
    var isPolling = false;

    Array.prototype.forEach.call(root.querySelectorAll('[data-ffl-social-start]'), function (link) {
        link.addEventListener('click', function (event) {
            var popup = window.open(link.href, 'ffl-social-signin', 'popup,width=520,height=700');

            if (popup) {
                event.preventDefault();
            }

            if (waiting) {
                waiting.hidden = false;
            }

            startedAt = Date.now();

            if (!isPolling) {
                isPolling = true;
                window.setTimeout(checkSignIn, POLL_EVERY_MILLISECONDS);
            }
        });
    });

    // One request at a time: the answer that signs in may be creating the store's licence, which takes longer than a tick.
    function checkSignIn() {
        if (Date.now() - startedAt > GIVE_UP_AFTER_MILLISECONDS) {
            isPolling = false;

            return;
        }

        var body = new FormData();
        body.append('action', settings.socialPollAction);
        body.append('_ajax_nonce', settings.nonce);

        window.fetch(settings.ajaxUrl, { method: 'POST', credentials: 'same-origin', headers: { 'Accept': 'application/json' }, body: body })
            .then(function (response) {
                return response.ok ? response.json() : null;
            })
            .then(onStatus)
            .catch(function () {
                window.setTimeout(checkSignIn, POLL_EVERY_MILLISECONDS);
            });
    }

    function onStatus(status) {
        if (status && status.expired) {
            window.location.reload();

            return;
        }

        if (status && status.signed_in && status.next) {
            window.location.assign(status.next);

            return;
        }

        window.setTimeout(checkSignIn, POLL_EVERY_MILLISECONDS);
    }
}());

/**
 * "How did you find FFL Monkey?": drawn by WooCommerce's select2 (selectWoo) when it is loaded, with the box for the words shown only for Other.
 */
(function () {
    'use strict';

    var FOCUS_AFTER_CLOSE_MILLISECONDS = 1;

    var answer = document.querySelector('[data-ffl-heard-from]');
    var other = document.querySelector('[data-ffl-heard-from-other]');

    if (!answer || !other) {
        return;
    }

    var detail = other.querySelector('input');
    var jQuery = window.jQuery;

    if (!jQuery || !jQuery.fn || !jQuery.fn.selectWoo) {
        answer.addEventListener('change', function () {
            if (showDetailForOther()) {
                detail.focus();
            }
        });

        return;
    }

    drawWithSelectWoo(jQuery(answer));

    /**
     * Shows the words box when the answer is Other and hides it otherwise.
     *
     * @returns {boolean} Whether the box is showing.
     */
    function showDetailForOther() {
        other.hidden = answer.value !== 'other';

        return !other.hidden;
    }

    /**
     * Draws the answer with selectWoo: the short list without a search box, at the form's full width, the list on <body>.
     *
     * @param {Object} $answer The select, in jQuery.
     * @returns {void}
     */
    function drawWithSelectWoo($answer) {
        var isNewlyOther = false;

        $answer.selectWoo({
            theme: 'fflmonkey',
            width: '100%',
            minimumResultsForSearch: Infinity
        });

        // selectWoo announces a choice as a jQuery event, which addEventListener does not hear.
        $answer.on('change', function () {
            isNewlyOther = showDetailForOther();
        });

        // After selectWoo has put focus back on its own box.
        $answer.on('select2:close', function () {
            if (!isNewlyOther) {
                return;
            }

            isNewlyOther = false;
            window.setTimeout(function () {
                detail.focus();
            }, FOCUS_AFTER_CLOSE_MILLISECONDS);
        });
    }
}());

/**
 * The screen a licence with nothing left to pay for lands on: it submits its finish form at once.
 */
(function () {
    var finishForm = document.getElementById('ffl-finish-now');

    if (!finishForm) {
        return;
    }

    finishForm.submit();
}());
