<?php
declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

function create_wolt_checkout(array $order): array {
    $config = app_config();
    $mode = $config['wolt_mode'] ?? 'mock';

    if ($mode !== 'live') {
        $siteUrl = rtrim($config['site_url'] ?? '', '/');
        return [
            'mode' => 'mock',
            'checkoutUrl' => ($siteUrl ?: '') . '/checkout.html?order=' . rawurlencode($order['id'] ?? 'demo') . '&mode=mock'
        ];
    }

    foreach (['wolt_checkout_endpoint', 'wolt_api_token', 'wolt_merchant_id'] as $key) {
        if (empty($config[$key])) {
            json_response(['message' => "Wolt live mode is enabled but {$key} is missing."], 500);
        }
    }

    $payload = [
        'merchantId' => $config['wolt_merchant_id'],
        'order' => $order,
        'returnUrl' => rtrim($config['site_url'], '/') . '/checkout.html',
    ];

    $ch = curl_init($config['wolt_checkout_endpoint']);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $config['wolt_api_token'],
        ],
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_SLASHES),
        CURLOPT_TIMEOUT => 20,
    ]);

    $body = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);

    if ($body === false || $status < 200 || $status >= 300) {
        json_response(['message' => $error ?: "Wolt checkout failed with status {$status}.", 'woltBody' => $body], 502);
    }

    $data = json_decode((string)$body, true) ?: [];
    $checkoutUrl = $data['checkoutUrl'] ?? $data['checkout_url'] ?? $data['paymentUrl'] ?? $data['payment_url'] ?? null;
    if (!$checkoutUrl) json_response(['message' => 'Wolt response did not include a checkout URL.', 'woltBody' => $data], 502);

    return ['mode' => 'live', 'checkoutUrl' => $checkoutUrl];
}
