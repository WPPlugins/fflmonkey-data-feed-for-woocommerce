/**
 * FFL Monkey merchant screens (@fflmonkey/portal-sdk).
 *
 * The merchant's admin screens for Data Feed and FFL Checkout, compiled into
 * the plugins and the backend.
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

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import type { PendingAction } from './api';
import { ctaTarget } from './home-model';
import { backendWording } from '../../i18n/backend-wording';
import { t } from '../../i18n/index';

/** Only things the owner can fix, most urgent first, each with its fix as the button. */
export function AttentionList({ actions, footer }: { actions: PendingAction[]; footer?: ReactNode }) {
    return (
        <section className="hd-card hd-attention" aria-label={t('Needs your attention')}>
            <div className="hd-card__head">
                <div>
                    <h4>
                        {t('Needs your attention')} <span className="hd-count">{actions.length}</span>
                    </h4>
                    <p>{t('Only things you can fix, most urgent first.')}</p>
                </div>
            </div>
            <ul className="hd-todo">
                {actions.map(action => (
                    <li key={action.key} className={`hd-todo__item is-${action.severity}`}>
                        <span className="hd-sev" aria-hidden="true">
                            {action.severity === 'critical' ? <span className="hd-sev__crit">!</span> : action.severity === 'warning' ? <span className="hd-sev__warn" /> : <span className="hd-sev__info" />}
                        </span>
                        <div className="hd-todo__body">
                            <b>
                                <span className="hd-sr">
                                    {action.severity === 'critical' ? t('Urgent:') + ' ' : action.severity === 'warning' ? t('Warning:') + ' ' : ''}
                                </span>
                                {backendWording(action.title)}
                            </b>
                            <span>{backendWording(action.detail)}</span>
                        </div>
                        {action.cta.href ? (
                            <a
                                className={action.severity === 'critical' ? 'button button-primary button-small' : 'button button-small'}
                                href={action.cta.href}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {backendWording(action.cta.label)}
                            </a>
                        ) : (
                            <Link
                                className={action.severity === 'critical' ? 'button button-primary button-small' : 'button button-small'}
                                to={ctaTarget(action.cta)}
                            >
                                {backendWording(action.cta.label)}
                            </Link>
                        )}
                    </li>
                ))}
            </ul>
            {footer && <p className="hd-todo__foot">{footer}</p>}
        </section>
    );
}
