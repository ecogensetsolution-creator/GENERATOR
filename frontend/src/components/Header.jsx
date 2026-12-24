import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const links = [['Home', '/'], ['Solutions', '/solutions'], ['Industries', '/industries'], ['Projects', '/projects']];
const moreLinks = [['About Exergy3', '/about'], ['Careers', '/careers'], ['Contact', '/contact'], ['Latest News & Insights', '/news']];

export default function Header({ isGenset = false, layout, menu }) {
  const { pathname } = useLocation();
  const currentPath = pathname.toLowerCase().replace(/\/$/, '') || '/';
  const activeGensetPath = currentPath.startsWith('/blog/') ? '/blog' : currentPath === '/generator-quote' ? '/contact' : currentPath;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (isGenset) return;
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isGenset]);
  function renderLinks(inMenu = false) {
    const baseClass = inMenu ? 'header-menu-link' : 'nav-link';
    const items = isGenset ? menu : inMenu ? moreLinks : links;
    return items.map(([label, url]) => {
      if (isGenset) {
        const active = url === activeGensetPath;
        return <Link key={url} to={url} onClick={() => setOpen(false)} className={`${baseClass}${active ? ' active' : ''}`}
          aria-current={active ? (currentPath === url ? 'page' : 'location') : undefined}>{label}{inMenu && <ArrowUpRight size={15} />}</Link>;
      }
      return <NavLink key={url} to={url} end={url === '/'} onClick={() => setOpen(false)}
        className={({ isActive }) => `${baseClass}${isActive ? ' active' : ''}`}>{label}{inMenu && <ArrowUpRight size={15} />}</NavLink>;
    });
  }

  return <header className={`site-header image-header${isGenset ? ' genset-header' : ''}${isGenset || scrolled ? ' is-scrolled' : ''}`}><div className="header-inner">
    <Link to="/" className="brand image-brand" aria-label={isGenset ? layout.logoLabel : 'Exergy3 home'}><span className="brand-word">{isGenset ? <img className="genset-logo" src={layout.logoImage || layout.logo} alt="" width="130" height="54" /> : <>EXERGY<span>3</span></>}</span></Link>
    <nav className="main-nav" aria-label="Main navigation">
      {renderLinks()}
    </nav>
    <div className="header-actions">{isGenset && <span className="header-gst" title="Goods and Services Tax registration number">GSTIN: {layout.gst}</span>}<Link to={isGenset ? '/generator-quote' : '/contact'} onClick={() => setOpen(false)} className="button header-cta">{isGenset ? layout.quote : 'Contact Us'} <span className="contact-dot" /></Link>
      <button className="menu-trigger" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={23}/> : <Menu size={24}/>}</button>
    </div>
    {open && <nav className="header-menu" aria-label="More pages">{isGenset && <div className="header-menu-gst">GSTIN: {layout.gst}</div>}{renderLinks(true)}</nav>}
  </div></header>;
}
