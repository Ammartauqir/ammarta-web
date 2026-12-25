import React from "react";
import Icon from "./Icon";

export default function CvDownloads() {
  return (
    <div className="cv-downloads">
      <a lang="en" hrefLang="en" href="/cv/Ammar-Tauqir-CV-EN.pdf" download="Ammar-Tauqir-CV-EN.pdf"
        aria-label="Download English CV (PDF)" type="application/pdf">
        <Icon name="download" size={16} /> English CV <span>PDF</span>
      </a>
      <a lang="de" hrefLang="de" href="/cv/Ammar-Tauqir-Lebenslauf-DE.pdf" download="Ammar-Tauqir-Lebenslauf-DE.pdf"
        aria-label="Deutschen Lebenslauf herunterladen (PDF)" type="application/pdf">
        <Icon name="download" size={16} /> Lebenslauf <span>PDF</span>
      </a>
    </div>
  );
}
