import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const links = [['Home', '/'], ['Solutions', '/solutions'], ['Industries', '/industries'], ['Projects', '/projects']];
const moreLinks = [['About Exergy3', '/about'], ['Careers', '/careers'], ['Contact', '/contact'], ['Latest News & Insights', '/news']];
const generatorLinks = [['Home', '/'], ['About Us', '/about'], ['Services', '/services'], ['Blog', '/blog'], ['Contact Us', '/contact']];

export default function Header({ isGenset = false, solid = false }) {
  const { pathname } = useLocation();
  const currentPath = pathname.toLowerCase().replace(/\/$/, '') || '/';
  const activeGensetPath = currentPath === '/generator-quote' ? '/contact' : currentPath;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  function renderLinks(inMenu = false) {
    const baseClass = inMenu ? 'header-menu-link' : 'nav-link';
    const items = isGenset ? generatorLinks : inMenu ? moreLinks : links;
    return items.map(([label, url]) => {
      if (isGenset) {
        const active = url === activeGensetPath;
        return <Link key={url} to={url} onClick={() => setOpen(false)} className={`${baseClass}${active ? ' active' : ''}`}
          aria-current={active ? 'page' : undefined}>{label}{inMenu && <ArrowUpRight size={15} />}</Link>;
      }
      return <NavLink key={url} to={url} end={url === '/'} onClick={() => setOpen(false)}
        className={({ isActive }) => `${baseClass}${isActive ? ' active' : ''}`}>{label}{inMenu && <ArrowUpRight size={15} />}</NavLink>;
    });
  }

  return <header className={`site-header image-header${isGenset ? ' genset-header' : ''}${currentPath === '/' ? ' home-header' : ''}${scrolled || solid ? ' is-scrolled' : ''}`}><div className="header-inner">
    <Link to="/" className="brand image-brand" aria-label={isGenset ? 'Eco Genset Solution home' : 'Exergy3 home'}><span className="brand-word">{isGenset ? <img className="genset-logo" src="/images/eco-genset-logo.png" alt="" width="130" height="54" /> : <>EXERGY<span>3</span></>}</span></Link>
    <nav className="main-nav" aria-label="Main navigation">
      {renderLinks()}
    </nav>
    <div className="header-actions"><Link to={isGenset ? '/generator-quote' : '/contact'} onClick={() => setOpen(false)} className="button header-cta">{isGenset ? 'Get a quote' : 'Contact Us'} <span className="contact-dot" /></Link>
      <button className="menu-trigger" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={23}/> : <Menu size={24}/>}</button>
    </div>
    {open && <nav className="header-menu" aria-label="More pages">{renderLinks(true)}</nav>}
  </div></header>;
}
