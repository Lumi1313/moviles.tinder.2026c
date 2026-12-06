// backend/src/routes/friends.routes.js
const express = require('express');
const prisma = require('../prisma');
const { authRequired } = require('../auth');
const { swipeSchema } = require('../validators');
const { z } = require('zod');

const router = express.Router();

router.post('/swipe', authRequired, async (req, res, next) => {
  try {
    const { toId, action } = swipeSchema.parse(req.body);
    if (toId === req.userId) return res.status(400).json({ error: 'Cannot swipe yourself' });

    const existing = await prisma.friendRequest.findUnique({
      where: { fromId_toId: { fromId: req.userId, toId } },
    });
    if (existing) return res.status(409).json({ error: 'Already swiped' });

    const target = await prisma.user.findUnique({ where: { id: toId } });
    if (!target) return res.status(404).json({ error: 'User not found' });

    if (action === 'pass') {
      await prisma.friendRequest.create({ data: { fromId: req.userId, toId, status: 'rejected' } });
      return res.json({ matched: false });
    }

    const reciprocal = await prisma.friendRequest.findUnique({
      where: { fromId_toId: { fromId: toId, toId: req.userId } },
    });

    if (reciprocal && reciprocal.status === 'pending') {
      await prisma.$transaction([
        prisma.friendRequest.update({ where: { id: reciprocal.id }, data: { status: 'accepted' } }),
        prisma.friendRequest.create({ data: { fromId: req.userId, toId, status: 'accepted' } }),
      ]);
      return res.json({ matched: true });
    }

    await prisma.friendRequest.create({ data: { fromId: req.userId, toId, status: 'pending' } });
    res.json({ matched: false });
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors });
    next(e);
  }
});

router.post('/respond', authRequired, async (req, res, next) => {
  try {
    const { fromId, accept } = z.object({
      fromId: z.string(), accept: z.boolean(),
    }).parse(req.body);

    const reqRow = await prisma.friendRequest.findUnique({
      where: { fromId_toId: { fromId, toId: req.userId } },
    });
    if (!reqRow || reqRow.status !== 'pending') return res.status(404).json({ error: 'No pending request' });

    if (!accept) {
      await prisma.friendRequest.update({ where: { id: reqRow.id }, data: { status: 'rejected' } });
      return res.json({ matched: false });
    }
    await prisma.$transaction([
      prisma.friendRequest.update({ where: { id: reqRow.id }, data: { status: 'accepted' } }),
      prisma.friendRequest.upsert({
        where: { fromId_toId: { fromId: req.userId, toId: fromId } },
        update: { status: 'accepted' },
        create: { fromId: req.userId, toId: fromId, status: 'accepted' },
      }),
    ]);
    res.json({ matched: true });
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors });
    next(e);
  }
});

router.get('/matches', authRequired, async (req, res, next) => {
  try {
    const rows = await prisma.friendRequest.findMany({
      where: { OR: [{ fromId: req.userId }, { toId: req.userId }], status: 'accepted' },
      include: {
        from: { select: { id: true, name: true, avatar: true } },
        to:   { select: { id: true, name: true, avatar: true } },
      },
    });
    const seen = new Set();
    const out = [];
    for (const r of rows) {
      const other = r.fromId === req.userId ? r.to : r.from;
      if (!seen.has(other.id)) { seen.add(other.id); out.push(other); }
    }
    res.json(out);
  } catch (e) { next(e); }
});

module.exports = router;