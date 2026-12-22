import React from "react";
import { Link } from "react-router-dom";
import { profile } from "../data/portfolio";
import Icon from "./Icon";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-links">
          <Link to="/" className="footer-name">
            Ammar Tauqir
          </Link>
          <nav aria-label="Footer navigation">
            <Link to="/research">Research</Link>
            <Link to="/projects">Projects</Link>
            <Link to="/about">Experience & CV</Link>
            <Link to="/blog">Notes</Link>
            <Link to="/sandbox">Experiments</Link>
            <Link to="/contact">Contact</Link>
          </nav>
          <div className="footer-socials">
            <a href={profile.github} target="_blank" rel="noopener noreferrer">
              GitHub <Icon name="diagonal" size={12} />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn <Icon name="diagonal" size={12} />
            </a>
            <a href={`mailto:${profile.email}`}>
              Email <Icon name="diagonal" size={12} />
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Muhammad Ammar Tauqir</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
