import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './ProcessStepsSection.css';

export default function ProcessStepsSection() {
  return <section className="home-process-wrap"><div className="home-process-panel"><Link to="/generator-quote" className="process-find">Get a quote <span/></Link><div className="process-diagram"><article className="process-card"><img src="/images/generators/generator-33.jpg" alt="Generator at a work site"/><h3>Step 1.</h3><p>Share your site, dates and the equipment you need to power.</p></article><div className="process-arrow"><span>Power<br/>requirements</span><ArrowRight size={38}/></div><article className="process-card"><img src="/images/generators/generator-26.jpg" alt="Eco Genset generator fleet"/><h3>Step 2.</h3><p>Discuss the generator capacity that fits your needs.</p></article><div className="process-arrow"><span>Rental<br/>enquiry</span><ArrowRight size={38}/></div><article className="process-card"><img src="/images/generators/generator-21.jpg" alt="Generators on a transport truck"/><h3>Step 3.</h3><p>Request availability and pricing for your project.</p></article></div></div></section>;
}
