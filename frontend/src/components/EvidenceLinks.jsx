import React from "react";
import { Link } from "react-router-dom";
import { cvSource } from "../services/cvUpdates";
import Icon from "./Icon";

export default function EvidenceLinks({ sources, onNavigate }) {
  if (!sources.length) return null;
  return (
    <div className="answer-sources">
      {sources.map((s) => s.to === cvSource.to ? (
        <a key={s.to} href={cvSource.to} target="_blank" rel="noopener noreferrer">
          {s.label}<Icon name="diagonal" size={13} />
        </a>
      ) : (
        <Link key={s.to} to={s.to} onClick={onNavigate}>{s.label}<Icon name="diagonal" size={13} /></Link>
      ))}
    </div>
  );
}
