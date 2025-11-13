// frontend/src/pages/AddSkill.jsx - UPDATED WITH BOTH SECTIONS
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./AddSkill.css";

const AddSkill = () => {
  const [formData, setFormData] = useState({
    teach_title: "",
    teach_description: "",
    learn_title: "",
    learn_description: "",
    category: "",
    tags: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { user } = useAuth();
  const navigate = useNavigate();

  const categories = [
    "Programming",
    "Design",
    "Languages",
    "Music",
    "Sports",
    "Cooking",
    "Arts",
    "Business",
    "Other",
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Validate required fields
      if (
        !formData.teach_title ||
        !formData.teach_description ||
        !formData.learn_title ||
        !formData.learn_description ||
        !formData.category
      ) {
        setError("All fields are required");
        setLoading(false);
        return;
      }

      const tagsArray = formData.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag);

      const skillData = {
        ...formData,
        tags: tagsArray,
      };

      console.log("Creating skill card:", skillData);

      const response = await axios.post(
        "http://localhost:8080/api/skill-cards",
        skillData
      );

      console.log("Skill card created successfully:", response.data);
      alert("Skill card created successfully!");

      navigate("/my-skills");
    } catch (error) {
      console.error("Error creating skill card:", error);
      setError(
        error.response?.data?.message ||
          "Failed to create skill card. Please try again."
      );
      setLoading(false);
    }
  };

  return (
    <div className="add-skill-page">
      <div className="add-skill-container">
        <h1>Create Skill Exchange Card</h1>
        <p>List what you can teach and what you want to learn in return</p>

        <form onSubmit={handleSubmit} className="add-skill-form">
          {error && <div className="alert alert-error">{error}</div>}

          {/* Teaching Section */}
          <div className="form-section">
            <h3>What I Can Teach</h3>
            <div className="form-group">
              <label>Skill Title *</label>
              <input
                type="text"
                name="teach_title"
                value={formData.teach_title}
                onChange={handleChange}
                placeholder="e.g., React Development, Spanish Conversation"
                required
              />
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                name="teach_description"
                value={formData.teach_description}
                onChange={handleChange}
                placeholder="Describe what you can teach, your experience level, teaching style..."
                rows="4"
                required
              />
            </div>
          </div>

          {/* Learning Section */}
          <div className="form-section">
            <h3>What I Want to Learn</h3>
            <div className="form-group">
              <label>Skill Title *</label>
              <input
                type="text"
                name="learn_title"
                value={formData.learn_title}
                onChange={handleChange}
                placeholder="e.g., Guitar Playing, UI/UX Design, Cooking"
                required
              />
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                name="learn_description"
                value={formData.learn_description}
                onChange={handleChange}
                placeholder="Describe what you want to learn, your current level, learning goals..."
                rows="4"
                required
              />
            </div>
          </div>

          {/* Common Fields */}
          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Tags</label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="e.g., React, JavaScript, Web Development (comma separated)"
            />
            <small>Add relevant tags to help others find your skill card</small>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/my-skills")}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Creating Skill Card..." : "Create Skill Card"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSkill;
