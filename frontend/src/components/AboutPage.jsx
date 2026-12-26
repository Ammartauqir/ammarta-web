import React from "react";
import { Link } from "react-router-dom";
import { additionalProjects, education, experience, languages, profile, professionalTools, publishedWorks, researchAward, scholarProfile, skills } from "../data/portfolio";
import portrait from "../assets/AmmarTauqir_crop1.jpg";
import Icon from "./Icon";
import CvDownloads from "./CvDownloads";
import Reveal from "./Reveal";

export default function AboutPage() {
  return (
    <div className="about-page">
      <div className="container about-intro">
        <div>
          <span className="eyebrow">ABOUT / THE LONGER STORY</span>
          <h1>
            Muhammad Ammar Tauqir
            <br />
            <em>Software Engineer.</em>
          </h1>
          <p>
            I’m Muhammad Ammar Tauqir, a software engineer based in Ingolstadt,
            Germany. My background connects electrical engineering, automation
            and robotics, and automotive software.
          </p>
          <p>
            My professional work spans embedded infotainment software, C++
            developer tooling, system-test automation and Jenkins-based CI/CD.
            My research background includes LiDAR perception and multi-camera
            localization.
          </p>
          <div className="hero-actions">
            <a
              href={profile.github}
              className="text-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <Icon name="diagonal" size={16} />
            </a>
            <a
              href={profile.linkedin}
              className="text-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn <Icon name="diagonal" size={16} />
            </a>
            <a href="#cv" className="text-link">
              Experience & CV <Icon name="arrow" size={16} />
            </a>
          </div>
        </div>
        <div className="about-portrait">
          <img src={portrait} alt="Ammar Tauqir" width="480" height="520" />
          <span>BASED IN GERMANY. ROOTED IN CURIOSITY.</span>
        </div>
      </div>
      <div className="paper-section section" id="cv">
        <div className="container cv-layout">
          <aside className="cv-aside">
            <span className="eyebrow">THE PATH SO FAR</span>
            <h2>
              Experience,
              <br />
              in perspective.
            </h2>
            <a href={`mailto:${profile.email}`} className="text-link">
              {profile.email}
            </a>
            <CvDownloads />
            <button
              className="button button-outline print-button"
              onClick={() => window.print()}
            >
              Print / save as PDF <Icon name="download" size={16} />
            </button>
          </aside>
          <div className="cv-content">
            <section id="experience">
              <h2>Professional experience</h2>
              <div className="timeline">
                {experience.map((e) => (
                  <Reveal className="timeline-entry" key={`${e.place}-${e.role}`}>
                    <span className="timeline-date">{e.date}</span>
                    <div>
                      <h3>{e.role}</h3>
                      <span className="timeline-place">{e.place}</span>
                      <p>{e.detail}</p>
                      {e.project && (
                        <Link className="text-link" to={`/projects/${e.project}`}>
                          Explore the LiDAR thesis <Icon name="arrow" size={15} />
                        </Link>
                      )}
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
            <section id="education">
              <h2>Education</h2>
              {education.map((item) => (
                <div className="education-entry" key={item.degree}>
                  <span className="small-label">{item.date}</span>
                  <h3>{item.degree}</h3>
                  <p>{item.institution}</p>
                </div>
              ))}
            </section>
            <section id="skills">
              <h2>Technical background</h2>
              <p>Professional tools: {professionalTools.join(", ")}.</p>
              <div className="skill-groups">
                {skills.map((group) => (
                  <div key={group.area}>
                    <h3>{group.area}</h3>
                    <div className="tags">
                      {group.tools.map((tool) => <span key={tool}>{tool}</span>)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
            <section id="languages">
              <h2>Languages</h2>
              <p>{languages.join(" · ")}</p>
            </section>
            <section id="kurzprofil" lang="de">
              <h2>Kurzprofil</h2>
              <p>
                Softwareentwickler in Ingolstadt mit Erfahrung in der Entwicklung
                und Validierung von Embedded-Software, Entwicklerwerkzeugen,
                Testautomatisierung und CI/CD. Masterabschluss in Automation und
                Robotik an der TU Dortmund mit Forschungserfahrung in
                LiDAR-Punktwolken und kamerabasierter Lokalisierung.
                Deutsch: B1-Zertifikat.
              </p>
            </section>
            <section id="additional-projects">
              <h2>Additional engineering & research projects</h2>
              {additionalProjects.map((item) => (
                <div className="education-entry" key={item.title}>
                  <span className="small-label">{item.date} · {item.context}</span>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              ))}
            </section>
            <section id="publications">
              <h2>Research & publications</h2>
              <p className="cv-research-award">
                <strong>First prize · {researchAward.competition} {researchAward.year}</strong>
                <br />
                {researchAward.project} · {researchAward.team} team ·{" "}
                <a href={researchAward.url}>IEEE award listing</a>
              </p>
              <ol className="publication-list">
                {publishedWorks.map((paper) => (
                  <li key={paper.url}>
                    <a href={paper.url}>{paper.title}</a>
                    <br />
                    {paper.year} · {paper.venue}, pp. {paper.pages}
                  </li>
                ))}
              </ol>
              <p className="small-note">
                <Link to="/research#publications">Full references & BibTeX</Link>
                {" · "}
                <a href={scholarProfile}>Google Scholar</a>
              </p>
            </section>
          </div>
        </div>
      </div>
      <section className="container section personal-note">
        <span className="eyebrow">BEYOND THE WORKBENCH</span>
        <h2>There’s a world outside the terminal.</h2>
        <p>
          Hands-on personal projects let me explore embedded hardware, software
          architecture and AI beyond my day-to-day engineering work.
        </p>
        <Link to="/contact" className="text-link">
          Say hello <Icon name="arrow" size={17} />
        </Link>
      </section>
    </div>
  );
}
