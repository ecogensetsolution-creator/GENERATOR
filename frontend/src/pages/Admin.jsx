import { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, FileText, Inbox, LockKeyhole, LogOut, PanelBottom, PanelTop, RefreshCw, Search } from 'lucide-react';
import AdminPages from './AdminPages.jsx';
import { fleetPhotoPath } from '../businessContact.js';
import { pages, usePageContent } from '../pageContent.js';
import { layoutContent, siteMenu } from '../siteLayout.js';
import './Admin.css';

const onAdminDomain = window.location.hostname === 'admin.ecogensetsolution.com';
const api = onAdminDomain ? '' : import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '');
const formatter = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata',
});

export default function Admin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [inquiries, setInquiries] = useState(null);
  const [missingEmailSettings, setMissingEmailSettings] = useState([]);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('home');
  const [publishedHeader, setPublishedHeader] = useState(null);
  const savedHeader = usePageContent('header');
  const headerLayout = layoutContent('header', publishedHeader ?? savedHeader.layout);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function restoreSession() {
      try {
        const response = await fetch(`${api}/api/admin/inquiries`, {
          credentials: 'include',
          cache: 'no-store',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
        });
        if (response.ok) {
          const result = await response.json();
          if (!controller.signal.aborted) {
            setInquiries(result.inquiries);
            setMissingEmailSettings(result.missingEmailSettings ?? []);
          }
        }
      } catch {
        // The sign-in form remains available if the session cannot be restored.
      } finally {
        if (!controller.signal.aborted) setCheckingSession(false);
      }
    }
    restoreSession();
    return () => controller.abort();
  }, []);

  async function loadInquiries(event) {
    event?.preventDefault();
    setShowPassword(false);
    setLoading(true);
    setError('');
    try {
      const headers = {};
      if (inquiries === null) {
        const credentials = new TextEncoder().encode(email.trim().toLowerCase() + ':' + password);
        headers.Authorization = 'Basic ' + btoa(String.fromCharCode(...credentials));
      }
      const response = await fetch(`${api}/api/admin/inquiries`, {
        headers,
        credentials: 'include',
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 401) {
        setInquiries(null);
        throw new Error(inquiries === null ? 'Incorrect admin email or password.' : 'Your session expired. Sign in again.');
      }
      if (!response.ok) throw new Error('The admin API is unavailable.');
      const result = await response.json();
      setInquiries(result.inquiries);
      setMissingEmailSettings(result.missingEmailSettings ?? []);
      setPassword('');
    } catch (failure) {
      if (failure.name === 'TimeoutError') {
        setError('Sign-in timed out. Please try again.');
      } else {
        setError(failure.message === 'Failed to fetch' ? 'Could not connect to the admin API.' : failure.message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${api}/api/admin/logout`, {
        method: 'POST',
        credentials: 'include',
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok && response.status !== 401) throw new Error();
      setEmail('');
      setPassword('');
      setInquiries(null);
      setMissingEmailSettings([]);
      setQuery('');
      setTab('home');
    } catch {
      setError('Could not log out. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const search = query.trim().toLowerCase();
  const matches = inquiries?.filter(({ firstName, lastName, email, phone = '', enquiryType, message }) =>
    `${firstName} ${lastName} ${email} ${phone} ${enquiryType} ${message}`.toLowerCase().includes(search));

  const home = <a href={onAdminDomain ? 'https://ecogensetsolution.com/' : '/'} className="admin-home"><ArrowLeft size={17} aria-hidden="true" /> Eco Genset Solution</a>;

  return <main className={inquiries === null ? 'admin-page' : 'admin-page admin-dashboard'}>
    {inquiries === null ? <header className="admin-bar">{home}</header> : <aside className="admin-sidebar">
      {home}
      <nav className="admin-actions" aria-label="Admin sections">
        <div className="admin-nav-group" role="group" aria-labelledby="admin-pages-nav-label">
          <span id="admin-pages-nav-label">Website pages</span>
          {siteMenu.map(([name]) => (
            <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}>
              <FileText size={18} aria-hidden="true" /> {headerLayout[name]}
            </button>
          ))}
        </div>
        <div className="admin-nav-group admin-layout-nav" role="group" aria-labelledby="admin-layout-nav-label">
          <span id="admin-layout-nav-label">Site layout</span>
          <button type="button" aria-pressed={tab === 'header'} onClick={() => setTab('header')}><PanelTop size={18} aria-hidden="true" /> Header</button>
          <button type="button" aria-pressed={tab === 'footer'} onClick={() => setTab('footer')}><PanelBottom size={18} aria-hidden="true" /> Footer</button>
        </div>
        <button type="button" aria-pressed={tab === 'inquiries'} onClick={() => setTab('inquiries')}><Inbox size={18} aria-hidden="true" /> Enquiries</button>
      </nav>
      <button className="admin-logout" type="button" onClick={logout} disabled={loading}><LogOut size={18} aria-hidden="true" /> Log out</button>
    </aside>}
    {checkingSession ? <section className="admin-login" role="status">Checking sign-in…</section> : inquiries === null ? <section className="admin-login">
      <LockKeyhole size={29} />
      <h1>Admin sign in</h1>
      <form onSubmit={loadInquiries}>
        <label htmlFor="admin-email">Admin email</label>
        <input id="admin-email" type="email" autoComplete="username" maxLength={254} required value={email} onChange={(event) => setEmail(event.target.value)} />
        <label htmlFor="admin-password">Admin password</label>
        <div className="admin-password-field">
          <input id="admin-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" maxLength={1024} required value={password} onChange={(event) => setPassword(event.target.value)} />
          <button type="button" aria-controls="admin-password" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)}>
            {showPassword ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
          </button>
        </div>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button className="admin-primary" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </section> : pages[tab] || tab === 'header' || tab === 'footer'
      ? <AdminPages key={tab} name={tab} api={api} sessionError={error} onPageSelect={setTab} onHeaderPublished={setPublishedHeader} />
      : <section className="admin-inquiries">
      <div className="admin-heading">
        <div><h1>Quote enquiries</h1><p>{inquiries.length} received</p></div>
        <button type="button" className="admin-secondary" onClick={loadInquiries} disabled={loading}><RefreshCw size={16} /> {loading ? 'Refreshing…' : 'Refresh'}</button>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {missingEmailSettings.length > 0 && <p className="admin-error" role="status">Email notifications are off. Missing settings: {missingEmailSettings.join(', ')}.</p>}
      <label className="admin-search"><Search size={18} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search enquiries" aria-label="Search enquiries" /></label>
      {matches.length ? (
        <div className="admin-table-scroll" role="region" aria-label="Quote enquiries table" tabIndex={0}>
          <table className="admin-enquiry-table" aria-label="Quote enquiries">
            <thead><tr>
              <th scope="col">Name</th><th scope="col">Email</th><th scope="col">Phone</th><th scope="col">Product</th>
              <th scope="col">Message</th><th scope="col">Photo</th><th scope="col">Received</th>
            </tr></thead>
            <tbody>{matches.map((inquiry) => (
              <tr key={inquiry.id}>
                <th scope="row">{inquiry.firstName} {inquiry.lastName}</th>
                <td><a href={`mailto:${inquiry.email}`}>{inquiry.email}</a></td>
                <td>{inquiry.phone ? <a href={`tel:${inquiry.phone.replace(/[^\d+]/g, '')}`}>{inquiry.phone}</a> : '—'}</td>
                <td>{inquiry.enquiryType}</td>
                <td className="admin-enquiry-message">{inquiry.message}</td>
                <td>{inquiry.fleetPhoto ? (
                  <a className="admin-fleet-photo" href={fleetPhotoPath(inquiry.fleetPhoto)} target="_blank" rel="noreferrer">
                    <img src={fleetPhotoPath(inquiry.fleetPhoto)} alt="" loading="lazy" />
                    Photo {inquiry.fleetPhoto}
                  </a>
                ) : '—'}</td>
                <td><time dateTime={inquiry.receivedAt}>{formatter.format(new Date(inquiry.receivedAt))}</time></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <div className="admin-empty">{search ? 'No enquiries match your search.' : 'No quote enquiries yet.'}</div>}
    </section>}
  </main>;
}
