import { Server as SocketIOServer } from "socket.io";

// Use a global variable to persist the Socket.IO instance across hot reloads
// and across different API route handlers in the same Node.js process.
declare global {
  var _socketIo: SocketIOServer | undefined;
}

export function getIo(): SocketIOServer | null {
  return global._socketIo ?? null;
}

export function setIo(io: SocketIOServer): void {
  global._socketIo = io;
}
