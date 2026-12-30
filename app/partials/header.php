<?php
/** @var array{
 *   title: string,
 *   activePage: string,
 *   styles: string[],
 *   appConfig: array{
 *     apiBaseUrl: string,
 *     authApiUrl: string,
 *     configApiUrl: string,
 *     whatsappApiUrl: string
 *   }
 * } $page
 */
$cfg = $page['appConfig'];
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($page['title']) ?></title>
  <link rel="stylesheet" href="assets/css/base.css">
  <?php foreach ($page['styles'] as $stylesheet): ?>
    <link rel="stylesheet" href="<?= e($stylesheet) ?>">
  <?php endforeach; ?>
</head>
<body
  data-page="<?= e($page['activePage']) ?>"
  data-auth-api="<?= e($cfg['authApiUrl']) ?>"
  data-config-api="<?= e($cfg['configApiUrl']) ?>"
  data-whatsapp-api="<?= e($cfg['whatsappApiUrl']) ?>"
>
