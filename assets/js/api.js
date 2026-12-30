const TOKEN_KEY = 'wa_workspace_auth_token';
const AUTH_NOTICE_KEY = 'wa_workspace_auth_notice';

const body = document.body;

export const API_URLS = {
  auth: body?.dataset.authApi || 'http://localhost:3001/api/auth',
  config: body?.dataset.configApi || 'http://localhost:3001/api/config',
  whatsapp: body?.dataset.whatsappApi || 'http://localhost:3001/api/whatsapp',
};

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function saveToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function setAuthNotice(message, type = 'info') {
  if (!message) {
    sessionStorage.removeItem(AUTH_NOTICE_KEY);
    return;
  }
  sessionStorage.setItem(AUTH_NOTICE_KEY, JSON.stringify({ message, type }));
}

export function consumeAuthNotice() {
  const raw = sessionStorage.getItem(AUTH_NOTICE_KEY);
  if (!raw) {
    return null;
  }
  sessionStorage.removeItem(AUTH_NOTICE_KEY);
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function redirectToLogin(notice = '', type = 'info') {
  saveToken('');
  if (notice) {
    setAuthNotice(notice, type);
  }
  window.location.replace('login.php');
}

export async function apiFetch(url, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, { ...options, headers });
  const isProtected =
    url.startsWith(API_URLS.config) || url.startsWith(API_URLS.whatsapp);

  if (response.status === 401 && isProtected) {
    redirectToLogin('Your session has expired. Please sign in again.', 'info');
  }

  return response;
}

export async function requireAuthenticatedUser() {
  const token = getToken();
  if (!token) {
    redirectToLogin();
    return null;
  }

  try {
    const response = await fetch(`${API_URLS.auth}/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      redirectToLogin(
        response.status === 401
          ? ''
          : result.message || 'Unable to verify your session.',
        response.status === 401 ? 'info' : 'error'
      );
      return null;
    }

    const result = await response.json();
    const loadingView = document.getElementById('loadingView');
    const workspaceView = document.getElementById('workspaceView');
    if (loadingView) {
      loadingView.hidden = true;
    }
    if (workspaceView) {
      workspaceView.hidden = false;
    }
    return result.user;
  } catch (error) {
    console.error('Session verification failed:', error);
    redirectToLogin(
      'Cannot reach the authentication server. Make sure the Node.js API is running.',
      'error'
    );
    return null;
  }
}

export function setAlert(el, text, type = 'error') {
  if (!el) {
    return;
  }
  if (!text) {
    el.hidden = true;
    el.textContent = '';
    el.className = 'alert';
    return;
  }
  el.textContent = text;
  el.className = `alert alert-${type}`;
  el.hidden = false;
}

export function setFeedback(el, text, type = 'info') {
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

export function formatDateTime(isoString) {
  if (!isoString) {
    return '—';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return date.toLocaleString();
}
