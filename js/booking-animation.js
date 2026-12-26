(() => {
  const folder = document.querySelector('.booking-folder');
  if (!folder) return;
  const image = folder.querySelector('.folder-animation');
  const mobile = matchMedia('(hover: none)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const url = 'img/redesign/booking-animation.webp';
  function stop() { folder.classList.remove('playing'); image.removeAttribute('src'); }
  function play() { if (reduced.matches) return; image.src = url; folder.classList.add('playing'); }
  function update() { stop(); if (mobile.matches) play(); }
  folder.addEventListener('mouseenter', () => { if (!mobile.matches) play(); });
  folder.addEventListener('mouseleave', () => { if (!mobile.matches) stop(); });
  folder.addEventListener('focus', () => { if (!mobile.matches) play(); });
  folder.addEventListener('blur', () => { if (!mobile.matches) stop(); });
  mobile.addEventListener('change', update);
  reduced.addEventListener('change', update);
  update();
})();
