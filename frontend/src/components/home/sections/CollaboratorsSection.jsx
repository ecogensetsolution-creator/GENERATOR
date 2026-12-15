import { Link } from 'react-router-dom';
import './CollaboratorsSection.css';

const applications = [
  ['Construction', 'Temporary power for site offices, tools and equipment.'],
  ['Corporate events', 'Power for presentations, lighting and event equipment.'],
  ['Film & media', 'Temporary power for location shoots and production equipment.'],
  ['Weddings', 'Power for lighting, sound and catering at your venue.'],
];

export default function CollaboratorsSection() {
  return (
    <section className="home-collaborators" id="applications" aria-labelledby="applications-title">
      <div className="collab-inner">
        <div className="collab-heading">
          <h2 id="applications-title">Where we can help.</h2>
          <Link className="button button-lime" to="/generator-quote">Get a quote</Link>
        </div>
        <ul className="collab-grid">
          {applications.map(([name, description]) => (
            <li key={name}>
              <h3>{name}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}