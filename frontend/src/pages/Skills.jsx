// frontend/src/pages/Skills.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./Skills.css";

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: "",
    proficiency: "",
  });

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      // Mock data - replace with actual API call
      setTimeout(() => {
        setSkills([
          {
            _id: "1",
            name: "React Development",
            description:
              "Modern React development with hooks, context, and best practices",
            category: "Programming",
            proficiency: "advanced",
          },
          {
            _id: "2",
            name: "UI/UX Design",
            description:
              "User interface and experience design using Figma and Adobe XD",
            category: "Design",
            proficiency: "intermediate",
          },
          {
            _id: "3",
            name: "Spanish Language",
            description:
              "Conversational Spanish with focus on business communication",
            category: "Languages",
            proficiency: "beginner",
          },
        ]);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error("Error fetching skills:", error);
      setLoading(false);
    }
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
  };

  const filteredSkills = skills.filter((skill) => {
    if (filters.category && skill.category !== filters.category) return false;
    if (filters.proficiency && skill.proficiency !== filters.proficiency)
      return false;
    return true;
  });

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
  const proficiencyLevels = [
    { value: "beginner", label: "Beginner" },
    { value: "intermediate", label: "Intermediate" },
    { value: "advanced", label: "Advanced" },
    { value: "expert", label: "Expert" },
  ];

  if (loading) {
    return (
      <div className="skills-page">
        <div className="loading-state">Loading skills...</div>
      </div>
    );
  }

  return (
    <div className="skills-page">
      <div className="skills-header">
        <h1>Browse Skills</h1>
        <p>Discover skills you can learn and share with others</p>

        <div className="skills-filters">
          <div className="filter-group">
            <label>Category</label>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange("category", e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Proficiency</label>
            <select
              value={filters.proficiency}
              onChange={(e) =>
                handleFilterChange("proficiency", e.target.value)
              }
            >
              <option value="">Any Level</option>
              {proficiencyLevels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="skills-grid">
        {filteredSkills.length === 0 ? (
          <div className="empty-state">
            <h3>No skills found</h3>
            <p>
              Try adjusting your filters or check back later for new skills.
            </p>
          </div>
        ) : (
          filteredSkills.map((skill) => (
            <div key={skill._id} className="skill-card">
              <div className="skill-header">
                <h3 className="skill-title">{skill.name}</h3>
                <span className="skill-category">{skill.category}</span>
              </div>

              <p className="skill-description">{skill.description}</p>

              <div className="skill-meta">
                <span
                  className={`skill-proficiency proficiency-${skill.proficiency}`}
                >
                  {skill.proficiency.charAt(0).toUpperCase() +
                    skill.proficiency.slice(1)}
                </span>
              </div>

              <div className="skill-actions">
                <Link to="/listings" className="btn btn-primary">
                  Find Teachers
                </Link>
                <button className="btn btn-secondary">Learn More</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Skills;
