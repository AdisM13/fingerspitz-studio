(() => {
  if (window.location.protocol === 'file:') {
    document.getElementById('local-notice').hidden = false;
    return;
  }

  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/decap-cms@3.18.0/dist/decap-cms.js';
  script.onerror = () => { document.getElementById('load-error').hidden = false; };
  document.body.append(script);
})();
