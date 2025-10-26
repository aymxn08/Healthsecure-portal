# 🏥 HealthSecure Portal

A professional full-stack web application prototype for a healthcare insurance portal.  
Built with **HTML, CSS, JavaScript (frontend)** and a lightweight **Node.js + Express backend**.

---

## 📁 Project Structure

```
healthsecure_portal/
│
├── register.html      # User registration page
├── login.html         # Login page
├── plans.html         # Select insurance plan
├── apply.html         # Application form
├── payment.html       # Payment simulation
├── success.html       # Confirmation page
├── style.css          # Health-themed UI styles
├── script.js          # Form logic + animations + API calls
│
├── images/            # Logos, illustrations
│   ├── logo.svg
│   ├── hospital.svg
│   └── success.svg
│
└── server/
    ├── package.json   # Backend dependencies
    ├── server.js      # Express API server
    └── data/
        ├── users.json # Stores registered users
        └── apps.json  # Stores application data
```

---

## 🚀 How to Run

### 🖥️ Frontend Only (Offline Mode)
1. Open `register.html` in your browser.  
2. All pages work seamlessly using **localStorage** (no backend required).  

---

### ⚙️ Backend Mode (Full-stack)
1. Open a terminal and navigate to the `server` folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install express
   ```
3. Run the server:
   ```bash
   node server.js
   ```
4. The backend runs at:  
   **http://localhost:5000**

5. Now open your frontend (`register.html`) — it will automatically connect to the backend APIs.

---

## 🧩 Features

- Modern, responsive health-themed UI  
- Smooth page transitions and animations  
- Form validation with inline error messages  
- API connectivity (with fallback to localStorage)  
- Lightweight JSON-based data persistence  

---

## 📁 Data Storage

| File | Purpose | Format |
|------|----------|--------|
| `users.json` | Stores registered users | Array of user objects |
| `apps.json` | Stores application details | Array of application objects |

---

## ⚠️ Security Note
Passwords are stored in plain text for demonstration purposes.  
For production, use:
- `bcrypt` for password hashing  
- `jsonwebtoken` for authentication  
- `MongoDB` or `PostgreSQL` for permanent storage  

---

## 🧑‍💻 Developer Info

**Developer:** Ayman  
**Project:** HealthSecure Portal  
**Tech Stack:** HTML, CSS, JavaScript, Node.js, Express

---
