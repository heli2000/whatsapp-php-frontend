import {
  API_URLS,
  apiFetch,
  formatDateTime,
  requireAuthenticatedUser,
  setAlert,
} from './api.js';
import { initNavbar, setNavConnectionStatus } from './nav.js';

const waDisconnectedBanner = document.getElementById('waDisconnectedBanner');
const configForm = document.getElementById('configForm');
const configEnabledInput = document.getElementById('configEnabledInput');
const configEnabledLabel = document.getElementById('configEnabledLabel');
const configAlert = document.getElementById('configAlert');
const configChannelInput = document.getElementById('configChannelInput');
const groupEntryInput = document.getElementById('groupEntryInput');
const addGroupBtn = document.getElementById('addGroupBtn');
const groupChipsList = document.getElementById('groupChipsList');
const groupCountBadge = document.getElementById('groupCountBadge');
const groupEmptyHint = document.getElementById('groupEmptyHint');
const currentBrandNameInput = document.getElementById('currentBrandNameInput');
const brandTitleInput = document.getElementById('brandTitleInput');
const previewPositionTag = document.getElementById('previewPositionTag');
const brandMessagePreview = document.getElementById('brandMessagePreview');
const saveConfigBtn = document.getElementById('saveConfigBtn');
const checkNowBtn = document.getElementById('checkNowBtn');

const activityCard = document.getElementById('activityCard');
const activitySubtitle = document.getElementById('activitySubtitle');
const activityBadge = document.getElementById('activityBadge');
const activityBadgeText = document.getElementById('activityBadgeText');
const metaChannelName = document.getElementById('metaChannelName');
const metaGroupCount = document.getElementById('metaGroupCount');
const metaLastChecked = document.getElementById('metaLastChecked');
const metaLastForwarded = document.getElementById('metaLastForwarded');
const activityErrorBox = document.getElementById('activityErrorBox');
const forwardedLogsList = document.getElementById('forwardedLogsList');
const logsEmptyState = document.getElementById('logsEmptyState');

let selectedGroups = [];
let unmatchedGroupNames = new Set();

function getSelectedBrandPosition() {
  const checked = document.querySelector('input[name="brandPosition"]:checked');
  return checked?.value === 'bottom' ? 'bottom' : 'top';
}

function setSelectedBrandPosition(position) {
  const targetValue = position === 'bottom' ? 'bottom' : 'top';
  const radio = document.querySelector(
    `input[name="brandPosition"][value="${targetValue}"]`
  );
  if (radio) {
    radio.checked = true;
  }
}

function updateEnabledLabel() {
  const enabled = Boolean(configEnabledInput?.checked);
  configEnabledLabel.textContent = enabled ? 'Active' : 'Paused';
  configEnabledLabel.style.color = enabled ? 'var(--green-800)' : 'var(--slate-500)';
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function updateBrandPreview() {
  const currentBrand = currentBrandNameInput.value.trim();
  const newBrand = brandTitleInput.value.trim();
  const position = getSelectedBrandPosition();

  const sampleBody = 'Today result update is ready.';
  const sampleMessage = currentBrand
    ? (position === 'bottom'
        ? `${sampleBody}\n\n${currentBrand}`
        : `${currentBrand}\n\n${sampleBody}`)
    : sampleBody;

  if (!newBrand) {
    previewPositionTag.textContent = currentBrand
      ? 'Enter New Brand Title'
      : `Fallback: ${position === 'bottom' ? 'Bottom' : 'Top'}`;
    brandMessagePreview.textContent = sampleMessage;
    return;
  }

  if (currentBrand) {
    const regex = new RegExp(escapeRegExp(currentBrand), 'giu');
    if (regex.test(sampleMessage)) {
      previewPositionTag.textContent = 'Replaced Brand in Message';
      brandMessagePreview.textContent = sampleMessage.replace(regex, () => newBrand);
      return;
    }
  }

  previewPositionTag.textContent =
    position === 'bottom' ? 'Fallback: Title at Bottom' : 'Fallback: Title at Top';
  brandMessagePreview.textContent =
    position === 'bottom'
      ? `${sampleMessage}\n\n${newBrand}`
      : `${newBrand}\n\n${sampleMessage}`;
}

function renderGroupChips() {
  groupChipsList.innerHTML = '';
  const count = selectedGroups.length;
  groupCountBadge.textContent = `${count} group${count === 1 ? '' : 's'}`;
  groupEmptyHint.textContent =
    count === 0
      ? 'Add as many groups as you want. Press Enter or click + Add Group after each name.'
      : 'Tip: Click × on any group chip to remove it.';

  selectedGroups.forEach((groupName, index) => {
    const chip = document.createElement('span');
    const isUnmatched = unmatchedGroupNames.has(groupName.toLowerCase());
    chip.className = `group-chip${isUnmatched ? ' is-unmatched' : ''}`;
    if (isUnmatched) {
      chip.title = 'This group name was not found in your connected WhatsApp account.';
    }

    const label = document.createElement('span');
    label.textContent = groupName;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'chip-remove';
    removeBtn.setAttribute('aria-label', `Remove ${groupName}`);
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => {
      selectedGroups.splice(index, 1);
      unmatchedGroupNames.delete(groupName.toLowerCase());
      renderGroupChips();
    });

    chip.append(label, removeBtn);
    groupChipsList.appendChild(chip);
  });
}

