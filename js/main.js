// ===== FETCH FLASH DATA FROM JSON =====
let flashData = [];

async function loadFlashData() {
  try {
    const response = await fetch('flash.json');
    if (!response.ok) throw new Error('Failed to fetch flash data');
    flashData = await response.json();
    renderFlashGrid();
    injectProductSchema(flashData);
  } catch (error) {
    console.error('Error loading flash data:', error);
  }
}

function renderFlashGrid() {
  const grid = document.getElementById('flashGrid');
  if (!grid) return;
  grid.innerHTML = '';

  flashData.forEach((flash) => {
    const div = document.createElement('div');
    div.className = 'flash-item';
    div.dataset.id = flash.id;
    div.innerHTML = `
      <img src="${flash.image}" alt="${flash.name || 'Flash design'}" loading="lazy" />
    `;
    div.addEventListener('click', () => openModal(flash.id));
    grid.appendChild(div);
  });
}

// ===== SIMPLE FULLSCREEN MODAL =====
const modal = document.getElementById('flashModal');
const modalImg = document.getElementById('modalImage');
const modalClose = document.getElementById('modalClose');

window.openModal = function (id) {
  const flash = flashData.find((f) => f.id === id);
  if (!flash) return;
  modalImg.src = flash.image;
  modalImg.alt = flash.name || 'Flash design';
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
};

function closeModal() {
  modal.classList.remove('show');
  document.body.style.overflow = '';
}

// Close on button click
modalClose.addEventListener('click', closeModal);

// Close on overlay click (click outside the image)
modal.addEventListener('click', function (e) {
  if (e.target === modal) closeModal();
});

// Close on Escape key
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeModal();
});

// ===== INJECT STRUCTURED DATA =====
function injectProductSchema(flashData) {
  if (!flashData || flashData.length === 0) return;
  const baseUrl = 'https://fingerspitzstudio.netlify.app';
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: flashData.map((flash, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: flash.name || 'Flash design',
        description: flash.desc || 'Unique flash tattoo design',
        image: flash.image
          ? baseUrl + '/' + flash.image.replace(/^\/+/, '')
          : '',
        offers: {
          '@type': 'Offer',
          price: flash.price || '50',
          priceCurrency: 'EUR',
          availability: 'https://schema.org/InStock',
          url: baseUrl + '/flash.html',
        },
      },
    })),
  };
  const oldScript = document.getElementById('flashProductSchema');
  if (oldScript) oldScript.remove();
  const script = document.createElement('script');
  script.id = 'flashProductSchema';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(itemList);
  document.head.appendChild(script);
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', loadFlashData);
