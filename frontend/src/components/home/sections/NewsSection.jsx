import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './NewsSection.css';

const updates = [
  ['TEMPORARY POWER', 'Power for construction sites', 'Discuss generator capacity for your tools, equipment and work schedule.', '/images/generators/generator-33.jpg'],
  ['EVENT POWER', 'Power for events and productions', 'Ask about temporary power for lighting, sound and production equipment.', '/images/generators/generator-34.jpg'],
];

export default function NewsSection() {
  return <section className="home-news"><div className="section-wrap"><div className="news-section-head"><div><span className="eyebrow eyebrow-light">APPLICATIONS</span><h2>Power for work<br/>& events.</h2><p>Tell us what equipment you need to run and when.</p></div><Link to="/generator-quote" className="button button-lime">Get a quote <ArrowUpRight size={16}/></Link></div><div className="home-news-grid">{updates.map(([date,title,summary,img])=><article className="home-news-card" key={title}><div className="home-news-photo" style={{backgroundImage:`url('${img}')`}}/><div className="home-news-copy"><span>{date}</span><h3>{title}</h3><p>{summary}</p><Link to="/generator-quote" className="text-link text-link-light">Enquire <ArrowUpRight size={16}/></Link></div></article>)}</div></div></section>;
}
