import React, { useState, useEffect, useRef, useId, useLayoutEffect } from "react";
import { useAssistant } from "../context/AssistantContext";
import { projects } from "../data/portfolio";
import { getPrompts, getStarterSets } from "../services/conversationPrompts";
import { looksLikeJob } from "../services/jobMatch";
import { isGerman, normalizeQuestion } from "../services/portfolioGuide";
import ChatAnswer from "./ChatAnswer";
import RecruiterResources from "./RecruiterResources";
import JobComparison from "./JobComparison";
import Icon from "./Icon";

function Suggestions({ items, busy, onSelect, followUp }) {
  if (!items.length) return null;
  return (
    <div className={`resume-chat-suggestions${followUp ? " resume-followups" : ""}`}>
      {items.map(({ label, prompt }) => (
        <button key={prompt} type="button" disabled={busy} aria-label={prompt}
          title={prompt} onClick={() => onSelect(prompt)}>
          {label}<Icon name="diagonal" size={13} />
        </button>
      ))}
    </div>
  );
}

function ChatPrivacy({ localOnly, changePrivacy }) {
  const [visible, setVisible] = useState(false);
  const panelId = useId();
  const trigger = useRef(null);
  const root = useRef(null);

  useEffect(() => {
    if (!visible) return;
    const dismiss = (event) => {
      if (!root.current?.contains(event.target)) setVisible(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [visible]);

  return (
    <div className="resume-privacy" ref={root} onKeyDown={(event) => {
      if (visible && event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setVisible(false);
        trigger.current?.focus();
      }
    }}>
      <button type="button" ref={trigger} aria-label="Chat privacy" aria-expanded={visible}
        aria-controls={panelId} onClick={() => setVisible(value => !value)}>Privacy</button>
      <div id={panelId} className="resume-privacy-panel" hidden={!visible}>
        <label>
          <input type="checkbox" checked={localOnly} onChange={(event) => changePrivacy(event.target.checked)} />
          Local answers only
        </label>
        <p>Common questions stay in your browser. Others go to OpenAI via Hugging Face with the relevant
          portfolio topic and up to three recent AI exchanges. Providers may retain this text.</p>
        <p>Check the box to keep all new questions local. Your browser remembers this setting.</p>
      </div>
    </div>
  );
}

// Both sizes share one conversation and one privacy preference.
export default function ResumeChat({ expanded = false, titleId, closeButtonRef, inputRef }) {
  const {
    open, projectId, messages, openAssistant, closeAssistant, isResponding, lastActivityId, job, setJob,
    panel, setPanel, promptHistory,
  } = useAssistant();
  const localInput = useRef(null);
  const composer = inputRef || localInput;
  const project = expanded ? projects.find((p) => p.id === projectId) : null;
  const active = expanded ? open : !open;
  const latestActivity = messages.find((message) => message.id === lastActivityId);
  const comparing = Boolean(job);
  const recent = promptHistory.at(-1);
  const last = recent?.status === "complete" ? recent : null;
  const mode = panel ? "recruiter" : comparing ? "job" : "chat";
  const previousMode = useRef(mode);
  useLayoutEffect(() => {
    if (active && previousMode.current !== mode) composer.current?.focus({ preventScroll: true });
    previousMode.current = mode;
  }, [active, mode, composer]);

  function showResources() {
    const language = job?.report?.language || (last && isGerman(normalizeQuestion(last.question)) ? "de" : "en");
    setPanel({ language, questions: false, projectId: project?.id });
  }

  return (
    <div className={`resume-chat ${expanded ? "resume-chat-expanded" : "resume-chat-inline"}${panel ? " resume-recruiter-view" : comparing ? " resume-job" : ""}`}>
      <header className="resume-chat-header">
        <div className="resume-chat-icon"><Icon name={panel || comparing ? "briefcase" : "chat"} size={23} /></div>
        <div className="resume-chat-heading">
          <h2 id={titleId}>{panel ? "CV & contact" : comparing ? "Job match" : "Resume assistant"}</h2>
          <p>{panel ? "Muhammad Ammar Tauqir" : comparing ? "Private comparison in this browser" : isResponding
            ? latestActivity?.status === "loading" ? "Preparing response…" : "Writing response…"
            : "Ask about my work, skills and experience"}</p>
        </div>
        {!panel && (!comparing || job.report) && (
          <button type="button" className="resume-chat-action resume-cv-toggle" aria-label="CV & contact"
            title="CV & contact" onClick={showResources} disabled={isResponding}>
            <Icon name="download" size={16} /><span>CV<span> &amp; contact</span></span>
          </button>
        )}
        <button type="button" className="resume-chat-action resume-job-toggle" disabled={isResponding && !job}
          onClick={() => panel ? setPanel(null) : setJob(comparing ? null : { draft: "" })}>
          <Icon name={panel || comparing ? "back" : "briefcase"} size={16} />
          {panel && comparing ? "Back to match" : panel || comparing ? "Back to chat" : "Match a job"}
        </button>
        {expanded ? (
          <button type="button" className="resume-chat-action" ref={closeButtonRef}
            onClick={closeAssistant} aria-label="Minimize resume assistant" title="Minimize chat">
            <Icon name="minimize" size={19} /><span>Minimize</span>
          </button>
        ) : (
          <button type="button" className="resume-chat-action" onClick={() => openAssistant()}
            aria-label="Expand resume assistant" title="Expand chat">
            <Icon name="expand" size={19} /><span>Expand</span>
          </button>
        )}
      </header>
      {panel
        ? <RecruiterResources panel={panel} setPanel={setPanel} sources={last?.sources}
            report={job?.report} headingRef={composer} onNavigate={expanded ? closeAssistant : undefined} />
        : comparing
        ? <JobComparison expanded={expanded} inputRef={composer} active={active} />
        : <Conversation expanded={expanded} project={project} active={active} composer={composer}
            latestActivity={latestActivity} />}
    </div>
  );
}

function Conversation({ expanded, project, active, composer, latestActivity }) {
  const {
    question, setQuestion, messages, ask, clearChat, closeAssistant, isResponding,
    lastActivityId, stop, retry, localOnly, changePrivacy, updates, setJob,
    starterSet, setStarterSet, promptHistory, toggleEvidence,
  } = useAssistant();
  const id = useId();
  const conversation = useRef(null);
  const contextId = project?.id || null;
  const starters = getStarterSets({ updates });
  const prompts = !contextId && !messages.length
    ? starters[starterSet]
    : getPrompts({ projectId: contextId, messages: promptHistory, updates });
  const following = useRef(true);
  const previousView = useRef({ active: false, id: null, contextId: null });

  function activityElement(log) {
    return log.querySelector(`[data-message-id="${lastActivityId}"]`);
  }

  // The dialog scales while opening. Use the log's unscaled layout coordinates
  // for both scroll targets and the distance from the latest exchange.
  function bottomScrollPosition(log, target) {
    return target.offsetTop + target.offsetHeight - log.clientHeight;
  }

  function trackScroll() {
    const log = conversation.current;
    if (!log || !active) return;
    const target = activityElement(log);
    if (!target) return;
    const bottom = bottomScrollPosition(log, target) - log.scrollTop;
    following.current = Math.abs(bottom) < 70 || (bottom <= 0 && log.scrollHeight <= log.clientHeight);
  }

  // Follow an ongoing response while the visitor is near its end. Never
  // yank the scroll position back down if they scroll up to read older text.
  useEffect(() => {
    const changed = !previousView.current.active || previousView.current.id !== lastActivityId ||
      previousView.current.contextId !== contextId;
    previousView.current = { active, id: lastActivityId, contextId };
    if (!active) return;
    if (changed) following.current = true;
    const frame = requestAnimationFrame(() => {
      const log = conversation.current;
      if (!log) return;
      const target = log.querySelector(`[data-message-id="${lastActivityId}"]`);
      if (!target) {
        log.scrollTop = 0;
      } else if (!isResponding && (changed || (following.current &&
        latestActivity?.status === "complete" && latestActivity.answerMode !== "ai"))) {
        // Local answers arrive almost immediately. Keep their first line in
        // view even when citations and follow-ups fill a narrow phone screen.
        const top = target.offsetTop - 8;
        log.scrollTop = Math.max(0, Math.min(top, log.scrollHeight - log.clientHeight));
      } else if (following.current || changed) {
        const bottom = bottomScrollPosition(log, target) + 12;
        log.scrollTop = Math.max(0, Math.min(bottom, log.scrollHeight - log.clientHeight));
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [active, contextId, lastActivityId, isResponding, latestActivity?.text, latestActivity?.status, latestActivity?.answerMode]);

  useLayoutEffect(() => {
    if (!active) return;
    const resize = () => {
      const el = composer.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 100)}px`;
    };
    resize();
    // The expanded dialog may only become visible after this layout effect.
    const frame = requestAnimationFrame(resize);
    return () => cancelAnimationFrame(frame);
  }, [question, active, composer]);

  const submit = (event) => {
    event.preventDefault();
    if (!question.trim() || isResponding) return;
    ask(question, contextId);
  };

  function suggest(prompt) {
    if (isResponding) return;
    ask(prompt, contextId, true);
    conversation.current?.focus({ preventScroll: true });
  }

  // Capture listings before the 600-character chat limit can truncate a paste.
  function handlePaste(event) {
    const text = event.clipboardData?.getData("text/plain");
    if (!text || (text.length <= 600 && !looksLikeJob(text))) return;
    event.preventDefault();
    if (isResponding) stop();
    setJob({ draft: text });
  }

  return (
    <>
      {project && <div className="resume-chat-context">About: {project.name}</div>}
      <div
        className="resume-chat-log"
        ref={conversation}
        tabIndex={0}
        role="log"
        aria-live="off"
        onScroll={trackScroll}
        aria-label="Portfolio guide conversation"
      >
        {!messages.length && (
          <div className="resume-chat-welcome">
            <h3>What would you like to know?</h3>
            <Suggestions items={prompts} busy={isResponding} onSelect={suggest} />
            {!project && <button className="resume-more" type="button"
              onClick={() => setStarterSet(current => (current + 1) % starters.length)}>
              <Icon name="retry" size={13} /> More questions
            </button>}
          </div>
        )}
        {messages.map((message) => (
          <div className="resume-chat-exchange" key={message.id} data-message-id={message.id}>
            <div className="visitor-message">{message.question}</div>
            <div className="guide-message" data-response-status={message.status}>
              {message.answerMode !== "local" && <div className="resume-answer-mode">
                {message.answerMode === "ai" ? "AI response · Verify sources" : "AI unavailable · local guide"}
              </div>}
              {message.status === "loading" && (
                <div className="resume-response-loading">
                  <span className="resume-loading-dots" aria-hidden="true"><i /><i /><i /></span>
                  <span>Preparing answer…</span>
                </div>
              )}
              {message.text && (
                <ChatAnswer message={message} onNavigate={expanded ? closeAssistant : undefined}
                  onOpenChange={open => toggleEvidence(message.id, open)} />
              )}
              {message.status === "complete" && message.answerMode === "ai" && message.sources.length === 0 && (
                <div className="resume-answer-mode">No portfolio source cited · verify independently.</div>
              )}
              {["error", "stopped"].includes(message.status) && (
                <div className="resume-response-recovery">
                  <span>{message.status === "stopped" ? "Response stopped." : message.error}</span>
                  <button type="button" disabled={isResponding} onClick={() => retry(message)}
                    aria-label="Retry response"><Icon name="retry" size={16} /> Retry</button>
                  {message.mode === "ai" && !localOnly && <button type="button" disabled={isResponding}
                    onClick={() => retry(message, true)}>Use local guide</button>}
                </div>
              )}
            </div>
            {message === latestActivity && message === promptHistory.at(-1) && message.status === "complete" &&
              <Suggestions followUp items={prompts} busy={isResponding} onSelect={suggest} />}
          </div>
        ))}
      </div>
      {/* Announce lifecycle changes once; don't announce every streamed chunk. */}
      <div className="sr-only" role="status" aria-live={active ? "polite" : "off"} aria-atomic="true">
        {latestActivity?.status === "loading" || latestActivity?.status === "streaming"
          ? "Preparing response."
          : latestActivity?.status === "complete" ? `Response complete. ${latestActivity.text}`
          : latestActivity?.status === "error" ? latestActivity.error
          : latestActivity?.status === "stopped" ? "Response stopped." : ""}
      </div>
      <footer className="resume-chat-composer">
        <form onSubmit={submit}>
          <label className="sr-only" htmlFor={id}>Your question about Ammar’s portfolio</label>
          <textarea
            ref={composer}
            id={id}
            aria-describedby={id + "-notice"}
            value={question}
            rows={1}
            maxLength={600}
            onPaste={handlePaste}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                submit(e);
              }
            }}
            placeholder="Ask a question…"
            autoComplete="off"
            enterKeyHint="send"
          />
          {isResponding ? (
            <button type="button" className="resume-chat-send resume-chat-stop" onClick={(event) => {
              // React can switch this button to submit during the click event.
              // Prevent its default action so an unsent draft is never submitted.
              event.preventDefault();
              stop();
            }}
              aria-label="Stop response" title="Stop response">
              <Icon name="stop" size={19} />
            </button>
          ) : (
            <button type="submit" className="resume-chat-send" disabled={!question.trim()}
              aria-label="Send question" title="Send question">
              <Icon name="up" size={20} />
            </button>
          )}
        </form>
        <div className="resume-chat-footer">
          <span id={id + "-notice"}>{localOnly ? "Local only · Questions stay in your browser."
            : "Some questions go to OpenAI via Hugging Face. Avoid personal details."}</span>
          <ChatPrivacy localOnly={localOnly} changePrivacy={changePrivacy} />
          <button type="button" disabled={!messages.length && !question.trim()} onClick={clearChat}>
            Clear chat
          </button>
        </div>
      </footer>
    </>
  );
}

export function InlineResumeAssistant() {
  return (
    <section className="homepage-resume-assistant" id="homepage-resume-assistant"
      aria-labelledby="homepage-resume-assistant-title">
      <ResumeChat titleId="homepage-resume-assistant-title" />
    </section>
  );
}
