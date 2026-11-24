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

import { createElement } from 'react';

import type { PortalExtraTab } from '../../../core/src/index';
import { ShellLoadingView } from './shell-loading-view';
import { useElementTab } from './use-element-tab';

/**
 * An extra tab's screen: the element its bundle supplies, with `chrome="none"`, drawing its own panel under the tab bar;
 * a loading line in the panel until the bundle has defined it.
 *
 * @param props The extra tab.
 * @returns The element, or the loading panel.
 */
export function ElementTab({ tab }: { tab: PortalExtraTab }) {
    const { elementRef, isDefined } = useElementTab(tab);

    if (!isDefined) {
        return (
            <div className="tab-content">
                <ShellLoadingView screen={null} />
            </div>
        );
    }

    return createElement(tab.element, { ref: elementRef, chrome: 'none' });
}
