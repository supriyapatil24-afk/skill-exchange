const express = require("express");
const { body, validationResult } = require("express-validator");
const { ExchangeRequest, Notification } = require("../models");
const auth = require("../middleware/auth");

const router = express.Router();

// Create exchange request
router.post(
  "/",
  auth,
  [
    body("provider_id").notEmpty().withMessage("Provider ID is required"),
    body("skill_id").notEmpty().withMessage("Skill ID is required"),
    body("message")
      .optional()
      .isLength({ max: 500 })
      .withMessage("Message too long"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { provider_id, skill_id, message } = req.body;

      // Check if request already exists
      const existingRequest = await ExchangeRequest.findOne({
        requester_id: req.user._id,
        provider_id,
        skill_id,
        status: { $in: ["pending", "accepted"] },
      });

      if (existingRequest) {
        return res
          .status(400)
          .json({ message: "Exchange request already exists" });
      }

      const exchangeRequest = await ExchangeRequest.create({
        requester_id: req.user._id,
        provider_id,
        skill_id,
        message: message || "",
        status: "pending",
      });

      // Create notification for provider
      await Notification.create({
        user_id: provider_id,
        type: "exchange_request",
        title: "New Exchange Request",
        message: `${req.user.name} wants to exchange skills with you`,
        related_id: exchangeRequest._id,
      });

      res.status(201).json({
        message: "Exchange request sent successfully",
        request: exchangeRequest,
      });
    } catch (error) {
      console.error("Error creating exchange request:", error);
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

// Get exchange requests for current user (both sent and received)
router.get("/", auth, async (req, res) => {
  try {
    const requests = await ExchangeRequest.find({
      $or: [{ requester_id: req.user._id }, { provider_id: req.user._id }],
    })
      .populate("requester_id", "name")
      .populate("provider_id", "name")
      .populate("skill_id", "title category")
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (error) {
    console.error("Error fetching exchange requests:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Update exchange request status (accept/reject)
router.put(
  "/:id",
  auth,
  [body("status").isIn(["accepted", "rejected"]).withMessage("Invalid status")],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { status } = req.body;
      const request = await ExchangeRequest.findById(req.params.id);

      if (!request) {
        return res.status(404).json({ message: "Exchange request not found" });
      }

      // Only provider can update status
      if (request.provider_id.toString() !== req.user._id.toString()) {
        return res
          .status(403)
          .json({ message: "Not authorized to update this request" });
      }

      request.status = status;
      await request.save();

      // Create notification for requester
      const notificationMessage =
        status === "accepted"
          ? `${req.user.name} accepted your exchange request!`
          : `${req.user.name} declined your exchange request.`;

      await Notification.create({
        user_id: request.requester_id,
        type: "exchange_response",
        title:
          status === "accepted"
            ? "Exchange Request Accepted"
            : "Exchange Request Declined",
        message: notificationMessage,
        related_id: request._id,
      });

      res.json({
        message: `Exchange request ${status}`,
        request,
      });
    } catch (error) {
      console.error("Error updating exchange request:", error);
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

module.exports = router;
