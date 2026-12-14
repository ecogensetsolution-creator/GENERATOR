import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, RefreshCw, Search } from 'lucide-react';
import AdminPages from './AdminPages.jsx';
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
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('pages');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const credentials = new TextEncoder().encode(email.trim().toLowerCase() + ':' + password);
  const authorization = 'Basic ' + btoa(String.fromCharCode(...credentials));

  async function loadInquiries(event) {
    event?.preventDefault();
    setShowPassword(false);
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${api}/api/admin/inquiries`, {
        headers: { Authorization: authorization },
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 401) {
        setInquiries(null);
        throw new Error('Incorrect admin email or password.');
      }
      if (!response.ok) throw new Error('The admin API is unavailable.');
      const result = await response.json();
      setInquiries(result.inquiries);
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

  function logout() {
    setEmail('');
    setPassword('');
    setInquiries(null);
    setQuery('');
    setTab('pages');
    setError('');
  }

  const search = query.trim().toLowerCase();
  const matches = inquiries?.filter(({ firstName, lastName, email, enquiryType, message }) =>
    `${firstName} ${lastName} ${email} ${enquiryType} ${message}`.toLowerCase().includes(search));

  return <main className="admin-page">
    <header className="admin-bar">
      <a href={onAdminDomain ? 'https://ecogensetsolution.com/' : '/'} className="admin-home"><ArrowLeft size={17} /> Eco Genset Solution</a>
      {inquiries && <nav className="admin-actions" aria-label="Admin sections">
        <button className="admin-secondary" type="button" aria-pressed={tab === 'pages'} onClick={() => setTab('pages')}>Pages</button>
        <button className="admin-secondary" type="button" aria-pressed={tab === 'inquiries'} onClick={() => setTab('inquiries')}>Enquiries</button>
        <button className="admin-secondary" type="button" onClick={logout} disabled={loading}>Log out</button>
      </nav>}
    </header>
    {inquiries === null ? <section className="admin-login">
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
    </section> : tab === 'pages' ? <AdminPages api={api} authorization={authorization} /> : <section className="admin-inquiries">
      <div className="admin-heading">
        <div><h1>Quote enquiries</h1><p>{inquiries.length} received</p></div>
        <button type="button" className="admin-secondary" onClick={loadInquiries} disabled={loading}><RefreshCw size={16} /> {loading ? 'Refreshing…' : 'Refresh'}</button>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <label className="admin-search"><Search size={18} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search enquiries" aria-label="Search enquiries" /></label>
      {matches.length ? <ul className="admin-results">{matches.map((inquiry) => <li key={inquiry.id}>
        <details>
          <summary><span><strong>{inquiry.firstName} {inquiry.lastName}</strong><span>{inquiry.enquiryType}</span></span><time dateTime={inquiry.receivedAt}>{formatter.format(new Date(inquiry.receivedAt))}</time></summary>
          <div className="admin-details"><a href={`mailto:${inquiry.email}`}>{inquiry.email}</a><p>{inquiry.message}</p></div>
        </details>
      </li>)}</ul> : <div className="admin-empty">{search ? 'No enquiries match your search.' : 'No quote enquiries yet.'}</div>}
    </section>}
  </main>;
}
