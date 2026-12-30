<?php
declare(strict_types=1);

header('X-Content-Type-Options: nosniff');

require __DIR__ . '/app/bootstrap.php';

renderPage([
    'title' => 'WhatsApp Connection · WhatsApp Workspace',
    'activePage' => 'connection',
    'view' => 'connection',
    'styles' => ['assets/css/connection.css'],
    'scripts' => ['assets/js/connection.js'],
]);
