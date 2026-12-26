(() => {
  const header = document.querySelector('.header');
  const nav = header && header.querySelector('nav');
  if (!nav) return;
  nav.id = 'main-navigation';
  const button = document.createElement('button');
  button.className = 'menu-button';
  button.type = 'button';
  button.setAttribute('aria-label', 'Open menu');
  button.setAttribute('aria-controls', nav.id);
  button.setAttribute('aria-expanded', 'false');
  button.innerHTML = '<span></span><span></span><span></span>';
  header.insertBefore(button, nav);
  header.classList.add('has-menu');
  function close() { header.classList.remove('menu-open'); button.setAttribute('aria-expanded', 'false'); button.setAttribute('aria-label', 'Open menu'); }
  button.addEventListener('click', () => { const open = header.classList.toggle('menu-open'); button.setAttribute('aria-expanded', String(open)); button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { close(); button.focus(); } });
  nav.addEventListener('click', event => { if (event.target.closest('a')) close(); });
})();
