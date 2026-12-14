import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './CaseStudySection.css';

export default function CaseStudySection() {
  return <section className="home-case"><div className="case-study-inner"><div className="case-left"><article className="case-info-card"><span className="case-label">FEATURED RENTAL</span><h2>Diesel Generator Rental</h2><p>Ask about diesel generator rentals from 10 to 500 kVA for your site or event.</p><Link to="/services" className="case-learn-link">View products <span/></Link></article><div className="case-mini-media"><img src="/images/generators/generator-29.jpg" alt="Trailer-mounted generator" loading="lazy" /></div></div><div className="case-right"><img src="/images/generators/generator-44.jpg" alt="Eco Genset enclosed rental generator"/><Link to="/services" className="case-view-link">Get a quote <span/></Link></div></div></section>;
}
