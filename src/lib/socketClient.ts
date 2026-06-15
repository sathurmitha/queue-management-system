import { io } from "socket.io-client";

// Ensure this only connects once
const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000", {
  autoConnect: true,
});

export default socket;
