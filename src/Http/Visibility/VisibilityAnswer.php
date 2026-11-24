<?php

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
 * @package   Fflmonkey\Feed
 * @author    FFL Monkey <support@fflmonkey.com>
 * @copyright 2026 FFL Monkey
 * @license   https://www.gnu.org/licenses/gpl-2.0.html GPL-2.0-or-later
 * @link      https://fflmonkey.com
 */

declare(strict_types=1);

namespace Fflmonkey\Feed\Http\Visibility;

use Fflmonkey\Feed\Catalog\Visibility\VisibilityPlan;

/**
 * The body a catalog visibility call is answered with: whether the backend can stop calling, whether another run is working, and the counts. Pure.
 */
final class VisibilityAnswer {

    /**
     * The answer.
     *
     * @param VisibilityCall $call The call answered.
     * @param array{busy:bool,next:string} $run What the run answered: whether another run held the lock, and the step that comes next.
     * @param array<string,mixed>|null $state The visibility state.
     * @param int $remaining Products still on sale for a hide, still marked for a restore.
     *
     * @return array{action:string,done:bool,busy:bool,hidden:int,restored:int,remaining:int} The body.
     */
    public static function body(VisibilityCall $call, array $run, ?array $state, int $remaining): array {

        return [
            'action'    => $call->action,
            'done'      => !$run['busy'] && $run['next'] === VisibilityPlan::IDLE,
            'busy'      => $run['busy'],
            'hidden'    => (int) ($state['hidden'] ?? 0),
            'restored'  => (int) ($state['restored'] ?? 0),
            'remaining' => $remaining,
        ];
    }
}
