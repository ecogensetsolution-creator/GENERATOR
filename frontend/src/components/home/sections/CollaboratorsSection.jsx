import { Link } from 'react-router-dom';
import './CollaboratorsSection.css';

export default function CollaboratorsSection({ section }) {
  return (
    <section className="home-collaborators" id="applications" aria-labelledby="applications-title">
      <div className="collab-inner">
        <div className="collab-heading">
          <h2 id="applications-title">{section.heading}</h2>
          <Link className="button button-lime" to="/generator-quote">{section.button}</Link>
        </div>
        <ul className="collab-grid">
          {[1, 2, 3, 4].map((index) => (
            <li key={index}>
              <h3>{section[`title${index}`]}</h3>
              <p>{section[`description${index}`]}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}