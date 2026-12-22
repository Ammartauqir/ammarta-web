import React, { createContext, useCallback, useContext, useState } from "react";
import { answerPortfolioQuestion } from "../services/portfolioGuide";

const AssistantContext = createContext(null);

export function AssistantProvider({ children }) {
  const [state, setState] = useState({ open: false, projectId: null });
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);

  const openAssistant = useCallback(
    (projectId = null) => setState({ open: true, projectId }),
    [],
  );
  const closeAssistant = useCallback(
    () => setState((s) => ({ ...s, open: false })),
    [],
  );
  const ask = useCallback((text, projectId = null) => {
    const cleaned = text.trim().slice(0, 600);
    if (!cleaned) return;
    const answer = answerPortfolioQuestion(cleaned, projectId);
    setMessages((prev) => [...prev, { question: cleaned, ...answer }].slice(-12));
    setQuestion("");
  }, []);
  const clearChat = useCallback(() => {
    setMessages([]);
    setQuestion("");
  }, []);

  return (
    <AssistantContext.Provider value={{
      ...state, question, setQuestion, messages, ask, clearChat, openAssistant, closeAssistant,
    }}>
      {children}
    </AssistantContext.Provider>
  );
}

export const useAssistant = () => useContext(AssistantContext);
