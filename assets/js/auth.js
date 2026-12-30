import {
  API_URLS,
  consumeAuthNotice,
  getToken,
  saveToken,
  setAlert,
} from './api.js';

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

let authMode = 'login';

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
  setAlert(authMessage, '');
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  const isRegister = authMode === 'register';
  const name = authName.value.trim();
  const email = authEmail.value.trim();
  const password = authPassword.value;

  if (isRegister && name.length < 2) {
    setAlert(authMessage, 'Please enter your full name (at least 2 characters).');
    authName.focus();
    return;
  }

  if (!email) {
    setAlert(authMessage, 'Please enter your email address.');
    authEmail.focus();
    return;
  }

  if (isRegister && password.length < 8) {
    setAlert(authMessage, 'Password must be at least 8 characters long.');
    authPassword.focus();
    return;
  }

  if (!password) {
    setAlert(authMessage, 'Please enter your password.');
    authPassword.focus();
    return;
  }

  authSubmitBtn.disabled = true;
  authSubmitBtn.textContent = isRegister ? 'Creating account...' : 'Signing in...';
  setAlert(authMessage, '');

  try {
    const endpoint = isRegister ? `${API_URLS.auth}/register` : `${API_URLS.auth}/login`;
    const payload = isRegister ? { name, email, password } : { email, password };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (!response.ok) {
      setAlert(authMessage, result.message || 'Authentication failed.');
      return;
    }

    saveToken(result.token);
    window.location.replace('configuration.php');
  } catch (error) {
    setAlert(
      authMessage,
      'Cannot reach the authentication server. Make sure the Node.js API is running.'
    );
    console.error('Auth failed:', error);
  } finally {
    authSubmitBtn.disabled = false;
    authSubmitBtn.textContent = authMode === 'register' ? 'Create Account' : 'Sign In';
  }
}

async function redirectIfAlreadySignedIn() {
  const token = getToken();
  if (!token) {
    return;
  }

  try {
    const response = await fetch(`${API_URLS.auth}/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.ok) {
      window.location.replace('configuration.php');
    } else if (response.status === 401) {
      saveToken('');
    }
  } catch {
    // Stay on login page if server is unreachable.
  }
}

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

const notice = consumeAuthNotice();
if (notice?.message) {
  setAlert(authMessage, notice.message, notice.type || 'info');
}

redirectIfAlreadySignedIn();
