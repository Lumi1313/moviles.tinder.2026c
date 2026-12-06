// backend/src/routes/auth.routes.js
const express = require('express');
const bcrypt = require('bcrypt');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const prisma = require('../prisma');
const { sign, authRequired } = require('../auth');
const { registerSchema, loginSchema, updateMeSchema } = require('../validators');
const { uploadDir } = require('../config');

const router = express.Router();
const absDir = path.resolve(process.cwd(), uploadDir);
if (!fs.existsSync(absDir)) fs.mkdirSync(absDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _f, cb) => cb(null, absDir),
    filename: (_req, f, cb) =>
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(f.originalname).toLowerCase()}`),
  }),
  fileFilter: (_req, f, cb) => (f.mimetype.startsWith('image/') ? cb(null, true) : cb(new Error('Images only'))),
  limits: { fileSize: 5 * 1024 * 1024 },
});

function publicUser(u) {
  return { id: u.id, email: u.email, name: u.name, bio: u.bio, avatar: u.avatar };
}

router.post('/register', upload.single('avatar'), async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const exists = await prisma.user.findUnique({ where: { email: data.email } });
    if (exists) return res.status(409).json({ error: 'Email already registered' });
    const hash = await bcrypt.hash(data.password, 10);
    const avatar = req.file ? `/uploads/${req.file.filename}` : null;
    const user = await prisma.user.create({
      data: { email: data.email, password: hash, name: data.name, bio: data.bio || '', avatar },
    });
    res.status(201).json({ token: sign(user), user: publicUser(user) });
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors });
    next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(data.password, user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    res.json({ token: sign(user), user: publicUser(user) });
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors });
    next(e);
  }
});

router.get('/me', authRequired, async (req, res, next) => {
  try {
    const u = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!u) return res.status(404).json({ error: 'User not found' });
    res.json(publicUser(u));
  } catch (e) { next(e); }
});

router.patch('/me', authRequired, upload.single('avatar'), async (req, res, next) => {
  try {
    const data = updateMeSchema.parse(req.body);
    const patch = { ...data };
    if (req.file) patch.avatar = `/uploads/${req.file.filename}`;
    const u = await prisma.user.update({ where: { id: req.userId }, data: patch });
    res.json(publicUser(u));
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors });
    next(e);
  }
});

router.delete('/me', authRequired, async (req, res, next) => {
  try {
    await prisma.user.delete({ where: { id: req.userId } });
    res.status(204).end();
  } catch (e) { next(e); }
});

module.exports = router;