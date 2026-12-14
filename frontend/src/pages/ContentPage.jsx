import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Factory, PlugZap, Sun, Truck } from 'lucide-react';
import { usePageContent } from '../pageContent.js';
import ContactForm from '../components/ContactForm.jsx';
import './Contact.css';
import './Products.css';

const services = [
  ['Diesel Generator Rental', 'Generator rentals from 10 to 500 kVA.', Factory],
  ['Electric Power Generators', 'Generator options for commercial and industrial power requirements.', PlugZap],
  ['Portable Generators', 'Movable power for smaller loads and changing work locations.', Truck],
  ['Solar Generators', 'Ask about solar generator options for your equipment and site.', Sun],
];

const featuredPhotos = [26, 44, 34, 5, 23, 21];
const additionalPhotos = Array.from({ length: 47 }, (_, index) => index + 1)
  .filter((number) => !featuredPhotos.includes(number));

function FleetPhotos({ numbers }) {
  return <div className="product-gallery">
    {numbers.map((number) => <img key={number} loading="lazy" decoding="async"
      src={`/images/generators/generator-${String(number).padStart(2, '0')}.jpg`}
      alt={`Eco Genset generator fleet photo ${number}`} />)}
  </div>;
}

function Products({ content }) {
  const [product, setProduct] = useState('');

  return <section className="section-wrap product-content">
    <p className="product-intro">{content.body}</p>
    <div className="product-grid">
      {services.map(([title, description, Icon]) => <article className="product-card" key={title}>
        <span className="product-card-icon"><Icon size={24} aria-hidden="true" /></span>
        <h2>{title}</h2>
        <p>{description}</p>
        <a href="#product-enquiry" aria-label={`Enquire about ${title}`} onClick={() => setProduct(title)}>Enquire <ArrowUpRight size={16} /></a>
      </article>)}
    </div>
    <section className="product-enquiry" id="product-enquiry" aria-labelledby="product-enquiry-title">
      <div className="product-enquiry-media">
        <img src="/images/generators/generator-23.jpg" alt="Eco Genset generator at a project site" loading="lazy" />
        <div><strong>10–500 kVA</strong><span>Diesel generator rental range</span></div>
      </div>
      <div className="contact-form-panel">
        <div className="contact-form-heading"><h2 id="product-enquiry-title">Product enquiry</h2><p>Tell us where and when you need power, and the equipment you plan to run.</p></div>
        <ContactForm brand="Eco Genset Solution" enquiryOptions={services.map(([title]) => title)}
          enquiryType={product} onEnquiryTypeChange={setProduct} requireEnquiryType />
      </div>
    </section>
    <section className="product-photos" aria-labelledby="fleet-photos">
      <h2 id="fleet-photos">Generator fleet photos</h2>
      <FleetPhotos numbers={featuredPhotos} />
      <details><summary>See all 47 photos</summary><FleetPhotos numbers={additionalPhotos} /></details>
    </section>
  </section>;
}

export default function ContentPage({ name }) {
  const content = usePageContent(name);
  return <main className="contact-page">
    <section className={`contact-hero genset-content-hero genset-hero-${name}`}><div className="contact-hero-inner">
      <span className="eyebrow eyebrow-light">ECO GENSET SOLUTION</span>
      <h1>{content.heading}<br /><em>{content.subtitle}</em></h1>
      {name === 'services' && <a className="button button-lime" href="#product-enquiry">Request a quote <ArrowUpRight size={16} /></a>}
    </div></section>
    {name === 'services' ? <Products content={content} /> : <section className="contact-layout section-wrap genset-content-layout">
      <div className="contact-form-panel" style={{ whiteSpace: 'pre-wrap' }}>{content.body}</div>
      <aside className="contact-sidebar">
        <Link className="button button-dark" to="/contact">Get a quote <ArrowUpRight size={16} /></Link>
      </aside>
    </section>}
  </main>;
}
