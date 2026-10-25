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

import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';

import type { SetupStep } from './api';
import { STEP_ACTION, thingsToDo, type SetupProgress } from './home-model';
import { t } from '../../i18n/index';

/** The setup steps as work still to do: the first open one carries the primary button, a done one is ticked. */
export function SetupChecklist({ progress }: { progress: SetupProgress }) {
    const { steps, doneCount, nextKey, percent } = progress;

    return (
        <section style={SETUP} aria-label={t('Finish setting up')}>
            <div style={SETUP_HEAD}>
                <div>
                    <h4 style={{ margin: 0, fontSize: 15 }}>{t('Finish setting up your store')}</h4>
                    <p className="content-description" style={{ margin: '2px 0 0' }}>
                        {t('{things} and your catalogue starts flowing. Nothing syncs until you choose your distributors.', { things: thingsToDo(steps.length) })}
                    </p>
                </div>
                <span style={SETUP_COUNT}>
                    {t('{done} of {total} done', { done: doneCount, total: steps.length })}
                </span>
            </div>
            <div style={PROGRESS} role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                <span style={{ ...PROGRESS_FILL, width: `${Math.max(percent, 4)}%` }} />
            </div>
            <ol style={LIST}>
                {steps.map((step, position) => (
                    <Step key={step.key} step={step} index={position + 1} isNext={step.key === nextKey} />
                ))}
            </ol>
        </section>
    );
}

/** One step: its number or tick, its label and detail, and its button while it is open. */
function Step({ step, index, isNext }: { step: SetupStep; index: number; isNext: boolean }) {
    const action = step.key in STEP_ACTION ? t(STEP_ACTION[step.key]) : t('Start');

    return (
        <li
            style={step.done ? { ...STEP, ...STEP_DONE } : isNext ? { ...STEP, ...STEP_NEXT } : STEP}
            aria-current={isNext ? 'step' : undefined}
        >
            <span
                style={
                    step.done
                        ? { ...BULLET, background: 'var(--ffl-ok)', borderColor: 'var(--ffl-ok)', color: '#fff' }
                        : isNext
                          ? { ...BULLET, background: 'var(--ffl-tan-ink)', borderColor: 'var(--ffl-tan)', color: '#fff' }
                          : BULLET
                }
                aria-hidden="true"
            >
                {step.done ? '✓' : index}
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 14, color: step.done ? 'var(--ffl-dim)' : 'var(--ffl-text)' }}>
                        {step.label}
                    </span>
                    {isNext && <span style={NEXT_CHIP}>{t('Next step')}</span>}
                    {step.done && <span style={DONE_CHIP}>{t('Done')}</span>}
                </span>
                <span style={{ display: 'block', marginTop: 2, fontSize: 12.5, color: 'var(--ffl-dim)' }}>
                    {step.detail}
                </span>
            </span>
            {!step.done && (
                <Link to={step.to} className={isNext ? 'button button-primary' : 'button'}>
                    {action} <span aria-hidden="true">→</span>
                </Link>
            )}
        </li>
    );
}

const SETUP: CSSProperties = {
    margin: '0 0 20px',
    padding: '16px 16px 14px',
    border: '1px solid var(--ffl-border-strong)',
    borderRadius: 0,
    background: '#fff',
    boxShadow: '0 1px 1px rgba(0,0,0,.04)',
};

const SETUP_HEAD: CSSProperties = {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
};

const SETUP_COUNT: CSSProperties = {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--ffl-tan-ink)',
    whiteSpace: 'nowrap',
    paddingTop: 2,
};

const PROGRESS: CSSProperties = {
    height: 6,
    margin: '12px 0 14px',
    borderRadius: 0,
    background: 'var(--ffl-bg)',
    overflow: 'hidden',
};

const PROGRESS_FILL: CSSProperties = {
    display: 'block',
    height: '100%',
    borderRadius: 0,
    background: 'var(--ffl-tan-ink)',
    transition: 'width .3s ease',
};

const LIST: CSSProperties = {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
};

const STEP: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 14px',
    border: '1px solid var(--ffl-border-strong)',
    borderRadius: 0,
    background: '#fff',
};

/** The step the page points at. */
const STEP_NEXT: CSSProperties = {
    border: '1px solid var(--ffl-tan)',
    boxShadow: 'inset 3px 0 0 var(--ffl-tan)',
    background: 'var(--ffl-tan-tint)',
};

const STEP_DONE: CSSProperties = {
    border: '1px solid var(--ffl-border)',
    background: 'var(--ffl-surface-raised)',
};

const BULLET: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 26,
    height: 26,
    borderRadius: '50%',
    border: '2px solid var(--ffl-tan)',
    color: 'var(--ffl-tan-ink)',
    background: '#fff',
    fontSize: 12,
    fontWeight: 700,
    flexShrink: 0,
    boxSizing: 'border-box',
};

const NEXT_CHIP: CSSProperties = {
    padding: '1px 8px',
    borderRadius: 0,
    background: 'var(--ffl-tan-ink)',
    color: '#fff',
    fontSize: 11,
    fontWeight: 600,
};

const DONE_CHIP: CSSProperties = {
    padding: '1px 8px',
    borderRadius: 0,
    background: 'var(--ffl-ok-tint)',
    color: 'var(--ffl-ok-ink)',
    fontSize: 11,
    fontWeight: 600,
};
