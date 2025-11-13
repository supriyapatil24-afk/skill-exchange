// backend/config/socket.js
const Message = require("../models/Message");
const Notification = require("../models/Notification");

const setupSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join user's personal room
    socket.on("join-user", (userId) => {
      socket.join(`user_${userId}`);
      console.log(`User ${userId} joined room user_${userId}`);
    });

    // Join conversation room
    socket.on("join-conversation", (conversationId) => {
      socket.join(`conversation_${conversationId}`);
    });

    // Send message
    socket.on("send-message", async (data) => {
      try {
        const { senderId, receiverId, content, conversationId } = data;

        // Check if sender has blocked receiver or vice versa
        const sender = await require("../models").User.findById(senderId);
        const receiver = await require("../models").User.findById(receiverId);

        if (
          sender.blockedUsers.includes(receiverId) ||
          receiver.blockedUsers.includes(senderId)
        ) {
          socket.emit("message-error", {
            error: "You cannot send messages to this user",
          });
          return;
        }

        // Save message to database
        const message = await Message.create({
          sender_id: senderId,
          receiver_id: receiverId,
          content,
          conversation_id: conversationId,
        });

        // Populate sender info
        await message.populate("sender_id", "name avatar");

        // Emit to both users
        io.to(`conversation_${conversationId}`).emit("new-message", message);

        // Create notification
        await Notification.create({
          user_id: receiverId,
          type: "message",
          title: "New Message",
          message: `You have a new message from ${message.sender_id.name}`,
          related_user: senderId,
        });

        // Notify receiver
        io.to(`user_${receiverId}`).emit("new-notification", {
          type: "message",
          title: "New Message",
          message: `You have a new message from ${message.sender_id.name}`,
        });
      } catch (error) {
        console.error("Error sending message:", error);
        socket.emit("message-error", { error: "Failed to send message" });
      }
    });

    // Handle disconnect
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });
};

module.exports = { setupSocket };
