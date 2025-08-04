import React, { useState, useEffect, useRef } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ChatContainer from "./components/ChatContainer";
import AnimatedBackground from "./components/AnimateBackground";
import "./App.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentRoom, setCurrentRoom] = useState("general");
  const [rooms, setRooms] = useState(["general", "random", "help"]);

  const ws = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch(`${import.meta.env.VITE_API_BASE}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data?.name) {
            setUser(data);
            setIsLoggedIn(true);
          } else {
            logout();
          }
        })
        .catch(() => logout());
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn || !user) return;

    ws.current = new WebSocket("ws://localhost:5000");

    ws.current.onopen = () => {
      ws.current.send(
        JSON.stringify({ type: "register", username: user.name })
      );
      joinRoom("general");
    };

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);

      switch (data.type) {
        case "message":
          setMessages((prev) => [...prev, data]);
          break;

        case "user-joined":
          setMessages((prev) => [
            ...prev,
            {
              text: `${data.username || "Anonymous"} joined the room`,
              system: true,
            },
          ]);
          break;

        case "user-left":
          setMessages((prev) => [
            ...prev,
            {
              text: `${data.username || "Anonymous"} left the room`,
              system: true,
            },
          ]);
          break;

        case "user-list":
          setUsers(Array.isArray(data.users) ? data.users : []);
          break;

        case "room-list":
          setRooms(Array.isArray(data.rooms) ? data.rooms : rooms);
          break;

        default:
          break;
      }
    };

    return () => ws.current?.close();
  }, [isLoggedIn, user]);

  const joinRoom = (room) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: "join-room", roomId: room }));
      setCurrentRoom(room);
      setMessages([]);
    }
  };

  const createRoom = (roomName) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(
        JSON.stringify({ type: "create-room", roomId: roomName })
      );
    }
  };

  const sendMessage = ({ text, mediaUrl, mediaType }) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(
        JSON.stringify({
          type: "message",
          text: text || "",
          username: user.name,
          mediaUrl,
          mediaType,
        })
      );
    }
  };



  const onSendMedia = (file) => {
    const formData = new FormData();
    formData.append("file", file);

    fetch(`${import.meta.env.VITE_API_BASE}/api/files/upload`, {
      method: "POST",
      body: formData,
    })
      .then((res) => res.json())
      .then((data) => {
        if (ws.current?.readyState === WebSocket.OPEN) {
          ws.current.send(
            JSON.stringify({
              type: "message",
              username: user.name,
              mediaUrl: `${import.meta.env.VITE_API_BASE}${data.url}`,
              mediaType: file.type,
            })
          );
        }
      })
      .catch((err) => console.error("Upload error:", err));
  };



  const logout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setUser(null);
    navigate("/login");
  };

  const handleUserClick = (username) => {
    alert(`User clicked: ${username}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 relative overflow-hidden">
      <AnimatedBackground />
      {isLoggedIn && user && (
        <div className="absolute top-4 left-4 z-50">
          <img
            src={`https://ui-avatars.com/api/?name=${user.name}&background=6a0dad&color=fff`}
            alt="Profile"
            className="w-12 h-12 rounded-full cursor-pointer border-2 border-white"
            onClick={() => setShowProfile(true)}
          />
        </div>
      )}

      {showProfile && user && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-80 text-center shadow-lg animate-fade-in">
            <img
              src={`https://ui-avatars.com/api/?name=${user.name}&background=6a0dad&color=fff`}
              alt="Profile"
              className="w-20 h-20 rounded-full mx-auto mb-4"
            />
            <h2 className="text-xl font-bold mb-2">{user.name}</h2>
            <p className="text-gray-600 mb-1">Email: {user.email}</p>
            {user.phone && (
              <p className="text-gray-600 mb-1">Phone: {user.phone}</p>
            )}
            <p className="text-gray-600 mb-4">
              Joined: {new Date(user.createdAt).toLocaleDateString()}
            </p>
            <button
              className="bg-red-500 text-white px-4 py-2 rounded-lg w-full mb-2"
              onClick={logout}
            >
              Logout
            </button>
            <button
              className="bg-gray-300 px-4 py-2 rounded-lg w-full"
              onClick={() => setShowProfile(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={<Navigate to={isLoggedIn ? "/chat" : "/login"} replace />}
        />
        <Route
          path="/login"
          element={
            isLoggedIn ? (
              <Navigate to="/chat" replace />
            ) : (
              <LoginPage
                onLoginSuccess={(userData) => {
                  setUser(userData);
                  setIsLoggedIn(true);
                  navigate("/chat");
                }}
              />
            )
          }
        />
        <Route
          path="/signup"
          element={
            isLoggedIn ? <Navigate to="/chat" replace /> : <SignupPage />
          }
        />
        <Route
          path="/chat"
          element={
            isLoggedIn ? (
              <ChatContainer
                rooms={rooms}
                currentRoom={currentRoom}
                users={users}
                messages={messages}
                currentUser={user?.name}
                onRoomChange={joinRoom}
                onSend={sendMessage}
                onSendMedia={onSendMedia}
                onUserClick={handleUserClick}
                onCreateRoom={createRoom}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </div>
  );
}

export default App;
