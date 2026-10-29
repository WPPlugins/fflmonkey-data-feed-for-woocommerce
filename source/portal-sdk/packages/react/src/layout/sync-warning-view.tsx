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

import { Clock, Lock, Pause, Play, PlugZap, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

import { t } from '../i18n/index';
import type { SyncWarning, SyncWarningKind } from './sync-warning-model';

type SyncWarningViewProps = {
    warning: SyncWarning;
    isTestable: boolean;
    isWorking: boolean;
    onResume: () => void;
    onCheckConnection: () => void;
};

const ICONS: Record<SyncWarningKind, typeof Pause> = { stopped: Lock, paused: Pause, quiet: Clock };

const SETTINGS_PATH = '/data-feed/settings';

/** A white card: an icon in a soft red circle, what is wrong, and the fix on the right. */
export function SyncWarningView({ warning, isTestable, isWorking, onResume, onCheckConnection }: SyncWarningViewProps) {
    const Icon = ICONS[warning.kind];

    return (
        <div role="status" className="sync-warning">
            <span className="sync-warning__icon" aria-hidden="true">
                <Icon />
            </span>
            <div className="sync-warning__text">
                <p className="sync-warning__title">{warning.title}</p>
                <p className="sync-warning__words">{warning.words}</p>
            </div>
            <div className="sync-warning__actions">
                <SyncWarningButton
                    warning={warning}
                    isTestable={isTestable}
                    isWorking={isWorking}
                    onResume={onResume}
                    onCheckConnection={onCheckConnection}
                />
            </div>
        </div>
    );
}

/** The fix: the warning's own button with the Settings icon beside it, or Open Settings alone as the button. */
function SyncWarningButton({ warning, isTestable, isWorking, onResume, onCheckConnection }: SyncWarningViewProps) {
    if (warning.action === 'resume-updates') {
        return (
            <>
                <button type="button" className="button button-primary" disabled={isWorking} onClick={onResume}>
                    <Play className="button-icon" aria-hidden="true" />
                    {t('Resume…')}
                </button>
                <SettingsIconLink />
            </>
        );
    }

    if (warning.action === 'check-connection' && isTestable) {
        return (
            <>
                <button type="button" className="button button-primary" disabled={isWorking} onClick={onCheckConnection}>
                    <PlugZap className="button-icon" aria-hidden="true" />
                    {t('Check connection')}
                </button>
                <SettingsIconLink />
            </>
        );
    }

    return (
        <Link to={SETTINGS_PATH} className="button button-primary">
            {t('Open Settings')}
        </Link>
    );
}

/**
 * Open Settings as a gear beside the warning's button, named for a screen reader and on hover.
 *
 * @returns The link.
 */
function SettingsIconLink() {
    const label = t('Open Settings');

    return (
        <Link to={SETTINGS_PATH} className="button button-secondary sync-warning__settings" aria-label={label}>
            <Settings aria-hidden="true" />
            <span className="sync-warning__tip" aria-hidden="true">{label}</span>
        </Link>
    );
}
