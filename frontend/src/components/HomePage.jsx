import React from "react";
import { Link } from "react-router-dom";
import Hero from "./Hero";
import Projects from "./Projects";
import ResearchSection from "./ResearchSection";
import Observatory from "./Observatory";
import Reveal from "./Reveal";
import Icon from "./Icon";
import portrait from "../assets/AmmarTauqir_crop1.jpg";
import { professionalFocus } from "../data/portfolio";

export default function HomePage() {
  return (
    <>
      <Hero />
      <section className="paper-section section" id="professional-focus">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <h2>What I work on</h2>
              <p>Professional software development, validation and embedded systems.</p>
            </div>
            <Link to="/about#experience" className="text-link">
              Experience timeline <Icon name="arrow" size={17} />
            </Link>
          </Reveal>
          <div className="interest-grid">
            {professionalFocus.map((item) => (
              <Reveal className="interest" key={item.project}>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
                <Link to={`/projects/${item.project}`} className="text-link">
                  Read the case study <Icon name="diagonal" size={15} />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <Projects />
      <ResearchSection />
      <Observatory />
      <section className="section about-preview" id="about">
        <div className="container about-preview-grid">
          <Reveal className="portrait-frame">
            <img
              src={portrait}
              alt="Ammar Tauqir"
              loading="lazy"
              width="480"
              height="520"
            />
            <span>INGOLSTADT, GERMANY / A LITTLE ABOUT ME</span>
          </Reveal>
          <Reveal className="about-preview-copy">
            <span className="eyebrow">04 / THE PERSON BEHIND THE PROJECTS</span>
            <h2>
              An engineer by training.
              <br />
              <em>Curious by nature.</em>
            </h2>
            <p>
              From electrical engineering in Lahore to automation and robotics
              at TU Dortmund, my path has always followed the same thread:
              understanding how things work, then building something with that
              understanding.
            </p>
            <p>
              Today, I develop and validate automotive software. I bring
              that systems-engineering mindset to personal projects in embedded
              devices, web applications and applied AI.
            </p>
            <Link to="/about" className="text-link">
              More about my journey <Icon name="arrow" size={17} />
            </Link>
          </Reveal>
        </div>
      </section>
      <section className="paper-section section notes-preview">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <span className="eyebrow">05 / NOTES FROM THE WORKBENCH</span>
              <h2>Thinking out loud.</h2>
            </div>
            <Link to="/blog" className="text-link">
              All notes <Icon name="arrow" size={17} />
            </Link>
          </Reveal>
          <Link className="note-preview-link" to="/blog/agentic-ai">
            <span className="note-date">
              09 JUN 2025<span>AI & ENGINEERING</span>
            </span>
            <h3>Agentic AI: The rise of your next “digital teammate”</h3>
            <span className="note-arrow">
              <Icon name="diagonal" size={25} />
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}
