import React, { useId, useState } from "react";
import { Link } from "react-router-dom";
import { additionalProjects, education, experience, interests, professionalTools, projects, publications, skills } from "../data/portfolio";
import { isContactQuestion, isGerman, localGuardAnswer, normalizeQuestion } from "../services/portfolioGuide";
import Icon from "./Icon";
import "../styles/answer-cards.css";

// Only known public citations can select a card. Never build a URL, a
// description or a skill from generated text, visitor input or source labels.
const previews = new Map(projects.flatMap(project =>
  ["", "#contribution", "#evidence"].map(anchor => {
    const to = "/projects/" + project.id + anchor;
    return [to, { project, to, anchor }];
  })
));

function ProjectPreviews({ entries, onNavigate, de }) {
  return (
    <div className="answer-card-grid">
      {entries.map(({ project, to, anchor }) => (
        <Link key={to} to={to} onClick={onNavigate} className="answer-card answer-project"
          aria-label={(de ? "Projekt öffnen · " : "Open project · ") + project.name}>
          <span className="answer-card-top">
            <small>{project.type}</small>
            <Icon name="diagonal" size={16} />
          </span>
          <strong>{project.name}</strong>
          <span>{anchor === "#evidence" ? project.evidence :
            anchor === "#contribution" ? project.contribution : project.summary}</span>
          <small>{project.tags.join(" · ")}</small>
        </Link>
      ))}
    </div>
  );
}

function CareerTimeline({ entries }) {
  return (
    <ol className="answer-timeline">
      {entries.map(({ role, place, date, detail }) => (
        <li key={date + role}>
          <small>{date}</small>
          <strong>{role} · {place}</strong>
          {detail}
        </li>
      ))}
    </ol>
  );
}

function SkillGroups() {
  return (
    <div className="answer-card-grid">
      {[{ area: "Professional tools", tools: professionalTools }, ...skills].map(({ area, tools }) => (
        <div key={area} className="answer-card">
          <strong>{area}</strong>
          <span>{tools.join(" · ")}</span>
        </div>
      ))}
    </div>
  );
}

function evidenceFor(paths, de, onNavigate) {
  const cited = [];
  for (const path of paths) {
    const entry = previews.get(path);
    if (entry && !cited.some(row => row.project === entry.project)) cited.push(entry);
  }
  // The main citation selects the topic. A broad answer can cite several
  // supporting sections and can also start with an approved CV update.
  const first = [...paths].find(path => previews.has(path) || path === "/research" || path?.startsWith("/about#"));
  const research = paths.has("/research");
  const references = paths.has("/about#publications");
  const projectsPanel = cited.length > 0 &&
    <ProjectPreviews entries={cited} de={de} onNavigate={onNavigate} />;
  if (first === "/about#experience") return [
    de ? "Berufliche Stationen ansehen" : "View career timeline",
    <CareerTimeline entries={experience} />,
  ];
  if (first === "/about#skills") return [
    de ? "Kenntnisse ansehen" : "View skill groups", <SkillGroups />,
  ];
  if (research || references) {
    const label = research && references
      ? de ? "Forschung und Publikationen" : "View research & publications"
      : research ? de ? "Forschungsinteressen ansehen" : "View research interests"
        : de ? "Publikationsliste ansehen" : "View publication references";
    return [label, <>
      {projectsPanel}
      {research && <div className="answer-card">
        <strong>Research interests</strong>
        {interests.map(interest => <span key={interest.number}>{interest.title} · {interest.tags.toLowerCase()}</span>)}
      </div>}
      {references && <ol className="answer-references">
        {publications.map(reference => <li key={reference}>{reference}</li>)}
      </ol>}
    </>];
  }
  if (projectsPanel) return [
    cited.length === 1 ? de ? "Projekt ansehen" : "Explore project"
      : de ? "Projekte ansehen" : "Explore projects",
    projectsPanel,
  ];
  if (paths.has("/about#education")) return [
    de ? "Ausbildung ansehen" : "View education",
    <CareerTimeline entries={education.map(item => ({ date: item.date, role: item.degree, place: item.institution }))} />,
  ];
  if (paths.has("/about#additional-projects")) return [
    de ? "Weitere Projekte ansehen" : "View additional projects",
    <div className="answer-card-grid">
      {additionalProjects.map(item => <div key={item.title} className="answer-card">
        <small>{item.date} · {item.context}</small>
        <strong>{item.title}</strong>
      </div>)}
    </div>,
  ];
  return null;
}

export default function AnswerCards({ message, onNavigate, open, onOpenChange }) {
  const id = useId();
  const [uncontrolledOpen, setOpen] = useState(false);
  const expanded = open ?? uncontrolledOpen;
  if (message.status !== "complete" || !message.sources?.length) return null;
  const question = normalizeQuestion(message.question || "");
  if (localGuardAnswer(question) || isContactQuestion(question)) return null;
  const paths = new Set(message.sources.map(source => source?.to).filter(path => typeof path === "string"));
  if (paths.has("/contact") && ![...paths].some(path => previews.get(path)?.anchor === "#evidence")) return null;
  const de = isGerman(question);
  const panel = evidenceFor(paths, de, onNavigate);
  if (!panel) return null;
  const [label, contents] = panel;

  function toggle(event) {
    const trigger = event.currentTarget;
    if (onOpenChange) onOpenChange(!expanded);
    else setOpen(!expanded);
    if (!expanded) {
      // Reveal the cards within the transcript without moving the whole page.
      requestAnimationFrame(() => {
        const log = trigger.closest(".resume-chat-log");
        if (log && trigger.offsetParent === log && trigger.offsetTop - log.scrollTop > log.clientHeight / 3) {
          log.scrollTop = trigger.offsetTop - 8;
        }
      });
    }
  }

  return (
    <div className="answer-cards">
      <button type="button" onClick={toggle} aria-expanded={expanded} aria-controls={id} lang={de ? "de" : "en"}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="m5.5 3.5 4.5 4.5-4.5 4.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
        {label}
      </button>
      <div id={id} hidden={!expanded} className="answer-card-panel" lang="en">
        {expanded && contents}
      </div>
    </div>
  );
}
