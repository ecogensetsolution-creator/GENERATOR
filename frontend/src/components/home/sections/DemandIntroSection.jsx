import { fleetPhotoPath } from '../../../businessContact.js';
import './DemandIntroSection.css';

export default function DemandIntroSection({ body, section }) {
  return (
    <section className="power-intro" aria-labelledby="power-intro-title">
      <div className="power-intro-inner">
        <div className="power-intro-copy">
          <h2 id="power-intro-title">{section.heading}</h2>
          <p>{body}</p>
          <p>{section.note}</p>
        </div>
        <img
          className="power-intro-image"
          src={fleetPhotoPath(section.photo)}
          alt="Trailer-mounted diesel generator at a site"
          loading="lazy"
          decoding="async"
          width="1600"
          height="1200"
        />
      </div>
    </section>
  );
}
