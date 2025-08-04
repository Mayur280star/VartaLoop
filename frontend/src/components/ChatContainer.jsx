import React from "react";
import Sidebar from "./Sidebar";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import "./ChatContainer.css";

export default function ChatContainer({
  rooms,
  currentRoom,
  users,
  messages,
  currentUser,
  onRoomChange,
  onSend,
  onUserClick,
  onCreateRoom,
}) {
  const handleSendMessage = async ({ text, file }) => {
    let mediaUrl = null;
    let mediaType = null;

    if (file) {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(
        `${import.meta.env.VITE_API_BASE}/api/files/upload`,
        {
          method: "POST",
          body: formData,
        }
      );
      const data = await res.json();
      mediaUrl = `${import.meta.env.VITE_API_BASE}${data.url}`;
      mediaType = file.type;
    }

    onSend({
      text,
      mediaUrl,
      mediaType,
    });
  };

  return (
    <div className="chat-container">
      <Sidebar
        rooms={rooms}
        currentRoom={currentRoom}
        users={users}
        onRoomChange={onRoomChange}
        onUserClick={onUserClick}
        onCreateRoom={onCreateRoom}
      />
      <div className="chat-area">
        <MessageList messages={messages} currentUser={currentUser} />
        <MessageInput onSend={handleSendMessage} />
      </div>
    </div>
  );
}
