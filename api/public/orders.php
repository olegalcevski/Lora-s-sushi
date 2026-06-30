<?php
declare(strict_types=1);
require_once __DIR__ . '/../lib/bootstrap.php';
require_once __DIR__ . '/../lib/db.php';

require_method('GET');
$config = app_config();
$header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
$token = str_starts_with($header, 'Bearer ') ? substr($header, 7) : '';
if (!$token || !hash_equals((string)$config['admin_token'], $token)) {
    json_response(['message' => 'Invalid admin token.'], 401);
}

$pdo = db();
if (!$pdo) json_response(['orders' => [], 'message' => 'Database is not configured yet.']);

$rows = $pdo->query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 100')->fetchAll();
$orders = array_map(function ($row) {
    $payload = json_decode($row['payload_json'] ?? '{}', true) ?: [];
    return array_merge($payload, [
        'id' => $row['id'],
        'status' => $row['status'],
        'customer_name' => $row['customer_name'],
        'customer_phone' => $row['customer_phone'],
        'customer_address' => $row['customer_address'],
        'grand_total' => (int)$row['grand_total'],
        'created_at' => $row['created_at'],
    ]);
}, $rows);

json_response(['orders' => $orders]);
