export function generateJavaScript(): string {
  return `(() => {
  const menu = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.site-nav');
  if (menu && navigation) {
    menu.addEventListener('click', () => {
      const isOpen = menu.getAttribute('aria-expanded') === 'true';
      menu.setAttribute('aria-expanded', String(!isOpen));
      navigation.classList.toggle('is-open', !isOpen);
    });
    navigation.addEventListener('click', (event) => {
      if (event.target instanceof HTMLAnchorElement) {
        menu.setAttribute('aria-expanded', 'false');
        navigation.classList.remove('is-open');
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      history.replaceState(null, '', href);
    });
  });

  document.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const slides = [...carousel.querySelectorAll('.image-slide')];
    const dots = [...carousel.querySelectorAll('[data-carousel-dot]')];
    let index = 0;
    const show = (next) => {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => { slide.hidden = slideIndex !== index; });
      dots.forEach((dot, dotIndex) => dotIndex === index ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current'));
    };
    carousel.querySelector('[data-carousel-prev]')?.addEventListener('click', () => show(index - 1));
    carousel.querySelector('[data-carousel-next]')?.addEventListener('click', () => show(index + 1));
    dots.forEach((dot, dotIndex) => dot.addEventListener('click', () => show(dotIndex)));
    let start;
    carousel.addEventListener('touchstart', (event) => { start = event.touches[0]?.clientX; }, { passive: true });
    carousel.addEventListener('touchend', (event) => {
      const end = event.changedTouches[0]?.clientX;
      if (start !== undefined && end !== undefined && Math.abs(end - start) > 40) show(index + (end < start ? 1 : -1));
      start = undefined;
    }, { passive: true });
  });
})();
`;
}
