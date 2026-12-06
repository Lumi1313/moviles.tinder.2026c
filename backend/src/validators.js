// backend/src/validators.js
const { z } = require('zod');

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(72),
  name: z.string().min(2).max(60),
  bio: z.string().max(200).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const updateMeSchema = z.object({
  name: z.string().min(2).max(60).optional(),
  bio: z.string().max(200).optional(),
});

const swipeSchema = z.object({
  toId: z.string().min(1),
  action: z.enum(['like', 'pass']),
});

const messageSchema = z.object({
  body: z.string().max(1000).optional(),
});

module.exports = { registerSchema, loginSchema, updateMeSchema, swipeSchema, messageSchema };