function addGroupsFromInput() {
  const raw = groupEntryInput.value.trim();
  if (!raw) {
    groupEntryInput.focus();
    return;
  }

  const parts = raw
    .split(/[,\n]+/)
    .map((item) => item.trim().replace(/\s+/g, ' '))
    .filter(Boolean);

  const existingLower = new Set(selectedGroups.map((g) => g.toLowerCase()));
  let added = 0;

  for (const part of parts) {
    const key = part.toLowerCase();
    if (existingLower.has(key)) {
      continue;
    }
    existingLower.add(key);
    selectedGroups.push(part);
    added++;
  }

  groupEntryInput.value = '';
  if (added > 0) {
    renderGroupChips();
  }
  groupEntryInput.focus();
}

function renderLogs(logs) {
  forwardedLogsList.innerHTML = '';
  if (!Array.isArray(logs) || logs.length === 0) {
    logsEmptyState.hidden = false;
    return;
  }

  logsEmptyState.hidden = true;
  for (const log of logs) {
    const li = document.createElement('li');
    li.className = 'log-item';

    const top = document.createElement('div');
    top.className = 'log-item-top';

    const hasFailures =
      Array.isArray(log.failedGroups) && log.failedGroups.length > 0;
    const badge = document.createElement('span');
    badge.className = `log-badge${hasFailures ? ' is-partial' : ''}`;
    badge.textContent = `Sent to ${log.sentGroupCount} group${log.sentGroupCount === 1 ? '' : 's'}`;

    const time = document.createElement('span');
    time.textContent = formatDateTime(log.forwardedAt);

    top.append(badge, time);

    const preview = document.createElement('div');
    preview.className = 'log-preview';
    preview.textContent = log.messagePreview || '(empty message)';

    li.append(top, preview);

    if (hasFailures) {
      const errLine = document.createElement('div');
      errLine.className = 'log-errors';
      errLine.textContent = `Issues: ${log.failedGroups.join(' · ')}`;
      li.appendChild(errLine);
    }

    forwardedLogsList.appendChild(li);
  }
}

function renderConfigState(data) {
  const cfg = data?.config;
  const waConnected = Boolean(data?.whatsappConnected);

  waDisconnectedBanner.hidden = waConnected;
  setNavConnectionStatus(waConnected ? 'connected' : 'disconnected');

  if (!cfg) {
    activityCard.hidden = true;
    checkNowBtn.hidden = true;
    return;
  }

  configChannelInput.value = cfg.channelInput || '';
  selectedGroups = Array.isArray(cfg.groupNames) ? [...cfg.groupNames] : [];
  currentBrandNameInput.value = cfg.currentBrandName || '';
  brandTitleInput.value = cfg.brandTitle || '';
  setSelectedBrandPosition(cfg.brandPosition || 'top');
  configEnabledInput.checked = Boolean(cfg.isEnabled);

  if (data?.groupCheck?.unmatched) {
    unmatchedGroupNames = new Set(
      data.groupCheck.unmatched.map((item) =>
        String(item.inputName || '').toLowerCase()
      )
    );
  }

  updateEnabledLabel();
  renderGroupChips();
  updateBrandPreview();

  activityCard.hidden = false;
  checkNowBtn.hidden = !waConnected;

  metaChannelName.textContent = cfg.channelName || cfg.channelInput || '—';
  metaGroupCount.textContent = String(selectedGroups.length);
  metaLastChecked.textContent = formatDateTime(cfg.lastCheckedAt);
  metaLastForwarded.textContent = formatDateTime(cfg.lastForwardedAt);

  if (!cfg.isEnabled) {
    activityBadge.className = 'status-badge status-disconnected';
    activityBadgeText.textContent = 'Paused';
    activitySubtitle.textContent =
      'Auto-forwarding is paused. Toggle Active and save to resume.';
  } else if (!waConnected) {
    activityBadge.className = 'status-badge status-qr_ready';
    activityBadgeText.textContent = 'Waiting for WhatsApp';
    activitySubtitle.textContent =
      'Connect WhatsApp so this service can listen and forward new channel messages.';
  } else {
    activityBadge.className = 'status-badge status-connected';
    activityBadgeText.textContent = 'Listening';
    const pollText = data?.pollIntervalSeconds
      ? ` Checking every ${data.pollIntervalSeconds}s + real-time listener.`
      : '';
    activitySubtitle.textContent = `Actively forwarding new messages.${pollText}`;
  }

  setAlert(activityErrorBox, cfg.lastError || '', 'error');
  renderLogs(data?.logs || []);
}

