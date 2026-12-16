import { fleetPhotoPath } from '../../../businessContact.js';
import { ArrowDownRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './HomeHero.css';

export default function HomeHero({ heading, subtitle, section }) {
  return (
    <section className="home-hero">
      <img className="hero-bg" src={fleetPhotoPath(section.photo)} alt="" fetchPriority="high" />
      <div className="hero-overlay" />
      <div className="hero-inner">
        <div className="hero-copy">
          <h1>{heading}<br /><em>{subtitle}</em></h1>
          <Link className="button button-lime" to="/generator-quote">{section.button} <span className="hero-button-dot" /></Link>
        </div>
        <span className="hero-scroll-line" />
        <a className="hero-down" href="#energy-waste" aria-label="Scroll to learn more"><ArrowDownRight size={20} /></a>
      </div>
    </section>
  );
}
