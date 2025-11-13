const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
    },
  },
  {
    timestamps: true,
  }
);

// Ensure only one conversation exists between two users
conversationSchema.index({ participants: 1 }, { unique: true });

module.exports =
  mongoose.models.Conversation ||
  mongoose.model("Conversation", conversationSchema);
