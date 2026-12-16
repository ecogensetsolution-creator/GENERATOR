import { useEffect, useState } from 'react';

export default function AdminBlog({ api, embedded = false }) {
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [posts, setPosts] = useState(null);
  const [listError, setListError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${api}/api/blog`, { signal: controller.signal, cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error('Could not load posts.');
        return response.json();
      })
      .then(({ posts: published }) => {
        if (controller.signal.aborted) return;
        setPosts((current) => [...new Map([...published, ...(current ?? [])].map((post) => [post.id, post])).values()]
          .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)));
      })
      .catch(() => {
        if (!controller.signal.aborted) setListError(true);
      });
    return () => controller.abort();
  }, [api]);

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
      setPosts((current) => [result, ...(current ?? []).filter((post) => post.id !== result.id)]);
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
  const Heading = embedded ? 'h2' : 'h1';

  return (
    <section className={embedded ? 'admin-blog-embedded' : 'admin-inquiries'}>
      <div className="admin-heading">
        <Heading>Blog posts</Heading>
        <a className="admin-secondary" href={blogUrl} target="_blank" rel="noreferrer">View blog</a>
      </div>
      <form className="admin-editor" onSubmit={publish}>
        <label className="admin-field">Title <input name="title" maxLength={120} required /></label>
        <label className="admin-field">Article <textarea name="body" maxLength={10000} required /></label>
        {error && <p className="admin-error" role="alert">{error}</p>}
        {status && <p role="status">{status}</p>}
        <button className="admin-primary" disabled={saving}>{saving ? 'Publishing…' : 'Publish post'}</button>
      </form>
      <section className="admin-blog-published" aria-label="Published posts">
        <h3>Published posts</h3>
        {listError && <p role="status">Could not load the full list of published posts.</p>}
        {!listError && posts === null && <p role="status">Loading posts…</p>}
        {posts?.length === 0 && <p>No posts published yet.</p>}
        {posts?.map(({ id, title, body }) => (
          <details key={id}><summary>{title}</summary><p>{body}</p></details>
        ))}
      </section>
    </section>
  );
}
