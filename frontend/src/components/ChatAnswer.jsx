import React from "react";
import { projects } from "../data/portfolio";
import { isGerman, isContactQuestion, localGuardAnswer, normalizeQuestion } from "../services/portfolioGuide";
import { portfolioUrl, publicSources } from "../services/recruiterResources";
import AnswerCards from "./AnswerCards";
import CopyAction from "./CopyAction";
import EvidenceLinks from "./EvidenceLinks";

// Emphasize known terms in the completed answer without interpreting model
// output as markup, links or HTML. Keep the streamed text and its spacing.
const terms = /(\bC\+\+(?!\+)|\b(?:Python|Jenkins|CI\/CD|LiDAR|3D U-Net|OpenCV|PyTorch|Docker|FastAPI|Visual SLAM|ROS 2|Linux)\b)/gi;
function FormattedText({ text, status }) {
  const complete = status === "complete";
  const streaming = status === "streaming";
  const firstLine = text.split("\n", 1)[0];
  const heading = complete && text.startsWith(firstLine + "\n") && projects.some(p => p.name === firstLine);
  const body = heading ? text.slice(firstLine.length + 1).trimStart() : text;
  return (
    <>
      {heading && <h3 className="answer-heading">{firstLine}</h3>}
      <p className={streaming ? "resume-response-streaming" : undefined}>
        {complete ? body.split(terms).map((part, index) => index % 2 ? <strong key={index}>{part}</strong> : part) : body}
        {streaming && <span className="resume-stream-cursor" aria-hidden="true" />}
      </p>
    </>
  );
}

export default function ChatAnswer({ message, onNavigate, onOpenChange }) {
  return (
    <>
      <FormattedText text={message.text} status={message.status} />
      {message.status === "complete" && <AnswerExtras message={message} onNavigate={onNavigate} onOpenChange={onOpenChange} />}
    </>
  );
}

function AnswerExtras({ message, onNavigate, onOpenChange }) {
  const q = normalizeQuestion(message.question);
  const de = isGerman(q);
  const sources = publicSources(message.sources);
  const links = sources.map(s => portfolioUrl + s.to);
  const shareUrl = links[0];
  const hasEvidence = Boolean(shareUrl) && !isContactQuestion(q) && !localGuardAnswer(q) &&
    sources.some(s => s.to !== "/contact");
  return (
    <>
      <EvidenceLinks sources={sources} onNavigate={onNavigate} />
      {hasEvidence && (
        <>
          <AnswerCards message={message} onNavigate={onNavigate} open={Boolean(message.cardsOpen)}
            onOpenChange={onOpenChange} />
          <div className="answer-tools" lang={de ? "de" : "en"}>
            <CopyAction label={de ? "Antwort kopieren" : "Copy answer"} de={de}
              text={[message.text, ...links].join("\n\n")} />
            <CopyAction label={de ? "Quellenlink kopieren" : "Copy source link"}
              de={de} icon="link" text={shareUrl} />
            {typeof navigator.share === "function" && (
              <CopyAction label={de ? "Quelle teilen" : "Share source"}
                de={de} icon="share" text={shareUrl} share />
            )}
          </div>
        </>
      )}
    </>
  );
}
