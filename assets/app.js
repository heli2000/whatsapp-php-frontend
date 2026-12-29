(() => {
  const app = document.getElementById('whatsapp-app');
  const connectBtn = document.getElementById('connectBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const statusEl = document.getElementById('status');
  const qrImage = document.getElementById('qrImage');
  const instructions = document.getElementById('instructions');

  const channelSection = document.getElementById('channelSection');
  const channelForm = document.getElementById('channelForm');
  const channelInput = document.getElementById('channelInput');
  const fetchMessagesBtn = document.getElementById('fetchMessagesBtn');
  const channelStatusEl = document.getElementById('channelStatus');
  const forwardSection = document.getElementById('forwardSection');
  const forwardMetaEl = document.getElementById('forwardMeta');
  const forwardPreviewEl = document.getElementById('forwardPreview');
  const forwardForm = document.getElementById('forwardForm');
  const recipientInput = document.getElementById('recipientInput');
  const forwardBtn = document.getElementById('forwardBtn');
  const forwardStatusEl = document.getElementById('forwardStatus');

  const API = app?.dataset.api || 'http://localhost:3001/api/whatsapp';
  let polling = null;
  let lastChannelResult = null;

  function stopPolling() {
    if (polling) {
      clearInterval(polling);
      polling = null;
    }
  }

  function setQrVisible(visible, src = '') {
    qrImage.style.display = visible ? 'block' : 'none';
    instructions.hidden = !visible;
    if (visible && src) {
      qrImage.src = src;
    } else if (!visible) {
      qrImage.removeAttribute('src');
    }
  }

  function resetForwardView() {
    lastChannelResult = null;
    if (forwardSection) {
      forwardSection.hidden = true;
    }
    if (forwardMetaEl) {
      forwardMetaEl.textContent = '';
    }
    if (forwardPreviewEl) {
      forwardPreviewEl.textContent = '';
    }
    if (forwardStatusEl) {
      forwardStatusEl.textContent = '';
    }
  }

  function showForwardView(channelResult) {
    const messages = Array.isArray(channelResult?.messages)
      ? channelResult.messages
      : [];
    const latest = messages.length > 0 ? messages[messages.length - 1] : null;
    if (!latest || !forwardSection) {
      resetForwardView();
      return;
    }

    lastChannelResult = {
      channel: channelResult.channelInput || '',
      channelName: channelResult.channel?.name || null,
      messageText: latest.text || '',
    };

    if (forwardMetaEl) {
      const senderName = latest.sender || channelResult.channel?.name || 'Channel';
      const date = new Date(latest.timestamp);
      const timeText = Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
      const viewsText =
        typeof latest.viewsCount === 'number'
          ? `${latest.viewsCount.toLocaleString()} views`
          : '';
      const rightParts = [timeText, viewsText].filter(Boolean).join(' · ');
      forwardMetaEl.innerHTML = '';

      const senderEl = document.createElement('strong');
      senderEl.textContent = senderName;
      const rightEl = document.createElement('span');
      rightEl.textContent = rightParts;
      forwardMetaEl.append(senderEl, rightEl);
    }

    forwardPreviewEl.textContent = latest.text || '';
    forwardStatusEl.textContent = '';
    forwardSection.hidden = false;
    recipientInput?.focus();
  }

  function clearChannelView() {
    channelStatusEl.textContent = '';
    channelInput.value = '';
    if (recipientInput) {
      recipientInput.value = '';
    }
    resetForwardView();
  }

  function updateButtons(status) {
    const isConnected = status === 'connected';
    const isActive = isConnected || status === 'qr_ready' || status === 'connecting';
    connectBtn.hidden = isConnected;
    logoutBtn.hidden = !isActive;
    channelSection.hidden = !isConnected;
  }

  async function checkStatus() {
    try {
      const response = await fetch(`${API}/status`);
      const result = await response.json();

      updateButtons(result.status);

      if (result.status === 'qr_ready' && result.qr) {
        statusEl.innerText = 'Scan QR code using WhatsApp';
        setQrVisible(true, result.qr);
      } else if (result.status === 'connected') {
        const userLabel = result.user?.name || result.user?.id || '';
        statusEl.innerText = userLabel
          ? `WhatsApp Connected (${userLabel})`
          : 'WhatsApp Connected Successfully!';
        setQrVisible(false);
        stopPolling();
      } else {
        statusEl.innerText = result.message || `Connection status: ${result.status}`;
        setQrVisible(false);
      }
    } catch (error) {
      console.error('Status check failed:', error);
    }
  }

  async function connectWhatsApp() {
    connectBtn.disabled = true;
    try {
      const response = await fetch(`${API}/connect`, { method: 'POST' });
      const result = await response.json();

      if (!response.ok) {
        statusEl.innerText = result.message || 'Unable to connect to WhatsApp.';
        return;
      }

      statusEl.innerText = 'Starting WhatsApp connection...';
      updateButtons(result.status || 'connecting');

      stopPolling();
      await checkStatus();
      polling = setInterval(checkStatus, 2000);
    } catch (error) {
      statusEl.innerText = 'Cannot connect to WhatsApp service.';
      console.error(error);
    } finally {
      connectBtn.disabled = false;
    }
  }

  async function logoutWhatsApp() {
    logoutBtn.disabled = true;
    stopPolling();
    statusEl.innerText = 'Logging out...';

    try {
      const response = await fetch(`${API}/logout`, { method: 'POST' });
      const result = await response.json();

      if (!response.ok) {
        statusEl.innerText = result.message || 'Failed to log out.';
        return;
      }

      setQrVisible(false);
      clearChannelView();
      updateButtons('disconnected');
      statusEl.innerText = result.message || 'Logged out from WhatsApp.';
    } catch (error) {
      statusEl.innerText = 'Cannot connect to WhatsApp service.';
      console.error(error);
    } finally {
      logoutBtn.disabled = false;
    }
  }

  async function fetchChannelMessages(event) {
    event.preventDefault();
    const query = channelInput.value.trim();

    if (!query) {
      channelStatusEl.textContent =
        'Please enter a followed channel name, invite link, invite code, or @newsletter JID.';
      return;
    }

    fetchMessagesBtn.disabled = true;
    channelStatusEl.textContent = `Searching channel "${query}"...`;
    resetForwardView();

    try {
      const url = `${API}/channels/messages?channel=${encodeURIComponent(query)}`;
      const response = await fetch(url);
      const result = await response.json();

      if (!response.ok) {
        let feedback = result.message || 'Could not fetch channel messages.';
        if (Array.isArray(result.matches) && result.matches.length > 0) {
          feedback += ` Matches: ${result.matches.join(', ')}`;
        } else if (Array.isArray(result.availableChannels) && result.availableChannels.length > 0) {
          feedback += ` Followed channels: ${result.availableChannels.join(', ')}`;
        }
        channelStatusEl.textContent = feedback;
        return;
      }

      const subscriberNote =
        result.channel?.subscriberCount > 0
          ? ` (${result.channel.subscriberCount.toLocaleString()} subscribers)`
          : '';
      const fetchedMessages = Array.isArray(result.messages)
        ? result.messages
        : [];
      const channelLabel = result.channel?.name || 'channel';
      channelStatusEl.textContent =
        `${result.message || (fetchedMessages.length > 0 ? `Showing the latest message from "${channelLabel}".` : `No messages found in "${channelLabel}".`)}${subscriberNote}`;
      showForwardView({ ...result, channelInput: query });
    } catch (error) {
      channelStatusEl.textContent = 'Failed to fetch channel messages.';
      console.error(error);
    } finally {
      fetchMessagesBtn.disabled = false;
    }
  }

  async function sendRecentMessage(event) {
    event.preventDefault();
    const recipient = recipientInput?.value.trim() || '';

    if (!lastChannelResult?.messageText) {
      forwardStatusEl.textContent = 'Please fetch channel messages first.';
      return;
    }

    if (!recipient) {
      forwardStatusEl.textContent = 'Please enter a WhatsApp group name.';
      return;
    }

    forwardBtn.disabled = true;
    forwardStatusEl.textContent = `Sending latest message to group "${recipient}"...`;

    try {
      const response = await fetch(`${API}/channels/forward`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: lastChannelResult.channel,
          channelName: lastChannelResult.channelName,
          messageText: lastChannelResult.messageText,
          recipient,
          recipientType: 'group',
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        let feedback = result.message || 'Could not send message.';
        if (Array.isArray(result.matches) && result.matches.length > 0) {
          const labels = result.matches.map((m) =>
            typeof m === 'string' ? m : m.name
          );
          feedback += ` Matches: ${labels.join(', ')}`;
        } else if (Array.isArray(result.availableGroups) && result.availableGroups.length > 0) {
          feedback += ` Available groups: ${result.availableGroups.join(', ')}`;
        }
        forwardStatusEl.textContent = feedback;
        return;
      }

      forwardStatusEl.textContent =
        result.message || 'Message sent successfully.';
    } catch (error) {
      forwardStatusEl.textContent = 'Failed to send message.';
      console.error(error);
    } finally {
      forwardBtn.disabled = false;
    }
  }

  connectBtn?.addEventListener('click', connectWhatsApp);
  logoutBtn?.addEventListener('click', logoutWhatsApp);
  channelForm?.addEventListener('submit', fetchChannelMessages);
  forwardForm?.addEventListener('submit', sendRecentMessage);
  window.connectWhatsApp = connectWhatsApp;
  window.logoutWhatsApp = logoutWhatsApp;

  checkStatus();
})();
