import { useEffect, useRef, useState } from 'react';
import { FileText, Pencil, Trash2 } from 'lucide-react';
import BlogArticle from '../components/BlogArticle.jsx';
import { blogPhotoMaxBytes, blogPhotoUrl } from '../blogContent.js';
import { logoImageTypes } from '../siteLayout.js';

const publishedDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

export default function AdminBlog({ api }) {
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [posts, setPosts] = useState(null);
  const [listError, setListError] = useState(false);
  const [body, setBody] = useState('');
  const [title, setTitle] = useState('');
  const [formatted, setFormatted] = useState(true);
  const [editing, setEditing] = useState(null);
  const [color, setColor] = useState('#126538');
  const [photo, setPhoto] = useState('');
  const [photoAlt, setPhotoAlt] = useState('');
  const [readingPhoto, setReadingPhoto] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleteStatus, setDeleteStatus] = useState('');
  const article = useRef(null);
  const titleInput = useRef(null);
  const photoPreview = photo ?? blogPhotoUrl(api, editing);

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
    setFormatted(true);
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

  function loadEditor(post = null) {
    setEditing(post);
    setTitle(post?.title ?? '');
    setBody(post?.body ?? '');
    setFormatted(post ? Boolean(post.formatted) : true);
    setPhoto(post ? undefined : '');
    setPhotoAlt(post?.photoAlt ?? '');
    setError('');
    setStatus('');
    if (post) requestAnimationFrame(() => titleInput.current?.focus());
  }

  async function publish(event) {
    event.preventDefault();
    if (readingPhoto || saving || deleting) return;
    setSaving(true);
    setStatus('');
    setError('');
    try {
      const response = await fetch(`${api}/api/admin/blog`, {
        method: editing ? 'PUT' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editing?.id, title, body, formatted, photo, photoAlt }),
      });
      if (response.status === 401) throw new Error('Your session expired. Sign in again.');
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not publish the post.');
      setPosts((current) => editing
        ? current.map((post) => post.id === result.id ? result : post)
        : [result, ...(current ?? [])]);
      loadEditor();
      setStatus(editing ? `Updated “${result.title}”.` : `Published “${result.title}”.`);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  async function deletePost(post) {
    if (!window.confirm(`Delete “${post.title}”? It will be removed from the public blog.`)) return;
    setDeleting(post.id);
    setDeleteError('');
    setDeleteStatus('');
    try {
      const response = await fetch(`${api}/api/admin/blog?id=${encodeURIComponent(post.id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (response.status === 401) throw new Error('Your session expired. Sign in again.');
      if (!response.ok) throw new Error('Could not delete this post. Try again.');
      setPosts((current) => current.filter(({ id }) => id !== post.id));
      if (editing?.id === post.id) loadEditor();
      setDeleteStatus(`Deleted “${post.title}”.`);
    } catch (failure) {
      setDeleteError(failure.message);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <section className="admin-blog-embedded">
      <div className="admin-heading">
        <h2>Blog posts</h2>
      </div>
      <form className="admin-editor" onSubmit={publish}>
        {editing && <h3>Edit published post</h3>}
        <label className="admin-field">Title
          <input ref={titleInput} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required disabled={saving} />
        </label>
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
        {photoPreview && <>
          <label className="admin-field">Photo description
            <input value={photoAlt} onChange={(event) => setPhotoAlt(event.target.value)} maxLength={160} required disabled={saving} />
          </label>
          <button className="admin-secondary" type="button" disabled={saving || readingPhoto} onClick={() => { setPhoto(''); setPhotoAlt(''); }}>Remove photo</button>
        </>}
        {(body || photoPreview) && <section className="admin-page-sections" aria-label="Article preview">
          <strong>Preview</strong>
          <BlogArticle body={body} formatted={formatted} photoUrl={photoPreview} photoAlt={photoAlt} />
        </section>}
        {error && <p className="admin-error" role="alert">{error}</p>}
        {status && <p role="status">{status}</p>}
        <button className="admin-primary" disabled={saving || readingPhoto || deleting}>
          {saving ? 'Saving…' : editing ? 'Save changes' : 'Publish post'}
        </button>
        {editing && <button className="admin-secondary" type="button" disabled={saving || readingPhoto} onClick={() => loadEditor()}>Cancel edit</button>}
      </form>
      <section id="admin-published-posts" className="admin-blog-published" aria-label="Published posts">
        <h3>Published posts</h3>
        {deleteError && <p className="admin-error" role="alert">{deleteError}</p>}
        {deleteStatus && <p role="status">{deleteStatus}</p>}
        {listError && <p role="status">Could not load the full list of published posts.</p>}
        {!listError && posts === null && <p role="status">Loading posts…</p>}
        {posts?.length === 0 && <p>No posts published yet.</p>}
        {posts?.map((post) => {
          const photoUrl = blogPhotoUrl(api, post);
          const busy = saving || readingPhoto || Boolean(deleting);
          return <article className="admin-post-card" key={post.id}>
            <div className="admin-post-row">
              <div className="admin-post-thumb">
                {photoUrl ? <img src={photoUrl} alt="" loading="lazy" /> : <FileText size={22} aria-hidden="true" />}
              </div>
              <div className="admin-post-meta">
                <h4>{post.title}</h4>
                <time dateTime={post.publishedAt}>{publishedDate.format(new Date(post.publishedAt))}</time>
              </div>
              <div className="admin-post-actions">
                <button className="admin-secondary" type="button" disabled={busy} onClick={() => loadEditor(post)}>
                  <Pencil size={16} aria-hidden="true" /> Edit
                </button>
                <button className="admin-secondary admin-post-delete" type="button" disabled={busy} onClick={() => deletePost(post)}>
                  <Trash2 size={16} aria-hidden="true" /> {deleting === post.id ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </div>
            <details className="admin-post-preview">
              <summary>Preview</summary>
              <BlogArticle {...post} photoUrl={photoUrl} />
            </details>
          </article>;
        })}
      </section>
    </section>
  );
}
