import { useState } from 'react';
import { ArrowUpRight, LoaderCircle } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '');
const defaultOptions = ['Industrial heat solution', 'Partnership', 'Investment', 'Media', 'General enquiry'];

export default function ContactForm({ brand = 'Exergy3', enquiryOptions = defaultOptions, enquiryType, onEnquiryTypeChange, requireEnquiryType = false }) {
  const [state, setState] = useState({ loading: false, error: '', success: '' });
  async function submit(event) {
    event.preventDefault(); setState({ loading: true, error: '', success: '' });
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    data.consent = Boolean(form.elements.consent.checked);
    try {
      const response = await fetch(`${API}/api/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Please try again.');
      form.reset();
      onEnquiryTypeChange?.('');
      setState({ loading: false, error: '', success: result.message });
    } catch (error) { setState({ loading: false, error: error.message === 'Failed to fetch' ? 'Could not reach the server. Start the backend and try again.' : error.message, success: '' }); }
  }
  return <form className="contact-form" onSubmit={submit}>
    <input className="honeypot" name="company" tabIndex="-1" autoComplete="off" aria-hidden="true" />
    <div className="form-row"><label><span>First name <b>*</b></span><input name="firstName" autoComplete="given-name" required /></label><label><span>Last name <b>*</b></span><input name="lastName" autoComplete="family-name" required /></label></div>
    <label><span>Email address <b>*</b></span><input name="email" type="email" autoComplete="email" required /></label>
    <label><span>{requireEnquiryType ? <>Product <b>*</b></> : 'Type of enquiry'}</span><select name="enquiryType" required={requireEnquiryType} value={enquiryType} defaultValue={enquiryType === undefined ? '' : undefined} onChange={(event) => onEnquiryTypeChange?.(event.target.value)}><option value="" disabled>{requireEnquiryType ? 'Select a product' : 'Select an enquiry'}</option>{enquiryOptions.map((option) => <option key={option}>{option}</option>)}</select></label>
    <label><span>How can we help? <b>*</b></span><textarea name="message" rows="5" placeholder="Tell us a little about your project..." required /></label>
    <label className="consent"><input type="checkbox" name="consent" required /><span>I agree that {brand} can use my details to respond to this enquiry. <b>*</b></span></label>
    {state.error && <p className="form-message form-error" role="alert">{state.error}</p>}{state.success && <p className="form-message form-success" role="status">{state.success}</p>}
    <button type="submit" className="button button-dark" disabled={state.loading}>{state.loading ? <><LoaderCircle className="spin" size={17} /> Sending…</> : <>Send enquiry <ArrowUpRight size={17} /></>}</button>
  </form>;
}
