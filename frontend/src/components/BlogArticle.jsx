import { Fragment } from 'react';

function formattedText(text, depth = 0) {
  if (depth === 8) return text;
  const pattern = /\*\*([\s\S]+?)\*\*|\[color=(#[0-9a-f]{6})\]([\s\S]+?)\[\/color\]/gi;
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(pattern)) {
    parts.push(text.slice(end, match.index));
    parts.push(match[1]
      ? <strong key={match.index}>{formattedText(match[1], depth + 1)}</strong>
      : <span key={match.index} style={{ color: match[2] }}>{formattedText(match[3], depth + 1)}</span>);
    end = match.index + match[0].length;
  }
  return parts.length ? [...parts, text.slice(end)] : text;
}

export default function BlogArticle({ body, formatted, photoUrl, photoAlt }) {
  return <Fragment>
    {photoUrl && <img className="blog-article-photo" src={photoUrl} alt={photoAlt} loading="lazy" />}
    <p className="blog-article-text">{formatted ? formattedText(body) : body}</p>
  </Fragment>;
}
