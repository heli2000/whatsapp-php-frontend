<div class="page-stack">
  <!-- WhatsApp QR Connection Card -->
  <section class="card">
    <div class="card-header">
      <div>
        <h2>Connect Your WhatsApp</h2>
        <p class="card-subtitle">Link your phone using a QR code to enable live channel reading and automatic group forwarding.</p>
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

  <!-- Manual Channel Lookup & Forward Tool -->
  <section id="channelSection" class="card" hidden>
    <div class="card-header">
      <div>
        <h2>Manual Channel Lookup</h2>
        <p class="card-subtitle">Quickly check the latest matching final result from any followed channel and send it to a single group.</p>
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
</div>
