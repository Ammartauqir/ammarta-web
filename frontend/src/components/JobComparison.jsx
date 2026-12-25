import React, { useId, useLayoutEffect, useRef } from "react";
import { useAssistant } from "../context/AssistantContext";
import { JOB_LIMIT, matchJob } from "../services/jobMatch";
import EvidenceLinks from "./EvidenceLinks";
import Icon from "./Icon";

const example = [
  "Robotics software engineer",
  "• Develop embedded systems in C++ and Python.",
  "• Build CI/CD pipelines and automate testing.",
  "• Experience with computer vision and commercial ROS 2 development.",
].join("\n");

const labels = {
  en: { all: "All", evidence: "Documented", related: "Related work", confirm: "To confirm" },
  de: { all: "Alle", evidence: "Belegt", related: "Verwandt", confirm: "Zu klären" },
};

function JobReport({ report, filter, onFilter, onNavigate, headingRef }) {
  const { rows, language } = report;
  const de = language === "de";
  const names = labels[language];
  const counts = { all: rows.length, evidence: 0, related: 0, confirm: 0 };
  rows.forEach(row => counts[row.status]++);
  const list = useRef(null);
  useLayoutEffect(() => { list.current.scrollTop = 0; }, [filter]);

  return (
    <div className="job-report" lang={language} ref={list} tabIndex={0} role="region"
      aria-label={de ? "Stellenvergleich" : "Job comparison"}>
      <h3 ref={headingRef} tabIndex={-1}>
        {rows.length ? de ? "Ammars Erfahrung im Vergleich" : "How Ammar’s experience compares"
          : de ? "Keine Anforderungen erkannt" : "No requirements recognized"}
      </h3>
      <p className="job-hint">{rows.length
        ? de ? "Der Vergleich zeigt erkannte Themen. Bitte prüfe auch die vollständige Ausschreibung."
          : "This covers the terms I recognized. Check the posting for requirements I may have missed."
        : de ? "Ergänze konkrete Aufgaben, Technologien oder Qualifikationen, etwa C++ oder Bildverarbeitung."
          : "Try listing specific tools, responsibilities or qualifications, such as C++ or computer vision."}</p>
      {rows.length > 0 && (
        <div className="job-filters" role="group" aria-label={de ? "Nach Beleg filtern" : "Filter evidence"}>
          {Object.keys(counts).filter(key => counts[key] > 0).map(key => (
            <button type="button" key={key} aria-pressed={filter === key} onClick={() => onFilter(key)}>
              {names[key]} <span>{counts[key]}</span>
            </button>
          ))}
        </div>
      )}
      {rows.filter(row => filter === "all" || row.status === filter).map(row => (
        <article className="job-row" key={row.label}>
          <div className="job-row-heading">
            <h4>{row.label}</h4>
            <span className={`job-status is-${row.status}`}>{names[row.status]}</span>
          </div>
          <p>{row.detail}</p>
          <EvidenceLinks sources={row.sources} onNavigate={onNavigate} />
          {row.interview && <details>
            <summary>{de ? "Frage fürs Gespräch" : "Interview question"}</summary>
            <p>{row.interview}</p>
          </details>}
        </article>
      ))}
    </div>
  );
}

// Keep job text out of the chat transport, transcript, storage and URLs.
export default function JobComparison({ expanded, inputRef, active }) {
  const { job, setJob, updates, closeAssistant } = useAssistant();
  const { draft, report, filter } = job;
  const id = useId();
  const over = draft.length > JOB_LIMIT;
  const submitted = Boolean(report);
  const wasSubmitted = useRef(submitted);
  useLayoutEffect(() => {
    if (active && wasSubmitted.current !== submitted) inputRef.current?.focus({ preventScroll: true });
    wasSubmitted.current = submitted;
  }, [active, submitted, inputRef]);

  function compare(event) {
    event.preventDefault();
    if (!over && draft.trim()) setJob({ draft, report: matchJob(draft, updates), filter: "all" });
  }

  function clear() {
    setJob({ draft: "" });
    if (!submitted) inputRef.current?.focus();
  }

  if (report) return (
    <>
      <JobReport report={report} filter={filter} headingRef={inputRef}
        onFilter={key => setJob({ ...job, filter: key })} onNavigate={expanded ? closeAssistant : undefined} />
      <div className="job-actions">
        <button type="button" className="job-link" onClick={clear}>Clear job</button>
        <button type="button" className="job-primary" onClick={() => setJob({ draft })}>Edit description</button>
      </div>
    </>
  );

  return (
    <form className="job-editor" onSubmit={compare}>
      <div className="job-field">
        <div className="job-caption">
          <label htmlFor={id}>Job description</label>
          {!draft && <button type="button" className="job-link" onClick={() => {
            setJob({ draft: example });
            inputRef.current?.focus();
          }}>Try an example</button>}
        </div>
        <p id={id + "-help"} className="job-hint">
          Compare a role with Ammar’s public experience. The text stays in this tab and clears when you return to chat.
        </p>
        <textarea id={id} ref={inputRef} value={draft} aria-invalid={over}
          aria-describedby={id + "-help " + id + "-size"} spellCheck={false} autoComplete="off"
          placeholder="Paste a posting or list the requirements in English or German…"
          onChange={event => setJob({ draft: event.target.value })} />
        <span className="job-count" id={id + "-size"} aria-live={over ? "polite" : "off"}>
          {over ? "Shorten by " + (draft.length - JOB_LIMIT).toLocaleString("en-US") +
            (draft.length === JOB_LIMIT + 1 ? " character" : " characters")
            : draft.length.toLocaleString("en-US") + " / " + JOB_LIMIT.toLocaleString("en-US")}
        </span>
      </div>
      <div className="job-actions">
        <button type="button" className="job-link" onClick={clear} disabled={!draft}>Clear job</button>
        <button type="submit" className="job-primary" disabled={over || !draft.trim()}>
          Compare requirements <Icon name="arrow" size={16} />
        </button>
      </div>
    </form>
  );
}
