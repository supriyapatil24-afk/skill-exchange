// backend/server.js - COMPLETE WORKING VERSION WITH ALL FEATURES
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const socketIo = require("socket.io");
require("dotenv").config();

const app = express();
const server = http.createServer(app);

// Enhanced CORS configuration
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
});

// Middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Add request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Database connection
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/skill-exchange-app";
mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ==================== DATA STORAGE ====================
let users = [];
let skillCards = [];
let exchangeRequests = [];
let messages = [];
let notifications = [];
let blockedUsers = []; // Store blocked user relationships

// ==================== AUTHENTICATION ====================
const generateToken = (userId) => {
  return `token-${userId}-${Date.now()}`;
};

// PROPER AUTH MIDDLEWARE - NO DEFAULT USER
const properAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const tokenParts = token.split("-");
    if (tokenParts.length < 3) {
      return res.status(401).json({ message: "Invalid token format" });
    }

    const userId = tokenParts[1];
    const user = users.find((u) => u._id === userId);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
    };

    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(401).json({ message: "Invalid token" });
  }
};

// ==================== AUTH ROUTES ====================
app.post("/api/auth/register", (req, res) => {
  try {
    console.log("✅ REGISTER called with:", req.body);
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const existingUser = users.find((user) => user.email === email);
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User already exists with this email" });
    }

    const newUser = {
      _id: "user-" + Date.now(),
      name,
      email,
      password: password,
      bio: "",
      location: "",
      avatar: "",
      streak: 1,
      createdAt: new Date(),
      lastLogin: new Date(),
    };

    users.push(newUser);
    console.log("✅ User registered successfully. Total users:", users.length);

    const token = generateToken(newUser._id);

    const userResponse = {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      bio: newUser.bio,
      location: newUser.location,
      avatar: newUser.avatar,
      streak: newUser.streak,
    };

    res.status(201).json({
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error("❌ Registration error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
});

app.post("/api/auth/login", (req, res) => {
  try {
    console.log("✅ LOGIN called with:", req.body);
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = users.find((u) => u.email === email);

    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    console.log("✅ User authenticated:", user.name);

    user.lastLogin = new Date();
    user.streak += 1;

    const token = generateToken(user._id);

    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      bio: user.bio,
      location: user.location,
      avatar: user.avatar,
      streak: user.streak,
    };

    res.json({
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
});

app.get("/api/auth/me", properAuth, (req, res) => {
  try {
    const user = users.find((u) => u._id === req.user._id);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      bio: user.bio,
      location: user.location,
      avatar: user.avatar,
      streak: user.streak,
    };

    res.json({ user: userResponse });
  } catch (error) {
    console.error("❌ Auth me error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ==================== SKILL CARDS ROUTES ====================
// GET all skill cards (for listings - excludes current user's skills)

// ==================== UPDATED SKILL CARDS ROUTES ====================
// CREATE new skill card (with both teaching and learning)
app.post("/api/skill-cards", properAuth, (req, res) => {
  try {
    console.log("✅ POST /api/skill-cards called with:", req.body);

    const {
      teach_title,
      teach_description,
      learn_title,
      learn_description,
      category,
      tags,
    } = req.body;

    // VALIDATION: Both teach and learn sections are mandatory
    if (
      !teach_title ||
      !teach_description ||
      !learn_title ||
      !learn_description ||
      !category
    ) {
      return res.status(400).json({
        message:
          "All fields are required: teach_title, teach_description, learn_title, learn_description, category",
      });
    }

    const currentUser = users.find((u) => u._id === req.user._id);

    const newSkill = {
      _id: "skill-" + Date.now(),
      teach_title,
      teach_description,
      learn_title,
      learn_description,
      category,
      tags: tags || [],
      is_active: true,
      user_id: {
        _id: currentUser._id,
        name: currentUser.name,
        avatar: currentUser.avatar,
        location: currentUser.location,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    skillCards.push(newSkill);
    console.log(
      "✅ Skill card created successfully. Total skill cards:",
      skillCards.length
    );

    res.status(201).json(newSkill);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET user's own skill cards
app.get("/api/skill-cards/my-skills", properAuth, (req, res) => {
  try {
    console.log(
      "✅ GET /api/skill-cards/my-skills called for user:",
      req.user._id
    );

    const userSkills = skillCards.filter(
      (skill) => skill.user_id._id === req.user._id
    );

    console.log("✅ Returning", userSkills.length, "skill cards for user");
    res.json(userSkills);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET all skill cards (for listings - excludes current user's skills)
app.get("/api/skill-cards", properAuth, (req, res) => {
  try {
    // Return all skill cards EXCEPT current user's
    const otherUsersSkills = skillCards.filter(
      (skill) => skill.user_id._id !== req.user._id
    );

    console.log(
      "✅ GET /api/skill-cards - Returning",
      otherUsersSkills.length,
      "skill cards from other users"
    );
    res.json(otherUsersSkills);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// UPDATE a skill card
app.put("/api/skill-cards/:id", properAuth, (req, res) => {
  try {
    console.log("✅ PUT /api/skill-cards called for ID:", req.params.id);

    const skill = skillCards.find(
      (skill) =>
        skill._id === req.params.id && skill.user_id._id === req.user._id
    );

    if (!skill) {
      return res
        .status(404)
        .json({ message: "Skill card not found or not authorized" });
    }

    // Validate required fields if they are being updated
    const {
      teach_title,
      teach_description,
      learn_title,
      learn_description,
      category,
    } = req.body;
    if (teach_title !== undefined && !teach_title) {
      return res.status(400).json({ message: "teach_title is required" });
    }
    if (teach_description !== undefined && !teach_description) {
      return res.status(400).json({ message: "teach_description is required" });
    }
    if (learn_title !== undefined && !learn_title) {
      return res.status(400).json({ message: "learn_title is required" });
    }
    if (learn_description !== undefined && !learn_description) {
      return res.status(400).json({ message: "learn_description is required" });
    }
    if (category !== undefined && !category) {
      return res.status(400).json({ message: "category is required" });
    }

    Object.assign(skill, req.body, { updatedAt: new Date() });

    console.log("✅ Skill card updated:", skill.teach_title);
    res.json(skill);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE a skill card
app.delete("/api/skill-cards/:id", properAuth, (req, res) => {
  try {
    console.log("✅ DELETE /api/skill-cards called for ID:", req.params.id);

    const skillIndex = skillCards.findIndex(
      (skill) =>
        skill._id === req.params.id && skill.user_id._id === req.user._id
    );

    if (skillIndex === -1) {
      return res
        .status(404)
        .json({ message: "Skill card not found or not authorized" });
    }

    skillCards.splice(skillIndex, 1);
    console.log("✅ Skill card deleted. Total skill cards:", skillCards.length);

    res.json({ message: "Skill card deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ==================== EXCHANGE REQUESTS ROUTES ====================
// CREATE exchange request
app.post("/api/exchange-requests", properAuth, async (req, res) => {
  try {
    const { to_user_id, wanted_skill_id, message } = req.body;

    console.log("✅ Creating exchange request:", {
      to_user_id,
      wanted_skill_id,
    });

    // Find the wanted skill
    const wantedSkill = skillCards.find(
      (skill) => skill._id === wanted_skill_id
    );
    if (!wantedSkill) {
      return res.status(404).json({ message: "Skill not found" });
    }

    // Find one of user's offering skills
    const offeredSkill = skillCards.find(
      (skill) =>
        skill.user_id._id === req.user._id && skill.skill_type === "offering"
    );

    if (!offeredSkill) {
      return res.status(400).json({
        message:
          "You need to have an offering skill to make an exchange request",
      });
    }

    // Check if users are blocked
    const isBlocked = blockedUsers.some(
      (block) =>
        (block.blocker_id === to_user_id &&
          block.blocked_id === req.user._id) ||
        (block.blocker_id === req.user._id && block.blocked_id === to_user_id)
    );

    if (isBlocked) {
      return res
        .status(403)
        .json({ message: "Cannot send request to this user" });
    }

    const exchangeRequest = {
      _id: "request-" + Date.now(),
      from_user_id: req.user._id,
      to_user_id,
      offered_skill_id: offeredSkill._id,
      wanted_skill_id,
      message: message || "I would like to exchange skills with you!",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    exchangeRequests.push(exchangeRequest);

    // Create notification for the receiver
    const notification = {
      _id: "notif-" + Date.now(),
      user_id: to_user_id,
      type: "exchange_request",
      title: "New Exchange Request",
      message: `${req.user.name} wants to exchange "${offeredSkill.title}" for your "${wantedSkill.title}"`,
      data: { requestId: exchangeRequest._id },
      is_read: false,
      related_user: { _id: req.user._id, name: req.user.name },
      related_request: exchangeRequest._id,
      createdAt: new Date(),
    };

    notifications.push(notification);

    console.log("✅ Exchange request created and notification sent");

    res.status(201).json(exchangeRequest);
  } catch (error) {
    console.error("❌ Error creating exchange request:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET user's exchange requests
app.get("/api/exchange-requests", properAuth, (req, res) => {
  try {
    const userRequests = exchangeRequests.filter(
      (request) =>
        request.from_user_id === req.user._id ||
        request.to_user_id === req.user._id
    );

    // Populate with user and skill data
    const populatedRequests = userRequests.map((request) => {
      const fromUser = users.find((u) => u._id === request.from_user_id);
      const toUser = users.find((u) => u._id === request.to_user_id);
      const offeredSkill = skillCards.find(
        (s) => s._id === request.offered_skill_id
      );
      const wantedSkill = skillCards.find(
        (s) => s._id === request.wanted_skill_id
      );

      return {
        ...request,
        from_user: {
          _id: fromUser._id,
          name: fromUser.name,
          avatar: fromUser.avatar,
        },
        to_user: { _id: toUser._id, name: toUser.name, avatar: toUser.avatar },
        offered_skill: offeredSkill
          ? { _id: offeredSkill._id, title: offeredSkill.title }
          : null,
        wanted_skill: wantedSkill
          ? { _id: wantedSkill._id, title: wantedSkill.title }
          : null,
      };
    });

    res.json(populatedRequests);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// UPDATE exchange request status (accept/reject)
app.put("/api/exchange-requests/:id/status", properAuth, (req, res) => {
  try {
    const { status } = req.body;
    const requestId = req.params.id;

    const request = exchangeRequests.find(
      (req) => req._id === requestId && req.to_user_id === req.user._id
    );

    if (!request) {
      return res
        .status(404)
        .json({ message: "Request not found or not authorized" });
    }

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    request.status = status;
    request.updatedAt = new Date();

    // Create notification for the sender
    const fromUser = users.find((u) => u._id === req.user._id);
    const notification = {
      _id: "notif-" + Date.now(),
      user_id: request.from_user_id,
      type: "exchange_request",
      title: `Exchange Request ${status}`,
      message: `${fromUser.name} has ${status} your exchange request`,
      data: { requestId: request._id },
      is_read: false,
      related_user: { _id: req.user._id, name: fromUser.name },
      related_request: request._id,
      createdAt: new Date(),
    };

    notifications.push(notification);

    // If accepted, create a conversation
    if (status === "accepted") {
      const conversationId = [request.from_user_id, request.to_user_id]
        .sort()
        .join("_");

      // Check if conversation already exists
      const existingConversation = messages.some(
        (msg) => msg.conversation_id === conversationId
      );

      if (!existingConversation) {
        const welcomeMessage = {
          _id: "msg-" + Date.now(),
          sender_id: request.to_user_id,
          receiver_id: request.from_user_id,
          content: `Hi! I've accepted your exchange request. Let's discuss the details!`,
          conversation_id: conversationId,
          is_read: false,
          createdAt: new Date(),
        };

        messages.push(welcomeMessage);
      }
    }

    res.json(request);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ==================== NOTIFICATIONS ROUTES ====================
app.get("/api/notifications", properAuth, (req, res) => {
  try {
    const userNotifications = notifications
      .filter((notif) => notif.user_id === req.user._id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(userNotifications);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.put("/api/notifications/:id/read", properAuth, (req, res) => {
  try {
    const notification = notifications.find(
      (notif) => notif._id === req.params.id && notif.user_id === req.user._id
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    notification.is_read = true;
    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.put("/api/notifications/read-all", properAuth, (req, res) => {
  try {
    notifications.forEach((notif) => {
      if (notif.user_id === req.user._id) {
        notif.is_read = true;
      }
    });

    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ==================== MESSAGES ROUTES ====================
app.get("/api/messages/conversations", properAuth, (req, res) => {
  try {
    const userId = req.user._id;

    // Get unique conversations
    const userMessages = messages.filter(
      (msg) => msg.sender_id === userId || msg.receiver_id === userId
    );

    const conversations = {};

    userMessages.forEach((msg) => {
      const otherUserId =
        msg.sender_id === userId ? msg.receiver_id : msg.sender_id;
      const conversationId = msg.conversation_id;

      if (!conversations[conversationId]) {
        const otherUser = users.find((u) => u._id === otherUserId);
        conversations[conversationId] = {
          _id: conversationId,
          otherUser: {
            _id: otherUser._id,
            name: otherUser.name,
            avatar: otherUser.avatar,
          },
          lastMessage: msg.content,
          lastMessageTime: msg.createdAt,
          unreadCount: 0,
        };
      }

      // Update if this is a newer message
      if (
        new Date(msg.createdAt) >
        new Date(conversations[conversationId].lastMessageTime)
      ) {
        conversations[conversationId].lastMessage = msg.content;
        conversations[conversationId].lastMessageTime = msg.createdAt;
      }

      // Count unread messages
      if (msg.receiver_id === userId && !msg.is_read) {
        conversations[conversationId].unreadCount++;
      }
    });

    res.json(Object.values(conversations));
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.get(
  "/api/messages/conversation/:conversationId",
  properAuth,
  (req, res) => {
    try {
      const conversationId = req.params.conversationId;
      const [user1, user2] = conversationId.split("_");

      // Verify user is part of this conversation
      if (req.user._id !== user1 && req.user._id !== user2) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Check if users are blocked
      const isBlocked = blockedUsers.some(
        (block) =>
          (block.blocker_id === user1 && block.blocked_id === user2) ||
          (block.blocker_id === user2 && block.blocked_id === user1)
      );

      const conversationMessages = messages
        .filter((msg) => msg.conversation_id === conversationId)
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .map((msg) => ({
          ...msg,
          sender_id: {
            _id: msg.sender_id,
            name:
              users.find((u) => u._id === msg.sender_id)?.name ||
              "Unknown User",
          },
        }));

      res.json({
        messages: conversationMessages,
        isBlocked: isBlocked,
      });
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

app.post("/api/messages", properAuth, (req, res) => {
  try {
    const { receiver_id, content } = req.body;

    // Check if users are blocked
    const isBlocked = blockedUsers.some(
      (block) =>
        (block.blocker_id === receiver_id &&
          block.blocked_id === req.user._id) ||
        (block.blocker_id === req.user._id && block.blocked_id === receiver_id)
    );

    if (isBlocked) {
      return res
        .status(403)
        .json({ message: "Cannot send message to this user" });
    }

    const conversationId = [req.user._id, receiver_id].sort().join("_");

    const message = {
      _id: "msg-" + Date.now(),
      sender_id: req.user._id,
      receiver_id,
      content,
      conversation_id: conversationId,
      is_read: false,
      createdAt: new Date(),
    };

    messages.push(message);

    // Create notification for receiver
    const sender = users.find((u) => u._id === req.user._id);
    const notification = {
      _id: "notif-" + Date.now(),
      user_id: receiver_id,
      type: "message",
      title: "New Message",
      message: `You have a new message from ${sender.name}`,
      is_read: false,
      related_user: { _id: sender._id, name: sender.name },
      createdAt: new Date(),
    };

    notifications.push(notification);

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// BLOCK USER
app.post("/api/messages/block/:userId", properAuth, (req, res) => {
  try {
    const blockedUserId = req.params.userId;

    // Check if already blocked
    const alreadyBlocked = blockedUsers.some(
      (block) =>
        block.blocker_id === req.user._id && block.blocked_id === blockedUserId
    );

    if (alreadyBlocked) {
      return res.status(400).json({ message: "User is already blocked" });
    }

    const block = {
      _id: "block-" + Date.now(),
      blocker_id: req.user._id,
      blocked_id: blockedUserId,
      createdAt: new Date(),
    };

    blockedUsers.push(block);

    res.json({ message: "User blocked successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// UNBLOCK USER
app.post("/api/messages/unblock/:userId", properAuth, (req, res) => {
  try {
    const blockedUserId = req.params.userId;

    const blockIndex = blockedUsers.findIndex(
      (block) =>
        block.blocker_id === req.user._id && block.blocked_id === blockedUserId
    );

    if (blockIndex === -1) {
      return res.status(400).json({ message: "User is not blocked" });
    }

    blockedUsers.splice(blockIndex, 1);

    res.json({ message: "User unblocked successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ==================== DASHBOARD ROUTES ====================
app.get("/api/dashboard/stats", properAuth, (req, res) => {
  try {
    const userSkills = skillCards.filter(
      (skill) => skill.user_id._id === req.user._id
    );
    const activeSkills = userSkills.filter(
      (skill) => skill.is_active !== false
    );

    const pendingRequests = exchangeRequests.filter(
      (req) => req.to_user_id === req.user._id && req.status === "pending"
    ).length;

    const unreadMessagesCount = messages.filter(
      (msg) => msg.receiver_id === req.user._id && !msg.is_read
    ).length;

    const user = users.find((u) => u._id === req.user._id);

    res.json({
      skillCards: activeSkills.length,
      exchangeRequests: pendingRequests,
      unreadMessages: unreadMessagesCount,
      streak: user.streak,
      lastLogin: user.lastLogin,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.get("/api/dashboard/activity", properAuth, (req, res) => {
  try {
    const userNotifications = notifications
      .filter((notif) => notif.user_id === req.user._id)
      .slice(0, 5)
      .map((notif) => ({
        type: notif.type,
        data: { message: notif.message },
        createdAt: notif.createdAt,
      }));

    res.json(userNotifications);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ==================== HEALTH CHECK ====================
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Server is running perfectly!",
    timestamp: new Date().toISOString(),
  });
});

// ==================== DEMO DATA ====================
function initializeDemoData() {
  // Create demo users
  const demoUsers = [
    {
      _id: "demo-user-1",
      name: "John Mentor",
      email: "john@example.com",
      password: "password123",
      bio: "Experienced React developer passionate about teaching",
      location: "New York, NY",
      avatar: "",
      streak: 7,
      createdAt: new Date(),
      lastLogin: new Date(),
    },
    {
      _id: "demo-user-2",
      name: "Maria Garcia",
      email: "maria@example.com",
      password: "password123",
      bio: "Native Spanish speaker and language enthusiast",
      location: "Miami, FL",
      avatar: "",
      streak: 3,
      createdAt: new Date(),
      lastLogin: new Date(),
    },
    {
      _id: "demo-user-3",
      name: "Sarah Designer",
      email: "sarah@example.com",
      password: "password123",
      bio: "UI/UX designer with 5 years of experience",
      location: "San Francisco, CA",
      avatar: "",
      streak: 5,
      createdAt: new Date(),
      lastLogin: new Date(),
    },
  ];

  // Demo skills
  const demoSkills = [
    {
      _id: "demo-skill-1",
      title: "React Development",
      description:
        "I can teach React from basics to advanced concepts including hooks, context, and state management. Perfect for beginners!",
      category: "Programming",
      proficiency: "expert",
      skill_type: "offering",
      tags: ["React", "JavaScript", "Frontend", "Web Development"],
      is_active: true,
      user_id: {
        _id: "demo-user-1",
        name: "John Mentor",
        avatar: "",
        location: "New York, NY",
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: "demo-skill-2",
      title: "Spanish Language",
      description:
        "Native Spanish speaker offering conversation practice and cultural insights. Great for travelers or business professionals.",
      category: "Languages",
      proficiency: "native",
      skill_type: "offering",
      tags: ["Spanish", "Language", "Conversation", "Culture"],
      is_active: true,
      user_id: {
        _id: "demo-user-2",
        name: "Maria Garcia",
        avatar: "",
        location: "Miami, FL",
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: "demo-skill-3",
      title: "UI/UX Design",
      description:
        "Professional UI/UX designer offering design principles, Figma training, and portfolio reviews.",
      category: "Design",
      proficiency: "expert",
      skill_type: "offering",
      tags: ["Design", "Figma", "UI/UX", "Web Design"],
      is_active: true,
      user_id: {
        _id: "demo-user-3",
        name: "Sarah Designer",
        avatar: "",
        location: "San Francisco, CA",
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  // Only add demo data if empty
  if (users.length === 0) {
    users.push(...demoUsers);
    console.log("✅ Added demo users for testing");
  }

  if (skillCards.length === 0) {
    skillCards.push(...demoSkills);
    console.log("✅ Added demo skills for listings");
  }
}

// Initialize demo data
initializeDemoData();

// ==================== SOCKET.IO ====================
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join-user", (userId) => {
    socket.join(`user_${userId}`);
  });

  socket.on("send-message", (data) => {
    // Broadcast to both users in conversation
    socket.to(`user_${data.receiverId}`).emit("new-message", data);
    socket.emit("new-message", data); // Also send to sender
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// ==================== ERROR HANDLING ====================
app.use("*", (req, res) => {
  console.log(`❌ Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    message: "Route not found",
    requestedUrl: req.originalUrl,
  });
});

app.use((err, req, res, next) => {
  console.error("❌ Server error:", err);
  res
    .status(500)
    .json({ message: "Something went wrong!", error: err.message });
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 Frontend: http://localhost:5173`);
  console.log(`🔗 Health: http://localhost:${PORT}/api/health`);
  console.log("✅ ALL FEATURES READY!");
  console.log("👤 Demo users available for testing");
});
