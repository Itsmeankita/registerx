/* RegisterX — register.js */
(function () {
  if (RX.currentUser()) { window.location.href = 'dashboard.html'; return; }

  const steps = Array.from(document.querySelectorAll('.wizard-step'));
  const dots = Array.from(document.querySelectorAll('.step-dot'));
  const lines = Array.from(document.querySelectorAll('.step-line'));
  let current = 1;
  let photoDataUrl = null;
  let resumeName = '';
  let skills = [];
  let captcha = RX.newCaptcha();

  function showStep(n) {
    steps.forEach(s => s.classList.toggle('active', Number(s.dataset.step) === n));
    dots.forEach(d => {
      const ds = Number(d.dataset.step);
      d.classList.toggle('active', ds === n);
      d.classList.toggle('done', ds < n);
    });
    lines.forEach((l, i) => l.classList.toggle('done', i + 1 < n));
    current = n;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (n === 5) renderReview();
  }

  document.querySelectorAll('.prev-btn').forEach(b => b.addEventListener('click', () => showStep(current - 1)));
  document.querySelectorAll('.next-btn').forEach(b => b.addEventListener('click', () => {
    if (validateStep(current)) showStep(current + 1);
  }));
  dots.forEach(d => d.addEventListener('click', () => {
    const n = Number(d.dataset.step);
    if (n < current) showStep(n);
  }));

  /* ---------- select "filled" class (floating label support) ---------- */
  document.querySelectorAll('.f-field select').forEach(sel => {
    sel.addEventListener('change', () => sel.classList.toggle('filled', !!sel.value));
  });

  /* ---------- photo upload ---------- */
  const photoInput = document.getElementById('photoInput');
  document.getElementById('uploadPhotoBtn').addEventListener('click', () => photoInput.click());
  photoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 1_500_000) { RX.toast('Image too large', 'Choose an image under 1.5MB.', 'err'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      photoDataUrl = reader.result;
      document.getElementById('photoPreview').innerHTML = `<img src="${photoDataUrl}">`;
    };
    reader.readAsDataURL(file);
  });

  /* ---------- username / email availability ---------- */
  const usernameI = document.getElementById('username');
  const emailI = document.getElementById('email');
  usernameI.addEventListener('blur', () => {
    const taken = usernameI.value.trim() && RX.findUserByLogin(usernameI.value.trim());
    usernameI.classList.toggle('invalid', !!taken);
    document.getElementById('usernameErr').classList.toggle('show', !!taken);
  });
  emailI.addEventListener('blur', () => {
    const val = emailI.value.trim();
    const validFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    const taken = validFormat && RX.findUserByLogin(val);
    const bad = val && (!validFormat || taken);
    emailI.classList.toggle('invalid', !!bad);
    document.getElementById('emailErr').textContent = taken ? 'An account already uses this email.' : 'Enter a valid email.';
    document.getElementById('emailErr').classList.toggle('show', !!bad);
  });

  /* ---------- password ---------- */
  const pwI = document.getElementById('password');
  const cpwI = document.getElementById('confirmPassword');
  RX.bindTogglePassword(document.getElementById('togglePw1'), pwI);
  RX.bindTogglePassword(document.getElementById('togglePw2'), cpwI);
  RX.bindPasswordStrength(pwI, document.querySelector('.pw-meter'), document.getElementById('pwLabel'));

  /* ---------- captcha ---------- */
  function renderCaptcha() { document.getElementById('captchaQ').textContent = `${captcha.question} =`; document.getElementById('captchaAnswer').value = ''; }
  renderCaptcha();
  document.getElementById('captchaRefresh').addEventListener('click', () => { captcha = RX.newCaptcha(); renderCaptcha(); });

  /* ---------- skills tag input ---------- */
  const skillsField = document.getElementById('skillsField');
  const skillsInput = document.getElementById('skillsInput');
  function renderSkills() {
    skillsField.querySelectorAll('.tag-chip').forEach(c => c.remove());
    skills.forEach((s, i) => {
      const chip = document.createElement('span');
      chip.className = 'tag-chip';
      chip.innerHTML = `${s} <button type="button" data-i="${i}">×</button>`;
      skillsField.insertBefore(chip, skillsInput);
    });
  }
  skillsInput.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ',') && skillsInput.value.trim()) {
      e.preventDefault();
      const v = skillsInput.value.trim().replace(/,$/, '');
      if (v && !skills.includes(v)) { skills.push(v); renderSkills(); }
      skillsInput.value = '';
    }
  });
  skillsField.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-i]');
    if (!btn) return;
    skills.splice(Number(btn.dataset.i), 1);
    renderSkills();
  });

  /* ---------- resume dropzone ---------- */
  const dz = document.getElementById('resumeDropzone');
  const resumeInput = document.getElementById('resumeInput');
  dz.addEventListener('click', () => resumeInput.click());
  ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('drag'); }));
  dz.addEventListener('drop', (e) => { const f = e.dataTransfer.files[0]; if (f) handleResume(f); });
  resumeInput.addEventListener('change', (e) => { const f = e.target.files[0]; if (f) handleResume(f); });
  function handleResume(file) {
    if (file.size > 3_000_000) { RX.toast('File too large', 'Resume must be under 3MB.', 'err'); return; }
    resumeName = file.name;
    document.getElementById('resumeFileLabel').textContent = '📄 ' + resumeName;
  }

  /* ---------- validation per step ---------- */
  function markInvalid(input, show) { input.classList.toggle('invalid', show); }

  function validateStep(n) {
    if (n === 1) {
      let ok = true;
      ['fullName', 'username', 'email', 'phone'].forEach(id => {
        const el = document.getElementById(id);
        if (!el.value.trim()) { markInvalid(el, true); ok = false; } else markInvalid(el, false);
      });
      if (usernameI.value.trim() && RX.findUserByLogin(usernameI.value.trim())) { markInvalid(usernameI, true); ok = false; }
      const emailVal = emailI.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal) || RX.findUserByLogin(emailVal)) { markInvalid(emailI, true); ok = false; }
      if (!ok) RX.toast('Check the highlighted fields', '', 'warn');
      return ok;
    }
    if (n === 2) {
      let ok = true;
      if (RX.passwordScore(pwI.value) < 2) { markInvalid(pwI, true); RX.toast('Weak password', 'Use 8+ characters with mixed case, numbers & symbols.', 'warn'); ok = false; } else markInvalid(pwI, false);
      const confirmBad = pwI.value !== cpwI.value || !cpwI.value;
      markInvalid(cpwI, confirmBad);
      document.getElementById('confirmErr').classList.toggle('show', confirmBad);
      if (confirmBad) ok = false;

      const captchaOk = Number(document.getElementById('captchaAnswer').value) === captcha.answer;
      document.getElementById('captchaErr').classList.toggle('show', !captchaOk);
      if (!captchaOk) { ok = false; captcha = RX.newCaptcha(); renderCaptcha(); }

      if (!document.getElementById('terms').checked) { RX.toast('Please accept the Terms & Conditions', '', 'warn'); ok = false; }

      if (ok) { openOtpModal(); return false; } // wait for OTP confirmation before advancing
      return false;
    }
    return true; // steps 3 & 4 are optional / free-form
  }

  /* ---------- OTP modal (email verification demo) ---------- */
  const otpModal = document.getElementById('otpModal');
  const otpInputs = Array.from(otpModal.querySelectorAll('.otp-row input'));
  let otpCode = null, otpExpiry = 0, otpTimerHandle = null, verified = false;

  function openOtpModal() {
    otpCode = RX.randomCode(6);
    otpExpiry = Date.now() + 3 * 60000;
    document.getElementById('demoCode').textContent = otpCode;
    document.getElementById('otpSubtitle').textContent = `Enter the 6-digit code sent to ${emailI.value.trim()}.`;
    otpInputs.forEach(i => i.value = '');
    otpModal.classList.add('show');
    otpInputs[0].focus();
    tickOtp();
    otpTimerHandle = setInterval(tickOtp, 1000);
  }
  function tickOtp() {
    const remaining = Math.max(0, otpExpiry - Date.now());
    const m = Math.floor(remaining / 60000), s = Math.floor((remaining % 60000) / 1000);
    document.getElementById('otpTimer').textContent = remaining > 0 ? `Code expires in ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : 'Code expired — resend it.';
    if (remaining <= 0) clearInterval(otpTimerHandle);
  }
  otpInputs.forEach((inp, i) => {
    inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 1); if (inp.value && otpInputs[i + 1]) otpInputs[i + 1].focus(); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Backspace' && !inp.value && otpInputs[i - 1]) otpInputs[i - 1].focus(); });
  });
  document.getElementById('resendOtpBtn').addEventListener('click', () => {
    otpCode = RX.randomCode(6);
    otpExpiry = Date.now() + 3 * 60000;
    document.getElementById('demoCode').textContent = otpCode;
    RX.toast('Code resent', '', 'ok');
    tickOtp();
  });
  document.getElementById('confirmOtpBtn').addEventListener('click', () => {
    const entered = otpInputs.map(i => i.value).join('');
    if (entered.length < 6) { RX.toast('Incomplete code', '', 'warn'); return; }
    if (Date.now() > otpExpiry) { RX.toast('Code expired', 'Resend a new code.', 'err'); return; }
    if (entered !== otpCode) { RX.toast('Incorrect code', '', 'err'); otpInputs.forEach(i => i.value = ''); otpInputs[0].focus(); return; }
    clearInterval(otpTimerHandle);
    otpModal.classList.remove('show');
    verified = true;
    RX.toast('Email verified', '', 'ok');
    showStep(3);
  });

  /* ---------- review ---------- */
  function val(id) { return document.getElementById(id).value.trim(); }
  function row(label, value) { return `<div class="review-item"><div class="r-label">${label}</div><div class="r-value">${value || '—'}</div></div>`; }

  function renderReview() {
    const html = `
      <div class="review-section-title">Personal</div>
      <div class="review-grid">
        ${row('Full name', val('fullName'))}${row('Username', val('username'))}
        ${row('Email', val('email'))}${row('Phone', val('phone'))}
        ${row('Date of birth', val('dob'))}${row('Gender', val('gender'))}
        ${row('Blood group', val('bloodGroup'))}${row('Nationality', val('nationality'))}
        ${row('City', val('city'))}${row('State', val('state'))}
        ${row('Country', val('country'))}${row('Pincode', val('pincode'))}
      </div>
      <div class="review-section-title">Education</div>
      <div class="review-grid">
        ${row('Qualification', val('qualification'))}${row('College', val('college'))}
        ${row('Branch', val('branch'))}${row('Graduation year', val('gradYear'))}
        ${row('CGPA / %', val('cgpa'))}${row('Skills', skills.join(', '))}
      </div>
      <div class="review-section-title">Professional</div>
      <div class="review-grid">
        ${row('Resume', resumeName)}${row('Experience', val('experience'))}
        ${row('Preferred role', val('jobRole'))}${row('Preferred location', val('preferredLocation'))}
        ${row('Portfolio', val('portfolioLink'))}${row('GitHub', val('githubLink'))}
      </div>`;
    document.getElementById('reviewContent').innerHTML = html;
  }

  /* ---------- autosave draft ---------- */
  const draft = RX.loadDraft();
  if (draft) {
    Object.keys(draft.fields || {}).forEach(id => { const el = document.getElementById(id); if (el) { el.value = draft.fields[id]; if (el.tagName === 'SELECT') el.classList.toggle('filled', !!el.value); } });
    skills = draft.skills || [];
    renderSkills();
    RX.toast('Draft restored', 'Your previous progress was loaded.', 'info');
  }
  let saveTimer;
  document.getElementById('registerForm').addEventListener('input', () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const fields = {};
      ['fullName', 'username', 'email', 'phone', 'dob', 'gender', 'bloodGroup', 'nationality', 'address', 'city', 'state', 'country', 'pincode',
        'securityQuestion', 'securityAnswer', 'recoveryEmail', 'qualification', 'college', 'branch', 'gradYear', 'cgpa', 'certifications', 'internships',
        'projectsText', 'portfolioLink', 'githubLink', 'linkedinLink', 'experience', 'jobRole', 'preferredLocation', 'expectedSalary']
        .forEach(id => { const el = document.getElementById(id); if (el) fields[id] = el.value; });
      RX.saveDraft({ fields, skills });
    }, 600);
  });

  /* ---------- submit ---------- */
  document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    btn.disabled = true;
    document.getElementById('submitBtnText').innerHTML = '<span class="spinner"></span> Creating profile…';

    const passwordHash = await RX.hash(pwI.value);
    const user = {
      id: RX.uid(), fullName: val('fullName'), username: val('username'), email: val('email'), phone: val('phone'),
      passwordHash, role: 'user', status: 'active', photo: photoDataUrl, createdAt: Date.now(),
      personal: { dob: val('dob'), gender: val('gender'), bloodGroup: val('bloodGroup'), nationality: val('nationality'), address: val('address'), city: val('city'), state: val('state'), country: val('country'), pincode: val('pincode') },
      account: { securityQuestion: val('securityQuestion'), securityAnswer: val('securityAnswer'), recoveryEmail: val('recoveryEmail') },
      education: { qualification: val('qualification'), college: val('college'), branch: val('branch'), gradYear: val('gradYear'), cgpa: val('cgpa'), skills, certifications: val('certifications'), internships: val('internships'), projects: val('projectsText') },
      professional: { resumeName, portfolioLink: val('portfolioLink'), githubLink: val('githubLink'), linkedinLink: val('linkedinLink'), experience: val('experience'), jobRole: val('jobRole'), preferredLocation: val('preferredLocation'), expectedSalary: val('expectedSalary') }
    };

    const users = RX.getUsers();
    users.push(user);
    RX.saveUsers(users);
    RX.clearDraft();

    setTimeout(() => {
      RX.setSession(user.id);
      RX.toast('Registration complete', 'Welcome to RegisterX!', 'ok');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 600);
    }, 500);
  });
})();
