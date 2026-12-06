// backend/src/auth.js
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('./config');

function sign(user) {
  return jwt.sign({ sub: user.id, email: user.email }, jwtSecret, { expiresIn: jwtExpiresIn() });
}
function jwtExpiresIn() { return require('./config').jwtExpiresIn; }

function authRequired(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.userId = jwt.verify(token, jwtSecret).sub;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function verifyToken(token) {
  return jwt.verify(token, jwtSecret);
}

module.exports = { sign, authRequired, verifyToken };