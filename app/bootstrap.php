<?php
declare(strict_types=1);

function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

function getApiBaseUrl(): string
{
    $envUrl = getenv('API_BASE_URL');
    if (!is_string($envUrl) || trim($envUrl) === '') {
        $envUrl = $_ENV['API_BASE_URL'] ?? $_SERVER['API_BASE_URL'] ?? '';
    }
    if (is_string($envUrl) && trim($envUrl) !== '') {
        return rtrim(trim($envUrl), '/');
    }

    $configPath = __DIR__ . '/../config.php';
    if (is_file($configPath)) {
        $config = require $configPath;
        if (
            is_array($config) &&
            isset($config['api_base_url']) &&
            is_string($config['api_base_url']) &&
            trim($config['api_base_url']) !== ''
        ) {
            return rtrim(trim($config['api_base_url']), '/');
        }
    }

    return 'http://localhost:3001';
}

function getHomeViewData(): array
{
    $apiBaseUrl = getApiBaseUrl();

    return [
        'title' => 'WhatsApp Workspace',
        'apiBaseUrl' => $apiBaseUrl,
        'authApiUrl' => $apiBaseUrl . '/api/auth',
        'whatsappApiUrl' => $apiBaseUrl . '/api/whatsapp',
    ];
}
