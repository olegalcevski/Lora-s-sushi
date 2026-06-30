<?php
declare(strict_types=1);
require_once __DIR__ . '/../lib/bootstrap.php';
require_once __DIR__ . '/../lib/db.php';
require_once __DIR__ . '/../lib/wolt.php';

require_method('POST');
$order = read_json_body();

if (empty($order['items']) || !is_array($order['items'])) json_response(['message' => 'Order must contain at least one item.'], 422);
if (empty($order['customer']['name']) || empty($order['customer']['phone']) || empty($order['customer']['address'])) {
    json_response(['message' => 'Customer name, phone, and address are required.'], 422);
}
if (empty($order['totals']['grandTotal'])) json_response(['message' => 'Order total is missing.'], 422);

$saved = save_order($order, 'checkout_created');
$checkout = create_wolt_checkout($saved);

json_response([
    'order' => $saved,
    'checkoutUrl' => $checkout['checkoutUrl'],
    'mode' => $checkout['mode'],
]);
