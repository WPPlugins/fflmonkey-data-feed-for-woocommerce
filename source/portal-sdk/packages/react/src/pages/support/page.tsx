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

import { Conversation, Pick } from './components/conversation';
import { Inbox } from './components/inbox';
import { NewTicket } from './components/new-ticket';
import { useSupportScreen } from './hooks/use-support-screen';
import { t } from '../../i18n/index';

/**
 * Support: the store's tickets as a chat with FFL Monkey, for both products.
 *
 * @returns The screen.
 */
export function Support() {
    const screen = useSupportScreen();

    return (
        <div className="ffl-support">
            <div className={screen.isOpen ? 'ffl-chat ffl-chat--open' : 'ffl-chat'}>
                <Inbox payload={screen.payload} isError={screen.isError} base={screen.base} currentCode={screen.currentCode} heading={screen.inboxHeading} />
                <section className="ffl-conv" aria-label={t('Ticket')}>
                    {screen.isCreating && <NewTicket base={screen.base} products={screen.products} drafts={screen.drafts} />}
                    {screen.currentCode !== null && (
                        <Conversation
                            key={screen.currentCode}
                            code={screen.currentCode}
                            base={screen.base}
                            isUnreadInList={screen.isCurrentUnread}
                            drafts={screen.drafts}
                            contactName={screen.contactName}
                            onReadInList={screen.refreshList}
                        />
                    )}
                    {!screen.isOpen && <Pick base={screen.base} />}
                </section>
            </div>
        </div>
    );
}
