import React, { useState, useEffect, useRef, useId, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import { useAssistant } from "../context/AssistantContext";
import { projects } from "../data/portfolio";
import { cvSource } from "../services/cvUpdates";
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
    open, projectId, question, setQuestion, messages, ask, clearChat, openAssistant, closeAssistant,
    isResponding, lastActivityId, stop, retry, localOnly, changePrivacy,
  } = useAssistant();
  const id = useId();
  const conversation = useRef(null);
  const localInput = useRef(null);
  const composer = inputRef || localInput;
  const project = expanded ? projects.find((p) => p.id === projectId) : null;
  const contextId = project?.id || null;
  const active = expanded ? open : !open;
  const latestActivity = messages.find((message) => message.id === lastActivityId);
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
      } else if (changed && !isResponding) {
        // Previously completed answers start at their beginning when reopening.
        const top = target.offsetTop - 8;
        log.scrollTop = Math.max(0, Math.min(top, log.scrollHeight - log.clientHeight));
      } else if (following.current || changed) {
        const bottom = bottomScrollPosition(log, target) + 12;
        log.scrollTop = Math.max(0, Math.min(bottom, log.scrollHeight - log.clientHeight));
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [messages, active, contextId, lastActivityId, isResponding]);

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
    ask(prompt, contextId);
    conversation.current?.focus({ preventScroll: true });
  }

  return (
    <div className={`resume-chat ${expanded ? "resume-chat-expanded" : "resume-chat-inline"}`}>
      <header className="resume-chat-header">
        <div className="resume-chat-icon"><Icon name="chat" size={23} /></div>
        <div className="resume-chat-heading">
          <h2 id={titleId}>Resume assistant</h2>
          <p>{isResponding
            ? latestActivity?.status === "loading" ? "Preparing response…" : "Writing response…"
            : "Ask about my work, skills and experience"}</p>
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
        aria-live="off"
        onScroll={trackScroll}
        aria-label="Portfolio guide conversation"
      >
        {!messages.length && (
          <div className="resume-chat-welcome">
            <h3>What would you like to know?</h3>
            <div className="resume-chat-suggestions">
              {(project ? projectSuggestions : generalSuggestions).map(([label, prompt]) => (
                <button key={prompt} type="button" disabled={isResponding} aria-label={prompt} onClick={() => suggest(prompt)}>
                  {label}<Icon name="diagonal" size={13} />
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.length > 0 && project && (
          <div className="resume-chat-suggestions resume-chat-context-suggestions">
            {projectSuggestions.map(([label, prompt]) => (
              <button key={prompt} type="button" disabled={isResponding} aria-label={prompt} onClick={() => suggest(prompt)}>
                {label}<Icon name="diagonal" size={13} />
              </button>
            ))}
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
                <p className={message.status === "streaming" ? "resume-response-streaming" : undefined}>
                  {message.text}{message.status === "streaming" && <span className="resume-stream-cursor" aria-hidden="true" />}
                </p>
              )}
              {message.status === "complete" && message.sources.length > 0 && (
                <div className="answer-sources">
                  {message.sources.map((s) => s.to === cvSource.to ? (
                    <a key={s.to} href={cvSource.to} target="_blank" rel="noopener noreferrer">
                      {s.label}<Icon name="diagonal" size={13} />
                    </a>
                  ) : (
                    <Link key={s.to} to={s.to} onClick={expanded ? closeAssistant : undefined}>
                      {s.label}<Icon name="diagonal" size={13} />
                    </Link>
                  ))}
                </div>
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
