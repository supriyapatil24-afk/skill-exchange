// backend/models/UserSkill.js
const mongoose = require("mongoose");

const userSkillSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    teach_title: {
      type: String,
      required: false,
    },
    teach_description: {
      type: String,
      required: false,
    },
    learn_title: {
      type: String,
      required: false,
    },
    learn_description: {
      type: String,
      required: false,
    },
    category: {
      type: String,
      required: true,
    },
    proficiency: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "expert"],
      default: "intermediate",
    },
    tags: [String],
    is_active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("UserSkill", userSkillSchema);
