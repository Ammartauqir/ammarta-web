import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { streamPortfolioAnswer } from "../services/resumeChatTransport";

const AssistantContext = createContext(null);
const DEFAULT_TIMEOUT_MS = 20000;
const genericError = "I couldn’t complete the response. Please try again.";
const timeoutError = "The response took too long. Please try again.";

export function AssistantProvider({
  children, transport = streamPortfolioAnswer, responseTimeoutMs = DEFAULT_TIMEOUT_MS,
}) {
  const [state, setState] = useState({ open: false, projectId: null });
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [lastActivityId, setLastActivityId] = useState(null);
  const nextId = useRef(0);
  const activeRequest = useRef(null);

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
    }, responseTimeoutMs);

    (async () => {
      try {
        const result = await transport(message.question, message.projectId, {
          signal: request.controller.signal,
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
    const message = {
      id: ++nextId.current, question: cleaned, projectId, text: "", sources: [], status: "loading", error: null,
    };
    setMessages((prev) => [...prev, message].slice(-12));
    setQuestion("");
    start(message);
  }, [start]);

  const stop = useCallback(() => {
    const request = activeRequest.current;
    if (request && release(request, true)) updateMessage(request.id, { status: "stopped" });
  }, [release, updateMessage]);

  const retry = useCallback((message) => {
    if (activeRequest.current || !["error", "stopped"].includes(message.status)) return;
    updateMessage(message.id, { status: "loading", text: "", sources: [], error: null });
    start(message);
  }, [start, updateMessage]);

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
      isResponding: activeId !== null, lastActivityId, stop, retry,
    }}>
      {children}
    </AssistantContext.Provider>
  );
}

export const useAssistant = () => useContext(AssistantContext);
