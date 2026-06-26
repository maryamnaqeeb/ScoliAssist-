const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const livereload = require('livereload');
const connectLivereload = require('connect-livereload');

const app = express();
const port = process.env.PORT || 3000;
const upload = multer({ dest: path.join(__dirname, 'uploads') });

const liveReloadServer = livereload.createServer();
liveReloadServer.watch(path.join(__dirname));

app.use(connectLivereload());
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const users = [
  { id: 1, name: 'Admin', email: 'admin@sa.com', pass: '123', role: 'admin', active: true },
  { id: 2, name: 'Physio', email: 'physio@sa.com', pass: '123', role: 'physio', active: true },
  { id: 3, name: 'Malaika Khan', email: 'patient@sa.com', pass: '123', role: 'patient', angle: 22, active: true },
];

const patientHistory = {
  3: [
    { id: 1, cobbAngle: 25, date: '2026-01-15', curveType: 'S-Shape: Double curve', area: 'Thoracic: Mid-back', physician: 'Dr. Ahmed Khan', pain: 'Mild', notes: 'Good posture focus', savedAt: '2026-01-15 10:00' },
    { id: 2, cobbAngle: 24, date: '2026-02-20', curveType: 'S-Shape: Double curve', area: 'Thoracic: Mid-back', physician: 'Dr. Ahmed Khan', pain: 'Mild', notes: 'Core strengthening', savedAt: '2026-02-20 09:35' },
    { id: 3, cobbAngle: 22, date: '2026-03-24', curveType: 'C-Shape (Right): Dextroscoliosis', area: 'Lumbar: Lower-back', physician: 'Dr. Ahmed Khan', pain: 'Minimal', notes: 'Stable improvement', savedAt: '2026-03-24 14:12' }
  ]
};

function sanitizeUser(user) {
  const { pass, ...safe } = user;
  return safe;
}

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index (3).html'));
});

app.post('/api/auth/login', (req, res) => {
  const { email, pass, role } = req.body || {};
  const user = users.find(u => u.email === email && u.pass === pass && u.role === role);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials or role' });
  }
  return res.json({ user: sanitizeUser(user) });
});

app.post('/api/auth/signup', (req, res) => {
  const { name, email, pass, role } = req.body || {};
  if (!name || !email || !pass || !role) {
    return res.status(400).json({ message: 'Missing required signup fields' });
  }
  if (users.some(u => u.email === email)) {
    return res.status(409).json({ message: 'Email already registered' });
  }
  const id = users.length + 1;
  const newUser = { id, name, email, pass, role, active: true };
  users.push(newUser);
  if (role === 'patient') {
    patientHistory[id] = [];
  }
  return res.status(201).json({ user: sanitizeUser(newUser) });
});

app.get('/api/users', (req, res) => {
  res.json({ users: users.map(sanitizeUser) });
});

app.get('/api/patient/history', (req, res) => {
  const userId = Number(req.query.userId) || 3;
  const history = patientHistory[userId] || [];
  res.json({ entries: history });
});

app.post('/api/patient/history', (req, res) => {
  const { userId, ...entry } = req.body || {};
  const id = Number(userId) || 3;
  if (!patientHistory[id]) patientHistory[id] = [];
  const record = {
    id: Date.now(),
    cobbAngle: entry.cobbAngle || 0,
    date: entry.date || new Date().toISOString().slice(0, 10),
    curveType: entry.curveType || 'Unknown',
    area: entry.area || 'Unknown',
    physician: entry.physician || 'Unknown',
    pain: entry.pain || 'Unknown',
    notes: entry.notes || '—',
    savedAt: new Date().toLocaleString(),
    type: entry.type || 'clinical'
  };
  patientHistory[id].push(record);
  res.status(201).json({ saved: true, record });
});

app.post('/api/scan/upload', upload.single('scan'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }
  const result = {
    cobbAngle: 22.5,
    confidence: 94,
    curveType: 'Right-C',
    condition: 'Mild Scoliosis',
    analysis: 'Detected spinal line and estimated angle with high confidence',
    recommendations: 'Continue current exercise plan, recheck in 4 weeks'
  };
  res.json(result);
});

app.get('/api/patient/progress', (req, res) => {
  const userId = Number(req.query.userId) || 3;
  const history = patientHistory[userId] || [];
  const sessions = history.length;
  const latestAngle = history.length ? history[history.length - 1].cobbAngle : 22;
  const avgAccuracy = 92;
  res.json({ sessions, latestAngle, avgAccuracy, entries: history });
});

app.listen(port, () => {
  console.log(`ScoliAssist backend running at http://localhost:${port}`);
});
