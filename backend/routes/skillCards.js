const express = require("express");
const { body, validationResult } = require("express-validator");
const { UserSkill, ExchangeRequest } = require("../models");
const auth = require("../middleware/auth");

const router = express.Router();

// Create a new skill card
router.post(
  "/",
  auth,
  [
    body("category").notEmpty().withMessage("Category is required"),
    body("teach_title")
      .optional()
      .notEmpty()
      .withMessage("Teach title cannot be empty if provided"),
    body("teach_description")
      .optional()
      .notEmpty()
      .withMessage("Teach description cannot be empty if provided"),
    body("learn_title")
      .optional()
      .notEmpty()
      .withMessage("Learn title cannot be empty if provided"),
    body("learn_description")
      .optional()
      .notEmpty()
      .withMessage("Learn description cannot be empty if provided"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        teach_title,
        teach_description,
        learn_title,
        learn_description,
        category,
        proficiency,
        tags,
      } = req.body;

      // Ensure at least one teach or learn field is provided
      if (!teach_title && !learn_title) {
        return res.status(400).json({
          message: "At least one skill (teach or learn) must be specified",
        });
      }

      const skillData = {
        user_id: req.user._id,
        teach_title,
        teach_description,
        learn_title,
        learn_description,
        category,
        proficiency: proficiency || "intermediate",
        tags: tags || [],
      };

      const skill = await UserSkill.create(skillData);

      res.status(201).json({
        message: "Skill created successfully",
        skill,
      });
    } catch (error) {
      console.error("Error creating skill:", error);
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

// Get skill cards - filtered based on query param
router.get("/", auth, async (req, res) => {
  try {
    if (req.query.my_skills === "true") {
      // Return current user's skills for MySkills page
      const skills = await UserSkill.find({
        user_id: req.user._id,
        is_active: true,
      }).sort({ createdAt: -1 });

      res.json({ skills });
    } else {
      // Return other users' skills for Listings page
      const skills = await UserSkill.find({
        user_id: { $ne: req.user._id },
        is_active: true,
      })
        .populate("user_id", "name location")
        .sort({ createdAt: -1 });

      // Check if user can message each skill owner (has accepted exchange)
      const skillsWithMessage = await Promise.all(
        skills.map(async (skill) => {
          const canMessage = await ExchangeRequest.findOne({
            $or: [
              {
                requester_id: req.user._id,
                provider_id: skill.user_id._id,
                status: "accepted",
              },
              {
                requester_id: skill.user_id._id,
                provider_id: req.user._id,
                status: "accepted",
              },
            ],
          });

          return { ...skill.toObject(), can_message: !!canMessage };
        })
      );

      res.json({ skills: skillsWithMessage });
    }
  } catch (error) {
    console.error("Error fetching skills:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get a specific skill card by ID
router.get("/:id", auth, async (req, res) => {
  try {
    const skill = await UserSkill.findOne({
      _id: req.params.id,
      user_id: req.user._id,
      is_active: true,
    });

    if (!skill) {
      return res.status(404).json({ message: "Skill not found" });
    }

    res.json({ skill });
  } catch (error) {
    console.error("Error fetching skill:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Update a skill card
router.put(
  "/:id",
  auth,
  [
    body("category")
      .optional()
      .notEmpty()
      .withMessage("Category cannot be empty"),
    body("teach_title")
      .optional()
      .notEmpty()
      .withMessage("Teach title cannot be empty if provided"),
    body("teach_description")
      .optional()
      .notEmpty()
      .withMessage("Teach description cannot be empty if provided"),
    body("learn_title")
      .optional()
      .notEmpty()
      .withMessage("Learn title cannot be empty if provided"),
    body("learn_description")
      .optional()
      .notEmpty()
      .withMessage("Learn description cannot be empty if provided"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const skill = await UserSkill.findOne({
        _id: req.params.id,
        user_id: req.user._id,
        is_active: true,
      });

      if (!skill) {
        return res.status(404).json({ message: "Skill not found" });
      }

      const {
        teach_title,
        teach_description,
        learn_title,
        learn_description,
        category,
        proficiency,
        tags,
      } = req.body;

      // Ensure at least one teach or learn field is provided
      if (
        teach_title !== undefined ||
        teach_description !== undefined ||
        learn_title !== undefined ||
        learn_description !== undefined
      ) {
        const updatedTeachTitle =
          teach_title !== undefined ? teach_title : skill.teach_title;
        const updatedLearnTitle =
          learn_title !== undefined ? learn_title : skill.learn_title;
        if (!updatedTeachTitle && !updatedLearnTitle) {
          return res
            .status(400)
            .json({
              message: "At least one skill (teach or learn) must be specified",
            });
        }
      }

      if (teach_title !== undefined) skill.teach_title = teach_title;
      if (teach_description !== undefined)
        skill.teach_description = teach_description;
      if (learn_title !== undefined) skill.learn_title = learn_title;
      if (learn_description !== undefined)
        skill.learn_description = learn_description;
      if (category !== undefined) skill.category = category;
      if (proficiency !== undefined) skill.proficiency = proficiency;
      if (tags !== undefined) skill.tags = tags;

      await skill.save();

      res.json({
        message: "Skill updated successfully",
        skill,
      });
    } catch (error) {
      console.error("Error updating skill:", error);
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

// Delete (deactivate) a skill card
router.delete("/:id", auth, async (req, res) => {
  try {
    const skill = await UserSkill.findOne({
      _id: req.params.id,
      user_id: req.user._id,
      is_active: true,
    });

    if (!skill) {
      return res.status(404).json({ message: "Skill not found" });
    }

    skill.is_active = false;
    await skill.save();

    res.json({ message: "Skill deleted successfully" });
  } catch (error) {
    console.error("Error deleting skill:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
