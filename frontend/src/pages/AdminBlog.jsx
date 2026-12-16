import { useEffect, useRef, useState } from 'react';
import BlogArticle from '../components/BlogArticle.jsx';
import { blogPhotoMaxBytes } from '../blogContent.js';
import { logoImageTypes } from '../siteLayout.js';

export default function AdminBlog({ api, embedded = false }) {
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [posts, setPosts] = useState(null);
  const [listError, setListError] = useState(false);
  const [body, setBody] = useState('');
  const [color, setColor] = useState('#126538');
  const [photo, setPhoto] = useState('');
  const [photoAlt, setPhotoAlt] = useState('');
  const [readingPhoto, setReadingPhoto] = useState(false);
  const article = useRef(null);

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

  function formatSelection(before, after) {
    const input = article.current;
    const { selectionStart: start, selectionEnd: end } = input;
    if (start === end) {
      setError('Select the article text you want to format.');
      input.focus();
      return;
    }
    if (body.length + before.length + after.length > input.maxLength) {
      setError('The article is too long to add more formatting.');
      return;
    }
    setError('');
    setBody(body.slice(0, start) + before + body.slice(start, end) + after + body.slice(end));
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + before.length, end + before.length);
    });
  }

  function selectPhoto(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (!logoImageTypes.includes(file.type) || !file.size || file.size > blogPhotoMaxBytes) {
      setError('Choose a PNG, JPG or WebP photo up to 640 KB.');
      return;
    }
    setError('');
    setReadingPhoto(true);
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result);
    reader.onerror = () => setError('Could not read the photo. Select it again.');
    reader.onloadend = () => setReadingPhoto(false);
    reader.readAsDataURL(file);
  }

  async function publish(event) {
    event.preventDefault();
    if (readingPhoto || saving) return;
    const form = event.currentTarget;
    setSaving(true);
    setStatus('');
    setError('');
    try {
      const response = await fetch(`${api}/api/admin/blog`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: new FormData(form).get('title'), body, formatted: true, photo, photoAlt }),
      });
      if (response.status === 401) throw new Error('Your session expired. Sign in again.');
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not publish the post.');
      setPosts((current) => [result, ...(current ?? []).filter((post) => post.id !== result.id)]);
      form.reset();
      setBody('');
      setPhoto('');
      setPhotoAlt('');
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
        <div className="admin-blog-toolbar" aria-label="Article formatting" role="group">
          <button className="admin-secondary" type="button" disabled={saving} onClick={() => formatSelection('**', '**')}>Bold</button>
          <label>Text color <input type="color" value={color} disabled={saving} onChange={(event) => setColor(event.target.value)} /></label>
          <button className="admin-secondary" type="button" disabled={saving} onClick={() => formatSelection(`[color=${color}]`, '[/color]')}>Apply color</button>
        </div>
        <label className="admin-field">Article
          <textarea ref={article} value={body} onChange={(event) => setBody(event.target.value)} maxLength={10000} required disabled={saving} />
        </label>
        <label className="admin-field">Upload article photo
          <input type="file" accept={logoImageTypes.join(',')} onChange={selectPhoto} disabled={saving || readingPhoto} />
          <small>PNG, JPG or WebP up to 640 KB.</small>
        </label>
        {photo && <>
          <label className="admin-field">Photo description
            <input value={photoAlt} onChange={(event) => setPhotoAlt(event.target.value)} maxLength={160} required disabled={saving} />
          </label>
          <button className="admin-secondary" type="button" disabled={saving || readingPhoto} onClick={() => { setPhoto(''); setPhotoAlt(''); }}>Remove photo</button>
        </>}
        {(body || photo) && <section className="admin-page-sections" aria-label="Article preview">
          <strong>Preview</strong>
          <BlogArticle body={body} formatted photoUrl={photo} photoAlt={photoAlt} />
        </section>}
        {error && <p className="admin-error" role="alert">{error}</p>}
        {status && <p role="status">{status}</p>}
        <button className="admin-primary" disabled={saving || readingPhoto}>{saving ? 'Publishing…' : 'Publish post'}</button>
      </form>
      <section className="admin-blog-published" aria-label="Published posts">
        <h3>Published posts</h3>
        {listError && <p role="status">Could not load the full list of published posts.</p>}
        {!listError && posts === null && <p role="status">Loading posts…</p>}
        {posts?.length === 0 && <p>No posts published yet.</p>}
        {posts?.map((post) => (
          <details key={post.id}><summary>{post.title}</summary>
            <BlogArticle {...post} photoUrl={post.photoAlt ? `${api}/api/blog?photo=${post.id}` : undefined} />
          </details>
        ))}
      </section>
    </section>
  );
}
