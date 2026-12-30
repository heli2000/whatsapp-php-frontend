import { API_URLS, apiFetch, getToken, redirectToLogin } from './api.js';

export function initNavbar(user) {
  const userAvatar = document.getElementById('userAvatar');
  const userName = document.getElementById('userName');
  const userEmail = document.getElementById('userEmail');
  const signOutBtn = document.getElementById('signOutBtn');

  const displayName = user?.name || 'User';
  if (userAvatar) {
    userAvatar.textContent = displayName.trim().charAt(0).toUpperCase() || 'U';
  }
  if (userName) {
    userName.textContent = displayName;
  }
  if (userEmail) {
    userEmail.textContent = user?.email || '';
  }

  signOutBtn?.addEventListener('click', async () => {
    signOutBtn.disabled = true;
    try {
      if (getToken()) {
        await apiFetch(`${API_URLS.auth}/logout`, { method: 'POST' });
      }
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      redirectToLogin('You have been signed out.', 'success');
    }
  });
}

export function setNavConnectionStatus(status) {
  const navConnDot = document.getElementById('navConnDot');
  if (!navConnDot) {
    return;
  }
  const allowed = ['disconnected', 'connecting', 'qr_ready', 'connected', 'error'];
  const normalized = allowed.includes(status) ? status : 'disconnected';
  navConnDot.className = `nav-dot dot-${normalized}`;
}
