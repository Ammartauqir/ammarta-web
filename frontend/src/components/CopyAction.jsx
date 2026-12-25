import React, { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

// Only write after an explicit action. Offer selectable text in browsers
// without clipboard permission, including some embedded browsers.
export default function CopyAction({ label, text, de = false, icon = "copy", share = false }) {
  const [result, setResult] = useState(null);
  const timer = useRef(null);
  useEffect(() => {
    setResult(null);
    return () => clearTimeout(timer.current);
  }, [text]);
  async function act() {
    clearTimeout(timer.current);
    try {
      if (share) {
        await navigator.share({ url: text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setResult("copied");
      timer.current = setTimeout(() => setResult(null), 2000);
    } catch (error) {
      if (share && error?.name === "AbortError") return;
      setResult(result === "select" ? null : "select");
    }
  }
  return (
    <>
      <button type="button" className="copy-action" aria-label={label} onClick={act}>
        <Icon name={icon} size={15} />
        <span aria-live="polite">{result === "copied" ? (de ? "Kopiert" : "Copied") : label}</span>
      </button>
      {result === "select" && (
        <label className="copy-manually">
          {de ? "Zum Kopieren auswählen" : "Select and copy manually"}
          <textarea readOnly value={text} rows={3} onFocus={event => event.target.select()} />
        </label>
      )}
    </>
  );
}
