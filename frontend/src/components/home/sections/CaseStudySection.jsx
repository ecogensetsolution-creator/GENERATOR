import { fleetPhotoPath } from '../../../businessContact.js';
import { Link } from 'react-router-dom';
import './CaseStudySection.css';

export default function CaseStudySection({ section }) {
  return <section className="home-case"><div className="case-study-inner"><div className="case-left"><article className="case-info-card"><span className="case-label">{section.label}</span><h2>{section.heading}</h2><p>{section.description}</p><Link to="/services" className="case-learn-link">{section.servicesButton} <span/></Link></article><div className="case-mini-media"><img src={fleetPhotoPath(section.smallPhoto)} alt="Trailer-mounted generator" loading="lazy" /></div></div><div className="case-right"><img src={fleetPhotoPath(section.largePhoto)} alt="Eco Genset enclosed rental generator"/><Link to="/services" className="case-view-link">{section.quoteButton} <span/></Link></div></div></section>;
}
