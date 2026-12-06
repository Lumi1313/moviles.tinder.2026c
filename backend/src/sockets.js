// backend/src/sockets.js
const { Server } = require('socket.io');
const { verifyToken } = require('./auth');

function attachSocket(httpServer) {
  const io = new Server(httpServer, { cors: { origin: '*' } });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth && socket.handshake.auth.token;
      const payload = verifyToken(token);
      socket.userId = payload.sub;
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(socket.userId);
  });

  return io;
}

module.exports = { attachSocket };