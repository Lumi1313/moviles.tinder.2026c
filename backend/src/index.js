// backend/src/index.js
const express = require('express');
const cors = require('cors');
const http = require('http');
const path = require('path');
const { port, clientOrigin, uploadDir } = require('./config');
const { attachSocket } = require('./sockets');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/users.routes');
const friendRoutes = require('./routes/friends.routes');
const msgRoutes = require('./routes/messages.routes');

const app = express();
const server = http.createServer(app);
const io = attachSocket(server);
app.set('io', io);

app.use(cors({ origin: clientOrigin }));
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(path.resolve(process.cwd(), uploadDir)));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/friends', friendRoutes);
app.use('/api/messages', msgRoutes);
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, _req, res, _next) => {
  if (err && err.name === 'ZodError') return res.status(400).json({ error: err.errors });
  console.error(err);
  res.status(500).json({ error: err.message || 'Server error' });
});

server.listen(port, () => console.log(`API listening on http://localhost:${port}`));