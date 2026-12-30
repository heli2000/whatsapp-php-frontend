<?php
/** @var array{activePage: string} $page */
$isConfigActive = $page['activePage'] === 'configuration';
$isConnectionActive = $page['activePage'] === 'connection';
?>
<header class="topbar">
  <a href="configuration.php" class="topbar-brand">
    <div class="brand-mark brand-mark-sm" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
      </svg>
    </div>
    <div>
      <span class="topbar-title">WhatsApp Workspace</span>
      <span class="topbar-sub">Auto-Forwarding &amp; Connection Manager</span>
    </div>
  </a>

  <div class="topbar-user">
    <div class="user-pill">
      <span id="userAvatar" class="user-avatar" aria-hidden="true">U</span>
      <div class="user-info">
        <strong id="userName">User</strong>
        <span id="userEmail"></span>
      </div>
    </div>
    <button type="button" id="signOutBtn" class="btn btn-outline-sm">
      Sign Out
    </button>
  </div>
</header>

<nav class="workspace-nav" aria-label="Workspace pages">
  <div class="workspace-nav-inner">
    <a
      href="configuration.php"
      class="nav-tab<?= $isConfigActive ? ' is-active' : '' ?>"
      <?= $isConfigActive ? 'aria-current="page"' : '' ?>
    >
      Configuration
    </a>
    <a
      href="connection.php"
      class="nav-tab<?= $isConnectionActive ? ' is-active' : '' ?>"
      <?= $isConnectionActive ? 'aria-current="page"' : '' ?>
    >
      <span id="navConnDot" class="nav-dot dot-disconnected" aria-hidden="true"></span>
      WhatsApp Connection
    </a>
  </div>
</nav>
