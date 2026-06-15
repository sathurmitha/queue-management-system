import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { Server } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("join-department", (departmentId) => {
      socket.join(departmentId);
      console.log(`Socket ${socket.id} joined department ${departmentId}`);
    });

    socket.on("call-next", (data) => {
      // Broadcast to all clients in the department
      io.to(data.departmentId).emit("queue-updated", data);
    });

    socket.on("token-booked", (token) => {
      // Broadcast to all admins to show a notification
      io.emit("token-booked", token);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => {
    console.log(`> Ready on http://localhost:${PORT}`);
  });
});
