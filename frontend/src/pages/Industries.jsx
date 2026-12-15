import { usePageContent } from '../pageContent.js';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import SectionHeading from '../components/SectionHeading.jsx';
import './Industries.css';
const industries = [
  ['01','Distilleries & brewing','From whisky and gin to beer and cider, replace fossil fuels in steam generation and heating.','https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1000&q=80'],
  ['02','Chemicals & petrochemicals','Cleaner, more affordable process heat for everyday essentials, coatings and materials.','https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1000&q=80'],
  ['03','Cement & concrete','High-temperature heat to help decarbonise essential building materials.','https://images.unsplash.com/photo-1516937941344-00b4e0337589?auto=format&fit=crop&w=1000&q=80'],
  ['04','Paper, pulp & packaging','Cost-effective low-carbon heat for energy-intensive drying and processing.','https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=80'],
  ['05','Pharmaceuticals','Reliable clean heat for the manufacture of medicines and healthcare products.','https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1000&q=80'],
  ['06','District heating','Affordable green energy for hot water and steam across communities and buildings.','https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80'],
  ['07','Data centres','Capture and reuse excess energy to improve efficiency and heat nearby buildings.','https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80'],
  ['08','Wood & forestry','A sustainable alternative for plywood, veneer and composite wood production.','https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1000&q=80'],
  ['09','Mining & minerals','Extreme heat for ore preparation and refining with lower-carbon operations.','https://images.unsplash.com/photo-1516937941344-00b4e0337589?auto=format&fit=crop&w=1000&q=80'],
  ['10','Agriculture','Decarbonise energy-intensive manufacturing from fertilisers to food processing.','https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80'],
];
export default function Industries(){const content = usePageContent('industries'); return <main className="industries-page"><section className="industries-hero"><div className="industries-cover"/><div className="industries-hero-copy"><span className="eyebrow eyebrow-light">INDUSTRY, REIMAGINED</span><h1>{content.heading}<br/><em>{content.subtitle}</em></h1><p>{content.body}</p><Link to="/contact" className="button button-lime">Find your fit <ArrowUpRight size={16}/></Link></div></section>
  <section className="industries-intro section-wrap"><SectionHeading eyebrow="WHERE WE WORK" title="Built around your process." text="Our system can supply heat as gas or steam, across a wide range of temperatures and pressures. Explore where thermal storage can support your business."/><div className="industry-range"><b>50°—1000°C</b><span>HEAT OUTPUT RANGE</span></div></section>
  <section className="industry-grid section-wrap">{industries.map(([n,title,desc,img])=><article className="industry-card" key={n}><div className="industry-photo" style={{backgroundImage:`url('${img}')`}}/><div className="industry-card-copy"><span>{n} / INDUSTRY</span><h2>{title}</h2><p>{desc}</p><Link to="/contact" aria-label={`Discuss ${title}`}><ArrowUpRight size={19}/></Link></div></article>)}</section>
  <section className="industry-outro"><div className="industry-outro-img"/><div className="industry-outro-copy"><span className="eyebrow eyebrow-light">YOUR PROCESS IS UNIQUE</span><h2>Let’s find the right fit.</h2><p>Every site is different. Talk with our team about your heat demand, existing equipment and decarbonisation plans.</p><Link to="/contact" className="button button-lime">Start a conversation <ArrowUpRight size={16}/></Link></div></section></main>}
