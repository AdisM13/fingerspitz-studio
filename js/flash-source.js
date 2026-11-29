// Only local file previews use the snapshot. The published site reads flash.json.
window.FingerspitzFlash = {
  async load() {
    if (window.location.protocol === 'file:') {
      if (!Array.isArray(window.fingerspitzFlashPreview)) throw new Error('Local preview unavailable');
      return window.fingerspitzFlashPreview;
    }
    const response = await fetch('flash.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Flash collection unavailable');
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Invalid flash collection');
    return data;
  }
};
