import React, { useRef } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import portrait from "../assets/AmmarTauqir_crop1.jpg";

export default function Hero() {
  const orbits = useRef(null);
  function tilt(event) {
    if (event.pointerType !== "mouse") return;
    // The full-width hero is centred. Move the artwork, never the text or photo.
    const position = event.clientX / window.innerWidth - 0.5;
    orbits.current.style.setProperty("--orbit-tilt", `${position * 8}deg`);
  }

  return (
    <section className="profile-hero" aria-labelledby="hero-title"
      onPointerMove={tilt} onPointerLeave={() => orbits.current.style.removeProperty("--orbit-tilt")}>
      <div className="container profile-intro">
        <div className="profile-portrait">
          <svg ref={orbits} className="profile-orbits" aria-hidden="true" focusable="false"
            viewBox="0 0 500 168" width="500" height="168">
            <g className="orbit-far">
              <ellipse cx="250" cy="84" rx="223" ry="36" />
              <circle cx="71.6" cy="62.4" r="2.6" />
              <circle cx="450.7" cy="99.7" r="1.8" />
            </g>
            <g className="orbit-near">
              <ellipse cx="250" cy="84" rx="166" ry="49" />
              <circle cx="382.8" cy="54.6" r="3" />
              <circle cx="150.4" cy="123.2" r="1.8" />
            </g>
          </svg>
          <img className="profile-photo" src={portrait} alt="Ammar Tauqir" width="160" height="160" />
        </div>
        <p className="profile-location"><Icon name="pin" size={15} /> Ingolstadt, Germany</p>
        <h1 id="hero-title">Hi, I’m Ammar Tauqir.</h1>
        <p className="profile-role">Software Engineer · Automation &amp; Robotics</p>
        <p className="profile-description">
          I develop embedded automotive software, developer tools, test
          automation and CI/CD at e.solutions GmbH, with a background in
          robotics and computer vision.
        </p>
        <div className="profile-actions">
          <Link to="/about#cv" className="button button-primary">
            Experience &amp; CV <Icon name="diagonal" size={16} />
          </Link>
          <Link to="/projects" className="button button-outline">
            Projects <Icon name="arrow" size={16} />
          </Link>
          <Link to="/contact" className="button button-outline">Contact</Link>
        </div>
      </div>
    </section>
  );
}
