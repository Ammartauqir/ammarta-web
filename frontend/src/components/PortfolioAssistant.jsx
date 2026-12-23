import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAssistant } from "../context/AssistantContext";
import ResumeChat from "./ResumeChat";
import Icon from "./Icon";

function chatOrigin(opener) {
  if (!opener || opener === document.body) return "50% 85%";
  const source = opener.closest(".resume-chat-inline") || opener;
  const { left, top, width, height } = source.getBoundingClientRect();
  const percent = (point, size) => Math.max(0, Math.min(100, 100 * point / size));
  return `${percent(left + width / 2, window.innerWidth)}% ${percent(top + height / 2, window.innerHeight)}%`;
}

export default function PortfolioAssistant() {
  const { open, openAssistant, closeAssistant } = useAssistant();
  const { pathname } = useLocation();
  const dialog = useRef(null);
  const input = useRef(null);
  const closeButton = useRef(null);
  const previousFocus = useRef(null);
  const [scrolledPastInline, setScrolledPastInline] = useState(false);

  // The homepage already has a working chat; only show the launcher once the
  // visitor has scrolled past it. On other routes the launcher stays available.
  useEffect(() => {
    if (pathname !== "/") return;
    const update = () => {
      const inline = document.getElementById("homepage-resume-assistant");
      const header = document.querySelector(".site-header");
      setScrolledPastInline(Boolean(inline && inline.getBoundingClientRect().height > 0 && inline.getBoundingClientRect().bottom
        <= (header?.getBoundingClientRect().bottom || 0)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  useEffect(() => {
    const modal = dialog.current;
    if (open && !modal.open) {
      previousFocus.current = document.activeElement;
      // Start near the card's centre, or the launcher on a project page.
      // Native dialog focus and dismissal don't need to wait for the animation.
      modal.style.setProperty("--chat-origin", chatOrigin(previousFocus.current));
      modal.showModal();
      // On phones, don't open the on-screen keyboard until the user taps the input.
      if (window.matchMedia("(max-width: 640px)").matches) closeButton.current?.focus();
      else input.current?.focus();
    } else if (!open && modal.open) {
      modal.close();
      if (previousFocus.current?.isConnected) previousFocus.current.focus({ preventScroll: true });
    }
    if (open) {
      const priorOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = priorOverflow; };
    }
  }, [open]);

  return (
    <>
      {(pathname !== "/" || scrolledPastInline) && (
        <button type="button" className="assistant-launcher resume-chat-launcher"
          onClick={() => openAssistant()} aria-label="Open portfolio guide">
          <Icon name="chat" size={20} /><span>Ask about my work</span>
        </button>
      )}
      <dialog ref={dialog} className="resume-dialog"
        aria-labelledby="expanded-resume-assistant-title"
        onCancel={(event) => { event.preventDefault(); closeAssistant(); }}
        onClick={(event) => { if (event.target === dialog.current) closeAssistant(); }}>
        <ResumeChat expanded titleId="expanded-resume-assistant-title"
          closeButtonRef={closeButton} inputRef={input} />
      </dialog>
    </>
  );
}
