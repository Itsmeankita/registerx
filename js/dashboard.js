/* RegisterX — dashboard.js */
(function () {
  const user = RX.requireAuth('login.html');
  if (!user) return;
  if (user.role === 'admin') { window.location.href = 'admin.html'; return; }

  function initials(name) { return (name || '?').split(' ').filter(Boolean).slice(0, 2).map(s => s[0].toUpperCase()).join(''); }
  function setAvatar(el, u) {
    if (u.photo) el.innerHTML = `<img src="${u.photo}">`; else el.textContent = initials(u.fullName);
  }
  function row(label, value) { return `<div class="review-item"><div class="r-label">${label}</div><div class="r-value">${value || '—'}</div></div>`; }

  function render() {
    const u = RX.findUserById(user.id);
    setAvatar(document.getElementById('topAvatar'), u);
    document.getElementById('welcomeTitle').textContent = `Welcome, ${u.fullName.split(' ')[0]} 👋`;
    document.getElementById('welcomeSub').textContent = `@${u.username} · ${u.email}`;

    const completion = RX.profileCompletion(u);
    document.getElementById('completionValue').textContent = completion + '%';
    document.getElementById('completionBar').style.width = completion + '%';

    let score = 40;
    if (u.photo) score += 15;
    if (u.account && u.account.recoveryEmail) score += 15;
    if (u.professional && u.professional.resumeName) score += 15;
    if ((u.failedAttempts || 0) === 0) score += 15;
    score = Math.min(score, 100);
    document.getElementById('securityValue').textContent = score + '/100';
    document.getElementById('securityBar').style.width = score + '%';

    document.getElementById('statusValue').textContent = u.status === 'active' ? 'Active ✅' : 'Blocked ⛔';
    document.getElementById('memberSince').textContent = 'Since ' + new Date(u.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' });
    document.getElementById('regIdValue').textContent = u.id.toUpperCase();

    const p = u.personal || {}, ed = u.education || {}, pr = u.professional || {};
    document.getElementById('summaryContent').innerHTML = `
      <div class="review-section-title">Personal</div>
      <div class="review-grid">
        ${row('Full name', u.fullName)}${row('Phone', u.phone)}
        ${row('Date of birth', p.dob)}${row('Gender', p.gender)}
        ${row('City', p.city)}${row('Country', p.country)}
      </div>
      <div class="review-section-title">Education</div>
      <div class="review-grid">
        ${row('Qualification', ed.qualification)}${row('College', ed.college)}
        ${row('Skills', (ed.skills || []).join(', '))}${row('Graduation year', ed.gradYear)}
      </div>
      <div class="review-section-title">Professional</div>
      <div class="review-grid">
        ${row('Preferred role', pr.jobRole)}${row('Experience', pr.experience)}
        ${row('Resume', pr.resumeName)}${row('Location', pr.preferredLocation)}
      </div>`;

    const missing = [];
    if (!u.photo) missing.push('Profile photo');
    if (!p.dob) missing.push('Date of birth');
    if (!p.address) missing.push('Address');
    if (!ed.qualification) missing.push('Qualification');
    if (!pr.resumeName) missing.push('Resume');
    if (!pr.jobRole) missing.push('Preferred job role');
    document.getElementById('missingList').innerHTML = missing.length
      ? missing.map(m => `<div style="padding:6px 0; border-bottom:1px solid var(--border-soft);">⚠️ ${m}</div>`).join('')
      : '<div>🎉 Your profile is fully complete!</div>';

    // QR code
    document.getElementById('qrcode').innerHTML = '';
    try {
      new QRCode(document.getElementById('qrcode'), {
        text: `RegisterX Profile\nName: ${u.fullName}\nUsername: ${u.username}\nEmail: ${u.email}\nRole: ${ed.jobRole || 'N/A'}`,
        width: 120, height: 120, colorDark: '#0b0f0e', colorLight: '#ffffff'
      });
    } catch (e) { /* QR lib may fail offline — non-critical */ }
  }
  render();

  document.getElementById('logoutBtn').addEventListener('click', () => { RX.clearSession(); window.location.href = 'login.html'; });

  document.getElementById('printBtn').addEventListener('click', () => window.print());

  document.getElementById('downloadPdfBtn').addEventListener('click', () => {
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      const u = RX.findUserById(user.id);
      let y = 20;
      doc.setFontSize(18); doc.text('RegisterX — Registration Summary', 14, y); y += 10;
      doc.setFontSize(11);
      const lines = [
        `Name: ${u.fullName}`, `Username: ${u.username}`, `Email: ${u.email}`, `Phone: ${u.phone}`,
        `Registration ID: ${u.id}`, `Member since: ${new Date(u.createdAt).toLocaleDateString()}`,
        '', `Qualification: ${(u.education || {}).qualification || '-'}`, `College: ${(u.education || {}).college || '-'}`,
        `Skills: ${((u.education || {}).skills || []).join(', ') || '-'}`,
        '', `Preferred role: ${(u.professional || {}).jobRole || '-'}`, `Experience: ${(u.professional || {}).experience || '-'}`
      ];
      lines.forEach(l => { doc.text(l, 14, y); y += 8; });
      doc.save(`registerx-${u.username}.pdf`);
      RX.toast('PDF downloaded', '', 'ok');
    } catch (e) {
      RX.toast('Could not generate PDF', 'Try the print option instead.', 'err');
    }
  });

  /* ---------- confirm modal + delete ---------- */
  const modal = document.getElementById('confirmModal');
  function openConfirm(title, body, onOk) {
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmBody').textContent = body;
    modal.classList.add('show');
    const okBtn = document.getElementById('confirmOk'), cancelBtn = document.getElementById('confirmCancel');
    function close() { modal.classList.remove('show'); okBtn.removeEventListener('click', onOkWrap); cancelBtn.removeEventListener('click', close); }
    function onOkWrap() { close(); onOk(); }
    okBtn.addEventListener('click', onOkWrap); cancelBtn.addEventListener('click', close);
  }
  document.getElementById('deleteAccountBtn').addEventListener('click', () => {
    openConfirm('Delete your account?', 'This permanently removes your registration data from this browser.', () => {
      RX.saveUsers(RX.getUsers().filter(u => u.id !== user.id));
      RX.clearSession();
      RX.toast('Account deleted', '', 'ok');
      setTimeout(() => window.location.href = 'login.html', 600);
    });
  });
})();
