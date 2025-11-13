// backend/models/ExchangeRequest.js
const mongoose = require("mongoose");

const exchangeRequestSchema = new mongoose.Schema(
  {
    from_user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    to_user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    offered_skill_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserSkill",
      required: true,
    },
    wanted_skill_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserSkill",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "completed"],
      default: "pending",
    },
    message: {
      type: String,
      required: true,
    },
    proposed_date: Date,
    proposed_location: String,
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.models.ExchangeRequest ||
  mongoose.model("ExchangeRequest", exchangeRequestSchema);
