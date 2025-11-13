// backend/models/User.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    bio: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      default: "",
    },
    avatar: {
      type: String,
      default: "",
    },
    lastLogin: {
      type: Date,
      default: Date.now,
    },
    streak: {
      current: { type: Number, default: 1 },
      highest: { type: Number, default: 1 },
    },
    loginHistory: [
      {
        date: Date,
        count: Number,
      },
    ],
    blockedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.correctPassword = async function (
  candidatePassword,
  userPassword
) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

userSchema.methods.updateStreak = function () {
  const today = new Date();
  const todayString = today.toDateString();
  const lastLoginString = this.lastLogin.toDateString();

  // If user already logged in today, don't update
  if (todayString === lastLoginString) {
    return;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayString = yesterday.toDateString();

  // Check if consecutive login (yesterday)
  if (lastLoginString === yesterdayString) {
    // Continue streak
    this.streak.current += 1;
  } else {
    // Broken streak - reset to 1
    this.streak.current = 1;
  }

  // Update highest streak if needed
  if (this.streak.current > this.streak.highest) {
    this.streak.highest = this.streak.current;
  }

  // Update last login
  this.lastLogin = today;

  // Add to login history
  this.loginHistory.push({
    date: today,
    count: 1,
  });

  // Keep only last 30 days of login history
  if (this.loginHistory.length > 30) {
    this.loginHistory = this.loginHistory.slice(-30);
  }
};

// Check if model already exists before creating
module.exports = mongoose.models.User || mongoose.model("User", userSchema);
