import React from "react";
import { Link } from "react-router-dom";
import { projects } from "../data/portfolio";
import ProjectCard from "./ProjectCard";
import Reveal from "./Reveal";
import Icon from "./Icon";

export default function Projects() {
  return (
    <section id="projects" className="section clean-section selected-work">
      <div className="container" id="selected-work">
        <Reveal className="section-heading">
          <div>
            <h2>Selected projects</h2>
          </div>
          <Link to="/projects" className="text-link">
            All projects <Icon name="arrow" size={17} />
          </Link>
        </Reveal>
        <div className="projects-grid">
          {projects.filter((project) => ["lidar-segmentation", "camera-localization", "study-assistant", "esp32-dashboard"].includes(project.id)).map((project, index) => (
            <Reveal key={project.id} delay={index * 100}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
