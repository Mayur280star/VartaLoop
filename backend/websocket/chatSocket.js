const WebSocket = require("ws");
const uuid = require("uuid");

const users = new Map(); // { userId: { ws, name, room } }
const rooms = new Map([
  ["general", new Set()],
  ["random", new Set()],
  ["help", new Set()],
]);

module.exports = (server) => {
  const wss = new WebSocket.Server({ server });

  wss.on("connection", (ws) => {
    const userId = uuid.v4();
    users.set(userId, { ws, name: null, room: null });

    ws.on("message", (message) => {
      const data = JSON.parse(message);
      handleMessage(userId, data);
    });

    ws.on("close", () => {
      const user = users.get(userId);
      if (user?.room) {
        rooms.get(user.room)?.delete(userId);
        broadcastToRoom(user.room, {
          type: "user-left",
          username: user.name || "Anonymous",
        });
        sendUpdatedUserList(user.room);
      }
      users.delete(userId);
    });
  });

  function handleMessage(userId, data) {
    const user = users.get(userId);
    if (!user) return;

    switch (data.type) {
      case "register":
        // Always update username when client registers
        user.name = data.username?.trim() || `Guest-${userId.slice(0, 4)}`;
        break;

      case "join-room":
        if (user.room) {
          rooms.get(user.room)?.delete(userId);
          broadcastToRoom(user.room, {
            type: "user-left",
            username: user.name,
          });
        }
        user.room = data.roomId;
        if (!rooms.has(data.roomId)) rooms.set(data.roomId, new Set());
        rooms.get(data.roomId).add(userId);

        broadcastToRoom(data.roomId, {
          type: "user-joined",
          username: user.name,
        });
        sendUpdatedUserList(data.roomId);
        break;

      case "create-room":
        if (!data.roomId) return;
        if (!rooms.has(data.roomId)) {
          rooms.set(data.roomId, new Set());
        }
        broadcastToAll({
          type: "room-list",
          rooms: Array.from(rooms.keys()),
        });
        break;

      case "message":
  if (user.room) {
    broadcastToRoom(user.room, {
      type: "message",
      name: user.name,
      text: data.text || "",
      mediaUrl: data.mediaUrl || null,
      mediaType: data.mediaType || null,
      timestamp: new Date().toISOString(),
    });
  }
  break;



    }
  }

  function sendUpdatedUserList(roomId) {
    const roomUsers = rooms.get(roomId) || [];
    const userList = Array.from(roomUsers)
      .map((id) => users.get(id))
      .filter((u) => u?.name)
      .map((u) => ({ username: u.name }));

    broadcastToRoom(roomId, {
      type: "user-list",
      users: userList,
    });
  }

  function broadcastToRoom(roomId, message) {
    const roomUsers = rooms.get(roomId);
    if (!roomUsers) return;
    roomUsers.forEach((id) => {
      const user = users.get(id);
      if (user?.ws.readyState === WebSocket.OPEN) {
        user.ws.send(JSON.stringify(message));
      }
    });
  }

  function broadcastToAll(message) {
    users.forEach((user) => {
      if (user?.ws.readyState === WebSocket.OPEN) {
        user.ws.send(JSON.stringify(message));
      }
    });
  }
};
