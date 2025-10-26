// server/server.js - simple file-backed demo backend (development only)
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const DATA_DIR = path.join(__dirname, 'data');
if(!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

const USERS_FILE = path.join(DATA_DIR, 'users.json');
const APPS_FILE = path.join(DATA_DIR, 'apps.json');

function readJson(p){ try { return JSON.parse(fs.readFileSync(p)); } catch(e) { return []; } }
function writeJson(p, v){ fs.writeFileSync(p, JSON.stringify(v, null, 2)); }

app.use(cors());
app.use(bodyParser.json());

// Register - simple demo (plaintext password — demo only)
app.post('/api/register', (req, res) => {
  const { name, email, pass } = req.body || {};
  if(!name || !email || !pass) return res.status(400).json({ success:false, message:'Missing fields' });
  const users = readJson(USERS_FILE);
  if(users.find(u => u.email === email)) return res.status(409).json({ success:false, message:'Email already registered' });
  const id = 'u' + Date.now();
  const user = { id, name, email, pass, created: Date.now() };
  users.push(user);
  writeJson(USERS_FILE, users);
  res.json({ success:true, userId: id });
});

// Login
app.post('/api/login', (req, res) => {
  const { email, pass } = req.body || {};
  const users = readJson(USERS_FILE);
  const user = users.find(u => u.email === email && u.pass === pass);
  if(!user) return res.status(401).json({ success:false, message:'Invalid credentials' });
  res.json({ success:true, userId: user.id });
});

// Apply (save application)
app.post('/api/apply', (req, res) => {
  const { application } = req.body || {};
  if(!application) return res.status(400).json({ success:false, message:'No application data' });
  const apps = readJson(APPS_FILE);
  const id = 'a' + Date.now();
  apps.push({ id, application, created: Date.now() });
  writeJson(APPS_FILE, apps);
  res.json({ success:true, id });
});

// Payment (demo stub)
app.post('/api/payment', (req, res) => {
  const { card, name } = req.body || {};
  if(!card || !name) return res.status(400).json({ success:false, message:'Missing payment info' });
  const last4 = (card.replace(/\s+/g,'')).slice(-4);
  res.json({ success:true, receipt: { last4, processedAt: Date.now() } });
});

// Simple users list for dev
app.get('/api/users', (req, res) => {
  res.json(readJson(USERS_FILE));
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`HealthSecure backend running on port ${port}`));
