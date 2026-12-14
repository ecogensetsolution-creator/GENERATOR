import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './MissionSection.css';

export default function MissionSection() {
  return <section className="home-mission"><div className="mission-photo"/><div className="mission-copy"><span className="eyebrow eyebrow-light">ECO GENSET SOLUTION</span><h2>Power for your<br/>next project.</h2><p>Tell us your location, dates and expected load so we can discuss a suitable generator.</p><Link to="/generator-quote" className="button button-lime">Request a quote <ArrowUpRight size={16}/></Link></div></section>;
}
