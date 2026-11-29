(() => {
  const grid = document.getElementById('flashGrid');
  const modal = document.getElementById('flashModal');
  const modalImage = document.getElementById('modalImage');
  const closeButton = document.getElementById('modalClose');
  let lastButton;

  function closeModal() {
    modal.classList.remove('show');
    document.body.style.overflow = '';
    if (lastButton) lastButton.focus();
  }

  closeButton.addEventListener('click', closeModal);
  modal.addEventListener('click', event => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modal.classList.contains('show')) closeModal();
  });

  async function showCollection() {
    try {
      const designs = await window.FingerspitzFlash.load();
      if (window.location.protocol === 'file:') {
        document.getElementById('flash-preview-note').hidden = false;
      }
      const cards = designs.filter(design => design && typeof design.image === 'string' && design.image)
        .map((design, index) => {
          const name = design.name || `Flash sheet ${String(index + 1).padStart(2, '0')}`;
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'flash-item';
          button.setAttribute('aria-label', `Open ${name}`);
          const image = document.createElement('img');
          image.src = design.image;
          image.alt = name;
          image.loading = 'lazy';
          button.append(image);
          button.addEventListener('click', () => {
            lastButton = button;
            modalImage.src = design.image;
            modalImage.alt = name;
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
            closeButton.focus();
          });
          return button;
        });
      if (cards.length) {
        grid.replaceChildren(...cards);
      } else {
        grid.textContent = 'No flash designs are currently available.';
      }
    } catch {
      const message = document.createElement('p');
      message.append('The flash collection could not be loaded. Please try again, or visit ');
      const link = document.createElement('a');
      link.href = 'https://www.instagram.com/fingerspitzstudio/';
      link.textContent = 'Instagram';
      message.append(link, '.');
      grid.replaceChildren(message);
    }
  }

  showCollection();
})();
