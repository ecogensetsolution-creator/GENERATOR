import { fleetPhotoPath } from '../../../businessContact.js';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './NewsSection.css';

export default function NewsSection({ section }) {
  return <section className="home-news"><div className="section-wrap"><div className="news-section-head"><div><span className="eyebrow eyebrow-light">{section.label}</span><h2 style={{ whiteSpace: 'pre-line' }}>{section.heading}</h2><p>{section.description}</p></div><Link to="/generator-quote" className="button button-lime">{section.button} <ArrowUpRight size={16}/></Link></div><div className="home-news-grid">{[1, 2].map((index)=><article className="home-news-card" key={index}><div className="home-news-photo" style={{backgroundImage:`url('${fleetPhotoPath(section[`photo${index}`])}')`}}/><div className="home-news-copy"><span>{section[`label${index}`]}</span><h3>{section[`title${index}`]}</h3><p>{section[`description${index}`]}</p><Link to="/generator-quote" className="text-link text-link-light">{section.cardButton} <ArrowUpRight size={16}/></Link></div></article>)}</div></div></section>;
}
