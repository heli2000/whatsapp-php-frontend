<?php
declare(strict_types=1);

header('X-Content-Type-Options: nosniff');

require __DIR__ . '/app/bootstrap.php';

renderPage([
    'title' => 'Configuration · WhatsApp Workspace',
    'activePage' => 'configuration',
    'view' => 'configuration',
    'styles' => ['assets/css/configuration.css'],
    'scripts' => ['assets/js/configuration.js'],
]);
