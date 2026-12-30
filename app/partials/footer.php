<?php
/** @var array{scripts: string[]} $page */
?>
  <?php foreach ($page['scripts'] as $script): ?>
    <script type="module" src="<?= e($script) ?>"></script>
  <?php endforeach; ?>
</body>
</html>
