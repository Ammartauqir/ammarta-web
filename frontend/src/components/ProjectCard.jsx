import React from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";

export default function ProjectCard({ project }) {
  return (
    <Link to={`/projects/${project.id}`} className="project-card clean-project-card">
      <div className="project-info">
        <div className="project-meta">{project.type}</div>
        <h3>{project.name}<Icon name="diagonal" size={18} /></h3>
        <p>{project.summary}</p>
        <div className="tags">
          {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
      </div>
    </Link>
  );
}
