import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Thermometer, Leaf, Factory, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import './WhyExergySection.css';

const icons = [Factory, Zap, Thermometer, Leaf];

export default function WhyExergySection({ section }) {
  const [active, setActive] = useState(0);
  const Icon = icons[active];
  const title = section[`title${active + 1}`];
  const description = section[`description${active + 1}`];
  const move = (step) => setActive((current) => (current + step + icons.length) % icons.length);
  return <section className="why-exergy-section" id="generators"><div className="why-exergy-inner"><div className="why-exergy-copy"><h2>{section.heading}</h2><p>{section.description}</p><Link to="/generator-quote" className="why-see-solutions">{section.button} <span/></Link></div><div className="why-carousel" aria-label="Generator categories"><div className="why-card-stack" aria-hidden="true"><div/><div/></div><article className="why-feature-card" key={title}><div className="why-card-label"><span>{section.label}</span><Icon size={18}/></div><h3>{title}</h3><p>{description}</p></article><div className="why-card-controls"><button aria-label="Previous reason" onClick={()=>move(-1)}><ArrowLeft size={20}/></button><button aria-label="Next reason" onClick={()=>move(1)}><ArrowRight size={20}/></button></div></div></div></section>;
}
