import { io } from "socket.io-client";

// Bitta umumiy ulanish. Kirish cookie orqali (httpOnly), alohida token kerak emas.
let socket;
export function getSocket() {
  if (!socket) socket = io({ autoConnect: false, transports: ["websocket", "polling"] });
  return socket;
}
export const ask = (event, data) => new Promise((resolve) => getSocket().emit(event, data, resolve));
