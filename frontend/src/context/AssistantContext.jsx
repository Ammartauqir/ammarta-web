import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { streamResumeAnswer } from "../services/resumeChatTransport";
import { fetchCvUpdates } from "../services/cvUpdates";
import { looksLikeJob } from "../services/jobMatch";
import { recruiterRequest } from "../services/recruiterResources";
import { recentAiHistory, routeResumeQuestion } from "../services/resumeRouting";

const LOCAL_ONLY_KEY = "resume-local-only";
function prefersLocal() {
  try {
    return localStorage.getItem(LOCAL_ONLY_KEY) === "true";
  } catch {
    return false;
  }
}

const AssistantContext = createContext(null);
const DEFAULT_TIMEOUT_MS = 20000;
const genericError = "I couldn’t complete the response. Please try again.";
const timeoutError = "The response took too long. Please try again.";

export function AssistantProvider({
  children, transport = streamResumeAnswer, responseTimeoutMs = DEFAULT_TIMEOUT_MS,
}) {
  const [state, setState] = useState({ open: false, projectId: null });
  const [question, setQuestion] = useState("");
  // The comparison has its own in-memory draft, separate from every chat
  // message, retry, public topic hint and provider history.
  const [job, setJob] = useState(null);
  const [panel, setPanel] = useState(null);
  const [starterSet, setStarterSet] = useState(0);
  const [messages, setMessages] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [localOnly, setLocalOnly] = useState(prefersLocal);
  const privacyBoundary = useRef(0);
  const [lastActivityId, setLastActivityId] = useState(null);
  const nextId = useRef(0);
  const activeRequest = useRef(null);
  const [updates, setUpdates] = useState([]);

  useEffect(() => {
    const request = new AbortController();
    const deadline = setTimeout(() => request.abort(), 7000);
    fetchCvUpdates(request.signal).then(entries => {
      if (request.signal.aborted) return;
      clearTimeout(deadline);
      if (entries.length) setUpdates(entries);
    });
    return () => {
      clearTimeout(deadline);
      request.abort();
    };
  }, []);

  const openAssistant = useCallback(
    (projectId = null) => {
      if (projectId) {
        setJob(null);
        setPanel(null);
      }
      setState({ open: true, projectId });
    },
    [],
  );
  const closeAssistant = useCallback(
    () => setState((s) => ({ ...s, open: false })),
    [],
  );

  const updateMessage = useCallback((id, patch) => {
    setMessages((prev) => prev.map((message) => message.id === id ? { ...message, ...patch } : message));
  }, []);

  const release = useCallback((request, abort = false) => {
    if (activeRequest.current !== request) return false;
    activeRequest.current = null;
    clearTimeout(request.timer);
    if (abort) request.controller.abort();
    setActiveId(null);
    return true;
  }, []);

  const start = useCallback((message) => {
    // Ref guard also blocks rapid clicks before React has rendered the busy state.
    if (activeRequest.current) return false;
    const request = { id: message.id, mode: message.mode, controller: new AbortController(), timer: null, text: "" };
    activeRequest.current = request;
    setActiveId(message.id);
    setLastActivityId(message.id);

    request.timer = setTimeout(() => {
      if (release(request, true)) updateMessage(message.id, { status: "error", error: timeoutError });
    }, message.mode === "ai" ? Math.max(responseTimeoutMs, 60000) : responseTimeoutMs);

    (async () => {
      try {
        const result = await transport(message.requestQuestion || message.question, message.projectId, {
          signal: request.controller.signal,
          mode: message.mode, history: message.history, localHistory: message.localHistory, localOnly,
          updates,
          originalQuestion: message.question,
          onMode: (answerMode) => {
            if (activeRequest.current === request) updateMessage(message.id, { answerMode });
          },
          onDelta: (delta) => {
            if (activeRequest.current !== request || typeof delta !== "string" || !delta) return;
            request.text += delta;
            updateMessage(message.id, { status: "streaming", text: request.text });
          },
        });
        if (activeRequest.current !== request) return;
        if (!request.text.trim() || !Array.isArray(result?.sources)) throw new Error("Incomplete response");
        if (release(request)) updateMessage(message.id, {
          status: "complete", text: request.text, sources: result.sources, error: null,
        });
      } catch {
        // User cancellations, timeouts and cleared chats have already transitioned.
        // Never expose raw transport errors or potentially sensitive diagnostics.
        if (release(request, true)) updateMessage(message.id, {
          status: "error", error: genericError,
        });
      }
    })();
    return true;
  }, [localOnly, release, responseTimeoutMs, transport, updateMessage, updates]);

  const ask = useCallback((text, projectId = null, keepDraft = false) => {
    if (job || panel || activeRequest.current) return;
    if (text.length > 600 || looksLikeJob(text)) {
      setJob({ draft: text });
      setQuestion("");
      return;
    }
    const cleaned = text.trim().slice(0, 600);
    if (!cleaned) return;
    const request = recruiterRequest(cleaned);
    if (request) {
      setPanel({ ...request, projectId });
      if (!keepDraft) setQuestion("");
      return;
    }
    const recent = messages.filter(m => m.id > privacyBoundary.current);
    const previous = recent[recent.length - 1];
    const route = routeResumeQuestion(cleaned, projectId,
      previous?.status === "complete" ? previous : null, localOnly, updates);
    const history = route.mode === "ai" ? recentAiHistory(recent) : [];
    const localHistory = recent.filter(m => m.status === "complete" && m.answerMode !== "ai")
      .slice(-3).map(m => m.question);
    const message = {
      ...route, answerMode: route.mode, history, localHistory,
      id: ++nextId.current, question: cleaned, projectId, text: "", sources: [], status: "loading", error: null,
    };
    setMessages((prev) => [...prev, message].slice(-12));
    if (!keepDraft) setQuestion("");
    start(message);
  }, [start, localOnly, messages, updates, job, panel]);

  const stop = useCallback(() => {
    const request = activeRequest.current;
    if (request && release(request, true)) updateMessage(request.id, { status: "stopped" });
  }, [release, updateMessage]);

  const applyPrivacy = useCallback((onlyLocal) => {
    // Switching privacy starts a fresh context without removing the transcript.
    privacyBoundary.current = nextId.current;
    if (onlyLocal && activeRequest.current?.mode === "ai") stop();
    setLocalOnly(onlyLocal);
  }, [stop]);

  useEffect(() => {
    // Honor an opt-out from another tab, but never silently turn AI back on
    // while a visitor could be drafting under a local-only notice.
    function onStorage(event) {
      if (event.key === LOCAL_ONLY_KEY && event.newValue === "true") applyPrivacy(true);
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [applyPrivacy]);

  const changePrivacy = useCallback((onlyLocal) => {
    applyPrivacy(onlyLocal);
    try {
      if (onlyLocal) localStorage.setItem(LOCAL_ONLY_KEY, "true");
      else localStorage.removeItem(LOCAL_ONLY_KEY);
    } catch {
      // Storage is optional. The shared in-memory choice still applies.
    }
  }, [applyPrivacy]);

  const retry = useCallback((message, local = false) => {
    if (activeRequest.current || !["error", "stopped"].includes(message.status)) return;
    const next = local || localOnly || message.id <= privacyBoundary.current
      ? { ...message, mode: "local", history: [], requestQuestion: undefined } : message;
    updateMessage(message.id, { mode: next.mode, history: next.history, requestQuestion: next.requestQuestion, answerMode: next.mode, status: "loading", text: "", sources: [], error: null });
    start(next);
  }, [start, updateMessage, localOnly]);

  const clearChat = useCallback(() => {
    const request = activeRequest.current;
    if (request) release(request, true);
    setMessages([]);
    setQuestion("");
    setJob(null);
    setPanel(null);
    setStarterSet(0);
    setLastActivityId(null);
  }, [release]);

  useEffect(() => () => {
    // Do not write React state after unmount; ignore any late callbacks.
    const request = activeRequest.current;
    activeRequest.current = null;
    if (request) {
      clearTimeout(request.timer);
      request.controller.abort();
    }
  }, []);

  return (
    <AssistantContext.Provider value={{
      ...state, question, setQuestion, messages, ask, clearChat, openAssistant, closeAssistant,
      job, setJob, panel, setPanel, starterSet, setStarterSet, updates,
      toggleEvidence: (id, cardsOpen) => updateMessage(id, { cardsOpen }),
      promptHistory: messages.filter(m => m.id > privacyBoundary.current),
      isResponding: activeId !== null, lastActivityId, stop, retry, localOnly, changePrivacy,
    }}>
      {children}
    </AssistantContext.Provider>
  );
}

export const useAssistant = () => useContext(AssistantContext);
