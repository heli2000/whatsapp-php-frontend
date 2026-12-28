<?php
declare(strict_types=1);

header('X-Content-Type-Options: nosniff');

require __DIR__ . '/app/bootstrap.php';

$view = getHomeViewData();

require __DIR__ . '/app/views/home.php';
