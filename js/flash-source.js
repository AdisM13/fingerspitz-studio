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
    // Read both the previous array and the editable collection format.
    const designs = Array.isArray(data) ? data : data && data.designs;
    if (!Array.isArray(designs)) throw new Error('Invalid flash collection');
    return designs;
  }
};
