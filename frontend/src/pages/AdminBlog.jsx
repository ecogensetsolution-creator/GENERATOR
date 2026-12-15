import { useState } from 'react';

export default function AdminBlog({ api }) {
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  async function publish(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setStatus('');
    setError('');
    try {
      const response = await fetch(`${api}/api/admin/blog`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (response.status === 401) throw new Error('Your session expired. Sign in again.');
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not publish the post.');
      form.reset();
      setStatus(`Published “${result.title}”.`);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  const blogUrl = window.location.hostname === 'admin.ecogensetsolution.com'
    ? 'https://ecogensetsolution.com/blog'
    : '/blog';

  return (
    <section className="admin-inquiries">
      <div className="admin-heading">
        <h1>Blog posts</h1>
        <a className="admin-secondary" href={blogUrl} target="_blank" rel="noreferrer">View blog</a>
      </div>
      <form className="admin-editor" onSubmit={publish}>
        <label className="admin-field">Title <input name="title" maxLength={120} required /></label>
        <label className="admin-field">Article <textarea name="body" maxLength={10000} required /></label>
        {error && <p className="admin-error" role="alert">{error}</p>}
        {status && <p role="status">{status}</p>}
        <button className="admin-primary" disabled={saving}>{saving ? 'Publishing…' : 'Publish post'}</button>
      </form>
    </section>
  );
}
