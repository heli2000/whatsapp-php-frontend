<div class="page-stack">
  <div id="waDisconnectedBanner" class="connect-banner" hidden>
    <div>
      <strong>WhatsApp is not connected yet.</strong>
      <span>You can save your configuration now, then connect WhatsApp to start auto-forwarding new channel messages.</span>
    </div>
    <a href="connection.php" class="btn btn-secondary btn-sm">
      Connect WhatsApp
    </a>
  </div>

  <!-- Auto-Forward Configuration Form Card -->
  <section class="card">
    <div class="card-header">
      <div>
        <h2>Auto-Forward Configuration</h2>
        <p class="card-subtitle">
          Whenever a new message arrives in your selected channel, it will automatically be sent to all groups below with your brand title attached.
        </p>
      </div>
      <label class="switch-control" title="Enable or pause auto-forwarding">
        <input type="checkbox" id="configEnabledInput" checked>
        <span class="switch-track"><span class="switch-thumb"></span></span>
        <span id="configEnabledLabel" class="switch-label">Active</span>
      </label>
    </div>

    <div id="configAlert" class="alert" role="alert" hidden></div>

    <form id="configForm" class="config-form" novalidate>
      <div class="field">
        <label for="configChannelInput">
          Channel Name to Fetch Messages
          <span class="required-mark" aria-hidden="true">*</span>
        </label>
        <input
          type="text"
          id="configChannelInput"
          name="channelInput"
          placeholder="Enter followed channel name, invite link, or @newsletter JID"
          autocomplete="off"
          required
        >
        <span class="field-hint">
          Example: <code>My Official Channel</code> or <code>https://whatsapp.com/channel/...</code>
        </span>
      </div>

      <div class="field">
        <div class="field-label-row">
          <label for="groupEntryInput">
            Target WhatsApp Groups
            <span class="required-mark" aria-hidden="true">*</span>
          </label>
          <span id="groupCountBadge" class="count-pill">0 groups</span>
        </div>

        <div class="inline-form">
          <input
            type="text"
            id="groupEntryInput"
            placeholder="Type a group name and click Add Group"
            autocomplete="off"
          >
          <button type="button" id="addGroupBtn" class="btn btn-secondary">
            + Add Group
          </button>
        </div>

        <div id="groupChipsList" class="chip-list" aria-live="polite"></div>
        <p id="groupEmptyHint" class="field-hint">
          Add as many groups as you want. Press <strong>Enter</strong> or click <strong>+ Add Group</strong> after each name.
        </p>
      </div>

      <div class="config-grid">
        <div class="field">
          <label for="currentBrandNameInput">
            Current Channel Brand Name
            <span class="required-mark" aria-hidden="true">*</span>
          </label>
          <textarea
            id="currentBrandNameInput"
            name="currentBrandName"
            rows="2"
            placeholder="e.g. *OLD CHANNEL NAME* or 🔥 Old Brand"
            maxlength="500"
            required
          ></textarea>
          <span class="field-hint">
            Finds this brand name in incoming channel messages and replaces it.
          </span>
        </div>

        <div class="field">
          <label for="brandTitleInput">
            New Brand Title Name
            <span class="required-mark" aria-hidden="true">*</span>
          </label>
          <textarea
            id="brandTitleInput"
            name="brandTitle"
            rows="2"
            placeholder="e.g. 🔥 *MY BRAND* 🔥"
            maxlength="500"
            required
          ></textarea>
          <span class="field-hint">
            Any format allowed: <code>*bold*</code>, <code>_italic_</code>, emojis, styled fonts, or multiple lines.
          </span>
        </div>
      </div>

      <div class="field">
        <span class="field-label-text">Fallback Position (if current brand name is not found in a message)</span>
        <div class="position-group" role="radiogroup" aria-label="Fallback brand title position">
          <label class="position-card">
            <input type="radio" name="brandPosition" value="top" checked>
            <span class="position-card-body">
              <strong>Top</strong>
              <span>Print above message</span>
            </span>
          </label>
          <label class="position-card">
            <input type="radio" name="brandPosition" value="bottom">
            <span class="position-card-body">
              <strong>Bottom</strong>
              <span>Print below message</span>
            </span>
          </label>
        </div>
      </div>

      <div class="preview-box">
        <div class="preview-header">
          <span>Forwarded Message Preview</span>
          <span id="previewPositionTag" class="preview-tag">Title at Top</span>
        </div>
        <div id="brandMessagePreview" class="whatsapp-bubble"></div>
      </div>

      <div class="actions">
        <button type="submit" id="saveConfigBtn" class="btn btn-primary">
          Save Configuration
        </button>
        <button type="button" id="checkNowBtn" class="btn btn-outline-md" hidden>
          Check for New Messages
        </button>
      </div>
    </form>
  </section>

  <!-- Runtime Status & Recent Logs Card -->
  <section id="activityCard" class="card" hidden>
    <div class="card-header">
      <div>
        <h2>Auto-Forward Status</h2>
        <p id="activitySubtitle" class="card-subtitle">Monitoring your channel for new messages.</p>
      </div>
      <span id="activityBadge" class="status-badge status-disconnected">
        <span class="status-dot"></span>
        <span id="activityBadgeText">Waiting</span>
      </span>
    </div>

    <div class="meta-strip">
      <div class="meta-item">
        <span class="meta-label">Resolved Channel</span>
        <strong id="metaChannelName">—</strong>
      </div>
      <div class="meta-item">
        <span class="meta-label">Target Groups</span>
        <strong id="metaGroupCount">0</strong>
      </div>
      <div class="meta-item">
        <span class="meta-label">Last Checked</span>
        <strong id="metaLastChecked">—</strong>
      </div>
      <div class="meta-item">
        <span class="meta-label">Last Forwarded</span>
        <strong id="metaLastForwarded">—</strong>
      </div>
    </div>

    <div id="activityErrorBox" class="alert alert-error" hidden></div>

    <div class="logs-section">
      <h3>Recent Forwarded Messages</h3>
      <ul id="forwardedLogsList" class="logs-list"></ul>
      <p id="logsEmptyState" class="helper-text">
        No messages have been auto-forwarded yet. New messages posted in your channel after saving will appear here.
      </p>
    </div>
  </section>
</div>
