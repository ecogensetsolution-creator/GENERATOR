import { useEffect, useState } from 'react';
import './EnergyWasteSection.css';

function CountUp({ id, to, prefix = '', suffix = '', decimals = 0 }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const element = document.getElementById(id);
    if (!element || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setValue(to); return; }
    let frame;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      const start = performance.now();
      const tick = (now) => { const progress = Math.min((now - start) / 1400, 1); const current = to * (1 - Math.pow(1 - progress, 3)); setValue(decimals ? Number(current.toFixed(decimals)) : Math.round(current)); if (progress < 1) frame = requestAnimationFrame(tick); };
      frame = requestAnimationFrame(tick); observer.disconnect();
    }, { threshold: .6 });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [decimals, id, to]);
  return <span id={id}>{prefix}{value}{suffix}</span>;
}

export default function EnergyWasteSection() {
  return <section className="home-cost section-wrap" id="energy-waste"><h2 className="cost-title">Diesel generator rentals</h2><div className="cost-art"><div className="cost-photo" role="img" aria-label="Eco Genset generator fleet"/><article className="cost-metric cost-money"><span>RENTAL RANGE STARTS AT</span><strong><CountUp id="money-counter" to={10} suffix=" kVA"/></strong><p>Ask about a generator rental for your site, event or production.</p></article><article className="cost-metric cost-emissions"><span>RENTAL RANGE UP TO</span><strong><CountUp id="emissions-counter" to={500} suffix=" kVA"/></strong><p>Explore options for larger construction and industrial loads.</p></article><div className="cost-sun-photo" role="img" aria-label="Trailer-mounted rental generator"/><div className="cost-bars cost-bars-left"/><div className="cost-bars cost-bars-right"/></div></section>;
}
