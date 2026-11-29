(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#navigation');
  const grid = document.querySelector('#flash-grid');
  const dialog = document.querySelector('#flash-dialog');
  const dialogImage = dialog.querySelector('img');
  const dialogTitle = dialog.querySelector('#dialog-title');
  const flashControls = dialog.querySelector('.flash-controls');
  const previousButton = dialog.querySelector('.flash-prev');
  const nextButton = dialog.querySelector('.flash-next');
  const flashCount = dialog.querySelector('output');
  let designs = [];
  let selectedIndex = 0;

  function closeMenu() {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }

  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('open', open);
  });
  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('click', event => {
    if (menuButton.getAttribute('aria-expanded') === 'true' && !event.target.closest('.header')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuButton.focus();
    }
    if (dialog.open && designs.length > 1 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      showDesign(selectedIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });

  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  function showDesign(index) {
    selectedIndex = (index + designs.length) % designs.length;
    const flash = designs[selectedIndex];
    const name = flash.name || `Flash sheet ${String(selectedIndex + 1).padStart(2, '0')}`;
    dialogImage.src = flash.image;
    dialogImage.alt = name;
    dialogTitle.textContent = name;
    flashCount.textContent = `${selectedIndex + 1} / ${designs.length}`;
    flashControls.hidden = designs.length < 2;
  }

  previousButton.addEventListener('click', () => showDesign(selectedIndex - 1));
  nextButton.addEventListener('click', () => showDesign(selectedIndex + 1));

  if ('IntersectionObserver' in window) {
    const sections = [document.querySelector('.hero'), ...['flash', 'booking', 'aftercare', 'faq'].map(id => document.getElementById(id))];
    const sectionLinks = Array.from(navigation.querySelectorAll('a:not(.nav-book)'));
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const id = visible.target.classList.contains('hero') ? 'home' : visible.target.id;
      sectionLinks.forEach(link => {
        if (link.getAttribute('href') === `#${id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-20% 0px -60% 0px', threshold: [0, 0.1, 0.5, 1] });
    sections.filter(Boolean).forEach(section => observer.observe(section));
  }

  function createFlashCard(flash, index) {
    const name = flash.name || `Flash sheet ${String(index + 1).padStart(2, '0')}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'flash-card';
    button.setAttribute('aria-label', `Open ${name}`);

    const imageWrap = document.createElement('span');
    imageWrap.className = 'flash-image';
    const image = document.createElement('img');
    image.src = flash.image;
    image.alt = name;
    image.loading = 'lazy';
    imageWrap.append(image);

    const caption = document.createElement('span');
    caption.className = 'flash-meta';
    const captionText = document.createElement('span');
    captionText.textContent = name;
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    caption.append(captionText, arrow);
    button.append(imageWrap, caption);

    button.addEventListener('click', () => {
      showDesign(index);
      dialog.showModal();
    });
    return button;
  }

  async function loadFlash() {
    try {
      const flashes = await window.FingerspitzFlash.load();
      if (window.location.protocol === 'file:') {
        document.querySelector('#flash-preview-note').hidden = false;
      }
      designs = flashes.filter(flash => flash && typeof flash.image === 'string' && flash.image);
      const cards = designs.map(createFlashCard);
      if (cards.length) {
        grid.replaceChildren(...cards);
      } else {
        grid.textContent = 'No flash designs are currently available.';
      }
    } catch {
      const message = document.createElement('p');
      message.className = 'flash-loading';
      message.append('The flash collection could not be loaded. Please try again, or visit ');
      const link = document.createElement('a');
      link.href = 'https://www.instagram.com/fingerspitzstudio/';
      link.textContent = 'Instagram';
      message.append(link, '.');
      grid.replaceChildren(message);
    }
  }

  loadFlash();
})();
