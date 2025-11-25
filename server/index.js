const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

// Setup Socket.io
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // This is your React app's address
    methods: ["GET", "POST"]
  }
});

// Listen for connections
io.on("connection", (socket) => {
  console.log(`User Connected: ${socket.id}`);

  // When a user sends a message
  socket.on("send_message", (data) => {
    // Broadcast that message to everyone ELSE
    socket.broadcast.emit("receive_message", data);
  });
});

server.listen(3001, () => {
  console.log("SERVER RUNNING ON PORT 3001");
});