<div align="center">

# 🧬 RegisterX

### Smart User Registration & Verification System — a multi-step signup wizard with OTP verification, an admin panel, and live registration analytics.

[![Made with HTML](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#)
[![Made with CSS](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](#)
[![Made with JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

**🔗 Live Demo:** [https://itsmeankita.github.io/registerx/](https://itsmeankita.github.io/registerx/) &nbsp;·&nbsp; **🐙 Repository:** [https://github.com/Itsmeankita/registerx](https://github.com/Itsmeankita/registerx)</div>

---

## 📖 About the project

RegisterX is a final-year style registration system built with **HTML, CSS
and vanilla JavaScript** — no framework, no backend. It walks a new user
through a 4-step registration wizard (Personal → Account → Education →
Professional), verifies their email with an OTP, and gives them a personal
dashboard with a profile-completion score, a QR "digital ID", and a
downloadable PDF summary. An admin panel tracks every registration with
live analytics.

## ✨ Features

### 📝 Multi-step registration wizard
- Step progress indicator with clickable completed steps
- Floating-label inputs, autosave draft (resume where you left off)
- Profile photo upload, resume upload via drag-and-drop
- Skill tags input, live username/email availability check

### 🔐 Security (demo-level)
- Password strength meter, show/hide password, confirm password
- Simple arithmetic CAPTCHA
- OTP email verification with a countdown + resend
- Security question, recovery email, login attempt lockout (5 tries / 10 min)

### 📊 User dashboard
- Profile completion % and account security score
- Full registration summary, missing-information checklist
- QR "digital ID" card, downloadable PDF, printable summary
- Delete account

### 👨‍💼 Admin panel
- Search &amp; filter registered users, view full profile details
- Edit, block/unblock, delete users
- Export all users to CSV
- Analytics: registrations (7-day), gender split, top countries, average
  profile completion

### 🎨 UI/UX
- Custom **Nebula Emerald** theme, dark/light mode
- Glassmorphism cards, toast notifications, button ripple effects
- Fully responsive

## 🛠️ Tech Stack

| Layer     | Technology                              |
|-----------|-------------------------------------------|
| Structure | HTML5                                      |
| Styling   | CSS3 (custom properties, Grid/Flexbox)     |
| Logic     | Vanilla JavaScript (ES6+)                  |
| Storage   | Browser `localStorage` (demo database)     |
| Hashing   | Web Crypto API (`SHA-256`)                 |
| QR code   | qrcodejs (CDN)                             |
| PDF export| jsPDF (CDN)                                |
| Hosting   | GitHub Pages                               |

## 📁 Project Structure

```
registerx/
├── index.html            # Redirects based on session state
├── register.html          # 4-step registration wizard
├── login.html
├── dashboard.html          # User's personal dashboard
├── admin.html               # Admin analytics & user management
├── css/
│   └── style.css             # Shared styling (Nebula Emerald theme)
├── js/
│   ├── core.js                # Shared utilities: storage, auth, toasts, theme
│   ├── register.js
│   ├── login.js
│   ├── dashboard.js
│   └── admin.js
├── LICENSE
└── README.md
```

## 🚀 Getting Started

```bash
git clone <your-repo-url>
cd registerx
```

Open `register.html` in your browser (or use VS Code's "Live Server"
extension). No installation or build step required.

**Demo admin login:** username `admin`, password `Admin@123`

## ⚠️ Demo Disclaimer

This project has **no real backend or database** — everything is stored in
the browser's `localStorage`. That means OTP codes are shown on screen
instead of being emailed, resumes/photos are stored as local file
references, and passwords are hashed client-side with SHA-256 for
demonstration only. A production system needs a server, a real database,
and salted hashing done server-side.

## 📄 License

This project is licensed under the [MIT License](LICENSE).

## 👩‍💻 Author

**Ankita**

---

<div align="center">
Made with 🖤 for final year submission
</div>
