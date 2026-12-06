// backend/src/routes/messages.routes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const prisma = require('../prisma');
const { authRequired } = require('../auth');
const { messageSchema } = require('../validators');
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

router.get('/:otherId', authRequired, async (req, res, next) => {
  try {
    const rows = await prisma.message.findMany({
      where: {
        OR: [
          { fromId: req.userId, toId: req.params.otherId },
          { fromId: req.params.otherId, toId: req.userId },
        ],
      },
      orderBy: { createdAt: 'asc' },
      take: 200,
    });
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/:otherId', authRequired, upload.single('image'), async (req, res, next) => {
  try {
    const parsed = messageSchema.parse(req.body);
    const body = parsed.body || '';
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
    if (!body && !imagePath) return res.status(400).json({ error: 'Empty message' });

    const target = await prisma.user.findUnique({ where: { id: req.params.otherId } });
    if (!target) return res.status(404).json({ error: 'Recipient not found' });

    const msg = await prisma.message.create({
      data: { body, imagePath, fromId: req.userId, toId: req.params.otherId },
    });

    const io = req.app.get('io');
    io.to(req.params.otherId).emit('message:new', msg);
    io.to(req.userId).emit('message:new', msg);
    res.status(201).json(msg);
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors });
    next(e);
  }
});

module.exports = router;