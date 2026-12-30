import {
  API_URLS,
  apiFetch,
  requireAuthenticatedUser,
  setFeedback,
} from './api.js';
import { initNavbar, setNavConnectionStatus } from './nav.js';

const connectBtn = document.getElementById('connectBtn');
const logoutBtn = document.getElementById('logoutBtn');
const statusBadge = document.getElementById('statusBadge');
const statusBadgeText = document.getElementById('statusBadgeText');
const statusEl = document.getElementById('status');
const qrPanel = document.getElementById('qrPanel');
const qrImage = document.getElementById('qrImage');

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

let polling = null;
let lastChannelResult = null;

function stopPolling() {
  if (polling) {
    clearInterval(polling);
    polling = null;
  }
}

function updateStatusBadge(status) {
  const labels = {
    disconnected: 'Disconnected',
    connecting: 'Connecting',
    qr_ready: 'Scan QR',
    connected: 'Connected',
    error: 'Error',
  };
  const normalized = labels[status] ? status : 'disconnected';
  statusBadge.className = `status-badge status-${normalized}`;
  statusBadgeText.textContent = labels[normalized];
  setNavConnectionStatus(normalized);
}

function setQrVisible(visible, src = '') {
  qrPanel.hidden = !visible;
  if (visible && src) {
    qrImage.src = src;
  } else if (!visible) {
    qrImage.removeAttribute('src');
  }
}

function resetForwardView() {
  lastChannelResult = null;
  forwardSection.hidden = true;
  forwardMetaEl.textContent = '';
  forwardPreviewEl.textContent = '';
  setFeedback(forwardStatusEl, '');
}

function showForwardView(channelResult) {
  const messages = Array.isArray(channelResult?.messages)
    ? channelResult.messages
    : [];
  const latest = messages.length > 0 ? messages[messages.length - 1] : null;
  if (!latest) {
    resetForwardView();
    return;
  }

  lastChannelResult = {
    channel: channelResult.channelInput || '',
    channelName: channelResult.channel?.name || null,
    messageText: latest.text || '',
  };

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

  forwardPreviewEl.textContent = latest.text || '';
  setFeedback(forwardStatusEl, '');
  forwardSection.hidden = false;
  recipientInput?.focus();
}

function clearChannelView() {
  setFeedback(channelStatusEl, '');
  channelInput.value = '';
  recipientInput.value = '';
  resetForwardView();
}

function updateButtons(status) {
  const isConnected = status === 'connected';
  const isActive =
    isConnected || status === 'qr_ready' || status === 'connecting';
  connectBtn.hidden = isConnected;
  logoutBtn.hidden = !isActive;
  channelSection.hidden = !isConnected;
}

async function checkStatus() {
  try {
    const response = await apiFetch(`${API_URLS.whatsapp}/status`);
    if (response.status === 401) {
      return;
    }
    const result = await response.json();

    updateStatusBadge(result.status);
    updateButtons(result.status);

    if (result.status === 'qr_ready' && result.qr) {
      statusEl.textContent = 'Scan this QR code using WhatsApp on your phone.';
      setQrVisible(true, result.qr);
    } else if (result.status === 'connected') {
      const userLabel = result.user?.name || result.user?.id || '';
      statusEl.textContent = userLabel
        ? `WhatsApp connected (${userLabel})`
        : 'WhatsApp connected successfully!';
      setQrVisible(false);
      stopPolling();
    } else {
      statusEl.textContent =
        result.message || `Connection status: ${result.status}`;
      setQrVisible(false);
    }
  } catch (error) {
    updateStatusBadge('error');
    statusEl.textContent = 'Cannot connect to WhatsApp service.';
    console.error('Status check failed:', error);
  }
}

async function connectWhatsApp() {
  connectBtn.disabled = true;
  try {
    const response = await apiFetch(`${API_URLS.whatsapp}/connect`, {
      method: 'POST',
    });
    if (response.status === 401) {
      return;
    }
    const result = await response.json();

    if (!response.ok) {
      updateStatusBadge('error');
      statusEl.textContent = result.message || 'Unable to connect to WhatsApp.';
      return;
    }

    statusEl.textContent = 'Starting WhatsApp connection...';
    updateStatusBadge(result.status || 'connecting');
    updateButtons(result.status || 'connecting');

    stopPolling();
    await checkStatus();
    polling = setInterval(checkStatus, 2000);
  } catch (error) {
    updateStatusBadge('error');
    statusEl.textContent = 'Cannot connect to WhatsApp service.';
    console.error(error);
  } finally {
    connectBtn.disabled = false;
  }
}

