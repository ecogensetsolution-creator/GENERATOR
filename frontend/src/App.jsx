import { Routes, Route, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { rentalNumbers } from './businessContact.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import PageMotion from './components/PageMotion.jsx';
import Home from './pages/Home.jsx';
import Solutions from './pages/Solutions.jsx';
import Industries from './pages/Industries.jsx';
import Projects from './pages/Projects.jsx';
import Careers from './pages/Careers.jsx';
import Contact from './pages/Contact.jsx';
import News from './pages/News.jsx';
import Admin from './pages/Admin.jsx';
import ContentPage from './pages/ContentPage.jsx';
import { BlogArticlePage } from './pages/BlogArticles.jsx';
import { pages, usePageContent } from './pageContent.js';
import { layoutContent, siteMenu } from './siteLayout.js';
import './styles/layout.css';

const rentalMessage = 'Hi, I’d like to rent a generator. Could you please share the available options and pricing?';

function PublishedSections({ name }) {
  const { sections = [] } = usePageContent(name);
  if (!sections.length) return null;
  return <div className="section-wrap published-page-sections">
    {sections.map(({ heading, body }, index) => (
      <section key={index}><h2>{heading}</h2><p>{body}</p></section>
    ))}
  </div>;
}

function NotFound() { return <main className="not-found"><span className="eyebrow">404 — PAGE NOT FOUND</span><h1>Looks like we lost our energy.</h1><a className="button button-dark" href="/">Back to home ↗</a></main>; }

export default function App() {
  const { pathname } = useLocation();
  if (window.location.hostname === 'admin.ecogensetsolution.com') return <Admin />;
  if (/^\/admin\/?$/i.test(pathname)) return <Admin />;
  return <PublicSite pathname={pathname} />;
}

function PublicSite({ pathname }) {
  const header = layoutContent('header', usePageContent('header').layout);
  const footer = layoutContent('footer', usePageContent('footer').layout);
  const menu = siteMenu.map(([key, , path]) => [header[key], path]);
  const pagePath = pathname.replace(/\/$/, '') || '/';
  const pageName = Object.keys(pages).find((name) => pages[name].url === pagePath);
  const isBlogArticle = /^\/blog\/[^/]+$/i.test(pagePath);
  const isGenset = isBlogArticle || ['/', '/about', '/blog', '/contact', '/generator-quote', '/services'].includes(pagePath);
  return <><PageMotion /><Header isGenset={isGenset} layout={header} menu={menu} solid={isBlogArticle || /^\/(contact|generator-quote)\/?$/i.test(pathname)} /><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/about" element={<ContentPage name="about" />} />
    <Route path="/blog" element={<ContentPage name="blog" />} />
    <Route path="/blog/:id" element={<BlogArticlePage />} />
    <Route path="/services" element={<ContentPage name="services" />} />
    <Route path="/generator-quote" element={<Contact isGenset isQuote />} />
    <Route path="/solutions" element={<Solutions />} />
    <Route path="/industries" element={<Industries />} />
    <Route path="/projects" element={<Projects />} />
    <Route path="/projects/:slug" element={<Projects />} />
    <Route path="/careers" element={<Careers />} />
    <Route path="/contact" element={<Contact isGenset />} />
    <Route path="/news" element={<News />} />
    <Route path="*" element={<NotFound />} />
  </Routes>{pageName && <PublishedSections name={pageName} />}<Footer isGenset={isGenset} layout={footer} menu={menu} />
    {isGenset && <a className="button whatsapp-button" href={`https://wa.me/${rentalNumbers[0].replace(/\D/g, '')}?text=${encodeURIComponent(rentalMessage)}`}
      target="_blank" rel="noopener noreferrer" aria-label={`Chat on WhatsApp at ${rentalNumbers[0]}`}>
      <MessageCircle size={23} aria-hidden="true" /><span>WhatsApp</span>
    </a>}
  </>;
}
