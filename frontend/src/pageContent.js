import { useEffect, useState } from 'react';

export const pageApi = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '');

export const pages = {
  home: { label: 'Home Page', url: '/', heading: 'Reliable Power with', subtitle: 'Eco Genset Solution', body: 'Eco Genset Solution offers diesel generator rentals from 10 to 750 kVA for projects and events.' },
  about: { label: 'About Us', url: '/about', heading: 'About us', subtitle: 'Eco Genset Solution', body: 'Based in Daria, Chandigarh, Eco Genset Solution provides generator rentals and power options for construction, industry, events and productions.' },
  blog: { label: 'Blog Page', url: '/blog', heading: 'Generator blog', subtitle: 'Planning your power needs', body: 'Before requesting a quote, list the equipment you need to run, your site location and your required dates. These details help us discuss a suitable generator for your project.' },
  contact: { label: 'Contact Us', url: '/contact', heading: 'Contact us', subtitle: 'Request a quote', body: 'For generator rental availability and pricing, call us or send your project details below.' },
  services: { label: 'All Services', url: '/services', heading: 'Generator services', subtitle: 'Rentals and power options', body: 'Explore our generator categories and tell us what you need to power. CPCB IV gensets are available from 10 kVA to 750 kVA.' },
  quote: { label: 'Generator Quote', url: '/generator-quote', heading: 'Contact us', subtitle: 'Request a quote', body: 'For generator rental availability and pricing, call us or send your project details below.' },
  solutions: { label: 'Solutions', url: '/solutions', heading: 'Industrial heat,', subtitle: 'without the carbon.', body: 'Store low-cost renewable electricity as high-temperature heat. Use it when your process needs it.' },
  industries: { label: 'Industries', url: '/industries', heading: 'Heat for the', subtitle: 'world we need.', body: 'One flexible technology. A growing range of industries ready to move beyond fossil-fuel heat.' },
  projects: { label: 'Projects', url: '/projects', heading: 'Progress you', subtitle: 'can see.', body: 'Explore the projects bringing thermal energy storage into the real world.' },
  annandale: { label: 'Annandale Project', url: '/projects/annandale-distillery', heading: 'Annandale', subtitle: 'Distillery.', body: 'Bringing clean, reliable heat to a historic Scottish distillery.' },
  careers: { label: 'Careers', url: '/careers', heading: 'Put your work', subtitle: 'towards a better world.', body: 'Join a growing team building a practical path to cleaner industrial energy.' },
  news: { label: 'News', url: '/news', heading: 'News &', subtitle: 'perspectives.', body: 'Updates from our team, projects and the changing world of industrial energy.' },
};

function upgradeLegacyPageContent(name, content, fallback) {
  const upgraded = { ...content };
  const legacyBodies = {
    home: 'Eco Genset Solution offers diesel generator rentals from 10 to 500 kVA for projects and events.',
    services: 'Explore our generator categories and tell us what you need to power.',
  };
  if (legacyBodies[name] && upgraded.body === legacyBodies[name]) upgraded.body = fallback.body;
  return upgraded;
}

export function usePageContent(name, fallback = pages[name]) {
  const [saved, setSaved] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${pageApi}/api/pages/${name}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((content) => setSaved({ name, content }))
      .catch(() => {});
    return () => controller.abort();
  }, [name]);
  const savedContent = saved?.name === name ? saved.content : null;
  return { ...fallback, ...upgradeLegacyPageContent(name, savedContent ?? {}, fallback) };
}
