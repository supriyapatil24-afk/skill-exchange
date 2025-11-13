// frontend/src/pages/MySkills.jsx - UPDATED FOR COMBINED CARDS
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./MySkills.css";

const MySkills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchMySkills();
    }
  }, [user]);

  const fetchMySkills = async () => {
    try {
      console.log("🔄 Fetching user skill cards...");
      const response = await axios.get(
        "http://localhost:8080/api/skill-cards/my-skills"
      );
      console.log("✅ Skill cards received:", response.data);
      setSkills(response.data);
    } catch (error) {
      console.error("❌ Error fetching skill cards:", error);
      setSkills([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSkill = async (skillId) => {
    if (!window.confirm("Are you sure you want to delete this skill card?")) {
      return;
    }

    try {
      await axios.delete(`http://localhost:8080/api/skill-cards/${skillId}`);
      setSkills((prev) => prev.filter((skill) => skill._id !== skillId));
      alert("Skill card deleted successfully!");
    } catch (error) {
      console.error("Error deleting skill card:", error);
      alert("Failed to delete skill card. Please try again.");
    }
  };

  const handleToggleActive = async (skillId, currentStatus) => {
    try {
      const response = await axios.put(
        `http://localhost:8080/api/skill-cards/${skillId}`,
        {
          is_active: !currentStatus,
        }
      );

      setSkills((prev) =>
        prev.map((skill) => (skill._id === skillId ? response.data : skill))
      );

      alert(
        `Skill card ${
          !currentStatus ? "activated" : "deactivated"
        } successfully!`
      );
    } catch (error) {
      console.error("Error updating skill card:", error);
      alert("Failed to update skill card. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="my-skills-page">
        <div className="loading-state">Loading your skill cards...</div>
      </div>
    );
  }

  return (
    <div className="my-skills-page">
      <div className="my-skills-header">
        <div>
          <h1>My Skill Cards</h1>
          <p>Manage your skill exchange listings</p>
        </div>
        <Link to="/add-skill" className="btn btn-primary">
          Create New Skill Card
        </Link>
      </div>

      <div className="skills-container">
        {skills.length === 0 ? (
          <div className="empty-section">
            <h3>No skill cards yet</h3>
            <p>
              Create your first skill card to start exchanging skills with
              others!
            </p>
            <Link to="/add-skill" className="btn btn-primary">
              Create Your First Skill Card
            </Link>
          </div>
        ) : (
          <div className="skills-grid">
            {skills.map((skill) => (
              <SkillCard
                key={skill._id}
                skill={skill}
                onDelete={handleDeleteSkill}
                onToggleActive={handleToggleActive}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const SkillCard = ({ skill, onDelete, onToggleActive }) => {
  return (
    <div className={`skill-card ${!skill.is_active ? "inactive" : ""}`}>
      <div className="skill-card-header">
        <span className="skill-category">{skill.category}</span>
        <span
          className={`status-badge ${skill.is_active ? "active" : "inactive"}`}
        >
          {skill.is_active ? "Active" : "Inactive"}
        </span>
      </div>

      {/* Teaching Section */}
      <div className="skill-section teach-section">
        <h4 className="section-title">🎯 I Can Teach</h4>
        <h3 className="skill-title">{skill.teach_title}</h3>
        <p className="skill-description">{skill.teach_description}</p>
      </div>

      {/* Learning Section */}
      <div className="skill-section learn-section">
        <h4 className="section-title">📚 I Want to Learn</h4>
        <h3 className="skill-title">{skill.learn_title}</h3>
        <p className="skill-description">{skill.learn_description}</p>
      </div>

      {skill.tags && skill.tags.length > 0 && (
        <div className="skill-tags">
          {skill.tags.map((tag, index) => (
            <span key={index} className="skill-tag">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="skill-meta">
        <span className="skill-date">
          Created {new Date(skill.createdAt).toLocaleDateString()}
        </span>
      </div>

      <div className="skill-actions">
        <button
          onClick={() => onToggleActive(skill._id, skill.is_active)}
          className={`btn btn-sm ${
            skill.is_active ? "btn-warning" : "btn-success"
          }`}
        >
          {skill.is_active ? "Deactivate" : "Activate"}
        </button>
        <button
          onClick={() => onDelete(skill._id)}
          className="btn btn-danger btn-sm"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default MySkills;
