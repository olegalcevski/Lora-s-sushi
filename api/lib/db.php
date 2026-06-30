<?php
declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

function db(): ?PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;

    $config = app_config();
    if (empty($config['db_name']) || str_contains($config['db_name'], 'CHANGE_ME')) return null;

    $dsn = sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $config['db_host'], $config['db_name']);
    $pdo = new PDO($dsn, $config['db_user'], $config['db_pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    return $pdo;
}

function save_order(array $order, string $status): array {
    $id = 'CPANEL-' . time() . '-' . random_int(1000, 9999);
    $order['id'] = $id;
    $order['status'] = $status;

    $pdo = db();
    if (!$pdo) return $order;

    $stmt = $pdo->prepare('INSERT INTO orders (id, status, currency, customer_name, customer_phone, customer_address, customer_notes, subtotal, grand_total, payload_json, created_at) VALUES (:id, :status, :currency, :name, :phone, :address, :notes, :subtotal, :grand_total, :payload, NOW())');
    $stmt->execute([
        ':id' => $id,
        ':status' => $status,
        ':currency' => $order['currency'] ?? 'MKD',
        ':name' => $order['customer']['name'] ?? '',
        ':phone' => $order['customer']['phone'] ?? '',
        ':address' => $order['customer']['address'] ?? '',
        ':notes' => $order['customer']['notes'] ?? '',
        ':subtotal' => (int)($order['totals']['subtotal'] ?? 0),
        ':grand_total' => (int)($order['totals']['grandTotal'] ?? 0),
        ':payload' => json_encode($order, JSON_UNESCAPED_SLASHES),
    ]);
    return $order;
}
