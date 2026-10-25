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

import type { ProductRestriction } from '../api';
import { RuleModalView } from './rule-modal-view';
import { useRuleModal } from './use-rule-modal';

type RuleModalProps = {
    /** The saved exclusion to change, or null for a new one. */
    editing: ProductRestriction | null;
    onClose: () => void;
    /** Told whether the exclusion has changes not saved, for the screen's guard against leaving. */
    onDirtyChange: (isDirty: boolean) => void;
};

/** The modal an advanced exclusion is made or changed in; it closes once saved. */
export function RuleModal({ editing, onClose, onDirtyChange }: RuleModalProps) {
    const modal = useRuleModal(editing, onClose, onDirtyChange);

    return <RuleModalView modal={modal} onClose={onClose} />;
}
