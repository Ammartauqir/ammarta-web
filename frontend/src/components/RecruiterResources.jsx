import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { profile } from "../data/portfolio";
import { portfolioUrl, recruiterBrief } from "../services/recruiterResources";
import CopyAction from "./CopyAction";
import CvDownloads from "./CvDownloads";
import Icon from "./Icon";

export default function RecruiterResources({ panel, setPanel, sources, report, onNavigate, headingRef }) {
  const { language, questions, projectId } = panel;
  const heading = useRef(null);
  const de = language === "de";
  const brief = recruiterBrief(language, sources, projectId, report);
  const summaryLabel = de ? "Kurzprofil" : "Candidate summary";
  const interviewLabel = de ? "Interviewfragen" : "Interview questions";
  const copyText = questions
    ? brief.questions.map((q, i) => `${i + 1}. ${q}`).join("\n")
    : brief.summary + "\n\n" + portfolioUrl + "/about#experience";

  function switchView() {
    setPanel({ ...panel, questions: !questions });
    headingRef.current.scrollTop = 0;
    heading.current.focus({ preventScroll: true });
  }

  return (
    <div className="recruiter-content" role="region" aria-label="Recruiter resources">
      <div className="recruiter-panel" lang={language}
        tabIndex={0} ref={headingRef}>
        <CvDownloads />
        <div className="brief-heading">
          <h3 ref={heading} tabIndex={-1} aria-live="polite">{questions ? interviewLabel : summaryLabel}</h3>
          <div className="brief-language" role="group" aria-label={de ? "Sprache" : "Language"}>
            {["en", "de"].map(lang => (
              <button key={lang} type="button" lang={lang} aria-pressed={lang === language}
                aria-label={lang === "de" ? "Deutsch" : "English"}
                onClick={() => setPanel({ ...panel, language: lang })}>{lang.toUpperCase()}</button>
            ))}
          </div>
        </div>
        {questions ? (
          <ol>{brief.questions.map(q => <li key={q}>{q}</li>)}</ol>
        ) : <p>{brief.summary}</p>}
        <div className="brief-tools">
          <CopyAction text={copyText} de={de} label={questions
            ? de ? "Fragen kopieren" : "Copy questions" : de ? "Kurzprofil kopieren" : "Copy summary"} />
          <button type="button" onClick={switchView}>
            {questions ? summaryLabel : interviewLabel}<Icon name="arrow" size={15} />
          </button>
        </div>
        <h4>{de ? "Ausgewählte Projekte" : "Selected projects"}</h4>
        <div className="brief-projects">
          {brief.projects.map(p => (
            <Link key={p.id} lang="en" to={"/projects/" + p.id} onClick={onNavigate}>
              {p.name}<Icon name="diagonal" size={15} />
            </Link>
          ))}
        </div>
      </div>
      <div className="brief-contact" lang={language}>
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn <Icon name="diagonal" size={15} />
        </a>
        <a href={"mailto:" + profile.email}><Icon name="mail" size={15} />{de ? "E-Mail" : "Email"}</a>
        <Link to="/contact" onClick={onNavigate}>
          {de ? "Kontakt" : "Contact Ammar"}<Icon name="arrow" size={16} />
        </Link>
      </div>
    </div>
  );
}
