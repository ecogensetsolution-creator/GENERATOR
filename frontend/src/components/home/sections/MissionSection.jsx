import { fleetPhotoPath } from '../../../businessContact.js';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './MissionSection.css';

export default function MissionSection({ section }) {
  return <section className="home-mission"><div className="mission-photo" style={{ backgroundImage: `url("${fleetPhotoPath(section.photo)}")` }} /><div className="mission-copy"><span className="eyebrow eyebrow-light">{section.label}</span><h2 style={{ whiteSpace: 'pre-line' }}>{section.heading}</h2><p>{section.description}</p><Link to="/generator-quote" className="button button-lime">{section.button} <ArrowUpRight size={16}/></Link></div></section>;
}
