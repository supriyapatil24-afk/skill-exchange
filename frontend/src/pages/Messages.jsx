// frontend/src/pages/Messages.jsx - FIXED VERSION
import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import axios from "axios";
import "./Messages.css";

const Messages = () => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);

  const { user } = useAuth();
  const { socket } = useSocket();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (socket && activeConversation) {
      socket.emit("join-conversation", activeConversation._id);

      socket.on("new-message", (message) => {
        if (message.conversation_id === activeConversation._id) {
          setMessages((prev) => [...prev, message]);
        }
      });

      return () => {
        socket.off("new-message");
      };
    }
  }, [socket, activeConversation]);

  const fetchConversations = async () => {
    try {
      const response = await axios.get(
        "http://localhost:8080/api/messages/conversations"
      );
      setConversations(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      setLoading(false);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/messages/conversation/${conversationId}`
      );
      setMessages(response.data.messages);
      setIsBlocked(response.data.isBlocked);
    } catch (error) {
      console.error("Error fetching messages:", error);
      setMessages([]);
    }
  };

  const handleConversationSelect = (conversation) => {
    setActiveConversation(conversation);
    fetchMessages(conversation._id);
    setMobileMenuOpen(false);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation || isBlocked) return;

    try {
      const response = await axios.post("http://localhost:8080/api/messages", {
        receiver_id: activeConversation.otherUser._id,
        content: newMessage,
      });

      // Add the sent message to the local state
      setMessages((prev) => [
        ...prev,
        {
          ...response.data,
          sender_id: { _id: user.id, name: user.name, avatar: user.avatar },
        },
      ]);

      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
      alert(error.response?.data?.message || "Failed to send message");
    }
  };

  const handleBlockUser = async () => {
    if (!activeConversation) return;

    if (
      !window.confirm(
        `Are you sure you want to block ${activeConversation.otherUser.name}? You won't be able to message each other.`
      )
    ) {
      return;
    }

    try {
      await axios.post(
        `http://localhost:8080/api/messages/block/${activeConversation.otherUser._id}`
      );
      alert("User blocked successfully!");
      setIsBlocked(true);

      // Remove from conversations
      setConversations((prev) =>
        prev.filter(
          (conv) => conv.otherUser._id !== activeConversation.otherUser._id
        )
      );

      // Clear active conversation
      setActiveConversation(null);
      setMessages([]);
    } catch (error) {
      console.error("Error blocking user:", error);
      alert("Failed to block user. Please try again.");
    }
  };

  const handleUnblockUser = async () => {
    if (!activeConversation) return;

    try {
      await axios.post(
        `http://localhost:8080/api/messages/unblock/${activeConversation.otherUser._id}`
      );
      alert("User unblocked successfully!");
      setIsBlocked(false);
      fetchMessages(activeConversation._id);
    } catch (error) {
      console.error("Error unblocking user:", error);
      alert("Failed to unblock user. Please try again.");
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="messages-page">
        <div className="loading-state">Loading messages...</div>
      </div>
    );
  }

  return (
    <div className="messages-page">
      {/* Conversations Sidebar */}
      <div
        className={`conversations-sidebar ${
          mobileMenuOpen ? "mobile-open" : ""
        }`}
      >
        <div className="conversations-header">
          <h2>Messages</h2>
        </div>

        <div className="conversations-list">
          {conversations.length === 0 ? (
            <div className="empty-conversations">
              <p>No conversations yet</p>
              <p>Start a conversation by accepting an exchange request!</p>
            </div>
          ) : (
            conversations.map((conversation) => (
              <div
                key={conversation._id}
                className={`conversation-item ${
                  activeConversation?._id === conversation._id ? "active" : ""
                } ${conversation.unreadCount > 0 ? "unread" : ""}`}
                onClick={() => handleConversationSelect(conversation)}
              >
                <div className="conversation-header">
                  <span className="conversation-user">
                    {conversation.otherUser.name}
                  </span>
                  <span className="conversation-time">
                    {formatTime(conversation.lastMessageTime)}
                  </span>
                </div>
                <div className="conversation-preview">
                  {conversation.lastMessage}
                </div>
                {conversation.unreadCount > 0 && (
                  <div className="unread-badge">{conversation.unreadCount}</div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="chat-area">
        {activeConversation ? (
          <>
            <div className="chat-header">
              <button
                className="mobile-menu-button"
                onClick={() => setMobileMenuOpen(true)}
              >
                ←
              </button>
              <h3>{activeConversation.otherUser.name}</h3>
              <div className="chat-actions">
                {isBlocked ? (
                  <button
                    onClick={handleUnblockUser}
                    className="btn btn-success btn-sm"
                  >
                    Unblock User
                  </button>
                ) : (
                  <button
                    onClick={handleBlockUser}
                    className="btn btn-danger btn-sm"
                  >
                    Block User
                  </button>
                )}
              </div>
            </div>

            <div className="chat-messages">
              {isBlocked ? (
                <div className="blocked-message">
                  <p>
                    🚫 This conversation is blocked. You cannot send or receive
                    messages.
                  </p>
                  <button
                    onClick={handleUnblockUser}
                    className="btn btn-success"
                  >
                    Unblock User
                  </button>
                </div>
              ) : (
                <>
                  {messages.map((message) => (
                    <div
                      key={message._id}
                      className={`message ${
                        message.sender_id._id === user.id ? "sent" : "received"
                      }`}
                    >
                      <div className="message-content">{message.content}</div>
                      <div className="message-time">
                        {formatTime(message.createdAt)}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {!isBlocked && (
              <div className="chat-input-area">
                <form onSubmit={handleSendMessage} className="chat-input-form">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="chat-input"
                    disabled={isBlocked}
                  />
                  <button
                    type="submit"
                    className="send-button"
                    disabled={!newMessage.trim() || isBlocked}
                  >
                    Send
                  </button>
                </form>
              </div>
            )}
          </>
        ) : (
          <div className="no-conversation">
            <div>
              <h3>Select a conversation</h3>
              <p>Choose a conversation from the sidebar to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
