import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

let io = null;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: true,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, '');

    if (token && process.env.JWT_ACCESS_SECRET) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        socket.user = {
          id: String(decoded.sub || decoded.id || decoded.userId),
          role: decoded.role || 'USER',
        };
      } catch {
        socket.user = null;
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    if (socket.user?.id) {
      socket.join(`user:${socket.user.id}`);
      if (socket.user.role === 'ADMIN') {
        socket.join('admins');
      }
    }
  });

  return io;
};

export const getIO = () => io;

export const emitToUser = (userId, event, payload) => {
  if (io && userId) io.to(`user:${String(userId)}`).emit(event, payload);
};

export const emitToAdmins = (event, payload) => {
  if (io) io.to('admins').emit(event, payload);
};
