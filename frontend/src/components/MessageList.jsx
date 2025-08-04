import React, { useEffect, useRef, useState } from "react";
import "./MessageList.css";

const MessageList = ({ messages, currentUser }) => {
  const messagesEndRef = useRef(null);
  const [animatedIds, setAnimatedIds] = useState(new Set());

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    // Mark new messages for animation
    if (messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (!animatedIds.has(lastMsg.timestamp)) {
        setAnimatedIds(new Set(animatedIds).add(lastMsg.timestamp));
      }
    }
  }, [messages]);

  return (
    <div className="messages">
      {messages.map((msg, index) => {
        const sender = msg.username || msg.name || "Anonymous";
        const isOwnMessage = sender === currentUser;

        const isNew = animatedIds.has(msg.timestamp);

        return (
          <div
            key={msg.timestamp || index}
            className={`message-bubble-wrapper ${
              isOwnMessage ? "own-wrapper" : "other-wrapper"
            }`}
          >
            {!msg.system && <span className="msg-marker" />}
            <div
              className={`message-bubble ${isOwnMessage ? "own" : "other"} ${
                msg.system ? "system" : ""
              } ${isNew ? "animate" : ""}`}
            >
              {!msg.system && (
                <span className="username">
                  {isOwnMessage ? "You" : sender}
                </span>
              )}

              {msg.text && <span className="message-text">{msg.text}</span>}

              {msg.mediaUrl && (
                <div className="media-wrapper">
                  {msg.mediaType?.startsWith("image/") ? (
                    <img
                      src={msg.mediaUrl}
                      alt="media"
                      className="media-image"
                    />
                  ) : msg.mediaType?.startsWith("audio/") ? (
                    <audio controls className="media-audio">
                      <source src={msg.mediaUrl} type={msg.mediaType} />
                    </audio>
                  ) : msg.mediaType?.startsWith("video/") ? (
                    <video controls className="media-video">
                      <source src={msg.mediaUrl} type={msg.mediaType} />
                    </video>
                  ) : (
                    <a
                      href={msg.mediaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="media-download"
                    >
                      Download File
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
