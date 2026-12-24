// Callback ref: adds .is-visible once the element scrolls into view.
const observer = new IntersectionObserver(
  (entries) => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    target.classList.add('is-visible');
    observer.unobserve(target);
  }),
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

export const reveal = (el) => el && observer.observe(el);
