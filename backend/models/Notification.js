// backend/models/Notification.js
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["exchange_request", "message", "system"],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    data: mongoose.Schema.Types.Mixed,
    is_read: {
      type: Boolean,
      default: false,
    },
    related_user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    related_request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExchangeRequest",
    },
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);
