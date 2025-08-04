import React from "react";
import "./Sidebar.css";

const Sidebar = ({
  rooms,
  currentRoom,
  users,
  onRoomChange,
  onUserClick,
  onCreateRoom,
}) => {
  const handleCreateRoom = () => {
    const roomName = prompt("Enter new room name:");
    if (roomName) {
      onCreateRoom(roomName);
    }
  };

  return (
    <div className="sidebar">
      <h3>Rooms</h3>
      <button className="create-room-btn" onClick={handleCreateRoom}>
        + Create Room
      </button>
      <ul className="room-list">
        {rooms.map((room) => (
          <li
            key={room}
            className={room === currentRoom ? "active" : ""}
            onClick={() => onRoomChange(room)}
          >
            #{room}
          </li>
        ))}
      </ul>

      <h3>Online Users</h3>
      <ul className="online-user-list">
        {users.length > 0 ? (
          users.map((user, index) => {
            const displayName = user.username || user.name || "Anonymous";
            return (
              <li
                key={index}
                className="online-user"
                onClick={() => onUserClick(displayName)}
              >
                <span className="online-dot"></span>
                {displayName}
              </li>
            );
          })
        ) : (
          <li className="empty">No users online</li>
        )}
      </ul>
    </div>
  );
};

export default Sidebar;
