import { ArrowDownRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './HomeHero.css';

export default function HomeHero({ heading, subtitle }) {
  return <section className="home-hero"><div className="hero-bg"/><video className="hero-video" autoPlay muted loop playsInline preload="metadata" poster="/images/generators/generator-26.jpg" aria-hidden="true"><source src="https://www.exergy3.com/wp-content/uploads/2025/08/AdobeStock_503439729.mp4" type="video/mp4"/></video><div className="hero-overlay"/><div className="hero-inner"><div className="hero-copy"><h1>{heading}<br/><em>{subtitle}</em></h1><Link className="button button-lime" to="/generator-quote">Get a quote <span className="hero-button-dot"/></Link></div><span className="hero-scroll-line"/><a className="hero-down" href="#energy-waste" aria-label="Scroll to learn more"><ArrowDownRight size={20}/></a></div></section>;
}
