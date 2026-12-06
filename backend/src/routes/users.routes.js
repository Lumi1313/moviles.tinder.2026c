// backend/src/routes/users.routes.js
const express = require('express');
const prisma = require('../prisma');
const { authRequired } = require('../auth');

const router = express.Router();

router.get('/discover', authRequired, async (req, res, next) => {
  try {
    const interacted = await prisma.friendRequest.findMany({
      where: { fromId: req.userId },
      select: { toId: true },
    });
    const skip = new Set([req.userId, ...interacted.map((r) => r.toId)]);
    const users = await prisma.user.findMany({
      where: { id: { notIn: Array.from(skip) } },
      take: 30,
      select: { id: true, name: true, bio: true, avatar: true },
    });
    res.json(users);
  } catch (e) { next(e); }
});

router.get('/requests', authRequired, async (req, res, next) => {
  try {
    const rows = await prisma.friendRequest.findMany({
      where: { toId: req.userId, status: 'pending' },
      include: { from: { select: { id: true, name: true, bio: true, avatar: true } } },
    });
    res.json(rows.map((r) => r.from));
  } catch (e) { next(e); }
});

module.exports = router;