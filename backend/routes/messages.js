const express = require("express");
const { Message, Conversation, User } = require("../models");
const auth = require("../middleware/auth");

const router = express.Router();

// Get conversations for current user
router.get("/conversations", auth, async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id,
    })
      .populate("participants", "name avatar")
      .populate("lastMessage")
      .sort({ updatedAt: -1 });

    // Add unread count for each conversation
    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await Message.countDocuments({
          conversation_id: conv._id,
          sender_id: { $ne: req.user._id },
          is_read: false,
        });

        const otherUser = conv.participants.find(
          (p) => p._id.toString() !== req.user._id.toString()
        );

        return {
          ...conv.toObject(),
          unreadCount,
          otherUser,
        };
      })
    );

    res.json({ conversations: conversationsWithUnread });
  } catch (error) {
    console.error("Error fetching conversations:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get messages for a conversation
router.get("/:conversationId", auth, async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.conversationId,
      participants: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const messages = await Message.find({
      conversation_id: req.params.conversationId,
    })
      .populate("sender_id", "name avatar")
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      {
        conversation_id: req.params.conversationId,
        sender_id: { $ne: req.user._id },
        is_read: false,
      },
      { is_read: true }
    );

    res.json({ messages });
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Block a user
router.post("/block/:userId", auth, async (req, res) => {
  try {
    const userToBlock = await User.findById(req.params.userId);
    if (!userToBlock) {
      return res.status(404).json({ message: "User not found" });
    }

    // Add user to blocked list if not already blocked
    if (!req.user.blockedUsers.includes(req.params.userId)) {
      req.user.blockedUsers.push(req.params.userId);
      await req.user.save();
    }

    res.json({ message: "User blocked successfully" });
  } catch (error) {
    console.error("Error blocking user:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Unblock a user
router.post("/unblock/:userId", auth, async (req, res) => {
  try {
    req.user.blockedUsers = req.user.blockedUsers.filter(
      (id) => id.toString() !== req.params.userId
    );
    await req.user.save();

    res.json({ message: "User unblocked successfully" });
  } catch (error) {
    console.error("Error unblocking user:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Check if user is blocked
router.get("/blocked/:userId", auth, async (req, res) => {
  try {
    const isBlocked = req.user.blockedUsers.includes(req.params.userId);
    const isBlockingMe = await User.findOne({
      _id: req.params.userId,
      blockedUsers: req.user._id,
    });

    res.json({
      isBlockedByMe: isBlocked,
      isBlockingMe: !!isBlockingMe,
    });
  } catch (error) {
    console.error("Error checking block status:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
