/* RegisterX — admin.js */
(function () {
  const admin = RX.requireAdmin();
  if (!admin) return;

  document.getElementById('topAvatar').textContent = (admin.fullName || 'A')[0].toUpperCase();
  document.getElementById('logoutBtn').addEventListener('click', () => { RX.clearSession(); window.location.href = 'login.html'; });

  let searchTerm = '', statusFilter = '';
  document.getElementById('userSearch').addEventListener('input', (e) => { searchTerm = e.target.value.toLowerCase(); render(); });
  document.getElementById('statusFilter').addEventListener('change', (e) => { statusFilter = e.target.value; render(); });

  function fmtDate(ts) { return ts ? new Date(ts).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—'; }
  function initials(name) { return (name || '?').split(' ').filter(Boolean).slice(0, 2).map(s => s[0].toUpperCase()).join(''); }
  function renderBarChart(id, labels, counts, colorVar = null) {
    const el = document.getElementById(id);
    el.innerHTML = '';
    const max = Math.max(1, ...counts);
    counts.forEach((c, i) => {
      const bar = document.createElement('div');
      bar.className = 'bar';
      bar.style.height = (c / max * 100) + '%';
      if (colorVar) bar.style.background = colorVar[i % colorVar.length];
      bar.innerHTML = `<span>${labels[i]}</span>`;
      el.appendChild(bar);
    });
  }

  function render() {
    const allUsers = RX.getUsers().filter(u => u.role !== 'admin');

    document.getElementById('statTotal').textContent = allUsers.length;
    document.getElementById('statActive').textContent = allUsers.filter(u => u.status === 'active').length;
    document.getElementById('statBlocked').textContent = allUsers.filter(u => u.status === 'blocked').length;
    const avgCompletion = allUsers.length ? Math.round(allUsers.reduce((s, u) => s + RX.profileCompletion(u), 0) / allUsers.length) : 0;
    document.getElementById('statAvgCompletion').textContent = avgCompletion + '%';

    // registrations last 7 days
    const dayLabels = [], counts = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      dayLabels.push(d.toLocaleDateString(undefined, { weekday: 'short' }));
      counts.push(allUsers.filter(u => new Date(u.createdAt).toDateString() === d.toDateString()).length);
    }
    renderBarChart('regChart', dayLabels, counts);

    // gender split
    const genders = ['Male', 'Female', 'Prefer not to say'];
    const genderCounts = genders.map(g => allUsers.filter(u => (u.personal || {}).gender === g).length);
    renderBarChart('genderChart', ['M', 'F', 'Other'], genderCounts, ['var(--accent)', 'var(--accent-2)', 'var(--text-faint)']);

    // top countries
    const countryMap = {};
    allUsers.forEach(u => { const c = (u.personal || {}).country; if (c) countryMap[c] = (countryMap[c] || 0) + 1; });
    const topCountries = Object.entries(countryMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (topCountries.length) renderBarChart('countryChart', topCountries.map(c => c[0].slice(0, 6)), topCountries.map(c => c[1]));
    else document.getElementById('countryChart').innerHTML = '<div class="empty-state" style="padding:10px;">No country data yet.</div>';

    // users table
    const filtered = allUsers.filter(u => {
      const matchesSearch = !searchTerm || u.fullName.toLowerCase().includes(searchTerm) || u.username.toLowerCase().includes(searchTerm) || u.email.toLowerCase().includes(searchTerm);
      const matchesStatus = !statusFilter || u.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
    document.getElementById('userCountLabel').textContent = `${filtered.length} of ${allUsers.length} users`;

    const tbody = document.querySelector('#usersTable tbody');
    tbody.innerHTML = '';
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-faint);">No users match.</td></tr>`;
    } else {
      filtered.forEach(u => {
        const completion = RX.profileCompletion(u);
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><div style="display:flex; align-items:center; gap:10px;">
            <div class="avatar-sm">${u.photo ? `<img src="${u.photo}">` : initials(u.fullName)}</div>
            <div><div style="font-weight:600;">${u.fullName}</div><div style="font-size:11.5px; color:var(--text-faint);">@${u.username}</div></div>
          </div></td>
          <td>${u.email}<br><span style="font-size:11.5px; color:var(--text-faint);">${u.phone || ''}</span></td>
          <td>${completion}%</td>
          <td><span class="badge ${u.status === 'active' ? 'ok' : 'err'}">${u.status}</span></td>
          <td>${fmtDate(u.createdAt)}</td>
          <td style="white-space:nowrap;">
            <button class="icon-action" data-act="view" data-id="${u.id}" title="View details">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
            <button class="icon-action" data-act="edit" data-id="${u.id}" title="Edit">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            </button>
            <button class="icon-action" data-act="toggleStatus" data-id="${u.id}" title="${u.status === 'active' ? 'Block' : 'Unblock'}">
              ${u.status === 'active' ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M5 5l14 14"/></svg>' : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></svg>'}
            </button>
            <button class="icon-action danger" data-act="delete" data-id="${u.id}" title="Delete">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>
            </button>
          </td>`;
        tbody.appendChild(tr);
      });
    }
  }

  /* ---------- modals ---------- */
  const confirmModal = document.getElementById('confirmModal');
  function openConfirm(title, body, onOk) {
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmBody').textContent = body;
    confirmModal.classList.add('show');
    const okBtn = document.getElementById('confirmOk'), cancelBtn = document.getElementById('confirmCancel');
    function close() { confirmModal.classList.remove('show'); okBtn.removeEventListener('click', wrap); cancelBtn.removeEventListener('click', close); }
    function wrap() { close(); onOk(); }
    okBtn.addEventListener('click', wrap); cancelBtn.addEventListener('click', close);
  }

  const detailModal = document.getElementById('detailModal');
  document.getElementById('detailClose').addEventListener('click', () => detailModal.classList.remove('show'));
  function openDetail(u) {
    document.getElementById('detailName').textContent = u.fullName;
    const p = u.personal || {}, ed = u.education || {}, pr = u.professional || {};
    document.getElementById('detailBody').innerHTML = `
      <p style="font-size:13px; color:var(--text-muted); margin-bottom:10px;"><b>${u.email}</b> · ${u.phone || '—'}</p>
      <p style="font-size:12.5px; color:var(--text-faint); margin-bottom:4px;">PERSONAL</p>
      <p style="font-size:13px; margin-bottom:10px;">${p.city || '—'}, ${p.country || '—'} · ${p.gender || '—'} · DOB ${p.dob || '—'}</p>
      <p style="font-size:12.5px; color:var(--text-faint); margin-bottom:4px;">EDUCATION</p>
      <p style="font-size:13px; margin-bottom:10px;">${ed.qualification || '—'} at ${ed.college || '—'} · Skills: ${(ed.skills || []).join(', ') || '—'}</p>
      <p style="font-size:12.5px; color:var(--text-faint); margin-bottom:4px;">PROFESSIONAL</p>
      <p style="font-size:13px;">${pr.jobRole || '—'} · ${pr.experience || '—'} · Resume: ${pr.resumeName || 'Not uploaded'}</p>`;
    detailModal.classList.add('show');
  }

  document.querySelector('#usersTable tbody').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const id = btn.dataset.id;
    const target = RX.findUserById(id);
    if (!target) return;

    if (btn.dataset.act === 'view') openDetail(target);

    if (btn.dataset.act === 'edit') {
      const newName = prompt('Full name:', target.fullName);
      if (newName === null) return;
      const newPhone = prompt('Phone:', target.phone);
      if (newPhone === null) return;
      RX.updateUser(id, { fullName: newName.trim() || target.fullName, phone: newPhone.trim() || target.phone });
      RX.toast('User updated', '', 'ok');
      render();
    }

    if (btn.dataset.act === 'toggleStatus') {
      const next = target.status === 'active' ? 'blocked' : 'active';
      RX.updateUser(id, { status: next });
      RX.toast(next === 'blocked' ? 'User blocked' : 'User unblocked', target.fullName, 'ok');
      render();
    }

    if (btn.dataset.act === 'delete') {
      openConfirm(`Delete ${target.fullName}?`, 'This permanently removes their registration data.', () => {
        RX.saveUsers(RX.getUsers().filter(u => u.id !== id));
        RX.toast('User deleted', '', 'ok');
        render();
      });
    }
  });

  /* ---------- CSV export ---------- */
  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    const users = RX.getUsers().filter(u => u.role !== 'admin');
    if (!users.length) { RX.toast('Nothing to export', 'No registered users yet.', 'warn'); return; }
    const headers = ['Full Name', 'Username', 'Email', 'Phone', 'City', 'Country', 'Qualification', 'College', 'Skills', 'Status', 'Registered On'];
    const rows = users.map(u => [
      u.fullName, u.username, u.email, u.phone,
      (u.personal || {}).city || '', (u.personal || {}).country || '',
      (u.education || {}).qualification || '', (u.education || {}).college || '', ((u.education || {}).skills || []).join('; '),
      u.status, new Date(u.createdAt).toLocaleDateString()
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'registerx-users.csv';
    a.click();
    RX.toast('CSV exported', '', 'ok');
  });

  render();
})();
