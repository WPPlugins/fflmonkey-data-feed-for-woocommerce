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

import type { SetupAnswers } from './setup-answers';

const FOLDER = 'M3 6.5h6l2 2h10v10.5H3z';
const FOLDER_PLUS = [FOLDER, 'M12 11.5v5', 'M9.5 14h5'];

/** Each answer's line icon on a 24-unit box, by its row and its value. */
const ANSWER_PATHS = {
    products: {
        keep: ['M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z', 'M3.5 7.5 12 11.5l8.5-4', 'M12 11.5v9'],
        remove: ['M4 7h16', 'M9.5 7V4.5h5V7', 'M6 7l1 13h10l1-13', 'M10 11v5.5', 'M14 11v5.5'],
    },
    categories: {
        keep: [FOLDER],
        add: FOLDER_PLUS,
        replace: ['M4 8.5h14l-3.5-3.5', 'M20 15.5H6l3.5 3.5'],
    },
    more: {
        none: [FOLDER, 'M12 10.5v5', 'M9.8 13.5l2.2 2.2 2.2-2.2'],
        gaps: FOLDER_PLUS,
        kinds: ['M5 4v15', 'M5 9h4', 'M5 16h4', 'M11 7h9v4h-9z', 'M11 14h9v4h-9z'],
    },
    depth: {
        1: ['M4 6.5h16', 'M4 12h16', 'M4 17.5h16'],
        2: ['M4 6.5h16', 'M9 12h11', 'M9 17.5h11'],
        3: ['M4 6.5h16', 'M9 12h11', 'M14 17.5h6'],
    },
} satisfies { [Row in keyof SetupAnswers]: Record<SetupAnswers[Row], readonly string[]> };

type AnswerIconProps = {
    /** The form row the answer belongs to. */
    row: keyof SetupAnswers;
    /** The answer's value on that row. */
    value: string;
};

/**
 * The small line icon drawn before an answer's label, in the label's colour and hidden from assistive technology.
 *
 * @param props The answer's row and value.
 * @returns The icon, or nothing for an answer without one.
 */
export function AnswerIcon({ row, value }: AnswerIconProps) {
    const paths: Readonly<Record<string, readonly string[]>> = ANSWER_PATHS[row];
    const shape = paths[value];

    if (!shape) return null;

    return (
        <svg
            className="cs-seg__icon"
            width={17}
            height={17}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
        >
            {shape.map(path => (
                <path key={path} d={path} />
            ))}
        </svg>
    );
}
