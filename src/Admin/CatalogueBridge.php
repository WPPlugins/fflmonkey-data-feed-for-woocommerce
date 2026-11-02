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

namespace Fflmonkey\Feed\Admin;

use Throwable;
use Fflmonkey\Feed\Plugin;
use InvalidArgumentException;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Catalog\OwnCatalogue\OwnProducts;
use Fflmonkey\Feed\Catalog\OwnCatalogue\NewCategories;
use Fflmonkey\Feed\Catalog\OwnCatalogue\OwnCategories;
use Fflmonkey\Feed\Catalog\OwnCatalogue\NewCategoryList;

/**
 * Lets the merchant's Categories screen change the store's own catalogue over admin-ajax: count its own products, make categories, and remove its own products and categories.
 */
final class CatalogueBridge {

    public const AJAX_ACTION = 'fflmonkey_feed_catalogue';

    public const PRODUCT_BATCH = 50;

    public const CATEGORY_BATCH = 100;

    /**
     * Hooks the admin-ajax action.
     *
     * @return void
     */
    public function register(): void {

        add_action('wp_ajax_' . self::AJAX_ACTION, [$this, 'handleAjax']);
    }

    /**
     * Runs the one operation `do` names, for a signed-in shop manager.
     *
     * @return void
     */
    public function handleAjax(): void {

        check_ajax_referer(self::AJAX_ACTION);

        if (!current_user_can('manage_woocommerce')) {
            wp_send_json_error(['message' => __('You are not allowed to change this store\'s catalogue.', 'fflmonkey-data-feed-for-woocommerce')], 403);

            return;
        }

        $operation = isset($_POST['do']) ? sanitize_key(wp_unslash($_POST['do'])) : '';
        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON: decoded, then every value sanitized by map_deep().
        $categories = isset($_POST['categories']) && is_string($_POST['categories']) ? map_deep(json_decode(wp_unslash($_POST['categories']), true), 'sanitize_text_field') : null;

        try {
            $answer = $this->run($operation, $categories);
        } catch (InvalidArgumentException $exception) {
            self::logged($exception->getMessage(), 'warning', $operation, $exception);
            wp_send_json_error(['message' => $exception->getMessage()], 422);

            return;
        } catch (Throwable $exception) {
            wp_send_json_error(['message' => self::logged(__('Your store could not make that change. Reload the page and try again.', 'fflmonkey-data-feed-for-woocommerce'), 'error', $operation, $exception)], 500);

            return;
        }

        wp_send_json_success($answer);
    }

    /**
     * Logs a failed operation under a new reference and answers the sentence with it.
     *
     * @param string $message The sentence the merchant reads.
     * @param string $level `warning` or `error`.
     * @param string $operation The operation that failed.
     * @param Throwable $exception What it threw.
     *
     * @return string The sentence, then its reference.
     */
    private static function logged(string $message, string $level, string $operation, Throwable $exception): string {

        return ErrorReference::appendTo($message, PluginLog::write($level, sprintf('Catalogue change "%s" failed: %s', $operation, $exception->getMessage())));
    }

    /**
     * One operation.
     *
     * @param string $operation `count`, `create`, `trash_products` or `delete_categories`.
     * @param mixed $categories The categories to make, decoded and sanitized, for `create`.
     *
     * @throws InvalidArgumentException When the operation or its input is not one this bridge runs.
     *
     * @return array<string, mixed> The answer.
     */
    private function run(string $operation, $categories): array {

        switch ($operation) {
            case 'count':
                return ['own_products' => (new OwnProducts())->count()];
            case 'create':
                return $this->reported(['ids' => $this->create($categories)]);
            case 'trash_products':
                return $this->trashProducts();
            case 'delete_categories':
                return $this->reported((new OwnCategories())->deleteBatch(self::CATEGORY_BATCH));
            default:
                throw new InvalidArgumentException('do must be count, create, trash_products or delete_categories');
        }
    }

    /**
     * Makes the categories the screen sent.
     *
     * @param mixed $categories The list, decoded and sanitized.
     *
     * @throws InvalidArgumentException When the list is not one the store can make.
     *
     * @return array<string, string> Each new category's id by its key.
     */
    private function create($categories): array {

        return array_map('strval', (new NewCategories())->create(NewCategoryList::fromInput($categories)));
    }

    /**
     * Moves the next batch of the merchant's own products to the trash.
     *
     * @return array{trashed:int, remaining:int} How many went, and how many are left.
     */
    private function trashProducts(): array {

        $products = new OwnProducts();
        $trashed  = $products->trashBatch(self::PRODUCT_BATCH);

        return ['trashed' => $trashed, 'remaining' => $trashed > 0 ? $products->count() : 0];
    }

    /**
     * The answer, once the store's categories are reported to FFL Monkey, so a save that names the new ones is accepted.
     *
     * @param array<string, mixed> $answer What the operation answered.
     *
     * @throws InvalidArgumentException When the report did not reach FFL Monkey.
     *
     * @return array<string, mixed> The same answer.
     */
    private function reported(array $answer): array {

        $report = Plugin::instance()->storeCategoryReporter()->report();

        if (empty($report['ok'])) {
            throw new InvalidArgumentException(esc_html__('Your store changed its categories but could not tell FFL Monkey. Try again.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        return $answer;
    }
}
