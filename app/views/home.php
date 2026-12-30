<?php
/** @var array{
 *   title: string,
 *   apiBaseUrl: string,
 *   authApiUrl: string,
 *   whatsappApiUrl: string
 * } $view
 */
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($view['title']) ?></title>
  <link rel="stylesheet" href="assets/style.css">
</head>
<body>
  <div
    id="whatsapp-app"
    class="app-shell"
    data-api="<?= e($view['whatsappApiUrl']) ?>"
    data-auth-api="<?= e($view['authApiUrl']) ?>"
  >
    <!-- Auth Gate (shown before login) -->
    <section id="authView" class="auth-screen">
      <div class="auth-card">
        <div class="auth-brand">
          <div class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
          </div>
          <div>
            <h1>WhatsApp Workspace</h1>
            <p class="auth-subtitle">Sign in to connect WhatsApp, read channels, and forward results.</p>
          </div>
        </div>

        <div class="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            id="loginTabBtn"
            class="auth-tab is-active"
            role="tab"
            aria-selected="true"
          >
            Sign In
          </button>
          <button
            type="button"
            id="registerTabBtn"
            class="auth-tab"
            role="tab"
            aria-selected="false"
          >
            Create Account
          </button>
        </div>

        <div id="authMessage" class="alert" role="alert" hidden></div>

        <form id="authForm" class="auth-form" novalidate>
          <div id="nameFieldGroup" class="field" hidden>
            <label for="authName">Full Name</label>
            <input
              type="text"
              id="authName"
              name="name"
              placeholder="Alex Morgan"
              autocomplete="name"
            >
          </div>

          <div class="field">
            <label for="authEmail">Email Address</label>
            <input
              type="email"
              id="authEmail"
              name="email"
              placeholder="you@example.com"
              autocomplete="email"
              required
            >
          </div>

          <div class="field">
            <label for="authPassword">Password</label>
            <div class="password-wrap">
              <input
                type="password"
                id="authPassword"
                name="password"
                placeholder="Enter your password"
                autocomplete="current-password"
                required
              >
              <button
                type="button"
                id="togglePasswordBtn"
                class="password-toggle"
                aria-label="Show password"
              >
                Show
              </button>
            </div>
            <span id="passwordHint" class="field-hint" hidden>At least 8 characters.</span>
          </div>

          <button type="submit" id="authSubmitBtn" class="btn btn-primary btn-block">
            Sign In
          </button>
        </form>
      </div>
    </section>

    <!-- Authenticated Loading State -->
    <section id="loadingView" class="loading-screen" hidden>
      <div class="spinner" aria-hidden="true"></div>
      <p>Checking your session...</p>
    </section>

    <!-- Authenticated Workspace -->
    <div id="workspaceView" class="workspace" hidden>
      <header class="topbar">
        <div class="topbar-brand">
          <div class="brand-mark brand-mark-sm" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
          </div>
          <div>
            <span class="topbar-title">WhatsApp Workspace</span>
          </div>
        </div>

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

      <main class="workspace-main">
        <!-- Connection Card -->
        <section class="card">
          <div class="card-header">
            <div>
              <h2>Connect Your WhatsApp</h2>
              <p class="card-subtitle">Link your phone using a QR code to start reading channels and forwarding messages.</p>
            </div>
            <span id="statusBadge" class="status-badge status-disconnected">
              <span class="status-dot"></span>
              <span id="statusBadgeText">Disconnected</span>
            </span>
          </div>

          <div id="status" class="status-message">Not connected</div>

          <div class="actions">
            <button type="button" id="connectBtn" class="btn btn-primary">
              Connect WhatsApp
            </button>
            <button type="button" id="logoutBtn" class="btn btn-danger" hidden>
              Disconnect WhatsApp
            </button>
          </div>

          <div id="qrPanel" class="qr-panel" hidden>
            <div class="qr-frame">
              <img id="qrImage" alt="WhatsApp QR Code">
            </div>
            <p id="instructions" class="qr-instructions">
              Open WhatsApp on your phone &rarr; <strong>Linked Devices</strong> &rarr; <strong>Link a Device</strong> &rarr; Scan this QR code.
            </p>
          </div>
        </section>

        <!-- Channel Lookup & Forward Card -->
        <section id="channelSection" class="card" hidden>
          <div class="card-header">
            <div>
              <h2>Fetch Channel Messages</h2>
              <p class="card-subtitle">Look up the latest matching result from any followed WhatsApp channel and forward it to a group.</p>
            </div>
          </div>

          <form id="channelForm" class="inline-form">
            <input
              type="text"
              id="channelInput"
              name="channel"
              placeholder="Followed channel name, invite link, or @newsletter JID"
              autocomplete="off"
              required
            >
            <button type="submit" id="fetchMessagesBtn" class="btn btn-secondary">
              Fetch Result
            </button>
          </form>

          <p id="channelHint" class="helper-text">
            Enter a <strong>followed channel name</strong>, invite link (<code>https://whatsapp.com/channel/...</code>), invite code, or <code>@newsletter</code> JID.
          </p>

          <div id="channelStatus" class="feedback-line" hidden></div>

          <section id="forwardSection" class="forward-section" hidden>
            <div class="forward-header">
              <h3>Latest Message</h3>
              <div id="forwardMeta" class="forward-meta"></div>
            </div>

            <div id="forwardPreview" class="forward-preview"></div>

            <p class="forward-prompt">Send this result to a WhatsApp group:</p>
            <form id="forwardForm" class="inline-form">
              <input
                type="text"
                id="recipientInput"
                name="recipient"
                placeholder="Enter WhatsApp group name"
                autocomplete="off"
                required
              >
              <button type="submit" id="forwardBtn" class="btn btn-dark">
                Send to Group
              </button>
            </form>

            <div id="forwardStatus" class="feedback-line" hidden></div>
          </section>
        </section>
      </main>
    </div>
  </div>

  <script src="assets/app.js" defer></script>
</body>
</html>
