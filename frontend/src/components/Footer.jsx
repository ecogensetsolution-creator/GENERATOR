import { ArrowUpRight, Linkedin, Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { defaultContactDetails, publicContactEmails } from '../contactContent.js';
import { usePageContent } from '../pageContent.js';

export default function Footer({ isGenset = false, layout, menu }) {
  const contact = usePageContent('contact');
  const details = { ...defaultContactDetails, ...contact.contactDetails };
  const emails = publicContactEmails(contact, details);
  const phones = new Map([layout?.phone, details.phoneAlternative].filter(Boolean)
    .map((phone) => [phone.replace(/[^\d+]/g, ''), phone]));
  if (isGenset) return <footer className="genset-footer">
    <div className="genset-footer-inner">
      <div className="genset-footer-main">
        <div className="genset-footer-brand">
          <Link to="/" className="genset-footer-logo"><img className="genset-logo" src={layout.logoImage || layout.logo} alt={`${layout.copyright} home`} width="150" height="62" /></Link>
          <p>{layout.description}</p>
          <p>{layout.location}</p>
          <p className="genset-footer-gst">GSTIN: {layout.gst}</p>
        </div>
        <nav aria-labelledby="genset-footer-navigation">
          <h2 id="genset-footer-navigation">{layout.navigation}</h2>
          {menu.map(([label, url]) => <Link key={url} to={url}>{label}</Link>)}
        </nav>
        <div className="genset-footer-contact">
          <h2>{layout.enquiries}</h2>
          <div className="genset-footer-contact-links">
          {[...phones].map(([number, phone]) => <a key={number} href={`tel:${number}`} className="genset-footer-phone">
            <Phone size={16} aria-hidden="true" /> {phone}
          </a>)}
          {emails.map((email) => <a key={email} href={`mailto:${email}`} className="genset-footer-email">
            <Mail size={16} aria-hidden="true" /> <span>{email}</span>
          </a>)}
          </div>
          <Link to="/generator-quote" className="genset-footer-quote">{layout.quote} <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
      <div className="genset-footer-bottom">
        <span>© {new Date().getFullYear()} {layout.copyright}</span>
        <span>Designed by <a href={layout.creditUrl} target="_blank" rel="noopener noreferrer">{layout.credit}</a></span>
      </div>
    </div>
  </footer>;

  return <footer className="site-footer"><div className="footer-cta"><div><span className="eyebrow eyebrow-light">LET’S MAKE HEAT CLEANER</span><h2>Make your next move<br />a lower-carbon one.</h2></div><Link to="/contact" className="button button-lime">Talk to our team <ArrowUpRight size={17} /></Link></div>
    <div className="footer-main"><div className="footer-brand"><Link to="/" className="brand brand-light"><span className="brand-mark">e<span>3</span></span><span className="brand-word">exergy<span>3</span></span></Link><p>Industrial heat, reimagined.<br />Clean energy, when you need it.</p></div>
      <div className="footer-column"><span>Explore</span><Link to="/solutions">Solutions</Link><Link to="/industries">Industries</Link><Link to="/projects">Projects</Link><Link to="/about">About us</Link></div>
      <div className="footer-column"><span>More</span><Link to="/careers">Careers</Link><Link to="/news">News & insights</Link><Link to="/contact">Contact</Link><a href="https://www.linkedin.com/company/exergy3/" target="_blank" rel="noreferrer">LinkedIn <Linkedin size={14} /></a></div>
      <div className="footer-contact"><span>Get in touch</span><a href="mailto:info@exergy3.com">info@exergy3.com <ArrowUpRight size={14} /></a><p>Edinburgh · Munich</p></div>
    </div><div className="footer-bottom"><span>© {new Date().getFullYear()} Exergy3. All rights reserved.</span><span>Built for a lower-carbon future.</span></div>
  </footer>;
}
