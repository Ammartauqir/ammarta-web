import React, { useEffect, useRef, useId, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import { useAssistant } from "../context/AssistantContext";
import { projects } from "../data/portfolio";
import Icon from "./Icon";

const generalSuggestions = [
  ["Experience", "What is his professional experience?"],
  ["Technical skills", "What are his technical skills?"],
  ["Test automation", "What has he done in test automation?"],
];
const projectSuggestions = [
  ["Explain this project", "Explain this project"],
  ["His contribution", "What was his contribution?"],
  ["Evidence & limitations", "Show evidence and limitations"],
];

// Both modes reuse this UI and the conversation held by AssistantProvider.
// The existing, browser-local portfolio answer service is unchanged.
export default function ResumeChat({ expanded = false, titleId, closeButtonRef, inputRef }) {
  const {
    open, projectId, question, setQuestion, messages, ask, clearChat, openAssistant, closeAssistant,
  } = useAssistant();
  const id = useId();
  const conversation = useRef(null);
  const localInput = useRef(null);
  const composer = inputRef || localInput;
  const project = expanded ? projects.find((p) => p.id === projectId) : null;
  const contextId = project?.id || null;
  const active = expanded ? open : !open;

  // Scroll within the chat, not the surrounding page. Preserve draft/history
  // on mode switches, and reveal the most recent response in the active view.
  useEffect(() => {
    if (!active) return;
    const frame = requestAnimationFrame(() => {
      const log = conversation.current;
      if (!log) return;
      const latest = log.querySelector(".resume-chat-exchange:last-child");
      // Short replies fit at the bottom. For long replies, show the question
      // and beginning of the answer instead of skipping to the last line.
      if (latest) {
        const top = latest.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - 8;
        log.scrollTop = Math.max(0, Math.min(top, log.scrollHeight - log.clientHeight));
      } else {
        log.scrollTop = 0;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [messages, active, contextId]);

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
    if (!question.trim()) return;
    ask(question, contextId);
  };

  function suggest(prompt) {
    ask(prompt, contextId);
    conversation.current?.focus({ preventScroll: true });
  }

  return (
    <div className={`resume-chat ${expanded ? "resume-chat-expanded" : "resume-chat-inline"}`}>
      <header className="resume-chat-header">
        <div className="resume-chat-icon"><Icon name="chat" size={23} /></div>
        <div className="resume-chat-heading">
          <h2 id={titleId}>Resume assistant</h2>
          <p>Ask about my work, skills and experience</p>
        </div>
        {expanded ? (
          <button type="button" className="resume-chat-action" ref={closeButtonRef}
            onClick={closeAssistant} aria-label="Minimize resume assistant" title="Minimize chat">
            <Icon name="minimize" size={19} /><span>Minimize</span>
          </button>
        ) : (
          <button type="button" className="resume-chat-action"
            onClick={() => openAssistant()} aria-label="Expand resume assistant" title="Expand chat">
            <Icon name="expand" size={19} /><span>Expand</span>
          </button>
        )}
      </header>
      {project && <div className="resume-chat-context">About: {project.name}</div>}
      <div
        className="resume-chat-log"
        ref={conversation}
        tabIndex={0}
        role="log"
        aria-live={active ? "polite" : "off"}
        aria-label="Portfolio guide conversation"
      >
        {!messages.length && (
          <div className="resume-chat-welcome">
            <h3>What would you like to know?</h3>
            <div className="resume-chat-suggestions">
              {(project ? projectSuggestions : generalSuggestions).map(([label, prompt]) => (
                <button key={prompt} type="button" aria-label={prompt} onClick={() => suggest(prompt)}>
                  {label}<Icon name="diagonal" size={13} />
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.length > 0 && project && (
          <div className="resume-chat-suggestions resume-chat-context-suggestions">
            {projectSuggestions.map(([label, prompt]) => (
              <button key={prompt} type="button" aria-label={prompt} onClick={() => suggest(prompt)}>
                {label}<Icon name="diagonal" size={13} />
              </button>
            ))}
          </div>
        )}
        {messages.map((message, index) => (
          <div className="resume-chat-exchange" key={index}>
            <div className="visitor-message">{message.question}</div>
            <div className="guide-message">
              <p>{message.text}</p>
              <div className="answer-sources">
                {message.sources.map((s) => (
                  <Link key={s.to} to={s.to} onClick={expanded ? closeAssistant : undefined}>
                    {s.label}<Icon name="diagonal" size={13} />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <footer className="resume-chat-composer">
        <form onSubmit={submit}>
          <label className="sr-only" htmlFor={id}>Your question about Ammar’s portfolio</label>
          <textarea
            ref={composer}
            id={id}
            value={question}
            rows={1}
            maxLength={600}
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
          <button type="submit" className="resume-chat-send" disabled={!question.trim()}
            aria-label="Send question" title="Send question">
            <Icon name="up" size={20} />
          </button>
        </form>
        <div className="resume-chat-footer">
          <span>Source-based guide · questions stay in your browser</span>
          <button type="button" disabled={!messages.length && !question.trim()} onClick={clearChat}>
            Clear chat
          </button>
        </div>
      </footer>
    </div>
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
