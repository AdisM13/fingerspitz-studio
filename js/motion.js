(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: 0, rootMargin: '0px 0px -30px 0px' });
  function observe(item) {
    if (item.classList.contains('motion-ready')) return;
    item.classList.add('reveal', 'motion-ready');
    observer.observe(item);
  }
  document.querySelectorAll('.reveal, .flash-info > div, .booking section > h2, .booking-guide > h3, .booking-guide > p, .booking-guide > details, .care-images > a, #aftercare > p, #aftercare > .button, .faq-list > details').forEach(observe);
  const grid = document.querySelector('.flash-grid');
  if (grid) {
    grid.querySelectorAll('img').forEach(observe);
    new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
      if (node.nodeType === 1 && node.matches('img')) observe(node);
    }))).observe(grid, { childList: true });
  }
})();
