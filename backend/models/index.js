// backend/models/index.js
const mongoose = require("mongoose");

// Import all models
const User = require("./User");
const Skill = require("./Skill");
const UserSkill = require("./UserSkill");
const ExchangeRequest = require("./ExchangeRequest");
const Message = require("./Message");
const Notification = require("./Notification");
const Conversation = require("./Conversation");

// Export all models
module.exports = {
  User,
  Skill,
  UserSkill,
  ExchangeRequest,
  Message,
  Notification,
  Conversation,
};
