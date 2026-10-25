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

import { t } from '../../../i18n/index';
import { useFiltersDrawer } from '../hooks/use-filters-drawer';
import type { FiltersPanelProps } from '../lib/filters-panel-model';
import { FiltersPanel } from './filters-panel';

type FiltersDrawerProps = FiltersPanelProps & {
    /** The words on the button that closes the panel onto the list. */
    showLabel: string;
    onClear: () => void;
    onClose: () => void;
};

/**
 * The filters in a panel that slides in from the right over the list: the five filters one under the other, then
 * "Clear all filters" and the button that shows how many products match.
 *
 * @param props The filters and their options, the button's words, and the clear and close callbacks.
 * @returns The panel's markup.
 */
export function FiltersDrawer({ showLabel, onClear, onClose, ...panelProps }: FiltersDrawerProps) {
    const drawer = useFiltersDrawer(onClose);

    return (
        <div ref={drawer.layer} className="pf-drawer-layer" {...drawer.backdropHandlers} onKeyDownCapture={drawer.onKeyDownCapture}>
            <div ref={drawer.panel} className="pf-drawer" role="dialog" aria-modal="true" aria-labelledby={drawer.titleId} tabIndex={-1}>
                <div className="pf-drawer-head">
                    <h2 id={drawer.titleId}>{t('Filters')}</h2>
                    <button type="button" className="pf-drawer-close" onClick={onClose} aria-label={t('Close')}>
                        ×
                    </button>
                </div>
                <div className="pf-drawer-body">
                    <FiltersPanel {...panelProps} />
                </div>
                <div className="pf-drawer-foot">
                    <button type="button" className="pf-link-btn" onClick={onClear}>
                        {t('Clear all filters')}
                    </button>
                    <button type="button" className="button button-primary" onClick={onClose}>
                        {showLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
