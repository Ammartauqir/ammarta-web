import React from "react";
import { Link } from "react-router-dom";
import { interests, projects, publishedWorks, researchAward, scholarProfile } from "../data/portfolio";
import "../styles/research.css";
import Reveal from "./Reveal";
import Icon from "./Icon";
import { useAssistant } from "../context/AssistantContext";

export default function ResearchPage() {
  const { openAssistant } = useAssistant();
  return (
    <div className="research-page">
      <header className="container research-intro">
        <div>
          <span className="eyebrow">RESEARCH</span>
          <h1>Robotics and perception</h1>
          <p>
            How can a robot tell where it is and decide where to go?
            My work spans 3D localization, motion planning and autonomous flight.
          </p>
        </div>
        <aside id="award" aria-labelledby="award-title">
          <span className="small-label">FIRST PRIZE · {researchAward.year}</span>
          <h2 id="award-title">{researchAward.competition}</h2>
          <p>
            Our {researchAward.team} team won for <strong>{researchAward.project}</strong>,
            a system that combined wireless signals and camera data to detect
            people at COVID pass checkpoints.
          </p>
          <a className="text-link" href={researchAward.url}>
            See the IEEE winners <Icon name="diagonal" size={15} />
          </a>
        </aside>
      </header>
      <section className="container research-record" id="publications" aria-labelledby="papers-title">
        <div className="research-links">
          <h2 id="papers-title">Publications</h2>
          <a className="text-link" href={scholarProfile}>
            Google Scholar <Icon name="diagonal" size={15} />
          </a>
          <a className="text-link" href="/Ammar-Tauqir-Publications.bib" download>
            Download BibTeX <Icon name="download" size={15} />
          </a>
        </div>
        <ol className="paper-index">
          {publishedWorks.map((paper) => (
            <li key={paper.url}>
              <div className="paper-kind">
                <span>{paper.year}</span>
                <span>{paper.kind}</span>
              </div>
              <div>
                <h3>
                  <a href={paper.url}>
                    {paper.title} <Icon name="diagonal" size={16} />
                  </a>
                </h3>
                <p>{paper.summary}</p>
                <p className="paper-credit">{paper.authors}</p>
                <p className="paper-venue">{paper.venue}, pp. {paper.pages}.</p>
                {paper.pdf && (
                  <a className="text-link" href={paper.pdf}>
                    Read the demo abstract (PDF) <Icon name="diagonal" size={15} />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <div className="paper-section section">
        <div className="container research-longform">
          {interests.map((item) => (
            <Reveal className="research-row" key={item.number}>
              <span className="interest-number">{item.number}</span>
              <div>
                <span className="small-label">{item.tags}</span>
                <h2>{item.title}</h2>
                <p>{item.text}</p>
                <blockquote>{item.question}</blockquote>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">RESEARCH EXPERIENCE</span>
              <h2>A foundation in the real world.</h2>
            </div>
            <Link to="/about#education" className="text-link">
              Education & experience <Icon name="arrow" size={17} />
            </Link>
          </div>
          <div className="research-experience">
            {projects.filter((p) => ["lidar-segmentation", "camera-localization"].includes(p.id)).map((p) => (
              <Link key={p.id} to={`/projects/${p.id}`}>
                <span className="small-label">
                  {p.year} / {p.type}
                </span>
                <h3>{p.name}</h3>
                <p>{p.summary}</p>
                <span className="text-link">
                  Read the overview <Icon name="diagonal" size={16} />
                </span>
              </Link>
            ))}
          </div>
          <div className="research-conversation">
            <p>Interested in a research conversation?</p>
            <button className="text-link" onClick={() => openAssistant()}>
              Explore my background <Icon name="chat" size={16} />
            </button>
            <Link to="/contact" className="text-link">
              Get in touch <Icon name="diagonal" size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
