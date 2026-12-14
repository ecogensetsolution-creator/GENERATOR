import { useEffect, useState } from 'react';

export const pageApi = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '');

export const pages = {
  home: { label: 'Home Page', url: '/', heading: 'Reliable Power with', subtitle: 'Eco Genset Solution', body: 'Eco Genset Solution offers diesel generator rentals from 10 to 500 kVA for projects and events.' },
  about: { label: 'About Us', url: '/about', heading: 'About us', subtitle: 'Eco Genset Solution', body: 'Based in Daria, Chandigarh, Eco Genset Solution provides generator rentals and power options for construction, industry, events and productions.' },
  blog: { label: 'Blog Page', url: '/blog', heading: 'Generator blog', subtitle: 'Planning your power needs', body: 'Before requesting a quote, list the equipment you need to run, your site location and your required dates. These details help us discuss a suitable generator for your project.' },
  contact: { label: 'Contact Us', url: '/contact', heading: 'Contact us', subtitle: 'Request a quote', body: 'For generator rental availability and pricing, call us or send your project details below.' },
  services: { label: 'All Services', url: '/services', heading: 'Generator services', subtitle: 'Rentals and power options', body: 'Explore our generator categories and tell us what you need to power.' },
};

export function usePageContent(name) {
  const [saved, setSaved] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${pageApi}/api/pages/${name}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((content) => setSaved({ name, content }))
      .catch(() => {});
    return () => controller.abort();
  }, [name]);
  return (saved?.name === name && saved.content) || pages[name];
}
