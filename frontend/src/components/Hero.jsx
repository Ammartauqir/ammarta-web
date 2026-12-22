import React from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import portrait from "../assets/AmmarTauqir_crop1.jpg";

export default function Hero() {
  return (
    <section className="profile-hero" aria-labelledby="hero-title">
      <div className="container profile-intro">
        <img className="profile-photo" src={portrait} alt="Ammar Tauqir" width="160" height="160" />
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
