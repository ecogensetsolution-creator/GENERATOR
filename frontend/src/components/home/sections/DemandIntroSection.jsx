import './DemandIntroSection.css';

export default function DemandIntroSection({ body }) {
  return <section className="home-intro section-wrap"><div className="intro-title"><h2>Find the right power for your site.</h2></div><div className="intro-copy"><p>{body}</p><p>Ask about electric, portable and solar generator options.</p></div></section>;
}
