import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Factory, PlugZap, Sun, Truck } from 'lucide-react';
import { usePageContent } from '../pageContent.js';
import { fleetPhotoPath, fleetPhotos as defaultFleetPhotos } from '../businessContact.js';
import { aboutSections } from '../aboutContent.js';
import { BlogArticles } from './BlogArticles.jsx';
import './Contact.css';
import './Products.css';

const services = [
  ['Diesel Generator Rental', 'CPCB IV generator rentals from 10 to 750 kVA.', Factory],
  ['Electric Power Generators', 'Generator options for commercial and industrial power requirements.', PlugZap],
  ['Portable Generators', 'Movable power for smaller loads and changing work locations.', Truck],
  ['Solar Generators', 'Ask about solar generator options for your equipment and site.', Sun],
];

const specialRatings = ['32 kVA', '62 kVA', '82 kVA', '125 kVA', '250 kVA', '320 kVA', '500 kVA', '750 kVA'];

const photoBatchSize = 9;

function FleetPhotos({ fleetPhotos }) {
  const [visibleCount, setVisibleCount] = useState(6);
  const morePhotos = useRef(null);

  useEffect(() => {
    if (visibleCount >= fleetPhotos.length) return;
    if (!('IntersectionObserver' in window)) {
      setVisibleCount(fleetPhotos.length);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setVisibleCount((count) => Math.min(count + photoBatchSize, fleetPhotos.length));
    }, { rootMargin: '600px 0px' });
    observer.observe(morePhotos.current);
    return () => observer.disconnect();
  }, [visibleCount, fleetPhotos.length]);

  return (
    <>
      <div className="product-gallery">
        {fleetPhotos.slice(0, visibleCount).map((number) => (
          <article className="fleet-photo-card" key={number}>
            <img loading="lazy" decoding="async" src={fleetPhotoPath(number)}
              alt={`Eco Genset generator fleet photo ${number}`} />
            <Link className="button button-dark" to={`/generator-quote?photo=${number}`}
              aria-label={`Inquiry now for generator photo ${number}`}>Inquiry now <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </article>
        ))}
      </div>
      {visibleCount < fleetPhotos.length && <div ref={morePhotos} aria-hidden="true" />}
    </>
  );
}

function Products({ content }) {
  const fleetPhotos = content.galleryPhotos ?? defaultFleetPhotos;
  return <section className="section-wrap product-content fleet-services">
    <p className="product-intro">{content.body}</p>
    <section className="service-capacity" aria-labelledby="service-capacity-title">
      <div>
        <span className="service-capacity-eyebrow">CPCB IV gensets available</span>
        <h2 id="service-capacity-title">10–750 kVA</h2>
        <p>We provide gensets for construction, events, industrial work and productions.</p>
      </div>
      <div>
        <h3>Special ratings</h3>
        <ul>{specialRatings.map((rating) => <li key={rating}>{rating}</li>)}</ul>
      </div>
    </section>
    <div className="product-grid">
      {services.map(([title, description, Icon]) => <article className="product-card" key={title}>
        <span className="product-card-icon"><Icon size={24} aria-hidden="true" /></span>
        <h2>{title}</h2>
        <p>{description}</p>
        <Link to={`/generator-quote?product=${encodeURIComponent(title)}`} aria-label={`Enquire about ${title}`}>Enquire <ArrowUpRight size={16} /></Link>
      </article>)}
    </div>
    {fleetPhotos.length > 0 && <section className="product-photos" aria-labelledby="fleet-photos">
      <h2 id="fleet-photos">Generator fleet photos</h2>
      <FleetPhotos fleetPhotos={fleetPhotos} />
    </section>}
  </section>;
}

function aboutSection(content, section) {
  const values = { ...aboutSections[section][1], ...content.aboutSections?.[section] };
  if (section === 'rentals') {
    if (values.heading === '10–500 kVA diesel rentals') values.heading = aboutSections.rentals[1].heading;
    if (values.description === 'Discuss the capacity you need for your equipment and expected load.') {
      values.description = aboutSections.rentals[1].description;
    }
  }
  return values;
}

function AboutCompany({ content }) {
  const intro = aboutSection(content, 'introduction');
  return (
    <section className="section-wrap product-content genset-about" aria-labelledby="about-company-title">
      <div className="genset-about-intro">
        <div>
          <h2 id="about-company-title">{intro.heading}</h2>
          <p className="product-intro">{content.body}</p>
          <Link className="button button-dark" to={intro.buttonLink}>{intro.buttonLabel} <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <img src={fleetPhotoPath(intro.photo)} alt={intro.imageAltText} width="1600" height="1200" loading="lazy" />
      </div>
      <div className="product-grid genset-about-grid">
        {['rentals', 'projects', 'options'].map((section) => {
          const card = aboutSection(content, section);
          return <article className="product-card" key={section}>
            <h2>{card.heading}</h2>
            <p>{card.description}</p>
            {card.buttonLink && <Link to={card.buttonLink}>{card.buttonLabel} <ArrowUpRight size={16} aria-hidden="true" /></Link>}
          </article>;
        })}
      </div>
    </section>
  );
}

const quoteChecklist = [
  ['List your equipment', 'Note the tools, lighting, sound or other equipment you need to run. If you have power ratings, include them with your enquiry.'],
  ['Share the site location', 'Include the site address and any access restrictions that may affect generator delivery.'],
  ['Confirm your rental dates', 'Share when you need power to start and when the equipment can be collected. Mention any setup or rehearsal dates.'],
];

function GeneratorBlog({ content }) {
  return (
    <div className="section-wrap product-content generator-blog">
      <BlogArticles />
      <div className="generator-blog-intro">
        <h2 id="quote-checklist-title">Before you request a generator quote</h2>
        <p className="product-intro">{content.body}</p>
      </div>
      <ul className="generator-blog-checklist">
        {quoteChecklist.map(([title, description]) => (
          <li className="product-card" key={title}>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ul>
      <div className="generator-blog-action">
        <p>Have your project details ready?</p>
        <Link className="button button-lime" to="/generator-quote">Get a quote <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
    </div>
  );
}

export default function ContentPage({ name }) {
  const content = usePageContent(name);
  const aboutBanner = name === 'about' ? aboutSection(content, 'banner') : undefined;
  const heroPhoto = aboutBanner?.photo ?? (name === 'services' ? content.heroPhoto : undefined);
  const heroStyle = heroPhoto
    ? { '--hero-photo': `url("${fleetPhotoPath(heroPhoto)}")` }
    : undefined;
  return <main className="contact-page">
    <section className={`contact-hero genset-content-hero genset-hero-${name}`} style={heroStyle}><div className="contact-hero-inner">
      <span className="eyebrow eyebrow-light">{aboutBanner?.eyebrow ?? 'ECO GENSET SOLUTION'}</span>
      <h1>{content.heading}<br /><em>{content.subtitle}</em></h1>
      {name === 'services' && <Link className="button button-lime" to="/generator-quote">Request a quote <ArrowUpRight size={16} /></Link>}
    </div></section>
    {name === 'services' ? <Products content={content} /> : name === 'about' ? <AboutCompany content={content} /> : name === 'blog' ? <GeneratorBlog content={content} /> : <section className="contact-layout section-wrap genset-content-layout">
      <div className="contact-form-panel" style={{ whiteSpace: 'pre-wrap' }}>{content.body}</div>
      <aside className="contact-sidebar">
        <Link className="button button-dark" to="/contact">Get a quote <ArrowUpRight size={16} /></Link>
      </aside>
    </section>}
  </main>;
}
