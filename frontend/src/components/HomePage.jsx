import React from "react";
import { Link } from "react-router-dom";
import Hero from "./Hero";
import Projects from "./Projects";
import { InlineResumeAssistant } from "./ResumeChat";
import CvDownloads from "./CvDownloads";
import Reveal from "./Reveal";
import Icon from "./Icon";
import { professionalFocus } from "../data/portfolio";

export default function HomePage() {
  return (
    <div className="clean-home">
      <Hero />
      <InlineResumeAssistant />
      <CvDownloads />
      <section className="section clean-section" id="professional-focus">
        <div className="container">
          <Reveal className="section-heading">
            <h2>What I work on</h2>
            <Link to="/about#experience" className="text-link">
              Experience <Icon name="arrow" size={16} />
            </Link>
          </Reveal>
          <div className="focus-grid">
            {professionalFocus.map((item) => (
              <Reveal className="focus-card" key={item.project}>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
                <Link to={`/projects/${item.project}`} className="text-link">
                  Case study <Icon name="arrow" size={15} />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <Projects />
      <section className="section clean-section" id="research">
        <div className="container">
          <div className="section-heading">
            <h2>Beyond my day-to-day work</h2>
          </div>
          <div className="focus-grid">
            {[
              ["/research", "Research", "Four publications and a team first prize in the IEEE ComSoc Student Competition."],
              ["/blog", "Notes", "Thoughts on AI and software engineering."],
              ["/sandbox", "Experiments", "Explore interactive engineering demonstrations."],
            ].map(([to, title, description]) => (
              <Link to={to} className="focus-card explore-card" key={to}>
                <h3>{title}<Icon name="diagonal" size={17} /></h3>
                <p>{description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
