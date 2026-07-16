/* RegisterX — login.js */
(function () {
  if (RX.currentUser()) { window.location.href = 'dashboard.html'; return; }

  const form = document.getElementById('loginForm');
  const loginI = document.getElementById('login');
  const pwI = document.getElementById('password');
  const btn = document.getElementById('loginBtn');
  const btnText = document.getElementById('loginBtnText');

  RX.bindTogglePassword(document.getElementById('togglePw'), pwI);

  function setErr(input, errId, show) { input.classList.toggle('invalid', show); document.getElementById(errId).classList.toggle('show', show); }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let ok = true;
    if (!loginI.value.trim()) { setErr(loginI, 'loginErr', true); ok = false; } else setErr(loginI, 'loginErr', false);
    if (!pwI.value) { setErr(pwI, 'pwErr', true); ok = false; } else setErr(pwI, 'pwErr', false);
    if (!ok) return;

    const user = RX.findUserByLogin(loginI.value.trim());
    if (!user) { RX.toast('Login failed', 'No account matches those details.', 'err'); return; }
    if (user.status === 'blocked') { RX.toast('Account blocked', 'Contact an administrator.', 'err'); return; }
    if (user.lockUntil && Date.now() < user.lockUntil) {
      RX.toast('Too many attempts', `Locked for ${Math.ceil((user.lockUntil - Date.now()) / 60000)} more minute(s).`, 'err');
      return;
    }

    btn.disabled = true;
    btnText.innerHTML = '<span class="spinner"></span> Verifying…';
    const enteredHash = await RX.hash(pwI.value);

    setTimeout(() => {
      if (enteredHash !== user.passwordHash) {
        const attempts = (user.failedAttempts || 0) + 1;
        const patch = { failedAttempts: attempts };
        if (attempts >= 5) { patch.lockUntil = Date.now() + 10 * 60000; RX.toast('Account locked', '5 failed attempts — try again in 10 minutes.', 'err'); }
        else RX.toast('Login failed', `Incorrect password. Attempt ${attempts} of 5.`, 'err');
        RX.updateUser(user.id, patch);
        btn.disabled = false; btnText.textContent = 'Log in';
        return;
      }
      RX.updateUser(user.id, { failedAttempts: 0, lockUntil: null, lastLogin: Date.now() });
      RX.setSession(user.id);
      RX.toast('Welcome back', user.fullName, 'ok');
      setTimeout(() => { window.location.href = user.role === 'admin' ? 'admin.html' : 'dashboard.html'; }, 500);
    }, 450);
  });
})();
