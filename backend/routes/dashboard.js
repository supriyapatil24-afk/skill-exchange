const express = require("express");
const { UserSkill, ExchangeRequest, Message, User } = require("../models");
const auth = require("../middleware/auth");

const router = express.Router();

// Get dashboard stats for authenticated user
router.get("/stats", auth, async (req, res) => {
  try {
    const userId = req.user._id;

    // Get skill count
    const skillCards = await UserSkill.countDocuments({
      user_id: userId,
      is_active: true,
    });

    // Get exchange requests count (both sent and received)
    const exchangeRequests = await ExchangeRequest.countDocuments({
      $or: [{ requester_id: userId }, { provider_id: userId }],
      status: { $in: ["pending", "accepted"] },
    });

    // Get unread messages count
    const unreadMessages = await Message.countDocuments({
      recipient_id: userId,
      is_read: false,
    });

    // Get user streak
    const user = await User.findById(userId);
    const streak = user ? user.streak : 0;

    res.json({
      skillCards,
      exchangeRequests,
      unreadMessages,
      streak,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get recent activity for authenticated user
router.get("/activity", auth, async (req, res) => {
  try {
    const userId = req.user._id;

    // Get recent exchange requests (received)
    const recentRequests = await ExchangeRequest.find({
      provider_id: userId,
      status: "pending",
    })
      .populate("requester_id", "name")
      .sort({ createdAt: -1 })
      .limit(5)
      .select("requester_id createdAt");

    // Get recent messages
    const recentMessages = await Message.find({
      recipient_id: userId,
      is_read: false,
    })
      .populate("sender_id", "name")
      .sort({ createdAt: -1 })
      .limit(5)
      .select("sender_id createdAt");

    // Combine and sort activities
    const activities = [
      ...recentRequests.map((req) => ({
        type: "exchange_request",
        data: req,
        createdAt: req.createdAt,
      })),
      ...recentMessages.map((msg) => ({
        type: "message",
        data: msg,
        createdAt: msg.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    res.json(activities);
  } catch (error) {
    console.error("Error fetching dashboard activity:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
