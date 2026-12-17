import { fleetPhotoPath } from '../../../businessContact.js';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './EnergyWasteSection.css';

export default function EnergyWasteSection({ section }) {
  const rentalRange = [1, 2].map((index) => ({
    label: section[`label${index}`],
    capacity: section[`capacity${index}`],
    image: fleetPhotoPath(section[`photo${index}`]),
    alt: 'Rental generator',
    description: section[`description${index}`],
  }));
  return (
    <section className="home-cost section-wrap" id="energy-waste" aria-labelledby="rental-range-title">
      <div className="rental-range">
        <div className="rental-range-heading">
          <h2 id="rental-range-title">{section.heading}</h2>
          <Link className="rental-range-link" to="/services">{section.button} <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </div>
        <div className="rental-range-grid">
          {rentalRange.map(({ label, capacity, image, alt, description }, index) => (
            <article className="rental-range-card" key={index}>
              <img src={image} alt={alt} loading="lazy" decoding="async" />
              <div className="rental-range-detail">
                <div>
                  <span>{label}</span>
                  <h3>{capacity}</h3>
                </div>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
        <aside className="rental-range-availability" aria-labelledby="cpcb-availability-title">
          <div>
            <span>{section.availabilityHeading}</span>
            <h3 id="cpcb-availability-title">10–750 kVA</h3>
            <p>{section.availabilityText}</p>
          </div>
          <div className="rental-range-ratings">
            <strong>Special ratings</strong>
            <p>{section.specialRatings}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
