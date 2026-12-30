(() => {
  const TOKEN_KEY = 'wa_workspace_auth_token';

  const app = document.getElementById('whatsapp-app');
  const API = app?.dataset.api || 'http://localhost:3001/api/whatsapp';
  const AUTH_API = app?.dataset.authApi || 'http://localhost:3001/api/auth';

  // Views
  const authView = document.getElementById('authView');
  const loadingView = document.getElementById('loadingView');
  const workspaceView = document.getElementById('workspaceView');

  // Auth elements
  const loginTabBtn = document.getElementById('loginTabBtn');
  const registerTabBtn = document.getElementById('registerTabBtn');
  const authForm = document.getElementById('authForm');
  const authMessage = document.getElementById('authMessage');
  const nameFieldGroup = document.getElementById('nameFieldGroup');
  const authName = document.getElementById('authName');
  const authEmail = document.getElementById('authEmail');
  const authPassword = document.getElementById('authPassword');
  const passwordHint = document.getElementById('passwordHint');
  const togglePasswordBtn = document.getElementById('togglePasswordBtn');
  const authSubmitBtn = document.getElementById('authSubmitBtn');

  // Header user elements
  const userAvatar = document.getElementById('userAvatar');
  const userName = document.getElementById('userName');
  const userEmail = document.getElementById('userEmail');
  const signOutBtn = document.getElementById('signOutBtn');

  // WhatsApp connection elements
  const connectBtn = document.getElementById('connectBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const statusBadge = document.getElementById('statusBadge');
  const statusBadgeText = document.getElementById('statusBadgeText');
  const statusEl = document.getElementById('status');
  const qrPanel = document.getElementById('qrPanel');
  const qrImage = document.getElementById('qrImage');

  // Channel & forwarding elements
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

  let authMode = 'login';
  let authToken = localStorage.getItem(TOKEN_KEY) || '';
  let polling = null;
  let lastChannelResult = null;

  function showView(viewName) {
    authView.hidden = viewName !== 'auth';
    loadingView.hidden = viewName !== 'loading';
    workspaceView.hidden = viewName !== 'workspace';
  }

  function setAuthMessage(text, type = 'error') {
    if (!text) {
      authMessage.hidden = true;
      authMessage.textContent = '';
      authMessage.className = 'alert';
      return;
    }
    authMessage.textContent = text;
    authMessage.className = `alert alert-${type}`;
    authMessage.hidden = false;
  }

  function setFeedback(el, text, type = 'info') {
    if (!el) {
      return;
    }
    if (!text) {
      el.hidden = true;
      el.textContent = '';
      el.className = 'feedback-line';
      return;
    }
    el.textContent = text;
    el.className =
      type === 'error'
        ? 'feedback-line is-error'
        : type === 'success'
          ? 'feedback-line is-success'
          : 'feedback-line';
    el.hidden = false;
  }

  function setAuthMode(mode) {
    authMode = mode === 'register' ? 'register' : 'login';
    const isRegister = authMode === 'register';

    loginTabBtn.classList.toggle('is-active', !isRegister);
    loginTabBtn.setAttribute('aria-selected', String(!isRegister));
    registerTabBtn.classList.toggle('is-active', isRegister);
    registerTabBtn.setAttribute('aria-selected', String(isRegister));

    nameFieldGroup.hidden = !isRegister;
    authName.required = isRegister;
    passwordHint.hidden = !isRegister;
    authPassword.autocomplete = isRegister ? 'new-password' : 'current-password';
    authPassword.placeholder = isRegister
      ? 'Create a password (min 8 characters)'
      : 'Enter your password';
    authSubmitBtn.textContent = isRegister ? 'Create Account' : 'Sign In';
    setAuthMessage('');
  }

  function saveToken(token) {
    authToken = token || '';
    if (authToken) {
      localStorage.setItem(TOKEN_KEY, authToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  function setCurrentUser(user) {
    const displayName = user?.name || 'User';
    const initial = displayName.trim().charAt(0).toUpperCase() || 'U';
    userAvatar.textContent = initial;
    userName.textContent = displayName;
    userEmail.textContent = user?.email || '';
  }

  function stopPolling() {
    if (polling) {
      clearInterval(polling);
      polling = null;
    }
  }

  function resetToAuth(message = '', type = 'error') {
    stopPolling();
    saveToken('');
    setQrVisible(false);
    clearChannelView();
    updateStatusBadge('disconnected');
    updateButtons('disconnected');
    statusEl.textContent = 'Not connected';
    setAuthMode('login');
    if (message) {
      setAuthMessage(message, type);
    }
    showView('auth');
  }

  async function apiFetch(url, options = {}) {
    const headers = {
      ...(options.headers || {}),
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401 && url.startsWith(API)) {
      resetToAuth('Your session has expired. Please sign in again.', 'info');
    }

    return response;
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

  async function handleAuthSubmit(event) {
    event.preventDefault();
    const isRegister = authMode === 'register';
    const name = authName.value.trim();
    const email = authEmail.value.trim();
    const password = authPassword.value;

    if (isRegister && name.length < 2) {
      setAuthMessage('Please enter your full name (at least 2 characters).');
      authName.focus();
      return;
    }

    if (!email) {
      setAuthMessage('Please enter your email address.');
      authEmail.focus();
      return;
    }

    if (isRegister && password.length < 8) {
      setAuthMessage('Password must be at least 8 characters long.');
      authPassword.focus();
      return;
    }

    if (!password) {
      setAuthMessage('Please enter your password.');
      authPassword.focus();
      return;
    }

    authSubmitBtn.disabled = true;
    authSubmitBtn.textContent = isRegister ? 'Creating account...' : 'Signing in...';
    setAuthMessage('');

    try {
      const endpoint = isRegister ? `${AUTH_API}/register` : `${AUTH_API}/login`;
      const payload = isRegister ? { name, email, password } : { email, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        setAuthMessage(result.message || 'Authentication failed.');
        return;
      }

      saveToken(result.token);
      setCurrentUser(result.user);
      authForm.reset();
      showView('workspace');
      await checkStatus();
    } catch (error) {
      setAuthMessage('Cannot reach the authentication server. Make sure the Node.js API is running.');
      console.error('Auth failed:', error);
    } finally {
      authSubmitBtn.disabled = false;
      authSubmitBtn.textContent = authMode === 'register' ? 'Create Account' : 'Sign In';
    }
  }

  async function signOutAccount() {
    signOutBtn.disabled = true;
    stopPolling();

    try {
      if (authToken) {
        await apiFetch(`${AUTH_API}/logout`, { method: 'POST' });
      }
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      signOutBtn.disabled = false;
      resetToAuth('You have been signed out.', 'success');
    }
  }

  async function checkStatus() {
    if (!authToken) {
      return;
    }

    try {
      const response = await apiFetch(`${API}/status`);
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
      const response = await apiFetch(`${API}/connect`, { method: 'POST' });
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
      const response = await apiFetch(`${API}/logout`, { method: 'POST' });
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
      const url = `${API}/channels/messages?channel=${encodeURIComponent(query)}`;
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
      const fetchedMessages = Array.isArray(result.messages)
        ? result.messages
        : [];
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
      const response = await apiFetch(`${API}/channels/forward`, {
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

  async function restoreSession() {
    if (!authToken) {
      showView('auth');
      return;
    }

    showView('loading');
    try {
      const response = await fetch(`${AUTH_API}/me`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        resetToAuth(
          response.status === 401
            ? ''
            : result.message || 'Unable to verify your session.',
          response.status === 401 ? 'info' : 'error'
        );
        return;
      }

      const result = await response.json();
      setCurrentUser(result.user);
      showView('workspace');
      await checkStatus();
    } catch (error) {
      console.error('Session restore failed:', error);
      resetToAuth(
        'Cannot reach the authentication server. Make sure the Node.js API is running.',
        'error'
      );
    }
  }

  // Event bindings
  loginTabBtn?.addEventListener('click', () => setAuthMode('login'));
  registerTabBtn?.addEventListener('click', () => setAuthMode('register'));
  authForm?.addEventListener('submit', handleAuthSubmit);
  togglePasswordBtn?.addEventListener('click', () => {
    const isHidden = authPassword.type === 'password';
    authPassword.type = isHidden ? 'text' : 'password';
    togglePasswordBtn.textContent = isHidden ? 'Hide' : 'Show';
    togglePasswordBtn.setAttribute(
      'aria-label',
      isHidden ? 'Hide password' : 'Show password'
    );
  });

  signOutBtn?.addEventListener('click', signOutAccount);
  connectBtn?.addEventListener('click', connectWhatsApp);
  logoutBtn?.addEventListener('click', logoutWhatsApp);
  channelForm?.addEventListener('submit', fetchChannelMessages);
  forwardForm?.addEventListener('submit', sendRecentMessage);

  window.connectWhatsApp = connectWhatsApp;
  window.logoutWhatsApp = logoutWhatsApp;

  restoreSession();
})();
