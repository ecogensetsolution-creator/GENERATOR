import { rentalNumbers } from './businessContact.js';

export const logoMaxBytes = 256 * 1024;
export const logoImageTypes = ['image/png', 'image/jpeg', 'image/webp'];

export const siteMenu = [
  ['home', 'Home', '/'],
  ['about', 'About Us', '/about'],
  ['services', 'Services', '/services'],
  ['blog', 'Blog', '/blog'],
  ['contact', 'Contact Us', '/contact'],
];

export const layoutFields = {
  header: {
    logo: ['Logo image URL', '/images/eco-genset-logo.png'],
    logoLabel: ['Logo link label', 'Eco Genset Solution home'],
    quote: ['Quote button text', 'Get a quote'],
    ...Object.fromEntries(siteMenu.map(([key, label]) => [key, [`Menu label for ${label}`, label]])),
  },
  footer: {
    logo: ['Logo image URL', '/images/eco-genset-logo.png'],
    description: ['Business description', 'CPCB IV diesel generator rentals from 10 to 750 kVA.'],
    location: ['Location', 'Daria, Chandigarh, India'],
    gst: ['GST number', '04CQNPK7681Q1ZV'],
    navigation: ['Navigation heading', 'Explore'],
    enquiries: ['Enquiries heading', 'Rental enquiries'],
    phone: ['Phone number', rentalNumbers[0]],
    quote: ['Quote button text', 'Get a quote'],
    copyright: ['Copyright name', 'Eco Genset Solution'],
    credit: ['Designer credit', 'WebXCapital'],
    creditUrl: ['Designer website URL', 'https://webxcapital.com/'],
  },
};

export function layoutContent(name, saved) {
  const defaults = Object.fromEntries(Object.entries(layoutFields[name]).map(([key, [, value]]) => [key, value]));
  const content = { ...defaults, ...saved };
  if (name === 'footer' && content.description === 'Diesel generator rentals from 10 to 500 kVA.') {
    content.description = defaults.description;
  }
  return content;
}
