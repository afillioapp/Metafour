// Smooth (inertial) scrolling and staggered scroll reveals on every page.
// Both are skipped for visitors who ask their system for reduced motion. The WebGL background lives in gl.js.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  if (window.Lenis) new Lenis({ autoRaf: true, lerp: 0.09 });

  if (!('IntersectionObserver' in window)) return;
  const targets = document.querySelectorAll(
    '.hero .wrap > *, .page-head .wrap > *, .facts > *, .section-head, .svc, .list > *, .service, ' +
    '.steps li, .person, .tech, .cta .wrap, .prose > *, .contact-grid > *, .site-footer .cols > *'
  );
  document.documentElement.classList.add('js-reveal');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  targets.forEach((el) => {
    // Siblings that appear together stagger by their position (capped so long lists don't lag).
    el.style.setProperty('--i', Math.min([...el.parentElement.children].indexOf(el), 5));
    el.classList.add('reveal');
    io.observe(el);
  });
})();
