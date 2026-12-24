import { ArrowUpRight, MapPin, Mail, Phone, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import ContactForm from '../components/ContactForm.jsx';
import './Contact.css';
import { usePageContent } from '../pageContent.js';
import { fleetPhotoPath } from '../businessContact.js';
import { defaultContactDetails, publicContactEmails, rentalOptions } from '../contactContent.js';

export default function Contact({ isGenset = false, isQuote = false }) {
  const contact = usePageContent('contact');
  const details = { ...defaultContactDetails, ...contact.contactDetails };
  const phones = [...new Set([details.phonePrimary, details.phoneSecondary, details.phoneAlternative].filter(Boolean))];
  const emails = publicContactEmails(contact, details);
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(details.officeAddress)}`;
  const businessSearch = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Eco Genset Solution, ${details.officeAddress}`)}`;
  const content = usePageContent('quote', contact);
  const [searchParams, setSearchParams] = useSearchParams();
  const product = searchParams.get('product');
  const photo = searchParams.get('photo');
  const selectedPhoto = isQuote && /^(?:[1-9]|[1-3][0-9]|4[0-7])$/.test(photo ?? '') ? Number(photo) : null;
  const options = details.enquiryOptions.split('\n').map((option) => option.trim()).filter(Boolean);
  const selectedProduct = isQuote && [...rentalOptions, ...options].includes(product) ? product : selectedPhoto ? rentalOptions[0] : '';
  const enquiryOptions = [...new Set([...options, ...(selectedProduct ? [selectedProduct] : [])])];

  function removePhoto() {
    const params = new URLSearchParams(searchParams);
    params.delete('photo');
    setSearchParams(params, { replace: true, preventScrollReset: true });
  }
  if (isGenset) return <main className={isQuote ? 'genset-contact genset-quote' : 'genset-contact'}>
    <div className="genset-content-layout genset-contact-intro">
      <h1>{isQuote ? content.heading : contact.heading}</h1>
      <p>{isQuote ? content.body : contact.body}</p>
    </div>
    <section className="genset-content-layout genset-contact-grid">
      <aside className="genset-contact-details" aria-labelledby="genset-office-heading">
        <h2 id="genset-office-heading">{details.detailsHeading}</h2>
        <a className="genset-location-search" href={businessSearch} target="_blank" rel="noreferrer"
          aria-label="Search Eco Genset Solution on Google Maps">
          <Search size={18} aria-hidden="true" />
          <span>Eco Genset Solution</span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <dl>
          {phones.length > 0 && <div><dt><Phone size={17} aria-hidden="true" /> {details.rentalLabel}</dt><dd>{phones.map((number) => <a key={number} href={`tel:${number.replace(/[^\d+]/g, '')}`}>{number}</a>)}</dd></div>}
          {emails.length > 0 && <div><dt><Mail size={17} aria-hidden="true" /> {details.emailLabel}</dt><dd>{emails.map((email) => <a key={email} href={`mailto:${email}`}>{email}</a>)}</dd></div>}
          {details.officeAddress && <div><dt><MapPin size={17} aria-hidden="true" /> {details.addressLabel}</dt><dd><address>{details.officeAddress}</address><a className="genset-directions" href={directions} target="_blank" rel="noreferrer">{details.directionsLabel} <ArrowUpRight size={15} /></a></dd></div>}
        </dl>
      </aside>
      <section className="contact-form-panel genset-contact-form" aria-labelledby="genset-enquiry-heading">
        <div className="contact-form-heading"><h2 id="genset-enquiry-heading">{isQuote ? content.subtitle : contact.subtitle}</h2></div>
        {selectedPhoto && <div className="quote-selected-photo">
          <img src={fleetPhotoPath(selectedPhoto)} alt={`Selected generator photo ${selectedPhoto}`} />
          <span>Selected generator · Photo {selectedPhoto}</span>
          <button type="button" className="quote-remove-photo" onClick={removePhoto}>Remove photo</button>
        </div>}
        <ContactForm brand="Eco Genset Solution" labels={details} enquiryOptions={enquiryOptions}
          initialEnquiryType={selectedProduct} fleetPhoto={selectedPhoto} />
      </section>
    </section>
  </main>;

  return <main className="contact-page"><section className="contact-hero"><div className="contact-hero-inner"><span className="eyebrow eyebrow-light">LET’S TALK</span><h1>Good things<br/>start with <em>a conversation.</em></h1><p>Tell us about your site, your process or the challenge you’re working on. We’ll help you explore what’s possible.</p></div></section><section className="contact-layout section-wrap"><div className="contact-form-panel"><div className="contact-form-heading"><span className="eyebrow">GENERAL ENQUIRY</span><h2>How can we help?</h2><p>All fields marked <b>*</b> are required.</p></div><ContactForm/></div><aside className="contact-sidebar"><div className="sidebar-note"><span className="eyebrow eyebrow-light">REAL PEOPLE. REAL ANSWERS.</span><h3>We’d love to hear from you.</h3><p>Whether you’re exploring a project or want to learn more about our technology, our team is ready to talk.</p></div><div className="office-card"><span>UNITED KINGDOM</span><h3>Edinburgh</h3><p>Exergy3 Limited<br/>Murchison House, King’s Buildings<br/>10 Max Born Crescent<br/>Edinburgh, EH9 3BF</p><a href="https://maps.google.com/?q=Murchison+House+Edinburgh" target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={14}/></a></div><div className="office-card"><span>GERMANY</span><h3>Munich</h3><p>Exergy3 München GmbH<br/>Design Offices München Campus<br/>Brienner Str. 45/a-d<br/>80333 München</p><a href="https://maps.google.com/?q=Brienner+Strasse+45+Munich" target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={14}/></a></div><div className="contact-methods"><a href="mailto:info@exergy3.com"><Mail size={16}/> info@exergy3.com</a><a href="/careers"><MapPin size={16}/> Find your next role</a></div></aside></section></main>}
