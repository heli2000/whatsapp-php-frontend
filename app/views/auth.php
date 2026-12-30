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
        <p class="auth-subtitle">Sign in to configure auto-forwarding from channels to your groups.</p>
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

    <p class="auth-footer">
      Protected with MySQL-backed user sessions.
    </p>
  </div>
</section>
