import { fleetPhotoPath } from '../../../businessContact.js';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './ProcessStepsSection.css';

export default function ProcessStepsSection({ section }) {
  return <section className="home-process-wrap"><div className="home-process-panel"><Link to="/generator-quote" className="process-find">{section.button} <span/></Link><div className="process-diagram"><article className="process-card"><img src={fleetPhotoPath(section.photo1)} alt="Generator at a work site"/><h3>{section.title1}</h3><p>{section.description1}</p></article><div className="process-arrow"><span>{section.arrow1}</span><ArrowRight size={38}/></div><article className="process-card"><img src={fleetPhotoPath(section.photo2)} alt="Eco Genset generator fleet"/><h3>{section.title2}</h3><p>{section.description2}</p></article><div className="process-arrow"><span>{section.arrow2}</span><ArrowRight size={38}/></div><article className="process-card"><img src={fleetPhotoPath(section.photo3)} alt="Generators on a transport truck"/><h3>{section.title3}</h3><p>{section.description3}</p></article></div></div></section>;
}