async function loadConfig() {
  try {
    const response = await apiFetch(API_URLS.config);
    if (response.status === 401) {
      return;
    }
    const result = await response.json();
    if (!response.ok) {
      setAlert(configAlert, result.message || 'Could not load configuration.');
      return;
    }
    renderConfigState(result);
  } catch (error) {
    setAlert(configAlert, 'Cannot load configuration from the server.');
    console.error('Config load failed:', error);
  }
}

async function handleSaveConfig(event) {
  event.preventDefault();

  if (groupEntryInput.value.trim()) {
    addGroupsFromInput();
  }

  const channelInput = configChannelInput.value.trim();
  const currentBrandName = currentBrandNameInput.value.trim();
  const brandTitle = brandTitleInput.value.trim();
  const brandPosition = getSelectedBrandPosition();
  const isEnabled = Boolean(configEnabledInput.checked);

  if (!channelInput) {
    setAlert(configAlert, 'Please enter the channel name to fetch messages from.');
    configChannelInput.focus();
    return;
  }

  if (selectedGroups.length === 0) {
    setAlert(configAlert, 'Please add at least one WhatsApp group name.');
    groupEntryInput.focus();
    return;
  }

  if (!currentBrandName) {
    setAlert(configAlert, 'Please enter the current channel brand name to replace.');
    currentBrandNameInput.focus();
    return;
  }

  if (!brandTitle) {
    setAlert(configAlert, 'Please enter your new brand title name.');
    brandTitleInput.focus();
    return;
  }

  saveConfigBtn.disabled = true;
  saveConfigBtn.textContent = 'Saving...';
  setAlert(configAlert, '');

  try {
    const response = await apiFetch(API_URLS.config, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channelInput,
        groupNames: selectedGroups,
        currentBrandName,
        brandTitle,
        brandPosition,
        isEnabled,
      }),
    });
    if (response.status === 401) {
      return;
    }
    const result = await response.json();

    if (!response.ok) {
      setAlert(configAlert, result.message || 'Failed to save configuration.');
      return;
    }

    unmatchedGroupNames = new Set(
      (result.groupCheck?.unmatched || []).map((item) =>
        String(item.inputName || '').toLowerCase()
      )
    );

    renderConfigState(result);

    if (Array.isArray(result.warnings) && result.warnings.length > 0) {
      setAlert(
        configAlert,
        `${result.message} Note: ${result.warnings.join(' ')}`,
        'info'
      );
    } else {
      setAlert(configAlert, result.message || 'Configuration saved.', 'success');
    }
  } catch (error) {
    setAlert(configAlert, 'Failed to reach server while saving configuration.');
    console.error('Save config error:', error);
  } finally {
    saveConfigBtn.disabled = false;
    saveConfigBtn.textContent = 'Save Configuration';
  }
}

async function handleCheckNow() {
  checkNowBtn.disabled = true;
  checkNowBtn.textContent = 'Checking...';

  try {
    const response = await apiFetch(`${API_URLS.config}/check`, { method: 'POST' });
    if (response.status === 401) {
      return;
    }
    const result = await response.json();
    if (!response.ok) {
      setAlert(configAlert, result.message || 'Could not check channel.');
      return;
    }

    renderConfigState(result);
    setAlert(
      configAlert,
      result.message || 'Channel check complete.',
      result.result?.error ? 'error' : 'success'
    );
  } catch (error) {
    setAlert(configAlert, 'Failed to check channel right now.');
    console.error('Check now error:', error);
  } finally {
    checkNowBtn.disabled = false;
    checkNowBtn.textContent = 'Check for New Messages';
  }
}

configEnabledInput?.addEventListener('change', updateEnabledLabel);
addGroupBtn?.addEventListener('click', addGroupsFromInput);
groupEntryInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    addGroupsFromInput();
  }
});
currentBrandNameInput?.addEventListener('input', updateBrandPreview);
brandTitleInput?.addEventListener('input', updateBrandPreview);
document.querySelectorAll('input[name="brandPosition"]').forEach((radio) => {
  radio.addEventListener('change', updateBrandPreview);
});
configForm?.addEventListener('submit', handleSaveConfig);
checkNowBtn?.addEventListener('click', handleCheckNow);

renderGroupChips();
updateEnabledLabel();
updateBrandPreview();

const user = await requireAuthenticatedUser();
if (user) {
  initNavbar(user);
  await loadConfig();
}
