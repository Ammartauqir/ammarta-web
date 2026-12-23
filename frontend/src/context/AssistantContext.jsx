import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { streamResumeAnswer, fetchAiAvailability } from "../services/resumeChatTransport";

const AssistantContext = createContext(null);
const DEFAULT_TIMEOUT_MS = 20000;
const genericError = "I couldn’t complete the response. Please try again.";
const timeoutError = "The response took too long. Please try again.";

export function AssistantProvider({
  children, transport = streamResumeAnswer, responseTimeoutMs = DEFAULT_TIMEOUT_MS,
}) {
  const [state, setState] = useState({ open: false, projectId: null });
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [aiAvailable, setAiAvailable] = useState(false);
  const [mode, setMode] = useState("local");
  const [lastActivityId, setLastActivityId] = useState(null);
  const nextId = useRef(0);
  const activeRequest = useRef(null);

  useEffect(() => {
    if (transport !== streamResumeAnswer) return;
    const controller = new AbortController();
    fetchAiAvailability(controller.signal).then((available) => {
      if (!controller.signal.aborted) setAiAvailable(available);
    });
    return () => controller.abort();
  }, [transport]);

  const chooseMode = useCallback((next) => {
    if (!activeRequest.current && (next === "local" || (next === "ai" && aiAvailable))) setMode(next);
  }, [aiAvailable]);

  const openAssistant = useCallback(
    (projectId = null) => setState({ open: true, projectId }),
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
    const request = { id: message.id, controller: new AbortController(), timer: null, text: "" };
    activeRequest.current = request;
    setActiveId(message.id);
    setLastActivityId(message.id);

    request.timer = setTimeout(() => {
      if (release(request, true)) updateMessage(message.id, { status: "error", error: timeoutError });
    }, message.mode === "ai" ? Math.max(responseTimeoutMs, 60000) : responseTimeoutMs);

    (async () => {
      try {
        const result = await transport(message.question, message.projectId, {
          signal: request.controller.signal,
          mode: message.mode, history: message.history, localHistory: message.localHistory,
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
  }, [release, responseTimeoutMs, transport, updateMessage]);

  const ask = useCallback((text, projectId = null) => {
    const cleaned = text.trim().slice(0, 600);
    if (!cleaned || activeRequest.current) return;
    const history = mode === "ai" ? messages
      .filter((m) => m.status === "complete" && m.answerMode === "ai")
      .slice(-3).flatMap((m) => [
        { role: "user", content: m.question },
        { role: "assistant", content: m.text.slice(0, 1800) },
      ]) : [];
    const localHistory = messages.filter(m => m.status === "complete" && m.answerMode !== "ai").slice(-3).map(m => m.question);
    const message = {
      mode, answerMode: mode, history, localHistory,
      id: ++nextId.current, question: cleaned, projectId, text: "", sources: [], status: "loading", error: null,
    };
    setMessages((prev) => [...prev, message].slice(-12));
    setQuestion("");
    start(message);
  }, [start, mode, messages]);

  const stop = useCallback(() => {
    const request = activeRequest.current;
    if (request && release(request, true)) updateMessage(request.id, { status: "stopped" });
  }, [release, updateMessage]);

  const retry = useCallback((message, local = false) => {
    if (activeRequest.current || !["error", "stopped"].includes(message.status)) return;
    const next = local || mode !== "ai" ? { ...message, mode: "local", history: [] } : message;
    updateMessage(message.id, { mode: next.mode, history: next.history, answerMode: next.mode, status: "loading", text: "", sources: [], error: null });
    start(next);
  }, [start, updateMessage, mode]);

  const clearChat = useCallback(() => {
    const request = activeRequest.current;
    if (request) release(request, true);
    setMessages([]);
    setQuestion("");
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
      isResponding: activeId !== null, lastActivityId, stop, retry, aiAvailable, mode, chooseMode,
    }}>
      {children}
    </AssistantContext.Provider>
  );
}

export const useAssistant = () => useContext(AssistantContext);
