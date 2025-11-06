const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || 'super-secret-key';

app.use(cors());
app.use(bodyParser.json());

// Hardcoded demo users with roles
const USERS = [
  { id: 1, username: 'adminUser', password: 'admin123', role: 'Admin' },
  { id: 2, username: 'modUser', password: 'mod123', role: 'Moderator' },
  { id: 3, username: 'normalUser', password: 'user123', role: 'User' }
];

// Login: returns JWT with role in payload
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Username and password required' });

  const user = USERS.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const payload = { id: user.id, username: user.username, role: user.role };
  const token = jwt.sign(payload, SECRET, { expiresIn: '1h' });
  res.json({ token });
});

// Middleware: verify token and attach user
function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'] || '';
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ message: 'Token missing' });
  }
  const token = parts[1];
  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

// Middleware: role check (accepts array of allowed roles)
function authorize(allowed = []) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
    if (allowed.length === 0) return next();
    if (allowed.includes(req.user.role)) return next();
    return res.status(403).json({ message: 'Access denied: insufficient role' });
  };
}

// Protected routes
app.get('/admin-dashboard', authenticate, authorize(['Admin']), (req, res) => {
  res.json({ message: 'Welcome to the Admin dashboard', user: req.user });
});

app.get('/moderator-panel', authenticate, authorize(['Moderator','Admin']), (req, res) => {
  res.json({ message: 'Welcome to the Moderator panel', user: req.user });
});

app.get('/user-profile', authenticate, authorize(['User','Moderator','Admin']), (req, res) => {
  res.json({ message: 'Welcome to your profile', user: req.user });
});

app.get('/', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`RBAC server listening on http://localhost:${PORT}`);
});
