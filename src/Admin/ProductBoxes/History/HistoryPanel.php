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

namespace Fflmonkey\Feed\Admin\ProductBoxes\History;

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Admin\ProductBoxes\DataFeedLink;

/**
 * What the Log tab's history shows: the kept first page at once, else a wait for it; once asked, every page up to the one wanted, or why there is none.
 */
final class HistoryPanel {

    public const STATUS_LOADED = 'loaded';

    public const STATUS_PENDING = 'pending';

    public const STATUS_OFFLINE = 'offline';

    public const STATUS_FAILED = 'failed';

    public const STATUS_NOT_CARRIED = 'not_carried';

    /** The most pages one request reads, however many Show older asked for. */
    public const MAX_PAGES = 20;

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Wires the panel.
     *
     * @param Settings $settings Whether, and how, the store can ask the backend.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * The history at page load, which never waits for the backend: the kept first page, else nothing yet.
     *
     * @param int $postId The product's post id.
     * @param string $canonicalId The product's canonical id.
     *
     * @return array<string,mixed> The panel's state.
     */
    public function initial(int $postId, string $canonicalId): array {

        $kept = HistoryCache::get($canonicalId, 1);

        if ($kept !== null) {
            return $this->state(self::STATUS_LOADED, $postId, $canonicalId, [$kept]);
        }

        return $this->state($this->settings->canCallBackend() ? self::STATUS_PENDING : self::STATUS_OFFLINE, $postId, $canonicalId, []);
    }

    /**
     * The history up to a page, each page kept for next time; on a failure, the pages read so far and why.
     *
     * @param int $postId The product's post id.
     * @param string $canonicalId The product's canonical id.
     * @param int $pages How many pages to show.
     *
     * @return array<string,mixed> The panel's state.
     */
    public function fetch(int $postId, string $canonicalId, int $pages): array {

        $answers = [];
        $client  = new HistoryClient($this->settings);
        $wanted  = max(1, min($pages, self::MAX_PAGES));

        for ($page = 1; $page <= $wanted; $page++) {
            $answer = HistoryCache::get($canonicalId, $page);

            if ($answer === null) {
                try {
                    $answer = $client->page($canonicalId, $page);
                } catch (BackendException $exception) {
                    return $this->failure($exception, $postId, $canonicalId, $answers, $pages);
                }

                HistoryCache::put($canonicalId, $page, $answer);
            }

            $answers[] = $answer;

            if (!self::hasMore($answer)) {
                break;
            }
        }

        return $this->state(self::STATUS_LOADED, $postId, $canonicalId, $answers);
    }

    /**
     * The state after a failed request: a product the store does not carry, or the pages read so far and why the next is missing.
     *
     * @param BackendException $exception The failure.
     * @param int $postId The product's post id.
     * @param string $canonicalId The product's canonical id.
     * @param list<array<string,mixed>> $answers The pages read before it.
     * @param int $pages How many pages were asked for.
     *
     * @return array<string,mixed> The panel's state.
     */
    private function failure(BackendException $exception, int $postId, string $canonicalId, array $answers, int $pages): array {

        if ($exception->status() === 404) {
            return $this->state(self::STATUS_NOT_CARRIED, $postId, $canonicalId, []);
        }

        $reference = PluginLog::write('warning', sprintf('History for product %s failed: %s', $canonicalId, $exception->getMessage()), $exception->reference());
        $state     = $this->state(self::STATUS_FAILED, $postId, $canonicalId, $answers);

        $state['pages']         = $pages;
        $state['has_more']      = false;
        $state['license_state'] = $exception->licenseState();
        $state['reference']     = ErrorReference::shownFor($exception->status(), $reference);

        return $state;
    }

    /**
     * The state the view prints.
     *
     * @param string $status One of the STATUS_* values.
     * @param int $postId The product's post id.
     * @param string $canonicalId The product's canonical id.
     * @param list<array<string,mixed>> $answers The pages read, oldest page last.
     *
     * @return array<string,mixed> The state.
     */
    private function state(string $status, int $postId, string $canonicalId, array $answers): array {

        $entries = [];

        foreach ($answers as $answer) {
            foreach (is_array($answer['entries'] ?? null) ? $answer['entries'] : [] as $entry) {
                $entries[] = $entry;
            }
        }

        $last = $answers === [] ? [] : $answers[count($answers) - 1];

        return [
            'status'        => $status,
            'post_id'       => $postId,
            'pages'         => count($answers),
            'lines'         => HistoryLines::fromEntries($entries),
            'has_more'      => $status === self::STATUS_LOADED && self::hasMore($last),
            'link'          => DataFeedLink::forProduct($canonicalId),
            'license_state' => null,
            'reference'     => '',
        ];
    }

    /**
     * Whether older entries follow a page.
     *
     * @param array<string,mixed> $answer The page's answer.
     *
     * @return bool True when the answer says so.
     */
    private static function hasMore(array $answer): bool {

        return is_array($answer['meta'] ?? null) && ($answer['meta']['has_more'] ?? false) === true;
    }
}
