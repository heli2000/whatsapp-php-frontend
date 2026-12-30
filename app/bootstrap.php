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

function getAppConfig(): array
{
    $apiBaseUrl = getApiBaseUrl();

    return [
        'apiBaseUrl' => $apiBaseUrl,
        'authApiUrl' => $apiBaseUrl . '/api/auth',
        'configApiUrl' => $apiBaseUrl . '/api/config',
        'whatsappApiUrl' => $apiBaseUrl . '/api/whatsapp',
    ];
}

/**
 * Renders a full page with shared layout partials and page-specific assets.
 *
 * @param array{
 *   title: string,
 *   activePage: string,
 *   view: string,
 *   styles?: string[],
 *   scripts?: string[],
 *   showNavbar?: bool,
 *   showLoadingGate?: bool
 * } $options
 */
function renderPage(array $options): void
{
    $appConfig = getAppConfig();
    $page = [
        'title' => $options['title'],
        'activePage' => $options['activePage'],
        'styles' => $options['styles'] ?? [],
        'scripts' => $options['scripts'] ?? [],
        'showNavbar' => $options['showNavbar'] ?? true,
        'showLoadingGate' => $options['showLoadingGate'] ?? true,
        'appConfig' => $appConfig,
    ];

    $viewFile = __DIR__ . '/views/' . $options['view'] . '.php';
    if (!is_file($viewFile)) {
        throw new RuntimeException('View not found: ' . $options['view']);
    }

    require __DIR__ . '/partials/header.php';

    if ($page['showNavbar']) {
        if ($page['showLoadingGate']) {
            echo '<section id="loadingView" class="loading-screen">'
                . '<div class="spinner" aria-hidden="true"></div>'
                . '<p>Checking your session...</p>'
                . '</section>';
        }
        echo '<div id="workspaceView" class="workspace" hidden>';
        require __DIR__ . '/partials/navbar.php';
        echo '<main class="workspace-main">';
        require $viewFile;
        echo '</main></div>';
    } else {
        require $viewFile;
    }

    require __DIR__ . '/partials/footer.php';
}
