// backend/models/Skill.js
const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Programming",
        "Design",
        "Languages",
        "Music",
        "Sports",
        "Cooking",
        "Arts",
        "Business",
        "Other",
      ],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Skill || mongoose.model("Skill", skillSchema);
