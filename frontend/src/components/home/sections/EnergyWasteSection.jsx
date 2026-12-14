import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './EnergyWasteSection.css';

const rentalRange = [
  {
    label: 'Rental range starts at',
    capacity: '10 kVA',
    image: '/images/generators/generator-05.jpg',
    alt: 'Trailer-mounted rental generator',
    description: 'Temporary power for smaller sites, events and productions.',
  },
  {
    label: 'Rental range up to',
    capacity: '500 kVA',
    image: '/images/generators/generator-26.jpg',
    alt: 'Diesel generators lined up in the rental fleet',
    description: 'Rental options for larger construction sites and industrial loads.',
  },
];

export default function EnergyWasteSection() {
  return (
    <section className="home-cost section-wrap" id="energy-waste" aria-labelledby="rental-range-title">
      <div className="rental-range">
        <div className="rental-range-heading">
          <h2 id="rental-range-title">Diesel generator rentals</h2>
          <Link className="rental-range-link" to="/services">Explore rentals <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </div>
        <div className="rental-range-grid">
          {rentalRange.map(({ label, capacity, image, alt, description }) => (
            <article className="rental-range-card" key={capacity}>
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
      </div>
    </section>
  );
}
