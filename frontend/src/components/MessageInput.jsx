import React, { useState, useRef } from "react";
import { Paperclip, Send } from "lucide-react";
import "./MessageInput.css";

export default function MessageInput({ onSend }) {
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) setFile(selectedFile);
  };

  const handleSend = () => {
    if (!text.trim() && !file) return;
    onSend({ text, file });
    setText("");
    setFile(null);
    fileInputRef.current.value = "";
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="message-input-container">
      {file && (
        <div className="file-preview">
          <span>{file.name}</span>
          <button className="remove-file" onClick={() => setFile(null)}>
            ×
          </button>
        </div>
      )}
      <div className="input-wrapper">
        <button
          className="file-btn"
          onClick={() => fileInputRef.current.click()}
        >
          <Paperclip size={20} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          style={{ display: "none" }}
          onChange={handleFileChange}
        />
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="text-input"
        />
        <button className="send-btn" onClick={handleSend}>
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
