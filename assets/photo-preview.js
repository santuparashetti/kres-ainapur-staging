(() => {
  const dialog = document.createElement('dialog');
  if (!dialog.showModal) return;
  const icon = path => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';
  dialog.className = 'photo-preview';
  dialog.setAttribute('aria-labelledby', 'photo-preview-title');
  dialog.innerHTML =
    '<div class="photo-preview-head"><span id="photo-preview-title"></span>' +
    '<button type="button" data-dismiss aria-label="Close preview">' + icon('m6 6 12 12M18 6 6 18') + '</button></div>' +
    '<div class="photo-preview-stage"><img alt=""></div>' +
    '<nav class="photo-preview-nav" aria-label="Preview navigation"><button type="button" data-back aria-label="Previous image">' +
    icon('m15 6-6 6 6 6') + '</button><span aria-live="polite"></span>' +
    '<button type="button" data-forward aria-label="Next image">' + icon('m9 6 6 6-6 6') + '</button></nav>';
  document.body.append(dialog);
  const image = dialog.querySelector('img');
  const title = dialog.querySelector('#photo-preview-title');
  const close = dialog.querySelector('[data-dismiss]');
  const nav = dialog.querySelector('nav');
  const count = nav.querySelector('span');
  let entries = [], current = 0, trigger;
  const show = index => {
    current = (index + entries.length) % entries.length;
    const item = entries[current];
    image.alt = item.alt;
    image.src = item.src;
    count.textContent = (current + 1) + ' of ' + entries.length;
  };
  window.kresImagePreview = {open(label, items, index, opener) {
    if (index < 0 || index >= items.length || dialog.open) return;
    entries = items;
    trigger = opener;
    title.textContent = label;
    nav.hidden = entries.length <= 1;
    show(index);
    dialog.showModal();
    close.focus();
  }};
  document.querySelectorAll('[data-photo-gallery]').forEach(gallery => {
    gallery.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || !link.querySelector('img') || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const links = [...gallery.querySelectorAll('a[href]')].filter(a => !a.closest('[hidden]') && a.querySelector('img'));
      if (!links.includes(link)) return;
      event.preventDefault();
      const items = links.map(a => ({src: a.href, alt: a.querySelector('img').alt}));
      window.kresImagePreview.open(gallery.dataset.photoGallery || 'College gallery', items, links.indexOf(link), link);
    });
  });
  nav.querySelector('[data-back]').addEventListener('click', () => show(current - 1));
  nav.querySelector('[data-forward]').addEventListener('click', () => show(current + 1));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (entries.length <= 1 || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => trigger?.focus({preventScroll: true}));
})();
