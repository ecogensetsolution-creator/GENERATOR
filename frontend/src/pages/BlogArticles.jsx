import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import BlogArticle from '../components/BlogArticle.jsx';
import { blogPhotoUrl } from '../blogContent.js';
import { fleetPhotoPath } from '../businessContact.js';
import { pageApi } from '../pageContent.js';

const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' });

function useArticles(id) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    const query = id ? `?post=${encodeURIComponent(id)}` : '';
    fetch(`${pageApi}/api/blog${query}`, { signal: controller.signal })
      .then(async (response) => {
        if (response.status === 404 && id) return null;
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data) => setResult({ id, data }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ id, error: true });
      });
    return () => controller.abort();
  }, [id]);
  return result?.id === id ? result : null;
}

function ArticleDate({ post }) {
  return <time dateTime={post.publishedAt}>{dateFormat.format(new Date(post.publishedAt))}</time>;
}

export function BlogArticles() {
  const result = useArticles();
  const posts = result?.data?.posts;
  return <section aria-labelledby="generator-articles-title">
    <h2 id="generator-articles-title" className="blog-list-title">Latest articles</h2>
    {!result && <p role="status">Loading articles…</p>}
    {result?.error && <p role="status">Recent articles are temporarily unavailable.</p>}
    {posts?.length === 0 && <p>No articles published yet.</p>}
    <div className="generator-blog-posts">
      {posts?.map((post) => {
        const excerpt = (post.formatted ? post.body.replace(/\*\*|\[\/?color(?:=#[0-9a-f]{6})?\]/gi, '') : post.body)
          .replace(/\s+/g, ' ').trim();
        return <article key={post.id} className="blog-card">
          <Link to={`/blog/${post.id}`} className="blog-card-link">
            <img src={blogPhotoUrl(pageApi, post) ?? fleetPhotoPath(33)} alt="" loading="lazy" decoding="async" />
            <div className="blog-card-copy">
              <ArticleDate post={post} />
              <h3>{post.title}</h3>
              <p>{excerpt.length > 190 ? `${excerpt.slice(0, 190).replace(/\s+\S*$/, '')}…` : excerpt}</p>
              <span>Read article <ArrowUpRight size={16} aria-hidden="true" /></span>
            </div>
          </Link>
        </article>;
      })}
    </div>
  </section>;
}

export function BlogArticlePage() {
  const { id } = useParams();
  const result = useArticles(id);
  const post = result?.data;
  return <main className="blog-reading-page section-wrap">
    <Link className="blog-back-link" to="/blog"><ArrowLeft size={18} aria-hidden="true" /> All articles</Link>
    {!result && <p role="status">Loading article…</p>}
    {result?.error && <h1>Article temporarily unavailable</h1>}
    {result?.data === null && <h1>Article not found</h1>}
    {post && <article>
      <header>
        <ArticleDate post={post} />
        <h1>{post.title}</h1>
      </header>
      <BlogArticle {...post} photoUrl={blogPhotoUrl(pageApi, post)} />
    </article>}
  </main>;
}
