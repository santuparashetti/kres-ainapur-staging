(() => {
  const section = document.getElementById('events');
  const controls = section.querySelector('.campus-filters');
  const buttons = [...controls.querySelectorAll('button')];
  const photos = [...section.querySelectorAll('[data-category]')];
  const status = section.querySelector('[data-photo-status]');
  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-filter]');
    if (!button) return;
    const choice = button.dataset.filter;
    buttons.forEach(item => item.setAttribute('aria-pressed', item === button));
    photos.forEach(photo => { photo.hidden = choice !== 'all' && photo.dataset.category !== choice; });
    status.textContent = photos.filter(photo => !photo.hidden).length + ' photos shown';
  });
  controls.hidden = false;
})();
