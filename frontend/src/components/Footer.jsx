import { ArrowUpRight, Linkedin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { rentalNumbers } from '../businessContact.js';

export default function Footer({ isGenset = false }) {
  if (isGenset) return <footer className="genset-footer">
    <div className="genset-footer-inner">
      <div className="genset-footer-main">
        <div className="genset-footer-brand">
          <Link to="/" className="genset-footer-logo"><img className="genset-logo" src="/images/eco-genset-logo.png" alt="Eco Genset Solution home" width="150" height="62" /></Link>
          <p>Diesel generator rentals from 10 to 500 kVA.</p>
          <p>Daria, Chandigarh, India</p>
        </div>
        <nav aria-labelledby="genset-footer-navigation">
          <h2 id="genset-footer-navigation">Explore</h2>
          <Link to="/">Home</Link>
          <Link to="/about">About Us</Link>
          <Link to="/services">Services</Link>
          <Link to="/blog">Blog</Link>
          <Link to="/contact">Contact Us</Link>
        </nav>
        <div className="genset-footer-contact">
          <h2>Rental enquiries</h2>
          <a href={`tel:${rentalNumbers[0].replace(/\s/g, '')}`} className="genset-footer-phone">
            <Phone size={16} aria-hidden="true" /> {rentalNumbers[0]}
          </a>
          <Link to="/generator-quote" className="genset-footer-quote">Get a quote <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
      <div className="genset-footer-bottom">
        <span>© {new Date().getFullYear()} Eco Genset Solution</span>
        <span>Designed by <a href="https://webxcapital.com/" target="_blank" rel="noopener noreferrer">WebXCapital</a></span>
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
