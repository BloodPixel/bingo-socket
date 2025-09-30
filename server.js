const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

const availableColors = ["red", "blue", "green", "yellow", "purple", "orange"];
// user to color mapping
const userColors = new Map();

io.on("connection", (socket) => {
  // check which is the first available color in the color map
  const usedColors = new Set(userColors.values());

  const assignedColor =
    availableColors.find((color) => !usedColors.has(color)) ||
    availableColors[userColors.size % availableColors.length];
  userColors.set(socket.id, assignedColor);
  console.log(socket.id + " connected. Assigned color: " + assignedColor);
  // TODO inform the new client of the current game state

  socket.on("field", (field) => {
    console.log("field: " + field);
    io.emit("field", {
      index: field,
      obtainedBy: userColors.get(socket.id),
    });
  });

  socket.on("disconnect", () => {
    console.log(socket.id + " disconnected");
    userColors.delete(socket.id);
  });
});

httpServer.listen(3000);

// TODO let the user assign color -> results in a color can be used by multiple users (teams) and prevents color changes on reconnect