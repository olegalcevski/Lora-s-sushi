<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

function app_config(): array {
    static $config = null;
    if ($config === null) {
        $config = require __DIR__ . '/../config/env.php';
    }
    return $config;
}

function json_response(array $payload, int $status = 200): void {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function read_json_body(): array {
    $raw = file_get_contents('php://input') ?: '';
    $data = json_decode($raw, true);
    if (!is_array($data)) json_response(['message' => 'Invalid JSON body.'], 400);
    return $data;
}

function require_method(string $method): void {
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        json_response(['message' => 'Method not allowed.'], 405);
    }
}
