import { useState } from 'react';
import { ArrowUpRight, LoaderCircle } from 'lucide-react';
import { defaultContactDetails } from '../contactContent.js';

const API = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '');
const defaultOptions = ['Industrial heat solution', 'Partnership', 'Investment', 'Media', 'General enquiry'];

export default function ContactForm({ brand = 'Exergy3', enquiryOptions = defaultOptions, initialEnquiryType = '', fleetPhoto = null, labels = defaultContactDetails }) {
  const [state, setState] = useState({ loading: false, error: '', success: '' });
  const phoneLabel = (labels.formPhoneLabel || 'Phone number').replace(/\s*\(optional\)\s*$/i, '').trim() || 'Phone number';
  async function submit(event) {
    event.preventDefault(); setState({ loading: true, error: '', success: '' });
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (fleetPhoto !== null) data.fleetPhoto = fleetPhoto;
    data.consent = Boolean(form.elements.consent.checked);
    try {
      const response = await fetch(`${API}/api/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Please try again.');
      form.reset();
      setState({ loading: false, error: '', success: result.message });
    } catch (error) { setState({ loading: false, error: error.message === 'Failed to fetch' ? 'Could not reach the server. Start the backend and try again.' : error.message, success: '' }); }
  }
  return <form className="contact-form" onSubmit={submit}>
    <input type="hidden" name="enquiryWebsiteCheck" value="" />
    <div className="form-row"><label><span>{labels.firstNameLabel} <b>*</b></span><input name="firstName" autoComplete="given-name" required /></label><label><span>{labels.lastNameLabel} <b>*</b></span><input name="lastName" autoComplete="family-name" required /></label></div>
    <label><span>{labels.formEmailLabel} <b>*</b></span><input name="email" type="email" autoComplete="email" required /></label>
    <label><span>{phoneLabel} <b>*</b></span><input name="phone" type="tel" autoComplete="tel" maxLength={30} required /></label>
    <label><span>{labels.enquiryLabel}</span><select name="enquiryType" defaultValue={initialEnquiryType}><option value="" disabled>{labels.enquiryPlaceholder}</option>{enquiryOptions.map((option) => <option key={option}>{option}</option>)}</select></label>
    <label><span>{labels.messageLabel} <b>*</b></span><textarea name="message" rows="5" placeholder={labels.messagePlaceholder} required /></label>
    <label className="consent"><input type="checkbox" name="consent" required /><span>{labels === defaultContactDetails ? `I agree that ${brand} can use my details to respond to this enquiry.` : labels.consentLabel} <b>*</b></span></label>
    {state.error && <p className="form-message form-error" role="alert">{state.error}</p>}{state.success && <p className="form-message form-success" role="status">{state.success}</p>}
    <button type="submit" className="button button-dark" disabled={state.loading}>{state.loading ? <><LoaderCircle className="spin" size={17} /> Sending…</> : <>{labels.submitLabel} <ArrowUpRight size={17} /></>}</button>
  </form>;
}
