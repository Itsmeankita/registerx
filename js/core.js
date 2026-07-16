/* =========================================================
   RegisterX — core.js
   Shared utilities. DEMO ONLY — everything lives in the
   browser's localStorage; there is no real server, email,
   SMS, or OCR/face/fingerprint verification behind any of
   the "(Demo)" features.
========================================================= */
const RX = (() => {
  const KEYS = {
    users: 'rx_users',
    session: 'rx_session',
    otp: 'rx_otp',
    theme: 'rx_theme',
    draft: 'rx_draft'
  };

  function read(key, fallback) { try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; } catch (e) { return fallback; } }
  function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

  async function hash(text) {
    const enc = new TextEncoder().encode('rx-salt::' + text);
    const buf = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  function randomCode(len = 6) { let s = ''; for (let i = 0; i < len; i++) s += Math.floor(Math.random() * 10); return s; }
  function uid() { return 'r_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  function getUsers() { return read(KEYS.users, []); }
  function saveUsers(list) { write(KEYS.users, list); }
  function findUserByLogin(v) {
    const val = (v || '').trim().toLowerCase();
    return getUsers().find(u => u.username.toLowerCase() === val || u.email.toLowerCase() === val);
  }
  function findUserById(id) { return getUsers().find(u => u.id === id); }
  function updateUser(id, patch) {
    const list = getUsers();
    const idx = list.findIndex(u => u.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch };
    saveUsers(list);
    return list[idx];
  }

  function seedAdmin() {
    const users = getUsers();
    if (!users.some(u => u.role === 'admin')) {
      hash('Admin@123').then(pwHash => {
        const admin = {
          id: uid(), fullName: 'System Admin', username: 'admin', email: 'admin@registerx.demo',
          phone: '9999999999', passwordHash: pwHash, role: 'admin', status: 'active',
          photo: null, createdAt: Date.now(),
          personal: {}, account: {}, education: {}, professional: {}
        };
        saveUsers([admin, ...getUsers()]);
      });
    }
  }

  /* ---------- session ---------- */
  function getSession() { return read(KEYS.session, null); }
  function setSession(userId) { write(KEYS.session, { userId, at: Date.now() }); }
  function clearSession() { localStorage.removeItem(KEYS.session); }
  function currentUser() {
    const s = getSession();
    if (!s) return null;
    return findUserById(s.userId) || null;
  }
  function requireAuth(redirectTo = 'login.html') {
    const u = currentUser();
    if (!u) { window.location.href = redirectTo; return null; }
    return u;
  }
  function requireAdmin() {
    const u = requireAuth();
    if (u && u.role !== 'admin') { window.location.href = 'dashboard.html'; return null; }
    return u;
  }

  /* ---------- draft autosave ---------- */
  function saveDraft(data) { write(KEYS.draft, data); }
  function loadDraft() { return read(KEYS.draft, null); }
  function clearDraft() { localStorage.removeItem(KEYS.draft); }

  /* ---------- theme ---------- */
  function applyTheme(t) { document.documentElement.setAttribute('data-theme', t); write(KEYS.theme, t); }
  function initTheme() { applyTheme(read(KEYS.theme, 'dark')); }
  function toggleTheme() { applyTheme(read(KEYS.theme, 'dark') === 'dark' ? 'light' : 'dark'); }

  /* ---------- toasts ---------- */
  function ensureStack() {
    let s = document.querySelector('.toast-stack');
    if (!s) { s = document.createElement('div'); s.className = 'toast-stack'; document.body.appendChild(s); }
    return s;
  }
  function toast(title, body = '', type = 'ok') {
    const stack = ensureStack();
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<div class="t-title">${title}</div>${body ? `<div class="t-body">${body}</div>` : ''}`;
    stack.appendChild(el);
    setTimeout(() => { el.classList.add('leaving'); setTimeout(() => el.remove(), 250); }, 3800);
  }

  /* ---------- ripple ---------- */
  function bindRipples() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn');
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const r = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      r.className = 'ripple';
      r.style.width = r.style.height = size + 'px';
      r.style.left = (e.clientX - rect.left - size / 2) + 'px';
      r.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(r);
      setTimeout(() => r.remove(), 550);
    });
  }

  /* ---------- password strength ---------- */
  function passwordScore(pw) {
    let score = 0;
    if (!pw) return 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return Math.min(score, 5);
  }
  function bindPasswordStrength(input, meter, label) {
    const bars = meter.querySelectorAll('i');
    const labels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'];
    const colors = ['var(--danger)', 'var(--danger)', 'var(--warning)', 'var(--warning)', 'var(--success)', 'var(--accent)'];
    input.addEventListener('input', () => {
      const score = passwordScore(input.value);
      bars.forEach((b, i) => { b.style.background = i < score ? colors[score] : 'var(--border-soft)'; });
      label.textContent = input.value ? labels[score] : '';
    });
  }
  function bindTogglePassword(btn, input) {
    btn.addEventListener('click', () => {
      const isPw = input.type === 'password';
      input.type = isPw ? 'text' : 'password';
      btn.innerHTML = isPw ? EYE_OFF : EYE_ON;
    });
  }
  const EYE_ON = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;
  const EYE_OFF = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.6 21.6 0 0 1 5.06-6.06M9.9 4.24A10.4 10.4 0 0 1 12 4c7 0 11 7 11 7a21.6 21.6 0 0 1-2.34 3.29M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/></svg>`;

  /* ---------- CAPTCHA (demo, simple arithmetic) ---------- */
  function newCaptcha() {
    const a = Math.floor(Math.random() * 9) + 1, b = Math.floor(Math.random() * 9) + 1;
    return { question: `${a} + ${b}`, answer: a + b };
  }

  /* ---------- device info ---------- */
  function deviceInfo() {
    const ua = navigator.userAgent;
    let browser = 'Unknown browser';
    if (ua.includes('Edg/')) browser = 'Edge'; else if (ua.includes('Chrome/') && !ua.includes('Chromium')) browser = 'Chrome';
    else if (ua.includes('Firefox/')) browser = 'Firefox'; else if (ua.includes('Safari/') && !ua.includes('Chrome')) browser = 'Safari';
    let os = 'Unknown OS';
    if (ua.includes('Windows')) os = 'Windows'; else if (ua.includes('Mac OS')) os = 'macOS';
    else if (ua.includes('Android')) os = 'Android'; else if (ua.includes('Linux')) os = 'Linux';
    else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
    return `${browser} on ${os}`;
  }

  /* ---------- profile completion ---------- */
  function profileCompletion(u) {
    const fields = [
      u.fullName, u.email, u.phone, u.photo,
      u.personal && u.personal.dob, u.personal && u.personal.gender, u.personal && u.personal.address,
      u.education && u.education.qualification, u.education && u.education.college,
      u.professional && u.professional.jobRole, u.professional && u.professional.resumeName
    ];
    const filled = fields.filter(Boolean).length;
    return Math.round((filled / fields.length) * 100);
  }

  return {
    KEYS, read, write, hash, randomCode, uid,
    getUsers, saveUsers, findUserByLogin, findUserById, updateUser, seedAdmin,
    getSession, setSession, clearSession, currentUser, requireAuth, requireAdmin,
    saveDraft, loadDraft, clearDraft,
    initTheme, applyTheme, toggleTheme,
    toast, bindRipples,
    passwordScore, bindPasswordStrength, bindTogglePassword,
    newCaptcha, deviceInfo, profileCompletion
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  RX.initTheme();
  RX.seedAdmin();
  RX.bindRipples();
  document.querySelectorAll('[data-theme-toggle]').forEach(b => b.addEventListener('click', () => RX.toggleTheme()));
});
