import { usePageContent } from '../pageContent.js';
import { ArrowUpRight, Flame, Gauge, Layers3, PlugZap } from 'lucide-react';
import { Link } from 'react-router-dom';
import SectionHeading from '../components/SectionHeading.jsx';
import './Solutions.css';
const advantages = [
  ['01', 'Capture', 'Charge when renewable electricity is abundant and prices are low.', PlugZap],
  ['02', 'Store', 'Keep heat ready with advanced insulation and less than 1% daily heat loss.', Layers3],
  ['03', 'Deliver', 'Supply reliable process heat and steam from 50°C to 1000°C.', Flame],
  ['04', 'Adapt', 'Integrate with the plant you already have, including co-firing where useful.', Gauge],
];
export default function Solutions() { const content = usePageContent('solutions'); return <main className="solutions-page">
  <section className="solutions-hero page-hero"><div className="page-hero-back"/><div className="page-hero-content"><span className="eyebrow eyebrow-light">OUR SOLUTION</span><h1>{content.heading}<br/><em>{content.subtitle}</em></h1><p>{content.body}</p><Link to="/contact" className="button button-lime">Talk through your site <ArrowUpRight size={16}/></Link></div><div className="hero-stamp"><span>UP TO</span><strong>1200°</strong><small>CELSIUS</small></div></section>
  <section className="solution-intro section-wrap"><div><span className="eyebrow">ELECTRIFYING PROCESS HEAT</span><h2>Flexible energy<br/>for a changing grid.</h2></div><div><p>Exergy3’s electro-thermal energy storage system converts electricity into heat, stores it efficiently, and supplies it to industrial processes on demand.</p><p>By charging when energy is more affordable and available, businesses can reduce fossil fuel use while making their energy supply work harder.</p><Link to="/industries" className="text-link">See where it works <ArrowUpRight size={16}/></Link></div></section>
  <section className="solution-image-band"><div className="solution-image"/><div className="solution-image-caption"><span>01 — MODULAR BY DESIGN</span><span>Built around your process</span></div></section>
  <section className="solution-system section-wrap"><SectionHeading eyebrow="HOW IT WORKS" title="From clean power to useful heat." text="A compact, adaptable system turns fluctuating renewable electricity into dependable heat for your operation."/><div className="solution-steps">{advantages.map(([num,title,desc,Icon])=><article key={num}><div className="step-top"><span>{num}</span><Icon/></div><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
  <section className="solution-performance"><div className="performance-copy"><span className="eyebrow eyebrow-light">DESIGNED FOR PERFORMANCE</span><h2>Store more.<br/>Lose less.</h2><p>Our multi-layer architecture combines high-density heating elements, thermal masking, heat recovery and advanced insulation. The result is a compact system engineered for high temperatures and minimal heat loss.</p><Link to="/contact" className="button button-lime">Discuss your requirements <ArrowUpRight size={16}/></Link></div><div className="performance-stats"><div><strong>1200<sup>°C</sup></strong><span>storage temperatures</span></div><div><strong>&lt;1<sup>%</sup></strong><span>thermal loss per day</span></div><div><strong>50—1000<sup>°C</sup></strong><span>heat output range</span></div></div></section>
  <section className="solution-cta section-wrap"><div><span className="eyebrow">READY TO EXPLORE?</span><h2>Let’s make a plan for your process.</h2></div><Link to="/contact" className="button button-dark">Start a conversation <ArrowUpRight size={16}/></Link></section>
 </main>; }
