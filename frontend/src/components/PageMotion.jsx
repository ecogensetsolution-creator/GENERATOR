import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function PageMotion() {
  const { pathname } = useLocation();
  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    const destination = anchor && document.getElementById(anchor);
    if (destination) destination.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'auto' });
    const targets = document.querySelectorAll('main > section:not(.home-hero), .benefit-card, .industry-card, .solution-steps article, .news-card, .principle-grid article, .career-value-grid article, .sector-tile');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('motion-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    targets.forEach((target, index) => {
      target.classList.add('motion-target');
      if (target.matches('.benefit-card, .industry-card, .solution-steps article, .news-card, .principle-grid article, .career-value-grid article, .sector-tile')) {
        target.style.setProperty('--motion-delay', `${Math.min(index % 5, 4) * 75}ms`);
      }
      observer.observe(target);
    });
    return () => observer.disconnect();
  }, [pathname]);
  return null;
}
