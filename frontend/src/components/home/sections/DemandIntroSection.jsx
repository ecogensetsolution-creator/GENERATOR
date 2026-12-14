import './DemandIntroSection.css';

export default function DemandIntroSection({ body }) {
  return (
    <section className="power-intro" aria-labelledby="power-intro-title">
      <div className="power-intro-inner">
        <div className="power-intro-copy">
          <h2 id="power-intro-title">Find the right power for your site.</h2>
          <p>{body}</p>
          <p>Ask about electric, portable and solar generator options.</p>
        </div>
        <img
          className="power-intro-image"
          src="/images/generators/generator-12.jpg"
          alt="Trailer-mounted diesel generator at a site"
          loading="lazy"
          decoding="async"
          width="1600"
          height="1200"
        />
      </div>
    </section>
  );
}
