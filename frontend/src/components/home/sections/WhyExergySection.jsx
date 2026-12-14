import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Thermometer, Leaf, Factory, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import './WhyExergySection.css';

const reasons = [
  ['Diesel Generator Rentals', 'Ask about rental sets from 10 to 500 kVA for sites, events and temporary power needs.', Factory],
  ['Electric Power Generators', 'Discuss generator options for commercial and industrial loads.', Zap],
  ['Portable Generators', 'Explore movable power options for smaller loads and changing work locations.', Thermometer],
  ['Solar Generators', 'Ask about solar generator options for your equipment and site.', Leaf],
];

export default function WhyExergySection() {
  const [active, setActive] = useState(0);
  const [title, description, Icon] = reasons[active];
  const move = (step) => setActive((current) => (current + step + reasons.length) % reasons.length);
  return <section className="why-exergy-section" id="generators"><div className="why-exergy-inner"><div className="why-exergy-copy"><h2>Generator options</h2><p>Explore the available generator categories and tell us what you need to power.</p><Link to="/generator-quote" className="why-see-solutions">Get a quote <span/></Link></div><div className="why-carousel" aria-label="Generator categories"><div className="why-card-stack" aria-hidden="true"><div/><div/></div><article className="why-feature-card" key={title}><div className="why-card-label"><span>GENERATORS</span><Icon size={18}/></div><h3>{title}</h3><p>{description}</p></article><div className="why-card-controls"><button aria-label="Previous reason" onClick={()=>move(-1)}><ArrowLeft size={20}/></button><button aria-label="Next reason" onClick={()=>move(1)}><ArrowRight size={20}/></button></div></div></div></section>;
}
