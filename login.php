<?php
declare(strict_types=1);

header('X-Content-Type-Options: nosniff');

require __DIR__ . '/app/bootstrap.php';

renderPage([
    'title' => 'Sign In · WhatsApp Workspace',
    'activePage' => 'login',
    'view' => 'auth',
    'showNavbar' => false,
    'styles' => ['assets/css/auth.css'],
    'scripts' => ['assets/js/auth.js'],
]);
