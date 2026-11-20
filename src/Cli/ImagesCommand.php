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

namespace Fflmonkey\Feed\Cli;

use WP_CLI;
use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Catalog\ImageLock\LockState;
use Fflmonkey\Feed\Catalog\ImageLock\LockedAttachments;

/**
 * `wp fflmonkey-feed images <status|run|restore|refetch>`: the image lock for support.
 */
final class ImagesCommand {

    /**
     * Registers the command under WP-CLI.
     *
     * @return void
     */
    public static function register(): void {

        if (!defined('WP_CLI') || !constant('WP_CLI')) {
            return;
        }

        WP_CLI::add_command('fflmonkey-feed images', [self::class, 'run'], [
            'shortdesc' => 'The image lock: where it stands, run it now, restore now, or fetch the photographs again.',
            'synopsis'  => [
                [
                    'type'        => 'positional',
                    'name'        => 'action',
                    'description' => 'status, run, restore or refetch.',
                    'optional'    => true,
                    'default'     => 'status',
                    'options'     => ['status', 'run', 'restore', 'refetch'],
                ],
            ],
        ]);
    }

    /**
     * Runs the action, then prints where the lock stands.
     *
     * @param list<string> $args The action.
     * @param array<string,string> $assoc Unused.
     *
     * @return void
     */
    public static function run(array $args, array $assoc): void {

        $action = $args[0] ?? 'status';
        $runner = Plugin::instance()->imageLockRunner();

        if ($action === 'restore') {
            $runner->retryNow();
        }

        if ($action === 'refetch') {
            $runner->refetchNow();
        }

        if ($action !== 'status') {
            WP_CLI::log('Last step: ' . $runner->run(3600));
        }

        $state       = (new LockState())->current() ?? [];
        $attachments = new LockedAttachments();
        $doubled     = $attachments->doubledCount();

        WP_CLI::log(sprintf(
            'Phase %s, %d attachments locked, %d not locked%s%s.',
            (string) ($state['phase'] ?? 'none'),
            $attachments->count(),
            $attachments->unlockedCount(),
            $doubled > 0 ? sprintf(', %d posts with more than one bundle (left locked)', $doubled) : '',
            ($state['error'] ?? '') !== '' ? ', last answer ' . $state['error'] : ''
        ));
    }
}
