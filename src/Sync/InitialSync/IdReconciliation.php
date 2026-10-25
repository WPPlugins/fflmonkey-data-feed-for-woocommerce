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

namespace Fflmonkey\Feed\Sync\InitialSync;

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\ProductLocator;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Sync\InitialSync\Reconcile\DepartureCap;
use Fflmonkey\Feed\Sync\InitialSync\Reconcile\BackendVerdicts;
use Fflmonkey\Feed\Sync\InitialSync\Reconcile\LocalCanonicalIds;
use Fflmonkey\Feed\Sync\InitialSync\Reconcile\CanonicalIdDrafter;

/**
 * The cheap reconcile: asks the backend about this store's own ids instead of walking the catalog.
 */
final class IdReconciliation {

    /**
     * @readonly
     *
     * @var LicenseState
     */
    private $licenseState;

    /**
     * @readonly
     *
     * @var LocalCanonicalIds
     */
    private $localIds;

    /**
     * @readonly
     *
     * @var BackendVerdicts
     */
    private $verdicts;

    /**
     * @readonly
     *
     * @var CanonicalIdDrafter
     */
    private $drafter;

    /**
     * Wires the pass.
     *
     * @param BackendClient $client Answers `?ids=`.
     * @param ProductLocator|null $locator Canonical id to post id, or null for the default.
     * @param LicenseState|null $licenseState The recorded entitlement, or null for the default.
     */
    public function __construct(
        BackendClient $client,
        ?ProductLocator $locator = null,
        ?LicenseState $licenseState = null
    ) {

        $this->licenseState = $licenseState ?? new LicenseState();
        $this->localIds     = new LocalCanonicalIds();
        $this->verdicts     = new BackendVerdicts($client);
        $this->drafter      = new CanonicalIdDrafter($locator ?? new ProductLocator());
    }

    /**
     * Runs the pass: refuses on a blocked licence, an empty store, a failed batch or a departure share too large to be drift.
     *
     * @param bool $apply Write. False reports only.
     *
     * @return array{
     *   ran: bool,
     *   reason: ?string,
     *   checked: int,
     *   departed: list<int>,
     *   drafted: int,
     *   failed: int,
     *   dryRun: bool,
     * }
     */
    public function run(bool $apply = false): array {

        if ($this->licenseState->isBlocked()) {
            return self::refused('The licence is not entitled; a 403 must not read as departure.');
        }

        $ids = $this->localIds->all();

        if ($ids === []) {
            return self::refused('No plugin-owned products to check.');
        }

        try {
            $verdicts = $this->verdicts->collect($ids);
        } catch (BackendException $exception) {
            if ($exception->licenseState() !== null) {
                $this->licenseState->record($exception->licenseState(), $exception->getMessage(), 'pull_403');
            }

            PluginLog::write('warning', 'Id reconciliation refused, a batch failed: ' . $exception->getMessage(), $exception->reference());

            return self::refused('A batch failed; refusing a partial answer: ' . $exception->getMessage());
        }

        $departed = BackendVerdicts::departures($ids, $verdicts);

        if (DepartureCap::exceeded(count($departed), count($ids))) {
            return self::refused(DepartureCap::refusal(count($departed), count($ids)));
        }

        $outcome = $apply ? $this->drafter->draft($departed) : ['drafted' => 0, 'failed' => 0];

        return [
            'ran'      => true,
            'reason'   => null,
            'checked'  => count($ids),
            'departed' => $departed,
            'drafted'  => $outcome['drafted'],
            'failed'   => $outcome['failed'],
            'dryRun'   => !$apply,
        ];
    }

    /**
     * The shape of a pass that did not run.
     *
     * @param string $reason Why.
     *
     * @return array{ran: bool, reason: string, checked: int, departed: list<int>, drafted: int, failed: int, dryRun: bool}
     */
    private static function refused(string $reason): array {

        return [
            'ran'      => false,
            'reason'   => $reason,
            'checked'  => 0,
            'departed' => [],
            'drafted'  => 0,
            'failed'   => 0,
            'dryRun'   => true,
        ];
    }
}
