import { rentalNumbers } from './businessContact.js';

export const rentalOptions = ['Diesel Generator Rental', 'Electric Power Generators', 'Portable Generators', 'Solar Generators'];

export const contactFields = {
  detailsHeading: ['Business details heading', 'Business details'],
  rentalLabel: ['Phone section label', 'Rental enquiries'],
  phonePrimary: ['Primary rental phone', rentalNumbers[0]],
  phoneSecondary: ['Secondary rental phone', rentalNumbers[1]],
  phoneAlternative: ['Alternative rental phone', '+91 99889 39019'],
  emailGmail: ['Public Gmail address', 'ecogensetsolution@gmail.com'],
  emailYahoo: ['Public Yahoo address', 'ecogensetsolution@yahoo.com'],
  emailLabel: ['Email section label', 'Email'],
  addressLabel: ['Address section label', 'Office address'],
  officeAddress: ['Office address', '0330/H, Railway Station Road, near Government School, Daria, Chandigarh 160101'],
  directionsLabel: ['Directions link text', 'Get directions'],
  firstNameLabel: ['First name label', 'First name'],
  lastNameLabel: ['Last name label', 'Last name'],
  formEmailLabel: ['Form email label', 'Email address'],
  formPhoneLabel: ['Form phone label', 'Phone number (optional)'],
  enquiryLabel: ['Enquiry type label', 'Type of enquiry'],
  enquiryPlaceholder: ['Enquiry type placeholder', 'Select an enquiry'],
  enquiryOptions: ['Enquiry options, one per line', rentalOptions.join('\n')],
  messageLabel: ['Message label', 'How can we help?'],
  messagePlaceholder: ['Message placeholder', 'Tell us a little about your project...'],
  consentLabel: ['Consent text', 'I agree that Eco Genset Solution can use my details to respond to this enquiry.'],
  submitLabel: ['Submit button text', 'Send enquiry'],
};

export const defaultContactDetails = Object.fromEntries(
  Object.entries(contactFields).map(([key, [, value]]) => [key, value]),
);

export function publicContactEmails(contact, details) {
  const seen = new Set();
  return [contact.businessEmail, details.emailGmail, details.emailYahoo].filter((email) => {
    if (!email || seen.has(email.toLowerCase())) return false;
    seen.add(email.toLowerCase());
    return true;
  });
}
