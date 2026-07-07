// ===== FETCH FLASH DATA FROM JSON =====
let flashData = [];

async function loadFlashData() {
  try {
    const response = await fetch('flash.json');
    if (!response.ok) throw new Error('Failed to fetch flash data');
    flashData = await response.json();
    renderFlashGrid();
    injectProductSchema(flashData); // inject structured data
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
    // Only the image – no badge, no name, no price
    div.innerHTML = `
      <img src="${flash.image}" alt="Flash design" loading="lazy" />
    `;
    div.addEventListener('click', () => openModal(flash.id));
    grid.appendChild(div);
  });
}

// ===== INJECT STRUCTURED DATA FOR FLASH PRODUCTS =====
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

  // Remove any existing schema script for this collection
  const oldScript = document.getElementById('flashProductSchema');
  if (oldScript) oldScript.remove();

  const script = document.createElement('script');
  script.id = 'flashProductSchema';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(itemList);
  document.head.appendChild(script);
}

// ===== MODAL =====
const modal = document.getElementById('flashModal');
const modalImg = document.getElementById('modalImage');
const modalClose = document.getElementById('modalClose');
const modalBook = document.querySelector('.modal-book-btn');

// Zoom elements
const zoomInBtn = document.getElementById('zoomInBtn');
const zoomOutBtn = document.getElementById('zoomOutBtn');
const zoomResetBtn = document.getElementById('zoomResetBtn');
const zoomLevel = document.getElementById('zoomLevel');
const imgWrapper = document.getElementById('modalImageWrapper');

let currentZoom = 1;
const minZoom = 0.5;
const maxZoom = 3;
let isDragging = false;
let startX,
  startY,
  startTranslateX = 0,
  startTranslateY = 0;
let translateX = 0,
  translateY = 0;

function applyZoom() {
  modalImg.style.transform = `scale(${currentZoom}) translate(${translateX}px, ${translateY}px)`;
  zoomLevel.textContent = Math.round(currentZoom * 100) + '%';
}

function resetZoom() {
  currentZoom = 1;
  translateX = 0;
  translateY = 0;
  applyZoom();
}

function zoomIn() {
  if (currentZoom < maxZoom) {
    currentZoom = Math.min(currentZoom + 0.25, maxZoom);
    applyZoom();
  }
}

function zoomOut() {
  if (currentZoom > minZoom) {
    currentZoom = Math.max(currentZoom - 0.25, minZoom);
    applyZoom();
  }
}

// ---- Drag to pan ----
imgWrapper.addEventListener('mousedown', (e) => {
  if (currentZoom <= 1) return;
  isDragging = true;
  startX = e.clientX;
  startY = e.clientY;
  startTranslateX = translateX;
  startTranslateY = translateY;
  imgWrapper.style.cursor = 'grabbing';
});

document.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - startX;
  const dy = e.clientY - startY;
  translateX = startTranslateX + dx / currentZoom;
  translateY = startTranslateY + dy / currentZoom;
  applyZoom();
});

document.addEventListener('mouseup', () => {
  if (isDragging) {
    isDragging = false;
    imgWrapper.style.cursor = 'grab';
  }
});

// Touch events for mobile
imgWrapper.addEventListener(
  'touchstart',
  (e) => {
    if (currentZoom <= 1) return;
    const touch = e.touches[0];
    isDragging = true;
    startX = touch.clientX;
    startY = touch.clientY;
    startTranslateX = translateX;
    startTranslateY = translateY;
  },
  { passive: true },
);

document.addEventListener(
  'touchmove',
  (e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    translateX = startTranslateX + dx / currentZoom;
    translateY = startTranslateY + dy / currentZoom;
    applyZoom();
  },
  { passive: true },
);

document.addEventListener('touchend', () => {
  isDragging = false;
});

// ---- Modal open/close ----
window.openModal = function (id) {
  const flash = flashData.find((f) => f.id === id);
  if (!flash) return;
  modalImg.src = flash.image;
  modalImg.alt = 'Flash design';
  resetZoom();
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
};

function closeModal() {
  modal.classList.remove('show');
  document.body.style.overflow = '';
  resetZoom();
}

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', function (e) {
  if (e.target === modal) closeModal();
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeModal();
});

// Zoom event listeners
zoomInBtn.addEventListener('click', zoomIn);
zoomOutBtn.addEventListener('click', zoomOut);
zoomResetBtn.addEventListener('click', resetZoom);

imgWrapper.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      zoomIn();
    } else {
      zoomOut();
    }
  },
  { passive: false },
);

// ===== INIT =====
document.addEventListener('DOMContentLoaded', loadFlashData);