async function logoutWhatsApp() {
  logoutBtn.disabled = true;
  stopPolling();
  statusEl.textContent = 'Disconnecting WhatsApp...';

  try {
    const response = await apiFetch(`${API_URLS.whatsapp}/logout`, {
      method: 'POST',
    });
    if (response.status === 401) {
      return;
    }
    const result = await response.json();

    if (!response.ok) {
      updateStatusBadge('error');
      statusEl.textContent = result.message || 'Failed to disconnect WhatsApp.';
      return;
    }

    setQrVisible(false);
    clearChannelView();
    updateStatusBadge('disconnected');
    updateButtons('disconnected');
    statusEl.textContent = result.message || 'Disconnected from WhatsApp.';
  } catch (error) {
    updateStatusBadge('error');
    statusEl.textContent = 'Cannot connect to WhatsApp service.';
    console.error(error);
  } finally {
    logoutBtn.disabled = false;
  }
}

async function fetchChannelMessages(event) {
  event.preventDefault();
  const query = channelInput.value.trim();

  if (!query) {
    setFeedback(
      channelStatusEl,
      'Please enter a followed channel name, invite link, invite code, or @newsletter JID.',
      'error'
    );
    return;
  }

  fetchMessagesBtn.disabled = true;
  setFeedback(channelStatusEl, `Searching channel "${query}"...`, 'info');
  resetForwardView();

  try {
    const url = `${API_URLS.whatsapp}/channels/messages?channel=${encodeURIComponent(query)}`;
    const response = await apiFetch(url);
    if (response.status === 401) {
      return;
    }
    const result = await response.json();

    if (!response.ok) {
      let feedback = result.message || 'Could not fetch channel messages.';
      if (Array.isArray(result.matches) && result.matches.length > 0) {
        feedback += ` Matches: ${result.matches.join(', ')}`;
      } else if (
        Array.isArray(result.availableChannels) &&
        result.availableChannels.length > 0
      ) {
        feedback += ` Followed channels: ${result.availableChannels.join(', ')}`;
      }
      setFeedback(channelStatusEl, feedback, 'error');
      return;
    }

    const subscriberNote =
      result.channel?.subscriberCount > 0
        ? ` (${result.channel.subscriberCount.toLocaleString()} subscribers)`
        : '';
    const fetchedMessages = Array.isArray(result.messages) ? result.messages : [];
    const channelLabel = result.channel?.name || 'channel';
    setFeedback(
      channelStatusEl,
      `${result.message || (fetchedMessages.length > 0 ? `Showing the latest message from "${channelLabel}".` : `No messages found in "${channelLabel}".`)}${subscriberNote}`,
      fetchedMessages.length > 0 ? 'success' : 'info'
    );
    showForwardView({ ...result, channelInput: query });
  } catch (error) {
    setFeedback(channelStatusEl, 'Failed to fetch channel messages.', 'error');
    console.error(error);
  } finally {
    fetchMessagesBtn.disabled = false;
  }
}

async function sendRecentMessage(event) {
  event.preventDefault();
  const recipient = recipientInput.value.trim();

  if (!lastChannelResult?.messageText) {
    setFeedback(forwardStatusEl, 'Please fetch channel messages first.', 'error');
    return;
  }

  if (!recipient) {
    setFeedback(forwardStatusEl, 'Please enter a WhatsApp group name.', 'error');
    return;
  }

  forwardBtn.disabled = true;
  setFeedback(
    forwardStatusEl,
    `Sending latest message to group "${recipient}"...`,
    'info'
  );

  try {
    const response = await apiFetch(`${API_URLS.whatsapp}/channels/forward`, {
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
    if (response.status === 401) {
      return;
    }
    const result = await response.json();

    if (!response.ok) {
      let feedback = result.message || 'Could not send message.';
      if (Array.isArray(result.matches) && result.matches.length > 0) {
        const labels = result.matches.map((m) =>
          typeof m === 'string' ? m : m.name
        );
        feedback += ` Matches: ${labels.join(', ')}`;
      } else if (
        Array.isArray(result.availableGroups) &&
        result.availableGroups.length > 0
      ) {
        feedback += ` Available groups: ${result.availableGroups.join(', ')}`;
      }
      setFeedback(forwardStatusEl, feedback, 'error');
      return;
    }

    setFeedback(
      forwardStatusEl,
      result.message || 'Message sent successfully.',
      'success'
    );
  } catch (error) {
    setFeedback(forwardStatusEl, 'Failed to send message.', 'error');
    console.error(error);
  } finally {
    forwardBtn.disabled = false;
  }
}

connectBtn?.addEventListener('click', connectWhatsApp);
logoutBtn?.addEventListener('click', logoutWhatsApp);
channelForm?.addEventListener('submit', fetchChannelMessages);
forwardForm?.addEventListener('submit', sendRecentMessage);

const user = await requireAuthenticatedUser();
if (user) {
  initNavbar(user);
  await checkStatus();
}
