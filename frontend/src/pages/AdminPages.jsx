import { useEffect, useState } from 'react';
import { pages } from '../pageContent.js';

const fields = [['heading', 'Heading', 100], ['subtitle', 'Subtitle', 120], ['body', 'Page text', 5000]];

export default function AdminPages({ api, sessionError }) {
  const [name, setName] = useState('home');
  const [draft, setDraft] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${api}/api/pages/${name}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Could not load this page.');
        return response.json();
      })
      .then((content) => setDraft(content ?? pages[name]))
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, [api, name]);

  function selectPage(event) {
    setName(event.target.value);
    setDraft(null);
    setError('');
    setStatus('');
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setStatus('');
    setError('');
    try {
      const response = await fetch(`${api}/api/admin/pages/${name}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || 'Could not save this page.');
      }
      setDraft(await response.json());
      setStatus('Page published.');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  return <section className="admin-inquiries">
    <div className="admin-heading"><h1>Website pages</h1><a className="admin-secondary" href={pages[name].url} target="_blank" rel="noreferrer">View page</a></div>
    <form className="admin-editor" onSubmit={save}>
      <label htmlFor="edit-page">Page</label>
      <select id="edit-page" value={name} onChange={selectPage} disabled={saving}>
        {Object.entries(pages).map(([key, page]) => <option key={key} value={key}>{page.label}</option>)}
      </select>
      {draft && fields.map(([key, label, limit]) => {
        const Field = key === 'body' ? 'textarea' : 'input';
        return <div className="admin-field" key={key}>
          <label htmlFor={`edit-${key}`}>{label}</label>
          <Field id={`edit-${key}`} required maxLength={limit} value={draft[key]} disabled={saving} onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} />
        </div>;
      })}
      {draft && name === 'contact' && <div className="admin-field">
        <label htmlFor="edit-business-email">Public business email</label>
        <input id="edit-business-email" type="email" maxLength={254} value={draft.businessEmail ?? ''}
          disabled={saving} onChange={(event) => setDraft({ ...draft, businessEmail: event.target.value })} />
      </div>}
      {(error || sessionError) && <p className="admin-error" role="alert">{error || sessionError}</p>}
      {status && <p role="status">{status}</p>}
      <button className="admin-primary" disabled={!draft || saving}>{saving ? 'Publishing…' : 'Publish changes'}</button>
    </form>
  </section>;
}
